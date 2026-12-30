import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { generateReportPdfBuffer } from './server/pdfGenerator';
import type { BusinessPlanReport, ReportSource, ResearchProgressEvent } from './src/types/report';
import {
  deduplicateSources,
  extractJsonFromModelOutput,
  normalizeReportData,
} from './src/utils/reportParser';
import {
  formatDomainDisplay,
  sanitizeExternalHref,
  slugifyFilename,
  validateIntakeForm,
} from './src/utils/validation';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '4mb' }));

const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

if (allowedOrigins.length > 0) {
  app.use('/api', (req, res, next) => {
    const requestOrigin = req.headers.origin?.replace(/\/+$/, '');
    if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });
}

// Extract full text across all model_output steps per Interactions API guidance
function collectOutputText(interaction: unknown): string {
  const rec = interaction as {
    steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
    output_text?: string;
  };
  let text = '';
  if (Array.isArray(rec.steps)) {
    for (const step of rec.steps) {
      if (step.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item.type === 'text' && typeof item.text === 'string') {
            text += item.text;
          }
        }
      }
    }
  }
  return text || rec.output_text || '';
}

// Extract search queries & citations from Google Search / URL Context steps
function extractStepsTelemetry(interaction: unknown): {
  queries: string[];
  sources: ReportSource[];
} {
  const rec = interaction as {
    steps?: Array<{
      type?: string;
      arguments?: unknown;
      queries?: unknown;
      result?: unknown;
      content?: Array<{ type?: string; text?: string }>;
    }>;
  };

  const queries: string[] = [];
  const sources: ReportSource[] = [];

  if (!Array.isArray(rec.steps)) return { queries, sources };

  for (const step of rec.steps) {
    if (step.type === 'google_search_call') {
      const qRaw = (step as { arguments?: { queries?: string[] }; queries?: string[] }).arguments?.queries
        ?? (step as { queries?: string[] }).queries;
      if (Array.isArray(qRaw)) {
        for (const q of qRaw) {
          if (typeof q === 'string' && q.trim()) queries.push(q.trim());
        }
      }
    }
    if (step.type === 'google_search_result' && Array.isArray(step.result)) {
      for (const item of step.result) {
        const entry = item as { title?: string; url?: string; snippet?: string };
        if (entry?.url) {
          const safe = sanitizeExternalHref(entry.url);
          if (safe) {
            sources.push({
              id: '',
              title: typeof entry.title === 'string' && entry.title.trim() ? entry.title.trim() : formatDomainDisplay(safe),
              url: safe,
              domain: formatDomainDisplay(safe),
              category: 'Market Data',
              snippet: typeof entry.snippet === 'string' ? entry.snippet.slice(0, 220) : undefined,
            });
          }
        }
      }
    }
  }

  return { queries, sources };
}

function sendSse(res: Response, event: ResearchProgressEvent) {
  if (res.writableEnded) return;
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}

function formatApiError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (/PERMISSION_DENIED|API_KEY_INVALID|401|403/i.test(message)) {
    return 'API key authentication failed. Check GEMINI_API_KEY in Settings > Secrets and try again.';
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(message)) {
    return 'Gemini API quota or rate limit was reached. Wait briefly and retry, or check billing/quota limits in Settings > Secrets.';
  }
  if (/not found|404/i.test(message)) {
    return 'The requested Gemini model endpoint could not be reached. Please try again shortly.';
  }
  if (/503|high demand|UNAVAILABLE|overloaded/i.test(message)) {
    return 'Gemini models are experiencing temporary high demand. Please wait a few seconds and retry.';
  }
  return `Research request failed: ${message.slice(0, 240)}`;
}

function isTransientModelError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return /503|high demand|UNAVAILABLE|overloaded|timed out|timeout|aborted/i.test(message);
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'folio-strategy' });
});

