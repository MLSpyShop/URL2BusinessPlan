export interface ReportSource {
  id: string;
  title: string;
  url: string;
  domain: string;
  category: 'Primary Site' | 'Market Data' | 'Competitor' | 'Industry Analysis';
  snippet?: string;
}

export interface KeyMetric {
  label: string;
  value: string;
  context: string;
  horizon?: string;
}

export interface MarketSegmentSize {
  tier: 'TAM' | 'SAM' | 'SOM';
  label: string;
  valueBillions: number;
  displayValue: string;
  rationale: string;
}

export interface MarketTrend {
  title: string;
  direction: 'Tailwind' | 'Headwind' | 'Structural Shift';
  impact: 'High' | 'Medium' | 'Low';
  summary: string;
  strategicImplication: string;
}

export interface CompetitorProfile {
  name: string;
  category: string;
  targetSegment: string;
  pricingModel: string;
  differentiator: string;
  vulnerability: string;
  marketSharePct: number;
  positionX: number; // 0-100: Price / Enterprise Depth
  positionY: number; // 0-100: Capability Breadth / Innovation
  isSubject?: boolean;
}

export interface PortersForce {
  force: string;
  rating: 'Low' | 'Moderate' | 'High';
  score: number; // 1-5
  explanation: string;
}

export interface CustomerPersona {
  name: string;
  role: string;
  segment: string;
  firmographics: string;
  primaryPain: string;
  buyingTrigger: string;
  keyObjection: string;
  messagingHook: string;
}

export interface SwotItem {
  title: string;
  detail: string;
  action?: string;
}

export interface GrowthInitiative {
  rank: number;
  title: string;
  channel: string;
  impactScore: number; // 1-100
  effort: 'Low' | 'Medium' | 'High';
  horizon: string;
  primaryKpi: string;
  expectedLift: string;
  steps: string[];
}

export interface PricingTierRecommendation {
  tierName: string;
  targetBuyer: string;
  suggestedPrice: string;
  valueMetric: string;
  rationale: string;
}

export interface FinancialProjectionYear {
  year: string;
  conservativeM: number;
  baseM: number;
  upsideM: number;
  grossMarginPct: number;
  operatingMarginPct: number;
  customerCountLabel: string;
}

export interface UnitEconomicsRow {
  metric: string;
  currentEstimate: string;
  targetBenchmark: string;
  lever: string;
}

export interface RoadmapMilestone {
  phase: string;
  timeframe: string;
  initiative: string;
  owner: string;
  deliverable: string;
  successCriteria: string;
}

export interface RiskItem {
  category: string;
  risk: string;
  likelihood: 'Low' | 'Medium' | 'High';
  severity: 'Low' | 'Medium' | 'High';
  earlyIndicator: string;
  mitigation: string;
}

export interface OkrObjective {
  objective: string;
  owner: string;
  keyResults: {
    kr: string;
    target: string;
    cadence: string;
  }[];
}

export interface DigitalAuditFinding {
  dimension: string;
  observation: string;
  strengthLevel: 'Strong' | 'Developing' | 'Opportunity';
  recommendation: string;
}

export interface BusinessPlanReport {
  id: string;
  referenceCode: string;
  preparedFor: string;
  businessName: string;
  businessUrl: string;
  domain: string;
  reportTitle: string;
  reportSubtitle: string;
  generatedAt: string;
  researchMode: 'grounded-live' | 'sample-archive';
  isSample?: boolean;
  coverImage?: string;
  executiveSummary: {
    leadParagraph: string;
    narrativeParagraphs: string[];
    pullQuote: string;
    strategicMandates: {
      title: string;
      rationale: string;
    }[];
    headlineMetrics: KeyMetric[];
  };
  knowledgeBaseAudit: {
    overview: string;
    valueProposition: string;
    targetMarket: string;
    revenueModel: string;
    positioningStatement: string;
    coreOfferings: {
      name: string;
      description: string;
      audience: string;
    }[];
    digitalAudit: DigitalAuditFinding[];
  };
  marketAnalysis: {
    narrative: string;
    cagrLabel: string;
    geographyScope: string;
    marketSizing: MarketSegmentSize[];
    trends: MarketTrend[];
  };
  competitiveLandscape: {
    narrative: string;
    axisXLabel: string;
    axisYLabel: string;
    competitors: CompetitorProfile[];
    portersForces: PortersForce[];
    moatAssessment: string;
  };
  customerProfile: {
    narrative: string;
    jobsToBeDone: string[];
    personas: CustomerPersona[];
  };
  swot: {
    strengths: SwotItem[];
    weaknesses: SwotItem[];
    opportunities: SwotItem[];
    threats: SwotItem[];
  };
  growthStrategy: {
    narrative: string;
    initiatives: GrowthInitiative[];
    pricingRecommendations: PricingTierRecommendation[];
  };
  financialFramework: {
    narrative: string;
    disclaimer: string;
    currencyLabel: string;
    unitLabel: string;
    projections: FinancialProjectionYear[];
    unitEconomics: UnitEconomicsRow[];
  };
  roadmap: {
    narrative: string;
    milestones: RoadmapMilestone[];
  };
  riskRegister: {
    narrative: string;
    risks: RiskItem[];
  };
  governanceOkrs: {
    narrative: string;
    objectives: OkrObjective[];
  };
  sources: ReportSource[];
}

export interface ResearchProgressEvent {
  type: 'phase' | 'thought' | 'search' | 'source' | 'progress' | 'complete' | 'error';
  phase?: number;
  phaseTitle?: string;
  message?: string;
  query?: string;
  source?: ReportSource;
  draftedChars?: number;
  report?: BusinessPlanReport;
  timestamp: string;
}

export type AppView = 'studio' | 'researching' | 'report' | 'library';
