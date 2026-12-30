import type {
  BusinessPlanReport,
  CompetitorProfile,
  CustomerPersona,
  DigitalAuditFinding,
  FinancialProjectionYear,
  GrowthInitiative,
  KeyMetric,
  MarketSegmentSize,
  MarketTrend,
  OkrObjective,
  PortersForce,
  PricingTierRecommendation,
  ReportSource,
  RiskItem,
  RoadmapMilestone,
  SwotItem,
  UnitEconomicsRow,
} from '../types/report';
import { formatDomainDisplay, sanitizeExternalHref } from './validation';

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function asNumber(value: unknown, fallback: number, min?: number, max?: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  let result = n;
  if (min !== undefined) result = Math.max(min, result);
  if (max !== undefined) result = Math.min(max, result);
  return result;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function clampEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && allowed.includes(value as T) ? (value as T) : fallback;
}

export function extractJsonFromModelOutput(raw: string): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'string') return null;

  const trimmed = raw.trim();

  // Direct parse attempt
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Fall through to fence/object extraction
    }
  }

  // Fenced JSON block
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced && fenced[1]) {
    const cleaned = fenced[1].trim().replace(/,\s*([}\]])/g, '$1');
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Continue to greedy brace extraction
    }
  }

  // Greedy first { to last }
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) {
    const slice = trimmed.slice(start, end + 1).replace(/,\s*([}\]])/g, '$1');
    try {
      const parsed = JSON.parse(slice);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }

  return null;
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildReferenceCode(domain: string, date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const prefix = domain
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 4)
    .padEnd(4, 'X');
  return `FS-${year}.${month}-${prefix}`;
}

export function deduplicateSources(sources: ReportSource[]): ReportSource[] {
  const seen = new Set<string>();
  const out: ReportSource[] = [];
  for (const src of sources) {
    const safeUrl = sanitizeExternalHref(src.url);
    if (!safeUrl) continue;
    const key = safeUrl.replace(/\/+$/, '').toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      id: `S${out.length + 1}`,
      title: asString(src.title, formatDomainDisplay(safeUrl)),
      url: safeUrl,
      domain: formatDomainDisplay(safeUrl),
      category: src.category,
      snippet: src.snippet ? src.snippet.slice(0, 240) : undefined,
    });
  }
  return out;
}