app.post('/api/research/stream', async (req: Request, res: Response) => {
  const rawName = typeof req.body?.name === 'string' ? req.body.name : '';
  const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';

  const validation = validateIntakeForm(rawName, rawUrl);
  if (!validation.valid || !validation.normalizedName || !validation.normalizedUrl || !validation.domain) {
    res.status(400).json({
      error: validation.errors.url || validation.errors.name || 'Please provide a valid name and public business URL.',
      errors: validation.errors,
    });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to run live research.',
    });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  const keepaliveTimer = setInterval(() => {
    if (!clientClosed && !res.writableEnded) {
      res.write(': keepalive\n\n');
    }
  }, 4000);

  const emit = (payload: Omit<ResearchProgressEvent, 'timestamp'>) => {
    if (!clientClosed && !res.writableEnded) {
      sendSse(res, { ...payload, timestamp: new Date().toISOString() });
    }
  };

  const ai = new GoogleGenAI({ apiKey });
  const preparedFor = validation.normalizedName;
  const businessUrl = validation.normalizedUrl;
  const domain = validation.domain;
  const allSources: ReportSource[] = [
    {
      id: 'S1',
      title: `${domain} — Official Website`,
      url: businessUrl,
      domain,
      category: 'Primary Site',
      snippet: 'Primary business URL submitted as the official knowledge base.',
    },
  ];

  emit({
    type: 'source',
    source: allSources[0],
  });

  try {
    // =========================================================================
    // PHASE 1: Official Knowledge Base Audit (url_context on fast model)
    // =========================================================================
    emit({
      type: 'phase',
      phase: 1,
      phaseTitle: 'Official Knowledge Base Audit',
      message: `Inspecting live content at ${businessUrl}…`,
    });

    const siteAuditModels = ['gemini-3.5-flash-lite', 'gemini-helium'] as const;
    let siteAuditInteraction: unknown = null;
    let lastAuditErr: unknown = null;
    for (let i = 0; i < siteAuditModels.length; i++) {
      if (clientClosed) return;
      const model = siteAuditModels[i];
      try {
        siteAuditInteraction = await ai.interactions.create(
          {
            model,
            input: [
              `Inspect the website ${businessUrl} carefully as the official knowledge base for this business.`,
              'Extract an objective, thorough strategic dossier covering:',
              '1. Official business name, tagline, mission, and core offering/product portfolio.',
              '2. Target customer segments, geography, and industries served.',
              '3. Observable pricing model, revenue mechanics, and calls-to-action.',
              '4. Differentiated value proposition, proof points, and digital messaging strengths/gaps.',
              '5. Any explicit competitors, partner ecosystems, or notable traction mentioned on the site.',
            ].join('\n'),
            tools: [{ type: 'url_context' }],
            generation_config: { thinking_level: 'minimal' },
            store: false,
          },
          { maxRetries: 0, timeout: 45000 },
        );
        break;
      } catch (auditErr) {
        lastAuditErr = auditErr;
        if (i < siteAuditModels.length - 1 && isTransientModelError(auditErr)) {
          emit({
            type: 'thought',
            phase: 1,
            message: `Primary reader busy — switching to backup model to finish reading ${domain}…`,
          });
          continue;
        }
        throw auditErr;
      }
    }
    if (!siteAuditInteraction) {
      throw lastAuditErr || new Error('Unable to inspect the submitted business URL.');
    }

    if (clientClosed) return;

    const siteBrief = collectOutputText(siteAuditInteraction);
    emit({
      type: 'thought',
      phase: 1,
      message: siteBrief
        ? `Extracted official site dossier (${siteBrief.split(/\s+/).length} words) from ${domain}.`
        : `Completed site inspection for ${domain}.`,
    });

    // =========================================================================
    // PHASE 2: Live Market & Competitive Intelligence (google_search if quota allows)
    // =========================================================================
    emit({
      type: 'phase',
      phase: 2,
      phaseTitle: 'Market & Competitive Intelligence',
      message: `Checking live web market data and competitors for ${domain}…`,
    });

    let marketBrief = '';
    try {
      const marketInteraction = await ai.interactions.create(
        {
          model: 'gemini-3.5-flash-lite',
          input: [
            `Using this official dossier for ${businessUrl}, run Google Search to gather public market sizing (TAM, SAM, SOM), projected CAGR, 5 real competitors with pricing models and differentiators, unit economics benchmarks, and key risks. Include specific source URLs.`,
            '',
            '--- SITE DOSSIER ---',
            siteBrief.slice(0, 6000),
          ].join('\n'),
          tools: [{ type: 'google_search' }],
          generation_config: { thinking_level: 'minimal' },
          store: false,
        },
        { maxRetries: 0, timeout: 30000 },
      );

      if (clientClosed) return;

      marketBrief = collectOutputText(marketInteraction);
      const telemetry = extractStepsTelemetry(marketInteraction);

      for (const q of telemetry.queries.slice(0, 8)) {
        emit({ type: 'search', phase: 2, query: q, message: `Searched: "${q}"` });
      }
      for (const src of telemetry.sources) {
        allSources.push(src);
        emit({ type: 'source', phase: 2, source: src });
      }

      const urlMatches = marketBrief.match(/https?:\/\/[^\s\)\]>,"']+/g) || [];
      for (const rawLink of urlMatches.slice(0, 14)) {
        const safe = sanitizeExternalHref(rawLink.replace(/[.,;:]+$/, ''));
        if (safe && !allSources.some((s) => s.url.replace(/\/+$/, '').toLowerCase() === safe.replace(/\/+$/, '').toLowerCase())) {
          const added: ReportSource = {
            id: '',
            title: formatDomainDisplay(safe),
            url: safe,
            domain: formatDomainDisplay(safe),
            category: 'Industry Analysis',
          };
          allSources.push(added);
          emit({ type: 'source', phase: 2, source: added });
        }
      }

      emit({
        type: 'thought',
        phase: 2,
        message: `Retrieved market intelligence brief with ${deduplicateSources(allSources).length} grounded sources.`,
      });
    } catch (searchErr) {
      const msg = searchErr instanceof Error ? searchErr.message : String(searchErr);
      if (/429|quota|too_many_requests|RESOURCE_EXHAUSTED|503|high demand/i.test(msg)) {
        emit({
          type: 'thought',
          phase: 2,
          message:
            'Live web search quota is unavailable on this API key right now — synthesizing market analysis directly from your site dossier and category knowledge.',
        });
      } else {
        throw searchErr;
      }
    }

    if (clientClosed) return;

    // =========================================================================
    // PHASE 3: Streaming 12-Chapter Strategic Monograph Synthesis (JSON)
    // =========================================================================
    emit({
      type: 'phase',
      phase: 3,
      phaseTitle: 'Strategic Synthesis & Monograph Assembly',
      message: 'Drafting 12-chapter strategic monograph with charts, financials, and roadmap…',
    });

    const synthesisPrompt = `You are a senior partner at a premier strategy consultancy producing a comprehensive, publication-grade executive business plan monograph.

Return ONLY valid JSON matching the exact schema below (no markdown fences, no commentary outside JSON).
Write deeply, concretely, and analytically—no filler. Ground every section in the official site dossier below${marketBrief ? ' and live market research brief' : ''}.

{
  "businessName": "Official company name",
  "reportTitle": "Compelling monograph title (8-14 words)",
  "reportSubtitle": "Executive subtitle naming market scope, positioning, and growth roadmap",
  "executiveSummary": {
    "leadParagraph": "Substantive 55-80 word opening thesis statement",
    "narrativeParagraphs": ["3 rich paragraphs of 65-95 words each"],
    "pullQuote": "One crisp executive insight quote (18-28 words)",
    "strategicMandates": [{"title": "string", "rationale": "30-45 word concrete rationale"}],
    "headlineMetrics": [{"label": "string", "value": "short figure like 14.2% or $4.8B", "context": "brief unit/scope", "horizon": "timeframe"}]
  },
  "knowledgeBaseAudit": {
    "overview": "60-90 word synthesis of official site findings",
    "valueProposition": "25-45 words",
    "targetMarket": "25-45 words",
    "revenueModel": "25-45 words",
    "positioningStatement": "25-40 words",
    "coreOfferings": [{"name": "string", "description": "20-35 words", "audience": "string"}],
    "digitalAudit": [{"dimension": "string", "observation": "string", "strengthLevel": "Strong|Developing|Opportunity", "recommendation": "actionable fix"}]
  },
  "marketAnalysis": {
    "narrative": "70-100 words analyzing category growth drivers & structural economics",
    "cagrLabel": "e.g., 12.4% projected CAGR (2026-2030)",
    "geographyScope": "e.g., Global / North America & Europe",
    "marketSizing": [
      {"tier": "TAM", "label": "string", "valueBillions": 50.0, "displayValue": "$50.0B", "rationale": "string"},
      {"tier": "SAM", "label": "string", "valueBillions": 12.0, "displayValue": "$12.0B", "rationale": "string"},
      {"tier": "SOM", "label": "string", "valueBillions": 0.65, "displayValue": "$650M", "rationale": "string"}
    ],
    "trends": [{"title": "string", "direction": "Tailwind|Headwind|Structural Shift", "impact": "High|Medium|Low", "summary": "25-40 words", "strategicImplication": "20-30 words"}]
  },
  "competitiveLandscape": {
    "narrative": "60-85 words",
    "axisXLabel": "e.g., Enterprise Scale & Breadth",
    "axisYLabel": "e.g., Product Depth & Differentiation",
    "competitors": [
      {"name": "Subject Company Name", "category": "Subject Brand", "targetSegment": "string", "pricingModel": "string", "differentiator": "string", "vulnerability": "string", "marketSharePct": 2.5, "positionX": 52, "positionY": 78, "isSubject": true}
    ],
    "portersForces": [
      {"force": "Threat of New Entrants", "rating": "Low|Moderate|High", "score": 3.2, "explanation": "20-30 words"},
      {"force": "Bargaining Power of Buyers", "rating": "Low|Moderate|High", "score": 3.5, "explanation": "20-30 words"},
      {"force": "Bargaining Power of Suppliers", "rating": "Low|Moderate|High", "score": 2.8, "explanation": "20-30 words"},
      {"force": "Threat of Substitutes", "rating": "Low|Moderate|High", "score": 3.0, "explanation": "20-30 words"},
      {"force": "Competitive Rivalry", "rating": "Low|Moderate|High", "score": 4.1, "explanation": "20-30 words"}
    ],
    "moatAssessment": "45-65 words"
  },
  "customerProfile": {
    "narrative": "50-75 words",
    "jobsToBeDone": ["3 concrete JTBD statements"],
    "personas": [{"name": "Realistic full name", "role": "string", "segment": "string", "firmographics": "string", "primaryPain": "string", "buyingTrigger": "string", "keyObjection": "string", "messagingHook": "string"}]
  },
  "swot": {
    "strengths": [{"title": "string", "detail": "string", "action": "string"}],
    "weaknesses": [{"title": "string", "detail": "string", "action": "string"}],
    "opportunities": [{"title": "string", "detail": "string", "action": "string"}],
    "threats": [{"title": "string", "detail": "string", "action": "string"}]
  },
  "growthStrategy": {
    "narrative": "55-80 words",
    "initiatives": [{"rank": 1, "title": "string", "channel": "string", "impactScore": 92, "effort": "Low|Medium|High", "horizon": "string", "primaryKpi": "string", "expectedLift": "string", "steps": ["3 concrete tactical execution steps"]}],
    "pricingRecommendations": [{"tierName": "string", "targetBuyer": "string", "suggestedPrice": "string", "valueMetric": "string", "rationale": "string"}]
  },
  "financialFramework": {
    "narrative": "55-80 words",
    "disclaimer": "Scenario projections represent strategic planning benchmarks informed by publicly observable category data, not audited financial statements or guaranteed outcomes.",
    "currencyLabel": "USD",
    "unitLabel": "Millions",
    "projections": [
      {"year": "FY 2027", "conservativeM": 2.4, "baseM": 3.2, "upsideM": 4.1, "grossMarginPct": 68, "operatingMarginPct": 8, "customerCountLabel": "realistic scale note"},
      {"year": "FY 2028", "conservativeM": 3.8, "baseM": 5.4, "upsideM": 7.1, "grossMarginPct": 72, "operatingMarginPct": 14, "customerCountLabel": "realistic scale note"},
      {"year": "FY 2029", "conservativeM": 5.5, "baseM": 8.6, "upsideM": 11.8, "grossMarginPct": 75, "operatingMarginPct": 19, "customerCountLabel": "realistic scale note"}
    ],
    "unitEconomics": [{"metric": "string", "currentEstimate": "string", "targetBenchmark": "string", "lever": "string"}]
  },
  "roadmap": {
    "narrative": "40-60 words",
    "milestones": [{"phase": "01. Foundation", "timeframe": "Days 1-30", "initiative": "string", "owner": "string", "deliverable": "string", "successCriteria": "string"}]
  },
  "riskRegister": {
    "narrative": "35-55 words",
    "risks": [{"category": "string", "risk": "string", "likelihood": "Low|Medium|High", "severity": "Low|Medium|High", "earlyIndicator": "string", "mitigation": "string"}]
  },
  "governanceOkrs": {
    "narrative": "35-55 words",
    "objectives": [{"objective": "string", "owner": "string", "keyResults": [{"kr": "string", "target": "string", "cadence": "Weekly|Monthly|Quarterly"}]}]
  },
  "additionalSources": [{"title": "string", "url": "https://...", "category": "Market Data|Competitor|Industry Analysis", "snippet": "string"}]
}

Target depth:
- 4 headlineMetrics, 3 strategicMandates
- 4 coreOfferings, 4 digitalAudit findings
- 3 marketSizing tiers (TAM > SAM > SOM), 4 market trends
- 6 competitors total (subject company with "isSubject": true + 5 real named competitors)
- 5 portersForces, 3 detailed personas
- 3 items per SWOT quadrant
- 5 ranked growth initiatives, 3 pricingRecommendations
- 3-year projections scaled realistically to company size (Billions for large enterprises, Millions for SMBs/startups), 5 unitEconomics rows
- 6 roadmap milestones, 6 operational risks, 3 OKR objectives (3 KRs each)

Prepared for: ${preparedFor}
Official Business URL: ${businessUrl}

--- OFFICIAL SITE DOSSIER ---
${siteBrief.slice(0, 7000)}${marketBrief ? `\n\n--- LIVE MARKET RESEARCH ---\n${marketBrief.slice(0, 8000)}` : ''}`;

    const synthesisModels = ['gemini-helium', 'gemini-3.5-flash-lite'] as const;
    let parsed: Record<string, unknown> | null = null;
    let lastSynthesisErr: unknown = null;

    for (let attempt = 0; attempt < synthesisModels.length; attempt++) {
      if (clientClosed) return;
      const model = synthesisModels[attempt];
      let rawJsonText = '';
      let lastReportedChars = 0;
      const seenEvents: string[] = [];

      try {
        const stream = await ai.interactions.create(
          {
            model,
            input: synthesisPrompt,
            system_instruction:
              'You are an executive strategy partner. Output a complete, strictly valid JSON object matching the requested schema with rich, thorough content across all 12 chapters.',
            response_format: {
              type: 'text',
              mime_type: 'application/json',
            },
            generation_config: {
              thinking_level: 'low',
            },
            stream: true,
            store: false,
          },
          { maxRetries: 0, timeout: 120000 },
        );

        for await (const rawEvent of stream) {
          if (clientClosed) break;

          const evt = rawEvent as {
            event_type?: string;
            type?: string;
            delta?: { type?: string; text?: string };
            error?: { message?: string };
            interaction?: { status?: string; usage?: unknown };
          };
          const eventKind = evt.event_type || evt.type || 'unknown';
          if (seenEvents.length < 12 && !seenEvents.includes(eventKind)) {
            seenEvents.push(eventKind);
          }

          if (eventKind === 'error' || eventKind === 'interaction.failed') {
            throw new Error(evt.error?.message || 'The synthesis stream encountered an API error.');
          }

          if (eventKind === 'step.delta' && evt.delta?.type === 'text' && typeof evt.delta.text === 'string') {
            rawJsonText += evt.delta.text;
            if (rawJsonText.length - lastReportedChars >= 350) {
              lastReportedChars = rawJsonText.length;
              emit({
                type: 'progress',
                phase: 3,
                draftedChars: rawJsonText.length,
                message: `Drafting 12-chapter monograph (${rawJsonText.length.toLocaleString()} characters synthesized)…`,
              });
            }
          }
        }

        if (clientClosed) return;

        parsed = extractJsonFromModelOutput(rawJsonText);
        if (parsed) {
          break;
        }

        console.error(
          `Failed to parse synthesis JSON from ${model}. Length: ${rawJsonText.length}, Events: ${seenEvents.join(',')}, Head:`,
          rawJsonText.slice(0, 300),
          'Tail:',
          rawJsonText.slice(-300),
        );
        lastSynthesisErr = new Error(
          rawJsonText.trim()
            ? 'The strategic synthesis returned an incomplete JSON structure. Please retry.'
            : 'No report content was returned from Gemini. Please retry in a moment.',
        );
      } catch (synErr) {
        lastSynthesisErr = synErr;
        console.error(`Synthesis attempt with ${model} failed:`, synErr instanceof Error ? synErr.message : synErr);
        if (attempt < synthesisModels.length - 1 && isTransientModelError(synErr)) {
          emit({
            type: 'thought',
            phase: 3,
            message: 'Primary drafting model is busy — switching to backup model to complete your report…',
          });
          continue;
        }
        throw synErr;
      }

      if (attempt < synthesisModels.length - 1) {
        emit({
          type: 'thought',
          phase: 3,
          message: 'Retrying monograph assembly on backup model for clean formatting…',
        });
      }
    }

    if (clientClosed) return;

    if (!parsed) {
      throw (
        lastSynthesisErr ||
        new Error('The strategic synthesis returned an incomplete JSON structure. Please retry.')
      );
    }

    const report = normalizeReportData(parsed, {
      preparedFor,
      businessUrl,
      sources: deduplicateSources(allSources),
    });

    emit({
      type: 'phase',
      phase: 4,
      phaseTitle: 'Monograph Ready',
      message: `Assembled ${report.businessName} strategic monograph with ${report.sources.length} cited sources.`,
    });

    emit({
      type: 'complete',
      phase: 4,
      report,
    });
  } catch (err) {
    emit({
      type: 'error',
      message: formatApiError(err),
    });
  } finally {
    clearInterval(keepaliveTimer);
    if (!res.writableEnded) {
      res.end();
    }
  }
});

app.post('/api/export-pdf', async (req: Request, res: Response) => {
  try {
    const incoming = req.body?.report as BusinessPlanReport | undefined;
    if (!incoming || typeof incoming !== 'object' || !incoming.businessName || !incoming.reportTitle) {
      res.status(400).json({ error: 'Invalid report payload for PDF export.' });
      return;
    }

    const buffer = await generateReportPdfBuffer(incoming);
    const filename = `${slugifyFilename(incoming.businessName)}-strategic-plan.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', String(buffer.length));
    res.send(buffer);
  } catch (err) {
    console.error('PDF export error:', err);
    res.status(500).json({ error: 'Unable to generate PDF document. Please try again.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Folio Strategy server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
