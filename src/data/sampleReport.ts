import type { BusinessPlanReport } from '../types/report';

export const SAMPLE_REPORT: BusinessPlanReport = {
  id: 'sample-alder-finch',
  referenceCode: 'FS-2026.12-ALDE',
  preparedFor: 'Executive Strategy Team',
  businessName: 'Alder & Finch Roasters',
  businessUrl: 'https://alderfinchcoffee.example',
  domain: 'alderfinchcoffee.example',
  reportTitle: 'Alder & Finch Roasters: Strategic Growth & Expansion Monograph',
  reportSubtitle:
    'Specialty Coffee Market Architecture, Direct-to-Consumer Retention Economics, Wholesale Expansion, and 12-Month Execution Blueprint',
  generatedAt: '2026-12-18T14:30:00.000Z',
  researchMode: 'sample-archive',
  isSample: true,
  coverImage: '/src/assets/images/report_cover_architecture_1798638715482.jpg',
  executiveSummary: {
    leadParagraph:
      'Alder & Finch Roasters occupies a defensible, high-margin position inside North American specialty coffee—combining direct-trade origin transparency with recurring subscription roasting and selective regional cafe partnerships. Yet its next stage of compounding value depends less on SKU expansion and more on shifting customer mix toward long-tenure recurring subscriptions and commercial hospitality wholesale accounts.',
    narrativeParagraphs: [
      'Analysis of the specialty coffee value chain indicates sustained consumer migration from commodity grocery beans toward traceable, light-to-medium roast profiles and cold-brew concentrates. While cafe foot traffic has normalized post-pandemic, at-home brewing upgrades continue to expand household coffee spend among urban professionals.',
      'Between 2027 and 2029, disciplined execution across three levers—subscription onboarding optimization, regional office & boutique hotel wholesale penetration, and seasonal micro-lot limited releases—can expand annual recurring revenue share from an illustrative baseline while protecting gross margins against green-coffee commodity volatility.',
      'This illustrative monograph demonstrates the full 12-chapter structure, quantitative charts, competitive diagnostics, unit economics frameworks, and downloadable PDF output produced by Folio Strategy.',
    ],
    pullQuote:
      '“Specialty brands rarely lose on roast quality; they stall when distribution economics fail to match the discipline applied inside the roastery.”',
    strategicMandates: [
      {
        title: 'Re-architect Subscription Onboarding & Retention',
        rationale:
          'Convert one-time web buyers into cadence-flexible subscribers via roast-quiz matching and SMS skip/swap controls, lowering 90-day churn below 14%.',
      },
      {
        title: 'Expand High-LTV Hospitality & Workplace Wholesale',
        rationale:
          'Target 45 boutique offices, design hotels, and specialty grocers within regional freight corridors to lift roastery capacity utilization and stabilize weekday demand.',
      },
      {
        title: 'Hedge Origin Volatility Through Tiered Portfolio Pricing',
        rationale:
          'Pair fixed-price flagship blends with limited-release micro-lot drops priced at premium margins, cushioning Arabica green-coffee input inflation.',
      },
    ],
    headlineMetrics: [
      {
        label: 'Addressable Specialty CAGR',
        value: '10.4%',
        context: 'North American specialty & craft segment',
        horizon: '2026–2030',
      },
      {
        label: 'Target Gross Margin',
        value: '61%',
        context: 'Blended DTC subscription & wholesale mix',
        horizon: 'Year 3',
      },
      {
        label: 'Target LTV : CAC Ratio',
        value: '4.2×',
        context: 'Driven by 11+ month subscription tenure',
        horizon: '18 Months',
      },
      {
        label: 'Year 3 Base Revenue',
        value: '$8.4M',
        context: 'Illustrative planning benchmark',
        horizon: 'FY 2029',
      },
    ],
  },
  knowledgeBaseAudit: {
    overview:
      'Based on a structural audit of the brand’s primary digital storefront and product catalog, Alder & Finch presents a cohesive visual identity anchored in single-origin provenance, roast-date freshness guarantees, and educational brew guides. Conversion friction primarily arises after initial interest—where subscription benefits, wholesale inquiry workflows, and multi-bag bundle economics remain under-merchandised.',
    valueProposition:
      'Small-batch, traceable single-origin and balanced flagship coffees roasted to order and shipped within 48 hours, paired with accessible brewing guidance for discerning home and hospitality drinkers.',
    targetMarket:
      'Urban and suburban specialty coffee households (ages 28–54, $100k+ HHI), design-forward cafes, boutique offices, and independent specialty grocers prioritizing ethical sourcing and reliable roast consistency.',
    revenueModel:
      'Hybrid tri-channel revenue: direct-to-consumer (DTC) e-commerce subscriptions, one-time seasonal releases & brewing gear, and recurring B2B wholesale bean supply contracts.',
    positioningStatement:
      'For quality-focused coffee drinkers and hospitality operators seeking consistent craft without pretension, Alder & Finch pairs direct-trade transparency with dependable roast-to-order fulfillment.',
    coreOfferings: [
      {
        name: 'Flagship Blend Subscriptions',
        description:
          'Balanced espresso and filter blends shipped bi-weekly or monthly with complimentary delivery thresholds and flexible cadence pausing.',
        audience: 'Daily home brewers & small studios',
      },
      {
        name: 'Seasonal Micro-Lot Releases',
        description:
          'Rotating small-lot single-origin coffees sourced from partner farms across Colombia, Ethiopia, and Guatemala with harvest notes.',
        audience: 'Enthusiast pour-over drinkers & gift buyers',
      },
      {
        name: 'Hospitality & Office Wholesale',
        description:
          '5 lb bulk bags, equipment calibration guidance, barista training workshops, and dedicated regional delivery schedules.',
        audience: 'Boutique hotels, offices, and independent cafes',
      },
      {
        name: 'Ready-to-Pour Cold Brew Concentrate',
        description:
          'Shelf-stable glass concentrate bottles designed for rapid home assembly and premium pantry merchandising.',
        audience: 'Convenience-seeking specialty subscribers',
      },
    ],
    digitalAudit: [
      {
        dimension: 'Brand Narrative & Trust',
        observation: 'Origin transparency, farm partner stories, and roast dates are communicated clearly on product pages.',
        strengthLevel: 'Strong',
        recommendation: 'Add concise annual impact metrics (prices paid vs. commodity benchmark) directly near subscription CTAs.',
      },
      {
        dimension: 'Subscription Conversion UX',
        observation: 'Default product view emphasizes single-bag purchases with subscription savings tucked below the fold.',
        strengthLevel: 'Opportunity',
        recommendation: 'Deploy a 3-question flavor finder quiz and highlight per-cup cost advantage against cafe purchases.',
      },
      {
        dimension: 'Wholesale Lead Capture',
        observation: 'B2B buyers encounter a generic contact form without sample-kit ordering or volume tier visibility.',
        strengthLevel: 'Opportunity',
        recommendation: 'Launch a dedicated wholesale portal offering a $25 credited tasting kit and rapid quote SLA.',
      },
      {
        dimension: 'Organic Search & Content',
        observation: 'Brewing guides attract high-intent readers but lack internal cross-links to matching grind sizes and beans.',
        strengthLevel: 'Developing',
        recommendation: 'Embed contextual roast pairings and structured FAQ schema across top 20 brewing guide pages.',
      },
    ],
  },
  marketAnalysis: {
    narrative:
      'The specialty coffee category consistently outpaces overall packaged food and beverage growth, propelled by premiumization, home-espresso hardware adoption, and corporate workplace hospitality upgrades. Simultaneously, elevated Arabica futures volatility and freight expenses reward disciplined roasters with direct-farm contracting and strong recurring revenue visibility.',
    cagrLabel: '10.4% projected CAGR (2026–2030)',
    geographyScope: 'North America (Primary) · Select Urban Regional Corridors',
    marketSizing: [
      {
        tier: 'TAM',
        label: 'North American Coffee Market',
        valueBillions: 108.0,
        displayValue: '$108.0B',
        rationale: 'Total retail, out-of-home cafe, workplace, and packaged coffee consumption across US and Canada.',
      },
      {
        tier: 'SAM',
        label: 'Specialty & Third-Wave Segment',
        valueBillions: 28.4,
        displayValue: '$28.4B',
        rationale: 'Whole-bean, traceable, premium ground, DTC subscription, and specialty hospitality supply.',
      },
      {
        tier: 'SOM',
        label: 'Regional DTC & Boutique Wholesale Target',
        valueBillions: 0.42,
        displayValue: '$420M',
        rationale: 'Accessible urban specialty households and regional independent hospitality accounts within core freight lanes.',
      },
    ],
    trends: [
      {
        title: 'Home Espresso & Precision Brewing Adoption',
        direction: 'Tailwind',
        impact: 'High',
        summary: 'Prosumer espresso machines and precision grinders have expanded household appetite for freshly roasted whole beans.',
        strategicImplication: 'Bundle grind-size presets, dial-in videos, and starter sample trios with flagship espresso subscriptions.',
      },
      {
        title: 'Green Coffee Commodity Volatility',
        direction: 'Headwind',
        impact: 'High',
        summary: 'Weather disruptions across Brazil and Vietnam continue to elevate Arabica spot prices and tighten exporter liquidity.',
        strategicImplication: 'Diversify sourcing origins, lock 6–12 month forward contracts for core blends, and introduce flexible micro-lot tiers.',
      },
      {
        title: 'Cold Coffee & Ready-to-Drink Shift',
        direction: 'Structural Shift',
        impact: 'Medium',
        summary: 'Younger cohorts consume over half of weekly servings iced or cold, expanding concentrate and multi-serve bottle demand.',
        strategicImplication: 'Use cold-brew concentrate as a summer retention add-on that lifts average order value by 18–24%.',
      },
      {
        title: 'Return-to-Office Hospitality Upgrades',
        direction: 'Tailwind',
        impact: 'Medium',
        summary: 'Design-led offices and coworking hubs are replacing pod systems with specialty bean-to-cup programs to support attendance.',
        strategicImplication: 'Package monthly turnkey bean + maintenance subscriptions specifically for 25–150 person studios.',
      },
    ],
  },
  competitiveLandscape: {
    narrative:
      'Alder & Finch competes across two overlapping arenas: scaled venture-backed DTC subscription marketplaces offering breadth, and beloved regional roasters commanding local loyalty. Winning share requires pairing national-grade digital retention convenience with the authentic editorial storytelling and roast consistency of a craft specialist.',
    axisXLabel: 'Scale & Commercial Breadth →',
    axisYLabel: 'Craft Provenance & Product Distinction →',
    competitors: [
      {
        name: 'Alder & Finch',
        category: 'Subject Brand',
        targetSegment: 'Discerning DTC & Regional Hospitality',
        pricingModel: '$19–$26 / 12 oz · Wholesale',
        differentiator: 'Roast-to-order freshness, calm editorial craft, flexible blend + micro-lot mix',
        vulnerability: 'Lower brand awareness outside core metro corridors',
        marketSharePct: 1.8,
        positionX: 44,
        positionY: 82,
        isSubject: true,
      },
      {
        name: 'Blue Bottle Coffee',
        category: 'National Specialty',
        targetSegment: 'Affluent urban consumers',
        pricingModel: '$20–$28 / 12 oz + cafes',
        differentiator: 'Global retail footprint and parent-company supply scale',
        vulnerability: 'Perceived shift away from independent craft identity',
        marketSharePct: 14.5,
        positionX: 84,
        positionY: 78,
      },
      {
        name: 'Trade Coffee',
        category: 'Subscription Marketplace',
        targetSegment: 'Variety-seeking online buyers',
        pricingModel: '$16–$24 / bag marketplace',
        differentiator: 'Algorithmic taste-quiz matching across 50+ roasters',
        vulnerability: 'Thin brand loyalty to any single underlying roaster',
        marketSharePct: 11.2,
        positionX: 78,
        positionY: 54,
      },
      {
        name: 'Verve / Counter Culture Tier',
        category: 'Scaled Regional Craft',
        targetSegment: 'Wholesale cafes & specialty grocery',
        pricingModel: '$18–$23 / 12 oz + deep B2B',
        differentiator: 'Mature wholesale training labs and nationwide grocery doors',
        vulnerability: 'Higher operational overhead and slower micro-lot curation',
        marketSharePct: 16.0,
        positionX: 68,
        positionY: 74,
      },
      {
        name: 'Specialty Grocery Private Label',
        category: 'Value Alternative',
        targetSegment: 'Price-sensitive grocery shoppers',
        pricingModel: '$10–$14 / 12 oz',
        differentiator: 'Convenience inside weekly basket and aggressive promotions',
        vulnerability: 'Staler roast dates and limited farm-level traceability',
        marketSharePct: 38.5,
        positionX: 88,
        positionY: 28,
      },
      {
        name: 'Independent Neighborhood Roasters',
        category: 'Fragmented Local',
        targetSegment: 'Hyper-local walk-in clientele',
        pricingModel: '$18–$25 / 12 oz',
        differentiator: 'Neighborhood community rapport and fresh cafe pours',
        vulnerability: 'Manual e-commerce, weak retention automation, freight limits',
        marketSharePct: 18.0,
        positionX: 22,
        positionY: 66,
      },
    ],
    portersForces: [
      {
        force: 'Threat of New Entrants',
        rating: 'Moderate',
        score: 3.1,
        explanation: 'Co-roasting lowers initial capital costs, yet establishing direct-trade supply consistency and profitable DTC acquisition remains difficult.',
      },
      {
        force: 'Bargaining Power of Buyers',
        rating: 'High',
        score: 4.0,
        explanation: 'Online shoppers face negligible switching costs unless retained through cadence convenience, flavor personalization, and trust.',
      },
      {
        force: 'Bargaining Power of Suppliers',
        rating: 'High',
        score: 3.8,
        explanation: 'Top-scoring traceable micro-lots are weather-constrained and competitively bid by European and North American specialty importers.',
      },
      {
        force: 'Threat of Substitutes',
        rating: 'Moderate',
        score: 2.9,
        explanation: 'Premium instant packets, matcha, and functional mushroom beverages compete for morning rituals, though espresso remains resilient.',
      },
      {
        force: 'Competitive Rivalry',
        rating: 'High',
        score: 4.2,
        explanation: 'Paid social CPM inflation forces roasters to compete on retention LTV and multi-channel wholesale economics rather than first-order margin.',
      },
    ],
    moatAssessment:
      'Defensibility compounds through three reinforcing assets: direct-origin farm relationships yielding consistent seasonal lots, high-tenure subscriber switching comfort (cadence, dial-in guides, taste history), and sticky hospitality wholesale accounts integrated into daily morning operations.',
  },
  customerProfile: {
    narrative:
      'Revenue concentration analysis underscores two high-value demand cohorts: design-conscious daily home brewers who evaluate per-cup value against $6.50 cafe drinks, and operational hospitality leads who prioritize reliability, roast consistency, and effortless reordering.',
    jobsToBeDone: [
      'Replace inconsistent grocery beans and expensive daily cafe runs with reliable morning quality at home.',
      'Discover seasonal single-origin stories without needing specialized barista expertise to brew well.',
      'Upgrade office or guest hospitality coffee service with predictable recurring billing and zero staff friction.',
    ],
    personas: [
      {
        name: 'Hannah Brooks',
        role: 'Design Director · Home Brewer',
        segment: 'DTC Core Subscriber',
        firmographics: 'Ages 31–44 · Urban metro · Household income $135k+',
        primaryPain: 'Inconsistent supermarket roast dates and decision fatigue when picking beans online.',
        buyingTrigger: 'Purchasing a new burr grinder or espresso setup, or comparing monthly cafe receipts.',
        keyObjection: '“Will bags pile up on my counter before I finish the last one?”',
        messagingHook: 'Freshly roasted Tuesday, poured Thursday — pause or swap in one text whenever your schedule shifts.',
      },
      {
        name: 'David Morales',
        role: 'Workplace Operations Manager',
        segment: 'Mid-Size Studio Wholesale',
        firmographics: '30–140 employees · Architecture, software, or advisory firms',
        primaryPain: 'Employees dislike stale pod coffee, while managing local deliveries manually consumes admin time.',
        buyingTrigger: 'Lease renewal, office refresh, or quarterly workplace satisfaction survey feedback.',
        keyObjection: '“Will equipment maintenance and supply reliability become my headache?”',
        messagingHook: 'Turnkey studio coffee service: scheduled 5 lb deliveries, dial-in calibration, and consolidated monthly invoicing.',
      },
      {
        name: 'Claire Takahashi',
        role: 'Specialty Buyer · Boutique Grocer & Hotel',
        segment: 'Retail & Hospitality Wholesale',
        firmographics: 'Independent markets (2–12 doors) & 40–180 room design hotels',
        primaryPain: 'Needs high-margin local craft brands with reliable shelf velocity and strong packaging presence.',
        buyingTrigger: 'Seasonal category reset or guest amenity refresh initiative.',
        keyObjection: '“Can you guarantee uninterrupted fill rates during Q4 peak travel?”',
        messagingHook: 'High-turn specialty shelf presence backed by locked blend harvests and guaranteed 48-hour regional restocking.',
      },
    ],
  },
  swot: {
    strengths: [
      {
        title: 'Direct-Trade Quality & Roast Consistency',
        detail: 'Transparent sourcing narratives and disciplined roast-to-order scheduling establish strong trust and product satisfaction.',
        action: 'Feature harvest transparency metrics prominently on checkout and wholesale pitch decks.',
      },
      {
        title: 'High-Affinity Editorial Brand Aesthetic',
        detail: 'Restrained visual identity positions the brand above discount grocery shelves and supports gifting velocity.',
        action: 'Expand Q4 curated tasting boxes and corporate gifting tiers.',
      },
      {
        title: 'Multi-Channel Revenue Balance',
        detail: 'Ability to serve both DTC subscriptions and recurring commercial wholesale insulates against single-channel volatility.',
        action: 'Reinvest DTC awareness spend into regional wholesale density.',
      },
    ],
    weaknesses: [
      {
        title: 'Sub-Optimal Subscription Onboarding',
        detail: 'Default storefront flows prioritize one-off transactions over recurring commitment and multi-bag bundles.',
        action: 'Redesign PDP buy-box with clear per-cup savings and skip-anytime guarantees.',
      },
      {
        title: 'Customer Acquisition Concentration',
        detail: 'Heavy dependence on paid social increases vulnerability to seasonal auction CPM surges.',
        action: 'Build organic brewing SEO clusters, referral gifting credits, and cafe-to-subscription QR inserts.',
      },
      {
        title: 'Green-Coffee Input Sensitivity',
        detail: 'Smaller purchasing volume limits hedging leverage compared with multinational conglomerates.',
        action: 'Secure forward contracts covering 65% of flagship blend demand 6–9 months ahead.',
      },
    ],
    opportunities: [
      {
        title: 'Regional Workplace Coffee Programs',
        detail: 'Hybrid studios actively upgrade coffee amenities to improve in-office experience and client hospitality.',
        action: 'Deploy outbound direct-mail tasting kits to 250 target regional studios over 6 months.',
      },
      {
        title: 'Cold Brew & Instant Micro-Lot Extensions',
        detail: 'Add-on ready-to-pour bottles lift order frequency and capture afternoon iced consumption occasions.',
        action: 'Launch summer subscriber add-on bundles with zero extra fulfillment box cost.',
      },
      {
        title: 'Corporate & Event Gifting',
        detail: 'Elevated tasting trios fit client appreciation programs with minimal incremental acquisition spend.',
        action: 'Open B2B gifting reservations by September each year.',
      },
    ],
    threats: [
      {
        title: 'Arabica Climate & Freight Inflation',
        detail: 'Sustained green-coffee price spikes can compress gross margins by 300–500 bps if unhedged.',
        action: 'Implement transparent biannual pricing reviews paired with value-preserving 2-bag bundle discounts.',
      },
      {
        title: 'Marketplace Aggregator Disintermediation',
        detail: 'Multi-roaster marketplaces spend heavily on paid search to intercept branded intent.',
        action: 'Offer exclusive roast drops and member-first releases solely through direct channels.',
      },
      {
        title: 'Subscription Fatigue',
        detail: 'Budget-conscious households prune rigid monthly plans lacking effortless pause flexibility.',
        action: 'Introduce predictive SMS restock prompts before every billing charge.',
      },
    ],
  },
  growthStrategy: {
    narrative:
      'Rather than pursuing unfocused national advertising, the optimal growth thesis sequences compounding retention mechanics first, then pairs high-density regional wholesale acquisition with high-margin add-on product extensions.',
    initiatives: [
      {
        rank: 1,
        title: 'Subscription-First PDP & Flavor Quiz Overhaul',
        channel: 'DTC Conversion & Lifecycle',
        impactScore: 94,
        effort: 'Medium',
        horizon: 'Days 1–60',
        primaryKpi: 'Subscription attach rate & 90-day retention',
        expectedLift: '+28% subscriber attach rate',
        steps: [
          'Launch a 3-step Roast & Method Finder routing new visitors directly to a tailored starter duo.',
          'Add clear per-cup savings comparison ($0.95/cup vs. $6.25 cafe pour) and one-click SMS skip controls.',
          'Trigger post-purchase brew calibration email sequences at Day 3, Day 7, and Day 14.',
        ],
      },
      {
        rank: 2,
        title: 'Regional Workplace & Boutique Hotel Outbound Engine',
        channel: 'B2B Wholesale',
        impactScore: 89,
        effort: 'Medium',
        horizon: 'Days 31–180',
        primaryKpi: 'New recurring wholesale accounts & monthly lb volume',
        expectedLift: '+35 net recurring accounts in 12 months',
        steps: [
          'Compile 300 target design studios, wealth advisory offices, and boutique hotels within 150-mile freight radius.',
          'Ship curated $18 cost tasting kits with a personalized note and 30-day introductory supply offer.',
          'Provide complimentary brew-bar dialing session upon signing a 12-month supply agreement.',
        ],
      },
      {
        rank: 3,
        title: 'High-Intent Brewing Guide SEO & Cross-Sell Engine',
        channel: 'Organic Search & Content',
        impactScore: 76,
        effort: 'Low',
        horizon: 'Days 1–120',
        primaryKpi: 'Organic revenue & assisted conversions',
        expectedLift: '+45% organic first-time buyer sessions',
        steps: [
          'Upgrade top 25 pour-over, AeroPress, and espresso troubleshooting guides with interactive ratio tables.',
          'Embed direct “Shop this roast” cards matching recommended extraction profiles.',
          'Capture reader emails via a downloadable single-page Brew Ratio Reference Sheet.',
        ],
      },
      {
        rank: 4,
        title: 'Cold-Brew Concentrate & 2-Bag Bundle AOV Expansion',
        channel: 'Merchandising & Retention',
        impactScore: 82,
        effort: 'Medium',
        horizon: 'Q2–Q3',
        primaryKpi: 'Average Order Value (AOV) & shipping ratio',
        expectedLift: '+19% AOV with lower parcel freight %',
        steps: [
          'Incentivize 2-bag bi-weekly shipments with complimentary shipping to improve box economics.',
          'Introduce one-click concentrate add-ons inside pre-shipment SMS renewal reminders.',
          'Promote Q2 iced tasting flights across existing email cohorts.',
        ],
      },
      {
        rank: 5,
        title: 'Corporate Gifting & Seasonal Collector Drops',
        channel: 'Partnerships & Seasonal',
        impactScore: 71,
        effort: 'Low',
        horizon: 'Q3–Q4',
        primaryKpi: 'Q4 incremental gross profit dollars',
        expectedLift: '+$420k incremental seasonal revenue',
        steps: [
          'Design a minimalist 3-tin archival tasting box suitable for executive client gifting.',
          'Pre-sell bulk allocations to existing wholesale accounts and studio founders in September.',
          'Include a first-bag subscription credit card inside every gifted tin.',
        ],
      },
    ],
    pricingRecommendations: [
      {
        tierName: 'Daily Ritual (Flagship 2-Bag Plan)',
        targetBuyer: 'Home espresso & daily drip households',
        suggestedPrice: '$34 / shipment',
        valueMetric: '2 × 12 oz bags · free shipping',
        rationale: 'Anchors higher AOV while lowering shipping expense as a share of revenue by ~6 percentage points.',
      },
      {
        tierName: 'Explorer Micro-Lot Series',
        targetBuyer: 'Single-origin enthusiasts & gift recipients',
        suggestedPrice: '$26 / 10 oz tin',
        valueMetric: 'Limited harvest allocation',
        rationale: 'Preserves 66%+ gross margin and buffers commodity exposure on flagship blends.',
      },
      {
        tierName: 'Studio & Hospitality Program',
        targetBuyer: '25–150 person offices & boutique hotels',
        suggestedPrice: '$14.50 / lb (50 lb+ min)',
        valueMetric: 'Monthly recurring lb commitment',
        rationale: 'Balances attractive commercial volume pricing with predictable weekday roasting utilization.',
      },
    ],
  },
  financialFramework: {
    narrative:
      'The illustrative three-year financial model reflects a disciplined transition from transactional DTC growth toward balanced recurring subscription and wholesale cash flow. Revenue expansion assumes steady improvement in customer retention and moderate regional wholesale penetration rather than speculative hyper-growth spending.',
    disclaimer:
      'Illustrative planning benchmarks derived from public specialty-coffee category economics. Not audited financial statements or guaranteed outcomes.',
    currencyLabel: 'USD',
    unitLabel: 'Millions',
    projections: [
      {
        year: 'FY 2027',
        conservativeM: 2.9,
        baseM: 3.6,
        upsideM: 4.4,
        grossMarginPct: 54,
        operatingMarginPct: 7,
        customerCountLabel: '6.8k subs · 28 B2B',
      },
      {
        year: 'FY 2028',
        conservativeM: 4.2,
        baseM: 5.7,
        upsideM: 7.3,
        grossMarginPct: 58,
        operatingMarginPct: 12,
        customerCountLabel: '10.9k subs · 52 B2B',
      },
      {
        year: 'FY 2029',
        conservativeM: 5.9,
        baseM: 8.4,
        upsideM: 11.2,
        grossMarginPct: 61,
        operatingMarginPct: 16,
        customerCountLabel: '15.8k subs · 84 B2B',
      },
    ],
    unitEconomics: [
      {
        metric: 'Blended Gross Margin',
        currentEstimate: '52%',
        targetBenchmark: '61%',
        lever: '2-bag bundle shipping efficiency + forward green-coffee contracts',
      },
      {
        metric: 'DTC Customer Acquisition Cost (CAC)',
        currentEstimate: '$62',
        targetBenchmark: '$48',
        lever: 'Organic brew guide SEO + subscriber referral credits',
      },
      {
        metric: '18-Month Subscriber LTV',
        currentEstimate: '$188',
        targetBenchmark: '$245',
        lever: 'Flexible SMS cadence + cold-brew concentrate add-ons',
      },
      {
        metric: 'CAC Payback Period',
        currentEstimate: '6.4 mo',
        targetBenchmark: '3.9 mo',
        lever: 'Higher day-one AOV through starter duo kits',
      },
      {
        metric: 'Wholesale Account Net Retention',
        currentEstimate: '104%',
        targetBenchmark: '115%',
        lever: 'Expanding seasonal pour-over & concentrate SKU adoption per door',
      },
    ],
  },
  roadmap: {
    narrative:
      'Execution is sequenced to capture near-term retention efficiency in the first 90 days before committing working capital to broader wholesale outreach and seasonal inventory expansion.',
    milestones: [
      {
        phase: '01. Foundation',
        timeframe: 'Days 1–30',
        initiative: 'Subscription PDP Redesign & Cost Audit',
        owner: 'Growth & Ops',
        deliverable: 'Updated buy-box, SMS skip flow, forward blend purchasing quote',
        successCriteria: '+12% initial checkout conversion lift on recurring plans',
      },
      {
        phase: '02. Validation',
        timeframe: 'Days 31–60',
        initiative: 'Roast Finder Quiz & Wholesale Sample Kit',
        owner: 'Product & Sales',
        deliverable: 'Live 3-step quiz + dedicated B2B portal with sample kit ordering',
        successCriteria: '1,200+ quiz completions; 25 qualified B2B sample requests',
      },
      {
        phase: '03. Demand',
        timeframe: 'Days 61–90',
        initiative: 'First Outbound Studio Cohort & SEO Refresh',
        owner: 'Sales & Content',
        deliverable: '100 target tasting kits dispatched; top 15 brew guides refreshed',
        successCriteria: '10 new recurring studio accounts signed; +20% organic CTR',
      },
      {
        phase: '04. Expansion',
        timeframe: 'Months 4–6',
        initiative: 'Cold-Brew Add-On Launch & Bundle Rollout',
        owner: 'Roastery & Lifecycle',
        deliverable: 'Concentrate SKU available inside subscriber SMS add-on queue',
        successCriteria: '18%+ of active subscribers add bottle during peak quarter',
      },
      {
        phase: '05. Scale',
        timeframe: 'Months 7–9',
        initiative: 'Corporate Gifting Pre-Sale Campaign',
        owner: 'Brand & Partnerships',
        deliverable: '3-tin archival gift box collateral and B2B order form',
        successCriteria: '$200k+ pre-booked Q4 corporate gifting pipeline',
      },
      {
        phase: '06. Consolidation',
        timeframe: 'Months 10–12',
        initiative: 'Annual Sourcing & Pricing Architecture Review',
        owner: 'Executive & Finance',
        deliverable: 'FY 2028 green-coffee hedges & wholesale capacity plan',
        successCriteria: 'Gross margin sustained ≥ 58% across trailing two quarters',
      },
    ],
  },
  riskRegister: {
    narrative:
      'Proactive risk monitoring protects operating margin during commodity swings and prevents over-investment in underperforming acquisition channels.',
    risks: [
      {
        category: 'Supply Chain',
        risk: 'Arabica Spot Price Spike (>25%)',
        likelihood: 'High',
        severity: 'High',
        earlyIndicator: 'ICE Coffee C futures sustained above historical 90th percentile',
        mitigation: 'Lock 65% of flagship blend needs via staggered 6–12 month forward contracts and maintain multi-origin blending agility.',
      },
      {
        category: 'Marketing',
        risk: 'Paid Social CAC Inflation',
        likelihood: 'High',
        severity: 'Medium',
        earlyIndicator: 'Blended first-order payback exceeding 7 months for 2 consecutive weeks',
        mitigation: 'Reallocate marginal spend to B2B outbound kits, referral credits, and organic search education.',
      },
      {
        category: 'Retention',
        risk: 'Subscriber Skip & Churn Creep',
        likelihood: 'Medium',
        severity: 'High',
        earlyIndicator: 'Month-3 cohort retention dropping below 72%',
        mitigation: 'Audit flavor matching accuracy, add zero-friction 1-click SMS snooze, and survey cancellations automatically.',
      },
      {
        category: 'Operations',
        risk: 'Wholesale Fulfillment Bottlenecks',
        likelihood: 'Medium',
        severity: 'Medium',
        earlyIndicator: 'On-time wholesale dispatch slipping below 97%',
        mitigation: 'Introduce dedicated Tuesday/Thursday commercial roast batches separated from DTC fulfillment lines.',
      },
      {
        category: 'Competitive',
        risk: 'Aggressive Grocery Discounting',
        likelihood: 'Medium',
        severity: 'Low',
        earlyIndicator: 'National specialty peers running >20% multi-quarter supermarket promos',
        mitigation: 'Defend pricing integrity through roast-date freshness, farm traceability, and exclusive subscriber micro-lots.',
      },
      {
        category: 'Financial',
        risk: 'Working Capital Strain from Inventory',
        likelihood: 'Low',
        severity: 'High',
        earlyIndicator: 'Cash conversion cycle extending past 65 days',
        mitigation: 'Negotiate 45-day importer financing terms aligned with recurring monthly wholesale receivables.',
      },
    ],
  },
  governanceOkrs: {
    narrative:
      'Quarterly operating reviews anchor leadership alignment around measurable retention, margin, and wholesale density metrics rather than vanity top-of-funnel traffic.',
    objectives: [
      {
        objective: 'Build a Resilient, High-Retention DTC Subscription Base',
        owner: 'Head of Growth',
        keyResults: [
          { kr: 'Increase new buyer subscription attach rate from baseline', target: '≥ 42%', cadence: 'Weekly' },
          { kr: 'Reduce trailing 90-day subscriber churn rate', target: '≤ 14%', cadence: 'Monthly' },
          { kr: 'Lift average recurring shipment value via 2-bag bundles', target: '$34.00+', cadence: 'Monthly' },
        ],
      },
      {
        objective: 'Establish Regional Hospitality Wholesale Density',
        owner: 'Wholesale Director',
        keyResults: [
          { kr: 'Onboard net-new recurring studio & hotel accounts', target: '35 accounts', cadence: 'Quarterly' },
          { kr: 'Maintain on-time, in-full commercial delivery rate', target: '≥ 98.5%', cadence: 'Weekly' },
          { kr: 'Achieve net wholesale account revenue retention', target: '≥ 112%', cadence: 'Quarterly' },
        ],
      },
      {
        objective: 'Safeguard Gross Margin & Capital Efficiency',
        owner: 'Finance & Operations Lead',
        keyResults: [
          { kr: 'Expand blended gross margin via forward hedging & parcel density', target: '≥ 58%', cadence: 'Monthly' },
          { kr: 'Shorten blended DTC CAC payback period', target: '≤ 4.2 months', cadence: 'Monthly' },
          { kr: 'Maintain cash conversion cycle discipline', target: '≤ 48 days', cadence: 'Quarterly' },
        ],
      },
    ],
  },
  sources: [
    {
      id: 'S1',
      title: 'Alder & Finch Roasters — Official Knowledge Base (Sample)',
      url: 'https://alderfinchcoffee.example/',
      domain: 'alderfinchcoffee.example',
      category: 'Primary Site',
      snippet: 'Representative specialty coffee storefront catalog, blend architecture, and origin disclosures.',
    },
    {
      id: 'S2',
      title: 'National Coffee Association — Coffee Data Trends Report',
      url: 'https://www.ncausa.org/Research-Trends/Market-Research/NCDT',
      domain: 'ncausa.org',
      category: 'Market Data',
      snippet: 'Industry benchmarks tracking daily specialty coffee consumption and home preparation adoption.',
    },
    {
      id: 'S3',
      title: 'Specialty Coffee Association — Value Chain & Economics',
      url: 'https://sca.coffee/research',
      domain: 'sca.coffee',
      category: 'Industry Analysis',
      snippet: 'Specialty category definitions, roasting cost structures, and direct-trade sourcing dynamics.',
    },
    {
      id: 'S4',
      title: 'Grand View Research — Specialty Coffee Market Analysis',
      url: 'https://www.grandviewresearch.com/industry-analysis/specialty-coffee-market',
      domain: 'grandviewresearch.com',
      category: 'Market Data',
      snippet: 'North American market sizing, CAGR growth projections, and channel distribution trends.',
    },
    {
      id: 'S5',
      title: 'Blue Bottle Coffee — Direct Retail & Subscription Model',
      url: 'https://bluebottlecoffee.com/',
      domain: 'bluebottlecoffee.com',
      category: 'Competitor',
      snippet: 'Public pricing tiers, subscription cadence options, and multi-channel retail positioning.',
    },
    {
      id: 'S6',
      title: 'Trade Coffee — Multi-Roaster Marketplace Overview',
      url: 'https://www.drinktrade.com/',
      domain: 'drinktrade.com',
      category: 'Competitor',
      snippet: 'Algorithmic flavor quiz onboarding and subscription bundling comparison.',
    },
  ],
};