export function normalizeReportData(
  rawInput: unknown,
  meta: {
    preparedFor: string;
    businessUrl: string;
    sources: ReportSource[];
    id?: string;
    generatedAt?: string;
    coverImage?: string;
  },
): BusinessPlanReport {
  const root = asRecord(rawInput);
  const domain = formatDomainDisplay(meta.businessUrl);
  const now = meta.generatedAt ? new Date(meta.generatedAt) : new Date();
  const exec = asRecord(root.executiveSummary);
  const audit = asRecord(root.knowledgeBaseAudit);
  const market = asRecord(root.marketAnalysis);
  const comp = asRecord(root.competitiveLandscape);
  const cust = asRecord(root.customerProfile);
  const swotRaw = asRecord(root.swot);
  const growth = asRecord(root.growthStrategy);
  const fin = asRecord(root.financialFramework);
  const road = asRecord(root.roadmap);
  const riskRaw = asRecord(root.riskRegister);
  const okrRaw = asRecord(root.governanceOkrs);

  const businessName = asString(root.businessName, domain.split('.')[0].replace(/-/g, ' '));

  const headlineMetrics: KeyMetric[] = asArray<unknown>(exec.headlineMetrics)
    .map((m) => {
      const r = asRecord(m);
      return {
        label: asString(r.label),
        value: asString(r.value),
        context: asString(r.context),
        horizon: asString(r.horizon) || undefined,
      };
    })
    .filter((m) => m.label && m.value)
    .slice(0, 6);

  const strategicMandates = asArray<unknown>(exec.strategicMandates)
    .map((m) => {
      const r = asRecord(m);
      return {
        title: asString(r.title),
        rationale: asString(r.rationale),
      };
    })
    .filter((m) => m.title && m.rationale)
    .slice(0, 5);

  const coreOfferings = asArray<unknown>(audit.coreOfferings)
    .map((o) => {
      const r = asRecord(o);
      return {
        name: asString(r.name),
        description: asString(r.description),
        audience: asString(r.audience),
      };
    })
    .filter((o) => o.name && o.description);

  const digitalAudit: DigitalAuditFinding[] = asArray<unknown>(audit.digitalAudit)
    .map((d) => {
      const r = asRecord(d);
      return {
        dimension: asString(r.dimension),
        observation: asString(r.observation),
        strengthLevel: clampEnum(r.strengthLevel, ['Strong', 'Developing', 'Opportunity'], 'Developing'),
        recommendation: asString(r.recommendation),
      };
    })
    .filter((d) => d.dimension && d.observation);

  const marketSizing: MarketSegmentSize[] = asArray<unknown>(market.marketSizing)
    .map((s, idx) => {
      const r = asRecord(s);
      const fallbackTier: 'TAM' | 'SAM' | 'SOM' = idx === 0 ? 'TAM' : idx === 1 ? 'SAM' : 'SOM';
      return {
        tier: clampEnum(r.tier, ['TAM', 'SAM', 'SOM'], fallbackTier),
        label: asString(r.label),
        valueBillions: asNumber(r.valueBillions, 0, 0),
        displayValue: asString(r.displayValue),
        rationale: asString(r.rationale),
      };
    })
    .filter((s) => s.label && s.displayValue);

  const trends: MarketTrend[] = asArray<unknown>(market.trends)
    .map((t) => {
      const r = asRecord(t);
      return {
        title: asString(r.title),
        direction: clampEnum(r.direction, ['Tailwind', 'Headwind', 'Structural Shift'], 'Tailwind'),
        impact: clampEnum(r.impact, ['High', 'Medium', 'Low'], 'Medium'),
        summary: asString(r.summary),
        strategicImplication: asString(r.strategicImplication),
      };
    })
    .filter((t) => t.title && t.summary);

  const competitors: CompetitorProfile[] = asArray<unknown>(comp.competitors)
    .map((c) => {
      const r = asRecord(c);
      return {
        name: asString(c ? r.name : ''),
        category: asString(r.category, 'Direct Competitor'),
        targetSegment: asString(r.targetSegment),
        pricingModel: asString(r.pricingModel),
        differentiator: asString(r.differentiator),
        vulnerability: asString(r.vulnerability),
        marketSharePct: asNumber(r.marketSharePct, 10, 0, 100),
        positionX: asNumber(r.positionX, 50, 5, 95),
        positionY: asNumber(r.positionY, 50, 5, 95),
        isSubject: Boolean(r.isSubject),
      };
    })
    .filter((c) => c.name);

  const portersForces: PortersForce[] = asArray<unknown>(comp.portersForces)
    .map((f) => {
      const r = asRecord(f);
      return {
        force: asString(r.force),
        rating: clampEnum(r.rating, ['Low', 'Moderate', 'High'], 'Moderate'),
        score: asNumber(r.score, 3, 1, 5),
        explanation: asString(r.explanation),
      };
    })
    .filter((f) => f.force && f.explanation);

  const personas: CustomerPersona[] = asArray<unknown>(cust.personas)
    .map((p) => {
      const r = asRecord(p);
      return {
        name: asString(r.name),
        role: asString(r.role),
        segment: asString(r.segment),
        firmographics: asString(r.firmographics),
        primaryPain: asString(r.primaryPain),
        buyingTrigger: asString(r.buyingTrigger),
        keyObjection: asString(r.keyObjection),
        messagingHook: asString(r.messagingHook),
      };
    })
    .filter((p) => p.name && p.role);

  const mapSwot = (items: unknown): SwotItem[] =>
    asArray<unknown>(items)
      .map((item) => {
        const r = asRecord(item);
        return {
          title: asString(r.title),
          detail: asString(r.detail),
          action: asString(r.action) || undefined,
        };
      })
      .filter((item) => item.title && item.detail);

  const initiatives: GrowthInitiative[] = asArray<unknown>(growth.initiatives)
    .map((i, idx) => {
      const r = asRecord(i);
      return {
        rank: asNumber(r.rank, idx + 1, 1, 20),
        title: asString(r.title),
        channel: asString(r.channel),
        impactScore: asNumber(r.impactScore, 70, 10, 100),
        effort: clampEnum(r.effort, ['Low', 'Medium', 'High'], 'Medium'),
        horizon: asString(r.horizon),
        primaryKpi: asString(r.primaryKpi),
        expectedLift: asString(r.expectedLift),
        steps: asArray<unknown>(r.steps).map((s) => asString(s)).filter(Boolean),
      };
    })
    .filter((i) => i.title && i.channel);

  const pricingRecommendations: PricingTierRecommendation[] = asArray<unknown>(
    growth.pricingRecommendations,
  )
    .map((p) => {
      const r = asRecord(p);
      return {
        tierName: asString(r.tierName),
        targetBuyer: asString(r.targetBuyer),
        suggestedPrice: asString(r.suggestedPrice),
        valueMetric: asString(r.valueMetric),
        rationale: asString(r.rationale),
      };
    })
    .filter((p) => p.tierName);

  const projections: FinancialProjectionYear[] = asArray<unknown>(fin.projections)
    .map((p) => {
      const r = asRecord(p);
      return {
        year: asString(r.year),
        conservativeM: asNumber(r.conservativeM, 0, 0),
        baseM: asNumber(r.baseM, 0, 0),
        upsideM: asNumber(r.upsideM, 0, 0),
        grossMarginPct: asNumber(r.grossMarginPct, 0, 0, 100),
        operatingMarginPct: asNumber(r.operatingMarginPct, 0, -100, 100),
        customerCountLabel: asString(r.customerCountLabel),
      };
    })
    .filter((p) => p.year);

  const unitEconomics: UnitEconomicsRow[] = asArray<unknown>(fin.unitEconomics)
    .map((u) => {
      const r = asRecord(u);
      return {
        metric: asString(r.metric),
        currentEstimate: asString(r.currentEstimate),
        targetBenchmark: asString(r.targetBenchmark),
        lever: asString(r.lever),
      };
    })
    .filter((u) => u.metric);

  const milestones: RoadmapMilestone[] = asArray<unknown>(road.milestones)
    .map((m) => {
      const r = asRecord(m);
      return {
        phase: asString(r.phase),
        timeframe: asString(r.timeframe),
        initiative: asString(r.initiative),
        owner: asString(r.owner),
        deliverable: asString(r.deliverable),
        successCriteria: asString(r.successCriteria),
      };
    })
    .filter((m) => m.initiative);

  const risks: RiskItem[] = asArray<unknown>(riskRaw.risks)
    .map((rk) => {
      const r = asRecord(rk);
      return {
        category: asString(r.category),
        risk: asString(r.risk),
        likelihood: clampEnum(r.likelihood, ['Low', 'Medium', 'High'], 'Medium'),
        severity: clampEnum(r.severity, ['Low', 'Medium', 'High'], 'Medium'),
        earlyIndicator: asString(r.earlyIndicator),
        mitigation: asString(r.mitigation),
      };
    })
    .filter((rk) => rk.risk);

  const objectives: OkrObjective[] = asArray<unknown>(okrRaw.objectives)
    .map((obj) => {
      const r = asRecord(obj);
      return {
        objective: asString(r.objective),
        owner: asString(r.owner),
        keyResults: asArray<unknown>(r.keyResults)
          .map((krItem) => {
            const krRec = asRecord(krItem);
            return {
              kr: asString(krRec.kr),
              target: asString(krRec.target),
              cadence: asString(krRec.cadence, 'Monthly'),
            };
          })
          .filter((kr) => kr.kr),
      };
    })
    .filter((o) => o.objective);

  const combinedSources = deduplicateSources([
    {
      id: 'S1',
      title: `${businessName} — Official Website`,
      url: meta.businessUrl,
      domain,
      category: 'Primary Site',
      snippet: 'Official knowledge base supplied for strategic analysis.',
    },
    ...meta.sources,
    ...asArray<unknown>(root.additionalSources)
      .map((s) => {
        const r = asRecord(s);
        return {
          id: '',
          title: asString(r.title),
          url: asString(r.url),
          domain: '',
          category: clampEnum(
            r.category,
            ['Primary Site', 'Market Data', 'Competitor', 'Industry Analysis'],
            'Industry Analysis',
          ),
          snippet: asString(r.snippet) || undefined,
        };
      })
      .filter((s) => s.url),
  ]);

  return {
    id: meta.id || `rep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    referenceCode: asString(root.referenceCode, buildReferenceCode(domain, now)),
    preparedFor: meta.preparedFor,
    businessName,
    businessUrl: meta.businessUrl,
    domain,
    reportTitle: asString(root.reportTitle, `${businessName}: Strategic Business Plan & Growth Monograph`),
    reportSubtitle: asString(
      root.reportSubtitle,
      'Market Architecture, Competitive Positioning, Unit Economics, and 12-Month Execution Blueprint',
    ),
    generatedAt: now.toISOString(),
    researchMode: 'grounded-live',
    coverImage: meta.coverImage || '/src/assets/images/report_cover_architecture_1798638715482.jpg',
    executiveSummary: {
      leadParagraph: asString(exec.leadParagraph),
      narrativeParagraphs: asArray<unknown>(exec.narrativeParagraphs)
        .map((p) => asString(p))
        .filter(Boolean),
      pullQuote: asString(exec.pullQuote),
      strategicMandates,
      headlineMetrics,
    },
    knowledgeBaseAudit: {
      overview: asString(audit.overview),
      valueProposition: asString(audit.valueProposition),
      targetMarket: asString(audit.targetMarket),
      revenueModel: asString(audit.revenueModel),
      positioningStatement: asString(audit.positioningStatement),
      coreOfferings,
      digitalAudit,
    },
    marketAnalysis: {
      narrative: asString(market.narrative),
      cagrLabel: asString(market.cagrLabel),
      geographyScope: asString(market.geographyScope, 'Global / North America & Europe'),
      marketSizing,
      trends,
    },
    competitiveLandscape: {
      narrative: asString(comp.narrative),
      axisXLabel: asString(comp.axisXLabel, 'Enterprise Depth & Price'),
      axisYLabel: asString(comp.axisYLabel, 'Product Innovation & Capability'),
      competitors,
      portersForces,
      moatAssessment: asString(comp.moatAssessment),
    },
    customerProfile: {
      narrative: asString(cust.narrative),
      jobsToBeDone: asArray<unknown>(cust.jobsToBeDone).map((j) => asString(j)).filter(Boolean),
      personas,
    },
    swot: {
      strengths: mapSwot(swotRaw.strengths),
      weaknesses: mapSwot(swotRaw.weaknesses),
      opportunities: mapSwot(swotRaw.opportunities),
      threats: mapSwot(swotRaw.threats),
    },
    growthStrategy: {
      narrative: asString(growth.narrative),
      initiatives,
      pricingRecommendations,
    },
    financialFramework: {
      narrative: asString(fin.narrative),
      disclaimer: asString(
        fin.disclaimer,
        'Scenario projections represent strategic planning benchmarks informed by publicly observable category data, not audited financial statements or guarantees.',
      ),
      currencyLabel: asString(fin.currencyLabel, 'USD'),
      unitLabel: asString(fin.unitLabel, 'Millions'),
      projections,
      unitEconomics,
    },
    roadmap: {
      narrative: asString(road.narrative),
      milestones,
    },
    riskRegister: {
      narrative: asString(riskRaw.narrative),
      risks,
    },
    governanceOkrs: {
      narrative: asString(okrRaw.narrative),
      objectives,
    },
    sources: combinedSources,
  };
}

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

export function countReportWords(report: BusinessPlanReport): number {
  const excludedKeys = new Set(['id', 'coverImage', 'url', 'businessUrl', 'generatedAt']);
  const chunks: string[] = [];
  for (const [k, v] of Object.entries(report)) {
    if (excludedKeys.has(k)) continue;
    chunks.push(...collectStrings(v));
  }
  return chunks
    .join(' ')
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}

export function estimateReportPages(report: BusinessPlanReport): number {
  const words = countReportWords(report);
  // Cover + TOC + 4 full-page data charts + ~300 words per designed monograph page
  return Math.max(10, Math.ceil(words / 290) + 5);
}
