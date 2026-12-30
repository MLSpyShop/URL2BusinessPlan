import type { BusinessPlanReport } from '../types/report';
import { countReportWords, escapeHtml, estimateReportPages } from './reportParser';
import { sanitizeExternalHref } from './validation';

function buildMarketSizingSvg(report: BusinessPlanReport): string {
  const items = report.marketAnalysis.marketSizing;
  if (!items.length) return '';
  const maxVal = Math.max(...items.map((i) => i.valueBillions), 1);
  const rows = items
    .map((item, idx) => {
      const y = 30 + idx * 54;
      const pct = Math.max(8, (item.valueBillions / maxVal) * 100);
      const barWidth = (pct / 100) * 400;
      const colors = ['#1B3B6F', '#4A6FA5', '#8B6A3E'];
      return `
        <g>
          <text x="0" y="${y + 14}" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="500" fill="#181615">${escapeHtml(item.tier)}</text>
          <text x="52" y="${y + 14}" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" fill="#4B4640">${escapeHtml(item.label.slice(0, 34))}</text>
          <rect x="240" y="${y}" width="400" height="22" fill="#EDE9E0" rx="2" />
          <rect x="240" y="${y}" width="${barWidth.toFixed(1)}" height="22" fill="${colors[idx % colors.length]}" rx="2" />
          <text x="652" y="${y + 15}" font-family="IBM Plex Mono, monospace" font-size="11.5" font-weight="500" fill="#181615">${escapeHtml(item.displayValue)}</text>
        </g>`;
    })
    .join('');

  return `<svg viewBox="0 0 760 ${44 + items.length * 54}" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Market sizing chart">${rows}</svg>`;
}

function buildRevenueChartSvg(report: BusinessPlanReport): string {
  const rows = report.financialFramework.projections;
  if (!rows.length) return '';
  const maxVal = Math.max(...rows.map((r) => Math.max(r.conservativeM, r.baseM, r.upsideM)), 1);
  const height = 220;
  const baseLine = 185;
  const chartH = 140;
  const slotW = 560 / Math.max(rows.length, 1);

  const bars = rows
    .map((r, i) => {
      const gx = 90 + i * slotW;
      const bw = Math.min(34, slotW * 0.24);
      const hCons = (r.conservativeM / maxVal) * chartH;
      const hBase = (r.baseM / maxVal) * chartH;
      const hUp = (r.upsideM / maxVal) * chartH;
      return `
        <g>
          <rect x="${gx}" y="${baseLine - hCons}" width="${bw}" height="${hCons}" fill="#C7C0B3" rx="1" />
          <rect x="${gx + bw + 4}" y="${baseLine - hBase}" width="${bw}" height="${hBase}" fill="#1B3B6F" rx="1" />
          <rect x="${gx + (bw + 4) * 2}" y="${baseLine - hUp}" width="${bw}" height="${hUp}" fill="#8B6A3E" rx="1" />
          <text x="${gx + bw + 4 + bw / 2}" y="${baseLine - hBase - 6}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#1B3B6F">${r.baseM.toFixed(1)}</text>
          <text x="${gx + (bw * 3 + 8) / 2}" y="${baseLine + 18}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" fill="#181615">${escapeHtml(r.year)}</text>
        </g>`;
    })
    .join('');

  return `<svg viewBox="0 0 700 ${height}" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Revenue scenario projections">
    <line x1="70" y1="${baseLine}" x2="660" y2="${baseLine}" stroke="#D8D1C5" stroke-width="1" />
    <line x1="70" y1="${baseLine - chartH / 2}" x2="660" y2="${baseLine - chartH / 2}" stroke="#EDE9E0" stroke-width="1" stroke-dasharray="3 3" />
    <line x1="70" y1="${baseLine - chartH}" x2="660" y2="${baseLine - chartH}" stroke="#EDE9E0" stroke-width="1" stroke-dasharray="3 3" />
    <text x="60" y="${baseLine + 4}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#6B655D">0</text>
    <text x="60" y="${baseLine - chartH / 2 + 4}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#6B655D">${(maxVal / 2).toFixed(1)}</text>
    <text x="60" y="${baseLine - chartH + 4}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#6B655D">${maxVal.toFixed(1)}</text>
    ${bars}
    <g transform="translate(90, 14)">
      <rect width="10" height="10" fill="#C7C0B3" /><text x="15" y="9" font-size="10.5" fill="#4B4640">Conservative</text>
      <rect x="105" width="10" height="10" fill="#1B3B6F" /><text x="120" y="9" font-size="10.5" fill="#4B4640">Base Case</text>
      <rect x="195" width="10" height="10" fill="#8B6A3E" /><text x="210" y="9" font-size="10.5" fill="#4B4640">Upside</text>
    </g>
  </svg>`;
}

export function generateStandaloneHtmlReport(report: BusinessPlanReport): string {
  const words = countReportWords(report);
  const pages = estimateReportPages(report);
  const dateFormatted = new Date(report.generatedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const renderLinks = report.sources
    .map((src) => {
      const href = sanitizeExternalHref(src.url);
      if (!href) return '';
      return `<li><strong>${escapeHtml(src.id)}</strong> · ${escapeHtml(src.title)} (${escapeHtml(src.category)}) — <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(href)}</a></li>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(report.reportTitle)}</title>
<style>
  @page { size: letter; margin: 0.65in 0.7in; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #F8F6F1;
    color: #181615;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Plus Jakarta Sans", sans-serif;
    line-height: 1.65;
    font-size: 13.5px;
  }
  .page {
    max-width: 860px;
    margin: 24px auto;
    background: #FFFFFF;
    padding: 56px 64px;
    border: 1px solid #DDD7CB;
  }
  .eyebrow {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    letter-spacing: 0.08em;
    color: #6B655D;
    margin-bottom: 14px;
  }
  h1, h2, h3 {
    font-family: Georgia, "Times New Roman", serif;
    font-weight: 500;
    color: #181615;
    margin: 0;
  }
  h1 { font-size: 40px; line-height: 1.12; margin-bottom: 16px; }
  h2 { font-size: 26px; line-height: 1.2; padding-bottom: 10px; border-bottom: 1px solid #D8D1C5; margin: 36px 0 18px; }
  h3 { font-size: 17px; margin: 20px 0 8px; }
  p { margin: 0 0 14px; color: #36322D; }
  .subtitle { font-size: 17px; color: #4B4640; max-width: 640px; margin-bottom: 32px; }
  .cover-meta {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px 32px;
    border-top: 1px solid #181615;
    border-bottom: 1px solid #D8D1C5;
    padding: 20px 0;
    margin-top: 40px;
  }
  .cover-meta dt { font-family: ui-monospace, monospace; font-size: 10.5px; color: #6B655D; }
  .cover-meta dd { margin: 4px 0 0; font-size: 13.5px; font-weight: 500; }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    padding: 20px 0;
    border-top: 1px solid #D8D1C5;
    border-bottom: 1px solid #D8D1C5;
    margin: 22px 0;
  }
  .kpi-value { font-family: Georgia, serif; font-size: 28px; color: #1B3B6F; }
  .kpi-label { font-size: 12px; font-weight: 600; color: #181615; }
  .kpi-ctx { font-size: 11.5px; color: #6B655D; }
  .quote {
    font-family: Georgia, serif;
    font-style: italic;
    font-size: 19px;
    line-height: 1.45;
    padding: 18px 0;
    margin: 24px 0;
    border-top: 1px solid #D8D1C5;
    border-bottom: 1px solid #D8D1C5;
    color: #181615;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 18px 0 26px;
    font-size: 12px;
  }
  th, td {
    text-align: left;
    padding: 9px 10px;
    border-bottom: 1px solid #E6E1D7;
    vertical-align: top;
  }
  th {
    font-family: ui-monospace, monospace;
    font-size: 10.5px;
    font-weight: 500;
    color: #4B4640;
    border-bottom: 1px solid #181615;
    background: #FAF8F4;
  }
  .num { font-family: ui-monospace, monospace; font-variant-numeric: tabular-nums; }
  .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; margin: 16px 0; }
  .box { padding: 16px 18px; border: 1px solid #E6E1D7; background: #FCFBFA; }
  ul.clean { margin: 8px 0 0; padding-left: 18px; }
  ul.clean li { margin-bottom: 6px; }
  .sources { font-size: 12px; padding-left: 18px; }
  .sources li { margin-bottom: 8px; word-break: break-word; }
  a { color: #1B3B6F; }
  .print-btn {
    position: fixed;
    top: 16px;
    right: 16px;
    background: #1B3B6F;
    color: #FFFFFF;
    border: none;
    padding: 10px 18px;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
  }
  @media print {
    body { background: #FFFFFF; }
    .page { border: none; margin: 0; padding: 0; max-width: none; }
    .print-btn { display: none; }
    .break-before { page-break-before: always; break-before: page; }
    .avoid-break { page-break-inside: avoid; break-inside: avoid; }
  }
</style>
</head>
<body>
<button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
<main class="page">
  <section class="avoid-break">
    <div class="eyebrow">Folio Strategy · ${escapeHtml(report.referenceCode)} · ${escapeHtml(dateFormatted)}</div>
    <h1>${escapeHtml(report.reportTitle)}</h1>
    <p class="subtitle">${escapeHtml(report.reportSubtitle)}</p>
    <dl class="cover-meta">
      <div><dt>Prepared For</dt><dd>${escapeHtml(report.preparedFor)}</dd></div>
      <div><dt>Official Knowledge Base</dt><dd>${escapeHtml(report.businessUrl)}</dd></div>
      <div><dt>Scope & Depth</dt><dd>~${words.toLocaleString()} words · Est. ${pages} pages · ${report.sources.length} cited sources</dd></div>
      <div><dt>Geography</dt><dd>${escapeHtml(report.marketAnalysis.geographyScope)}</dd></div>
    </dl>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 01</div>
    <h2>Executive Summary & Strategic Thesis</h2>
    <p>${escapeHtml(report.executiveSummary.leadParagraph)}</p>
    ${report.executiveSummary.narrativeParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
    <div class="kpi-grid">
      ${report.executiveSummary.headlineMetrics
        .map(
          (m) => `<div class="avoid-break">
            <div class="kpi-value">${escapeHtml(m.value)}</div>
            <div class="kpi-label">${escapeHtml(m.label)}</div>
            <div class="kpi-ctx">${escapeHtml(m.context)}${m.horizon ? ` · ${escapeHtml(m.horizon)}` : ''}</div>
          </div>`,
        )
        .join('')}
    </div>
    ${report.executiveSummary.pullQuote ? `<div class="quote">${escapeHtml(report.executiveSummary.pullQuote)}</div>` : ''}
    <h3>Core Strategic Mandates</h3>
    <ol>${report.executiveSummary.strategicMandates.map((m) => `<li><strong>${escapeHtml(m.title)}:</strong> ${escapeHtml(m.rationale)}</li>`).join('')}</ol>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 02</div>
    <h2>Official Knowledge Base Audit</h2>
    <p>${escapeHtml(report.knowledgeBaseAudit.overview)}</p>
    <div class="grid-2 avoid-break">
      <div class="box"><h3>Value Proposition</h3><p>${escapeHtml(report.knowledgeBaseAudit.valueProposition)}</p></div>
      <div class="box"><h3>Target Market</h3><p>${escapeHtml(report.knowledgeBaseAudit.targetMarket)}</p></div>
      <div class="box"><h3>Revenue Model</h3><p>${escapeHtml(report.knowledgeBaseAudit.revenueModel)}</p></div>
      <div class="box"><h3>Positioning Statement</h3><p>${escapeHtml(report.knowledgeBaseAudit.positioningStatement)}</p></div>
    </div>
    <h3>Core Offerings Portfolio</h3>
    <table><thead><tr><th>Offering</th><th>Description</th><th>Primary Audience</th></tr></thead><tbody>
      ${report.knowledgeBaseAudit.coreOfferings.map((o) => `<tr><td><strong>${escapeHtml(o.name)}</strong></td><td>${escapeHtml(o.description)}</td><td>${escapeHtml(o.audience)}</td></tr>`).join('')}
    </tbody></table>
    <h3>Digital & Messaging Diagnostic</h3>
    <table><thead><tr><th>Dimension</th><th>Assessment</th><th>Observation</th><th>Recommendation</th></tr></thead><tbody>
      ${report.knowledgeBaseAudit.digitalAudit.map((d) => `<tr><td><strong>${escapeHtml(d.dimension)}</strong></td><td>${escapeHtml(d.strengthLevel)}</td><td>${escapeHtml(d.observation)}</td><td>${escapeHtml(d.recommendation)}</td></tr>`).join('')}
    </tbody></table>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 03</div>
    <h2>Market Architecture & Macro Dynamics</h2>
    <p>${escapeHtml(report.marketAnalysis.narrative)}</p>
    <p><strong>Growth Outlook:</strong> ${escapeHtml(report.marketAnalysis.cagrLabel)} · <strong>Scope:</strong> ${escapeHtml(report.marketAnalysis.geographyScope)}</p>
    <div class="avoid-break">${buildMarketSizingSvg(report)}</div>
    <table><thead><tr><th>Tier</th><th>Segment</th><th>Size</th><th>Methodology & Rationale</th></tr></thead><tbody>
      ${report.marketAnalysis.marketSizing.map((s) => `<tr><td class="num"><strong>${escapeHtml(s.tier)}</strong></td><td>${escapeHtml(s.label)}</td><td class="num">${escapeHtml(s.displayValue)}</td><td>${escapeHtml(s.rationale)}</td></tr>`).join('')}
    </tbody></table>
    <h3>Structural Trends</h3>
    ${report.marketAnalysis.trends.map((t) => `<div class="box avoid-break" style="margin-bottom:12px;"><h3>${escapeHtml(t.title)} — ${escapeHtml(t.direction)} (${escapeHtml(t.impact)} Impact)</h3><p>${escapeHtml(t.summary)}</p><p><strong>Implication:</strong> ${escapeHtml(t.strategicImplication)}</p></div>`).join('')}
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 04</div>
    <h2>Competitive Landscape & Positioning</h2>
    <p>${escapeHtml(report.competitiveLandscape.narrative)}</p>
    <table><thead><tr><th>Player</th><th>Segment</th><th>Pricing</th><th>Differentiator</th><th>Vulnerability</th><th class="num">Share %</th></tr></thead><tbody>
      ${report.competitiveLandscape.competitors.map((c) => `<tr><td><strong>${escapeHtml(c.name)}${c.isSubject ? ' (Subject)' : ''}</strong></td><td>${escapeHtml(c.targetSegment)}</td><td>${escapeHtml(c.pricingModel)}</td><td>${escapeHtml(c.differentiator)}</td><td>${escapeHtml(c.vulnerability)}</td><td class="num">${c.marketSharePct.toFixed(1)}%</td></tr>`).join('')}
    </tbody></table>
    <h3>Porter's Five Forces Diagnostic</h3>
    <table><thead><tr><th>Force</th><th>Pressure</th><th class="num">Score / 5</th><th>Analysis</th></tr></thead><tbody>
      ${report.competitiveLandscape.portersForces.map((f) => `<tr><td><strong>${escapeHtml(f.force)}</strong></td><td>${escapeHtml(f.rating)}</td><td class="num">${f.score.toFixed(1)}</td><td>${escapeHtml(f.explanation)}</td></tr>`).join('')}
    </tbody></table>
    <p><strong>Defensibility & Moat Assessment:</strong> ${escapeHtml(report.competitiveLandscape.moatAssessment)}</p>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 05</div>
    <h2>Ideal Customer Profile & Demand Dynamics</h2>
    <p>${escapeHtml(report.customerProfile.narrative)}</p>
    <h3>Core Jobs-To-Be-Done</h3>
    <ul class="clean">${report.customerProfile.jobsToBeDone.map((j) => `<li>${escapeHtml(j)}</li>`).join('')}</ul>
    <div style="margin-top:18px;">
      ${report.customerProfile.personas
        .map(
          (p) => `<div class="box avoid-break" style="margin-bottom:14px;">
            <h3>${escapeHtml(p.name)} · ${escapeHtml(p.role)}</h3>
            <p><strong>Segment:</strong> ${escapeHtml(p.segment)} · ${escapeHtml(p.firmographics)}</p>
            <p><strong>Primary Pain:</strong> ${escapeHtml(p.primaryPain)}</p>
            <p><strong>Buying Trigger:</strong> ${escapeHtml(p.buyingTrigger)}</p>
            <p><strong>Key Objection:</strong> ${escapeHtml(p.keyObjection)}</p>
            <p><strong>Messaging Hook:</strong> <em>${escapeHtml(p.messagingHook)}</em></p>
          </div>`,
        )
        .join('')}
    </div>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 06</div>
    <h2>SWOT & Strategic Leverage Synthesis</h2>
    <div class="grid-2">
      <div class="box"><h3>Strengths</h3><ul class="clean">${report.swot.strengths.map((i) => `<li><strong>${escapeHtml(i.title)}:</strong> ${escapeHtml(i.detail)}</li>`).join('')}</ul></div>
      <div class="box"><h3>Weaknesses</h3><ul class="clean">${report.swot.weaknesses.map((i) => `<li><strong>${escapeHtml(i.title)}:</strong> ${escapeHtml(i.detail)}</li>`).join('')}</ul></div>
      <div class="box"><h3>Opportunities</h3><ul class="clean">${report.swot.opportunities.map((i) => `<li><strong>${escapeHtml(i.title)}:</strong> ${escapeHtml(i.detail)}</li>`).join('')}</ul></div>
      <div class="box"><h3>Threats</h3><ul class="clean">${report.swot.threats.map((i) => `<li><strong>${escapeHtml(i.title)}:</strong> ${escapeHtml(i.detail)}</li>`).join('')}</ul></div>
    </div>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 07</div>
    <h2>Growth Strategy & Go-To-Market Playbook</h2>
    <p>${escapeHtml(report.growthStrategy.narrative)}</p>
    ${report.growthStrategy.initiatives
      .map(
        (init) => `<div class="box avoid-break" style="margin-bottom:14px;">
          <h3>${init.rank}. ${escapeHtml(init.title)}</h3>
          <p><strong>Channel:</strong> ${escapeHtml(init.channel)} · <strong>Effort:</strong> ${escapeHtml(init.effort)} · <strong>Horizon:</strong> ${escapeHtml(init.horizon)} · <strong>Expected Lift:</strong> ${escapeHtml(init.expectedLift)}</p>
          <p><strong>Primary KPI:</strong> ${escapeHtml(init.primaryKpi)}</p>
          <ul class="clean">${init.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
        </div>`,
      )
      .join('')}
    <h3>Pricing & Packaging Architecture</h3>
    <table><thead><tr><th>Tier</th><th>Target Buyer</th><th>Suggested Price</th><th>Value Metric</th><th>Rationale</th></tr></thead><tbody>
      ${report.growthStrategy.pricingRecommendations.map((p) => `<tr><td><strong>${escapeHtml(p.tierName)}</strong></td><td>${escapeHtml(p.targetBuyer)}</td><td class="num">${escapeHtml(p.suggestedPrice)}</td><td>${escapeHtml(p.valueMetric)}</td><td>${escapeHtml(p.rationale)}</td></tr>`).join('')}
    </tbody></table>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 08</div>
    <h2>Three-Year Financial & Unit Economics Framework</h2>
    <p>${escapeHtml(report.financialFramework.narrative)}</p>
    <div class="avoid-break">${buildRevenueChartSvg(report)}</div>
    <table><thead><tr><th>Year</th><th class="num">Conservative (${escapeHtml(report.financialFramework.currencyLabel)} ${escapeHtml(report.financialFramework.unitLabel)})</th><th class="num">Base Case</th><th class="num">Upside</th><th class="num">Gross Margin</th><th class="num">Operating Margin</th><th>Scale</th></tr></thead><tbody>
      ${report.financialFramework.projections.map((p) => `<tr><td><strong>${escapeHtml(p.year)}</strong></td><td class="num">${p.conservativeM.toFixed(1)}</td><td class="num">${p.baseM.toFixed(1)}</td><td class="num">${p.upsideM.toFixed(1)}</td><td class="num">${p.grossMarginPct.toFixed(0)}%</td><td class="num">${p.operatingMarginPct.toFixed(0)}%</td><td>${escapeHtml(p.customerCountLabel)}</td></tr>`).join('')}
    </tbody></table>
    <h3>Unit Economics Benchmarks</h3>
    <table><thead><tr><th>Metric</th><th class="num">Estimate</th><th class="num">Target</th><th>Primary Improvement Lever</th></tr></thead><tbody>
      ${report.financialFramework.unitEconomics.map((u) => `<tr><td><strong>${escapeHtml(u.metric)}</strong></td><td class="num">${escapeHtml(u.currentEstimate)}</td><td class="num">${escapeHtml(u.targetBenchmark)}</td><td>${escapeHtml(u.lever)}</td></tr>`).join('')}
    </tbody></table>
    <p><em>${escapeHtml(report.financialFramework.disclaimer)}</em></p>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 09</div>
    <h2>Execution Roadmap: 90-Day Sprint & 12-Month Milestones</h2>
    <p>${escapeHtml(report.roadmap.narrative)}</p>
    <table><thead><tr><th>Phase</th><th>Timeframe</th><th>Initiative</th><th>Owner</th><th>Deliverable</th><th>Success Criteria</th></tr></thead><tbody>
      ${report.roadmap.milestones.map((m) => `<tr><td><strong>${escapeHtml(m.phase)}</strong></td><td class="num">${escapeHtml(m.timeframe)}</td><td>${escapeHtml(m.initiative)}</td><td>${escapeHtml(m.owner)}</td><td>${escapeHtml(m.deliverable)}</td><td>${escapeHtml(m.successCriteria)}</td></tr>`).join('')}
    </tbody></table>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 10</div>
    <h2>Operational Risk Register & Mitigation Matrix</h2>
    <p>${escapeHtml(report.riskRegister.narrative)}</p>
    <table><thead><tr><th>Category</th><th>Risk</th><th>Likelihood</th><th>Severity</th><th>Early Indicator</th><th>Mitigation</th></tr></thead><tbody>
      ${report.riskRegister.risks.map((r) => `<tr><td>${escapeHtml(r.category)}</td><td><strong>${escapeHtml(r.risk)}</strong></td><td>${escapeHtml(r.likelihood)}</td><td>${escapeHtml(r.severity)}</td><td>${escapeHtml(r.earlyIndicator)}</td><td>${escapeHtml(r.mitigation)}</td></tr>`).join('')}
    </tbody></table>
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 11</div>
    <h2>Governance Scorecard & Quarterly OKRs</h2>
    <p>${escapeHtml(report.governanceOkrs.narrative)}</p>
    ${report.governanceOkrs.objectives
      .map(
        (obj) => `<div class="box avoid-break" style="margin-bottom:14px;">
          <h3>${escapeHtml(obj.objective)} (${escapeHtml(obj.owner)})</h3>
          <table><thead><tr><th>Key Result</th><th class="num">Target</th><th>Cadence</th></tr></thead><tbody>
            ${obj.keyResults.map((kr) => `<tr><td>${escapeHtml(kr.kr)}</td><td class="num">${escapeHtml(kr.target)}</td><td>${escapeHtml(kr.cadence)}</td></tr>`).join('')}
          </tbody></table>
        </div>`,
      )
      .join('')}
  </section>

  <section class="break-before">
    <div class="eyebrow">Chapter 12</div>
    <h2>Citations & Research Bibliography</h2>
    <p>All strategic assessments are anchored in the submitted business URL and corroborating public market research retrieved during analysis.</p>
    <ol class="sources">${renderLinks}</ol>
  </section>
</main>
</body>
</html>`;
}
