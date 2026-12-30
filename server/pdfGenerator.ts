import PDFDocument from 'pdfkit';
import type { BusinessPlanReport } from '../src/types/report';
import { countReportWords, estimateReportPages } from '../src/utils/reportParser';
import { sanitizeExternalHref } from '../src/utils/validation';

const COLORS = {
  paper: '#F8F6F1',
  paperMuted: '#EDE9E0',
  white: '#FFFFFF',
  rule: '#D8D1C5',
  ruleLight: '#E6E1D7',
  ink: '#181615',
  inkSecondary: '#4B4640',
  inkMuted: '#6B655D',
  lapis: '#1B3B6F',
  lapisSoft: '#4A6FA5',
  lapisTint: '#EEF2F8',
  bronze: '#8B6A3E',
  stoneBar: '#C7C0B3',
  forest: '#1E4D3B',
  oxblood: '#7F2F2F',
};

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN_X = 52;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const BOTTOM_LIMIT = PAGE_H - 58;

function ensureSpace(doc: PDFKit.PDFDocument, needed: number, addHeader?: () => void) {
  if (doc.y + needed > BOTTOM_LIMIT) {
    doc.addPage();
    if (addHeader) addHeader();
  }
}

function drawRule(doc: PDFKit.PDFDocument, y: number, color = COLORS.rule, width = 0.75) {
  doc
    .save()
    .moveTo(MARGIN_X, y)
    .lineTo(PAGE_W - MARGIN_X, y)
    .lineWidth(width)
    .strokeColor(color)
    .stroke()
    .restore();
}

function drawChapterHeader(
  doc: PDFKit.PDFDocument,
  chapterNum: string,
  title: string,
  lead?: string,
) {
  doc.y = 58;
  doc
    .font('Courier')
    .fontSize(8.5)
    .fillColor(COLORS.inkMuted)
    .text(`CHAPTER ${chapterNum}`, MARGIN_X, doc.y, { characterSpacing: 1.2 });
  doc.moveDown(0.35);
  doc
    .font('Times-Roman')
    .fontSize(22)
    .fillColor(COLORS.ink)
    .text(title, MARGIN_X, doc.y, { width: CONTENT_W });
  doc.moveDown(0.4);
  drawRule(doc, doc.y, COLORS.lapis, 1.2);
  doc.moveDown(0.85);

  if (lead) {
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor(COLORS.inkSecondary)
      .text(lead, MARGIN_X, doc.y, { width: CONTENT_W, lineGap: 3.5 });
    doc.moveDown(0.9);
  }
}

function drawSubheading(doc: PDFKit.PDFDocument, text: string) {
  ensureSpace(doc, 38);
  doc.moveDown(0.5);
  doc
    .font('Times-Bold')
    .fontSize(12.5)
    .fillColor(COLORS.ink)
    .text(text, MARGIN_X, doc.y, { width: CONTENT_W });
  doc.moveDown(0.35);
}

function drawBodyParagraph(doc: PDFKit.PDFDocument, text: string, opts?: { italic?: boolean; size?: number }) {
  if (!text) return;
  const fontName = opts?.italic ? 'Times-Italic' : 'Helvetica';
  const fontSize = opts?.size ?? 9.5;
  ensureSpace(doc, 36);
  doc
    .font(fontName)
    .fontSize(fontSize)
    .fillColor(COLORS.inkSecondary)
    .text(text, MARGIN_X, doc.y, { width: CONTENT_W, lineGap: 3.2 });
  doc.moveDown(0.65);
}

function drawTable(
  doc: PDFKit.PDFDocument,
  headers: { label: string; width: number; align?: 'left' | 'right' }[],
  rows: string[][],
) {
  const rowPaddingY = 6;
  const rowPaddingX = 6;
  const fontSize = 8;

  const drawHeaderRow = () => {
    ensureSpace(doc, 34);
    const startY = doc.y;
    const headerH = 22;
    doc.save().rect(MARGIN_X, startY, CONTENT_W, headerH).fill(COLORS.paper).restore();
    drawRule(doc, startY + headerH, COLORS.ink, 0.8);

    let x = MARGIN_X;
    for (const h of headers) {
      doc
        .font('Courier-Bold')
        .fontSize(7.5)
        .fillColor(COLORS.inkSecondary)
        .text(h.label.toUpperCase(), x + rowPaddingX, startY + 7, {
          width: h.width - rowPaddingX * 2,
          align: h.align || 'left',
          lineBreak: false,
        });
      x += h.width;
    }
    doc.y = startY + headerH;
  };

  drawHeaderRow();

  for (const row of rows) {
    let maxH = 18;
    doc.font('Helvetica').fontSize(fontSize);
    for (let i = 0; i < headers.length; i++) {
      const cellText = row[i] || '';
      const h = doc.heightOfString(cellText, {
        width: headers[i].width - rowPaddingX * 2,
        lineGap: 1.5,
      });
      if (h + rowPaddingY * 2 > maxH) maxH = h + rowPaddingY * 2;
    }

    if (doc.y + maxH > BOTTOM_LIMIT) {
      doc.addPage();
      doc.y = 58;
      drawHeaderRow();
    }

    const rowY = doc.y;
    let x = MARGIN_X;
    for (let i = 0; i < headers.length; i++) {
      const cellText = row[i] || '';
      const isFirst = i === 0;
      doc
        .font(isFirst ? 'Helvetica-Bold' : 'Helvetica')
        .fontSize(fontSize)
        .fillColor(isFirst ? COLORS.ink : COLORS.inkSecondary)
        .text(cellText, x + rowPaddingX, rowY + rowPaddingY, {
          width: headers[i].width - rowPaddingX * 2,
          align: headers[i].align || 'left',
          lineGap: 1.5,
        });
      x += headers[i].width;
    }

    drawRule(doc, rowY + maxH, COLORS.ruleLight, 0.5);
    doc.y = rowY + maxH;
  }

  doc.moveDown(0.9);
}

function drawMarketSizingChart(doc: PDFKit.PDFDocument, report: BusinessPlanReport) {
  const items = report.marketAnalysis.marketSizing;
  if (!items.length) return;
  const chartH = 26 + items.length * 42;
  ensureSpace(doc, chartH + 20);

  const startY = doc.y + 4;
  const maxVal = Math.max(...items.map((i) => i.valueBillions), 1);
  const barX = MARGIN_X + 150;
  const barMaxW = CONTENT_W - 220;
  const palette = [COLORS.lapis, COLORS.lapisSoft, COLORS.bronze];

  doc
    .font('Courier')
    .fontSize(7.5)
    .fillColor(COLORS.inkMuted)
    .text('FIG. 1 — ADDRESSABLE MARKET FUNNEL (TAM / SAM / SOM)', MARGIN_X, startY);

  items.forEach((item, idx) => {
    const y = startY + 20 + idx * 38;
    const width = Math.max(18, (item.valueBillions / maxVal) * barMaxW);

    doc
      .font('Courier-Bold')
      .fontSize(8.5)
      .fillColor(COLORS.lapis)
      .text(item.tier, MARGIN_X, y + 5, { width: 36 });

    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor(COLORS.inkSecondary)
      .text(item.label, MARGIN_X + 36, y + 5, { width: 108, lineBreak: false, ellipsis: true });

    doc.save().rect(barX, y + 2, barMaxW, 18).fill(COLORS.paperMuted).restore();
    doc.save().rect(barX, y + 2, width, 18).fill(palette[idx % palette.length]).restore();

    doc
      .font('Courier-Bold')
      .fontSize(8.5)
      .fillColor(COLORS.ink)
      .text(item.displayValue, barX + barMaxW + 10, y + 5, { width: 64, align: 'right' });
  });

  doc.y = startY + chartH + 8;
}

function drawPositioningChart(doc: PDFKit.PDFDocument, report: BusinessPlanReport) {
  const competitors = report.competitiveLandscape.competitors;
  if (!competitors.length) return;
  const boxH = 190;
  ensureSpace(doc, boxH + 40);

  const startY = doc.y + 4;
  doc
    .font('Courier')
    .fontSize(7.5)
    .fillColor(COLORS.inkMuted)
    .text('FIG. 2 — COMPETITIVE POSITIONING MATRIX', MARGIN_X, startY);

  const gx = MARGIN_X + 26;
  const gy = startY + 18;
  const gw = CONTENT_W - 44;
  const gh = 152;

  doc.save().rect(gx, gy, gw, gh).fill(COLORS.paper).strokeColor(COLORS.rule).lineWidth(0.7).stroke().restore();
  doc
    .save()
    .dash(3, { space: 3 })
    .moveTo(gx + gw / 2, gy)
    .lineTo(gx + gw / 2, gy + gh)
    .moveTo(gx, gy + gh / 2)
    .lineTo(gx + gw, gy + gh / 2)
    .strokeColor(COLORS.rule)
    .lineWidth(0.6)
    .stroke()
    .undash()
    .restore();

  doc
    .font('Helvetica')
    .fontSize(7)
    .fillColor(COLORS.inkMuted)
    .text(report.competitiveLandscape.axisXLabel.replace(/→/g, '').trim(), gx, gy + gh + 6, {
      width: gw,
      align: 'center',
    });

  doc
    .font('Helvetica')
    .fontSize(7)
    .fillColor(COLORS.inkMuted)
    .text('Higher Distinction', gx + 6, gy + 5)
    .text('Commodity / Value', gx + 6, gy + gh - 12);

  for (const c of competitors) {
    const px = gx + (c.positionX / 100) * (gw - 24) + 12;
    const py = gy + gh - ((c.positionY / 100) * (gh - 24) + 12);
    const radius = c.isSubject ? 6.5 : 4.5;
    doc
      .save()
      .circle(px, py, radius)
      .fill(c.isSubject ? COLORS.lapis : COLORS.bronze)
      .restore();
    if (c.isSubject) {
      doc.save().circle(px, py, radius + 3).strokeColor(COLORS.lapis).lineWidth(0.8).stroke().restore();
    }
    const labelX = px + 8 > gx + gw - 90 ? px - 92 : px + 8;
    const labelAlign = px + 8 > gx + gw - 90 ? 'right' : 'left';
    doc
      .font(c.isSubject ? 'Helvetica-Bold' : 'Helvetica')
      .fontSize(7.2)
      .fillColor(c.isSubject ? COLORS.lapis : COLORS.ink)
      .text(c.name, labelX, py - 4, { width: 84, align: labelAlign, lineBreak: false, ellipsis: true });
  }

  doc.y = gy + gh + 24;
}

function drawGrowthImpactChart(doc: PDFKit.PDFDocument, report: BusinessPlanReport) {
  const items = report.growthStrategy.initiatives;
  if (!items.length) return;
  const chartH = 22 + items.length * 26;
  ensureSpace(doc, chartH + 20);
  const startY = doc.y + 4;

  doc
    .font('Courier')
    .fontSize(7.5)
    .fillColor(COLORS.inkMuted)
    .text('FIG. 3 — GROWTH INITIATIVE IMPACT INDEX (REL. 0–100)', MARGIN_X, startY);

  const barX = MARGIN_X + 215;
  const barMaxW = CONTENT_W - 255;

  items.forEach((init, idx) => {
    const y = startY + 18 + idx * 24;
    const bw = Math.max(12, (init.impactScore / 100) * barMaxW);
    doc
      .font('Helvetica')
      .fontSize(7.8)
      .fillColor(COLORS.ink)
      .text(`${init.rank}. ${init.title}`, MARGIN_X, y + 3, {
        width: 205,
        lineBreak: false,
        ellipsis: true,
      });
    doc.save().rect(barX, y + 2, barMaxW, 11).fill(COLORS.paperMuted).restore();
    doc.save().rect(barX, y + 2, bw, 11).fill(idx === 0 ? COLORS.lapis : COLORS.lapisSoft).restore();
    doc
      .font('Courier-Bold')
      .fontSize(7.8)
      .fillColor(COLORS.ink)
      .text(String(Math.round(init.impactScore)), barX + barMaxW + 8, y + 3, {
        width: 30,
        align: 'right',
      });
  });

  doc.y = startY + chartH + 10;
}

function drawRevenueProjectionChart(doc: PDFKit.PDFDocument, report: BusinessPlanReport) {
  const rows = report.financialFramework.projections;
  if (!rows.length) return;
  const boxH = 188;
  ensureSpace(doc, boxH + 26);

  const startY = doc.y + 4;
  doc
    .font('Courier')
    .fontSize(7.5)
    .fillColor(COLORS.inkMuted)
    .text(
      `FIG. 4 — THREE-YEAR REVENUE SCENARIOS (${report.financialFramework.currencyLabel} ${report.financialFramework.unitLabel.toUpperCase()})`,
      MARGIN_X,
      startY,
    );

  // Legend
  const legendY = startY + 14;
  const legendItems = [
    { label: 'Conservative', color: COLORS.stoneBar },
    { label: 'Base Case', color: COLORS.lapis },
    { label: 'Upside', color: COLORS.bronze },
  ];
  let lx = MARGIN_X;
  for (const li of legendItems) {
    doc.save().rect(lx, legendY + 1, 8, 8).fill(li.color).restore();
    doc.font('Helvetica').fontSize(7.5).fillColor(COLORS.inkSecondary).text(li.label, lx + 12, legendY);
    lx += 82;
  }

  const maxVal = Math.max(
    ...rows.map((r) => Math.max(r.conservativeM, r.baseM, r.upsideM)),
    1,
  );
  const gx = MARGIN_X + 38;
  const gy = startY + 34;
  const gw = CONTENT_W - 50;
  const gh = 122;

  for (let i = 0; i <= 4; i++) {
    const lineY = gy + gh - (gh * i) / 4;
    drawRule(doc, lineY, i === 0 ? COLORS.ink : COLORS.ruleLight, i === 0 ? 0.8 : 0.5);
    const val = ((maxVal * i) / 4).toFixed(1);
    doc
      .font('Courier')
      .fontSize(7)
      .fillColor(COLORS.inkMuted)
      .text(val, MARGIN_X, lineY - 3, { width: 32, align: 'right' });
  }

  const slotW = gw / Math.max(rows.length, 1);
  rows.forEach((r, i) => {
    const center = gx + slotW * i + slotW / 2;
    const bw = Math.min(26, slotW * 0.2);
    const groupW = bw * 3 + 8;
    const sx = center - groupW / 2;

    const hCons = (r.conservativeM / maxVal) * gh;
    const hBase = (r.baseM / maxVal) * gh;
    const hUp = (r.upsideM / maxVal) * gh;

    doc.save().rect(sx, gy + gh - hCons, bw, hCons).fill(COLORS.stoneBar).restore();
    doc.save().rect(sx + bw + 4, gy + gh - hBase, bw, hBase).fill(COLORS.lapis).restore();
    doc.save().rect(sx + (bw + 4) * 2, gy + gh - hUp, bw, hUp).fill(COLORS.bronze).restore();

    doc
      .font('Courier-Bold')
      .fontSize(7.5)
      .fillColor(COLORS.lapis)
      .text(r.baseM.toFixed(1), sx + bw + 4 - 8, gy + gh - hBase - 11, {
        width: bw + 16,
        align: 'center',
      });

    doc
      .font('Helvetica-Bold')
      .fontSize(8)
      .fillColor(COLORS.ink)
      .text(r.year, center - 35, gy + gh + 7, { width: 70, align: 'center' });
  });

  doc.y = gy + gh + 28;
}

export async function generateReportPdfBuffer(report: BusinessPlanReport): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'LETTER',
      margin: MARGIN_X,
      bufferPages: true,
      info: {
        Title: report.reportTitle,
        Author: 'Folio Strategy',
        Subject: `Strategic Business Plan for ${report.businessName}`,
        Creator: 'Folio Strategy PDF Engine',
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const words = countReportWords(report);
    const estPages = estimateReportPages(report);
    const dateLabel = new Date(report.generatedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // =========================================================================
    // COVER PAGE
    // =========================================================================
    doc.save().rect(0, 0, PAGE_W, PAGE_H).fill(COLORS.paper).restore();
    doc.save().rect(0, 0, PAGE_W, 10).fill(COLORS.lapis).restore();

    // Architectural accent rule frame
    drawRule(doc, 68, COLORS.rule, 0.75);
    doc
      .font('Courier')
      .fontSize(8.5)
      .fillColor(COLORS.inkMuted)
      .text('FOLIO STRATEGY  ·  STRATEGIC INTELLIGENCE MONOGRAPH', MARGIN_X, 50, {
        characterSpacing: 1.1,
      });
    doc
      .font('Courier')
      .fontSize(8.5)
      .fillColor(COLORS.inkMuted)
      .text(report.referenceCode, PAGE_W - MARGIN_X - 160, 50, {
        width: 160,
        align: 'right',
      });

    // Title block
    doc.y = 190;
    doc
      .font('Courier')
      .fontSize(8.5)
      .fillColor(COLORS.lapis)
      .text(report.isSample ? 'ILLUSTRATIVE ARCHIVE EDITION' : 'COMMISSIONED BUSINESS PLAN & MARKET ANALYSIS', MARGIN_X, doc.y, {
        characterSpacing: 1.3,
      });
    doc.moveDown(0.7);
    doc
      .font('Times-Roman')
      .fontSize(34)
      .fillColor(COLORS.ink)
      .text(report.reportTitle, MARGIN_X, doc.y, {
        width: CONTENT_W,
        lineGap: 4,
      });
    doc.moveDown(0.7);
    doc
      .font('Helvetica')
      .fontSize(12.5)
      .fillColor(COLORS.inkSecondary)
      .text(report.reportSubtitle, MARGIN_X, doc.y, {
        width: CONTENT_W - 40,
        lineGap: 4.5,
      });

    // Minimalist geometric cover illustration block
    const bandY = 470;
    doc.save().rect(MARGIN_X, bandY, CONTENT_W, 2).fill(COLORS.lapis).restore();
    for (let i = 0; i < 6; i++) {
      doc
        .save()
        .rect(MARGIN_X + i * 86, bandY + 14, 72, 2.5)
        .fill(i === 0 ? COLORS.bronze : COLORS.rule)
        .restore();
    }

    // Cover metadata definition grid
    const metaY = 540;
    drawRule(doc, metaY, COLORS.ink, 1);
    const colW = CONTENT_W / 2;

    const metaPairs: [string, string, string, string][] = [
      ['PREPARED FOR', report.preparedFor, 'OFFICIAL KNOWLEDGE BASE', report.businessUrl],
      ['PUBLICATION DATE', dateLabel, 'REPORT SCOPE', `~${words.toLocaleString()} words · ${report.sources.length} cited sources · Est. ${estPages} pp.`],
    ];

    metaPairs.forEach(([l1, v1, l2, v2], rowIdx) => {
      const y = metaY + 18 + rowIdx * 54;
      doc.font('Courier').fontSize(7.5).fillColor(COLORS.inkMuted).text(l1, MARGIN_X, y);
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor(COLORS.ink).text(v1, MARGIN_X, y + 13, {
        width: colW - 20,
      });
      doc.font('Courier').fontSize(7.5).fillColor(COLORS.inkMuted).text(l2, MARGIN_X + colW, y);
      doc.font('Helvetica-Bold').fontSize(10).fillColor(COLORS.ink).text(v2, MARGIN_X + colW, y + 13, {
        width: colW,
      });
    });

    drawRule(doc, 668, COLORS.rule, 0.75);
    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor(COLORS.inkMuted)
      .text(
        `Prepared exclusively for ${report.preparedFor}. Strategic projections represent planning benchmarks informed by publicly observable market data.`,
        MARGIN_X,
        684,
        { width: CONTENT_W, lineGap: 2.5 },
      );

    // =========================================================================
    // TABLE OF CONTENTS
    // =========================================================================
    doc.addPage();
    doc.y = 58;
    doc.font('Courier').fontSize(8.5).fillColor(COLORS.inkMuted).text('CONTENTS', MARGIN_X, doc.y, { characterSpacing: 1.4 });
    doc.moveDown(0.35);
    doc.font('Times-Roman').fontSize(24).fillColor(COLORS.ink).text('Structure of this Monograph', MARGIN_X, doc.y);
    doc.moveDown(0.45);
    drawRule(doc, doc.y, COLORS.lapis, 1.2);
    doc.moveDown(1);

    const chapters = [
      ['01', 'Executive Summary & Strategic Thesis', 'Core mandates, investment thesis, and headline benchmarks'],
      ['02', 'Official Knowledge Base Audit', 'Business model, offering portfolio, and digital diagnostic'],
      ['03', 'Market Architecture & Macro Dynamics', 'TAM/SAM/SOM sizing chart, CAGR outlook, and industry trends'],
      ['04', 'Competitive Landscape & Positioning', 'Competitor matrix, 2×2 chart, Porter’s Five Forces, and moat'],
      ['05', 'Ideal Customer Profile & Demand Dynamics', 'Jobs-To-Be-Done and three primary buyer personas'],
      ['06', 'SWOT & Strategic Leverage Synthesis', 'Strengths, weaknesses, opportunities, and threats matrix'],
      ['07', 'Growth Strategy & Go-To-Market Playbook', 'Ranked initiatives, impact index chart, and pricing tiers'],
      ['08', 'Three-Year Financial & Unit Economics Framework', 'Conservative / Base / Upside chart and unit economics'],
      ['09', 'Execution Roadmap: 90-Day & 12-Month Plan', 'Sequenced milestones, owners, and success criteria'],
      ['10', 'Operational Risk Register & Mitigations', 'Likelihood, severity, early indicators, and playbooks'],
      ['11', 'Governance Scorecard & Quarterly OKRs', 'Accountable objectives, measurable key results, and cadence'],
      ['12', 'Citations & Research Bibliography', 'Primary URL and corroborating public research sources'],
    ];

    chapters.forEach(([num, title, desc]) => {
      const y = doc.y;
      doc.font('Courier-Bold').fontSize(9.5).fillColor(COLORS.lapis).text(num, MARGIN_X, y + 2, { width: 28 });
      doc.font('Times-Bold').fontSize(12).fillColor(COLORS.ink).text(title, MARGIN_X + 32, y, { width: CONTENT_W - 40 });
      doc.font('Helvetica').fontSize(8.5).fillColor(COLORS.inkMuted).text(desc, MARGIN_X + 32, y + 16, { width: CONTENT_W - 40 });
      drawRule(doc, y + 34, COLORS.ruleLight, 0.5);
      doc.y = y + 42;
    });

    // =========================================================================
    // CHAPTER 01: EXECUTIVE SUMMARY
    // =========================================================================
    doc.addPage();
    drawChapterHeader(doc, '01', 'Executive Summary & Strategic Thesis');
    drawBodyParagraph(doc, report.executiveSummary.leadParagraph, { size: 10.2 });
    for (const p of report.executiveSummary.narrativeParagraphs) {
      drawBodyParagraph(doc, p);
    }

    // Headline metrics strip (2x2 grid)
    if (report.executiveSummary.headlineMetrics.length) {
      ensureSpace(doc, 130);
      const gridY = doc.y + 6;
      const cellW = CONTENT_W / 2;
      drawRule(doc, gridY, COLORS.rule, 0.75);
      report.executiveSummary.headlineMetrics.slice(0, 4).forEach((m, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = MARGIN_X + col * cellW;
        const cy = gridY + 12 + row * 56;
        doc.font('Times-Roman').fontSize(22).fillColor(COLORS.lapis).text(m.value, cx, cy, { width: cellW - 18 });
        doc.font('Helvetica-Bold').fontSize(8.5).fillColor(COLORS.ink).text(m.label, cx, cy + 25, { width: cellW - 18 });
        doc.font('Helvetica').fontSize(7.8).fillColor(COLORS.inkMuted).text(`${m.context}${m.horizon ? ` · ${m.horizon}` : ''}`, cx, cy + 37, { width: cellW - 18 });
      });
      const rowsUsed = Math.ceil(Math.min(4, report.executiveSummary.headlineMetrics.length) / 2);
      drawRule(doc, gridY + 16 + rowsUsed * 56, COLORS.rule, 0.75);
      doc.y = gridY + 30 + rowsUsed * 56;
    }

    if (report.executiveSummary.pullQuote) {
      ensureSpace(doc, 72);
      const qy = doc.y + 6;
      drawRule(doc, qy, COLORS.ruleLight, 0.6);
      doc
        .font('Times-Italic')
        .fontSize(13.5)
        .fillColor(COLORS.ink)
        .text(report.executiveSummary.pullQuote, MARGIN_X + 18, qy + 12, {
          width: CONTENT_W - 36,
          lineGap: 4,
        });
      const qh = doc.y - qy + 12;
      drawRule(doc, qy + qh, COLORS.ruleLight, 0.6);
      doc.y = qy + qh + 16;
    }

    drawSubheading(doc, 'Core Strategic Mandates');
    report.executiveSummary.strategicMandates.forEach((m, i) => {
      ensureSpace(doc, 46);
      const my = doc.y;
      doc.font('Courier-Bold').fontSize(9).fillColor(COLORS.lapis).text(`0${i + 1}`, MARGIN_X, my + 1, { width: 22 });
      doc.font('Helvetica-Bold').fontSize(9.5).fillColor(COLORS.ink).text(m.title, MARGIN_X + 26, my, { width: CONTENT_W - 26 });
      doc.font('Helvetica').fontSize(8.8).fillColor(COLORS.inkSecondary).text(m.rationale, MARGIN_X + 26, doc.y + 2, {
        width: CONTENT_W - 26,
        lineGap: 2.5,
      });
      doc.moveDown(0.55);
    });

    // =========================================================================
    // CHAPTER 02: KNOWLEDGE BASE AUDIT
    // =========================================================================
    doc.addPage();
    drawChapterHeader(doc, '02', 'Official Knowledge Base Audit', report.knowledgeBaseAudit.overview);

    const pillars: [string, string][] = [
      ['Value Proposition', report.knowledgeBaseAudit.valueProposition],
      ['Target Market', report.knowledgeBaseAudit.targetMarket],
      ['Revenue Model', report.knowledgeBaseAudit.revenueModel],
      ['Positioning Statement', report.knowledgeBaseAudit.positioningStatement],
    ];
    drawTable(
      doc,
      [
        { label: 'Dimension', width: 135 },
        { label: 'Official Site Synthesis', width: CONTENT_W - 135 },
      ],
      pillars,
    );

    drawSubheading(doc, 'Core Offerings Portfolio');
    drawTable(
      doc,
      [
        { label: 'Offering', width: 140 },
        { label: 'Description', width: 245 },
        { label: 'Primary Audience', width: CONTENT_W - 385 },
      ],
      report.knowledgeBaseAudit.coreOfferings.map((o) => [o.name, o.description, o.audience]),
    );

    drawSubheading(doc, 'Digital & Messaging Diagnostic');
    drawTable(
      doc,
      [
        { label: 'Dimension', width: 112 },
        { label: 'Status', width: 68 },
        { label: 'Observation', width: 165 },
        { label: 'Recommendation', width: CONTENT_W - 345 },
      ],
      report.knowledgeBaseAudit.digitalAudit.map((d) => [
        d.dimension,
        d.strengthLevel,
        d.observation,
        d.recommendation,
      ]),
    );

    // =========================================================================
    // CHAPTER 03: MARKET ARCHITECTURE
    // =========================================================================
    doc.addPage();
    drawChapterHeader(doc, '03', 'Market Architecture & Macro Dynamics', report.marketAnalysis.narrative);
    doc
      .font('Courier-Bold')
      .fontSize(8.5)
      .fillColor(COLORS.lapis)
      .text(`${report.marketAnalysis.cagrLabel}  ·  ${report.marketAnalysis.geographyScope}`, MARGIN_X, doc.y);
    doc.moveDown(0.9);

    drawMarketSizingChart(doc, report);

    drawTable(
      doc,
      [
        { label: 'Tier', width: 48 },
        { label: 'Segment Definition', width: 155 },
        { label: 'Size', width: 70, align: 'right' },
        { label: 'Rationale & Scope', width: CONTENT_W - 273 },
      ],
      report.marketAnalysis.marketSizing.map((s) => [s.tier, s.label, s.displayValue, s.rationale]),
    );

    drawSubheading(doc, 'Macro Industry Trends');
    report.marketAnalysis.trends.forEach((t) => {
      ensureSpace(doc, 72);
      const ty = doc.y;
      doc.save().rect(MARGIN_X, ty, CONTENT_W, 1.0).fill(COLORS.ruleLight).restore();
      doc.y = ty + 8;
      doc
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .fillColor(COLORS.ink)
        .text(`${t.title}`, MARGIN_X, doc.y, { continued: true })
        .font('Courier')
        .fontSize(7.8)
        .fillColor(COLORS.lapis)
        .text(`   ${t.direction} · ${t.impact} Impact`);
      doc.moveDown(0.25);
      doc
        .font('Helvetica')
        .fontSize(8.6)
        .fillColor(COLORS.inkSecondary)
        .text(t.summary, MARGIN_X, doc.y, { width: CONTENT_W, lineGap: 2.3 });
      doc.moveDown(0.2);
      doc
        .font('Helvetica-Bold')
        .fontSize(8.3)
        .fillColor(COLORS.ink)
        .text('Implication: ', MARGIN_X, doc.y, { continued: true })
        .font('Helvetica')
        .fillColor(COLORS.inkSecondary)
        .text(t.strategicImplication, { width: CONTENT_W, lineGap: 2.2 });
      doc.moveDown(0.7);
    });

    // =========================================================================
    // CHAPTER 04: COMPETITIVE LANDSCAPE
    // =========================================================================
    doc.addPage();
    drawChapterHeader(doc, '04', 'Competitive Landscape & Positioning', report.competitiveLandscape.narrative);
    drawPositioningChart(doc, report);

    drawTable(
      doc,
      [
        { label: 'Player', width: 92 },
        { label: 'Pricing Model', width: 88 },
        { label: 'Differentiator', width: 145 },
        { label: 'Vulnerability', width: 133 },
        { label: 'Share', width: CONTENT_W - 458, align: 'right' },
      ],
      report.competitiveLandscape.competitors.map((c) => [
        `${c.name}${c.isSubject ? ' *' : ''}`,
        c.pricingModel,
        c.differentiator,
        c.vulnerability,
        `${c.marketSharePct.toFixed(1)}%`,
      ]),
    );

    drawSubheading(doc, 'Porter’s Five Forces Diagnostic');
    drawTable(
      doc,
      [
        { label: 'Force', width: 145 },
        { label: 'Pressure', width: 65 },
        { label: 'Score', width: 48, align: 'right' },
        { label: 'Strategic Analysis', width: CONTENT_W - 258 },
      ],
      report.competitiveLandscape.portersForces.map((f) => [
        f.force,
        f.rating,
        `${f.score.toFixed(1)}/5`,
        f.explanation,
      ]),
    );

    drawSubheading(doc, 'Defensibility & Moat Assessment');
    drawBodyParagraph(doc, report.competitiveLandscape.moatAssessment);

    // =========================================================================
    // CHAPTER 05: CUSTOMER PROFILE
    // =========================================================================
    doc.addPage();
    drawChapterHeader(doc, '05', 'Ideal Customer Profile & Demand Dynamics', report.customerProfile.narrative);

    drawSubheading(doc, 'Core Jobs-To-Be-Done');
    report.customerProfile.jobsToBeDone.forEach((j, idx) => {
      ensureSpace(doc, 26);
      doc
        .font('Courier-Bold')
        .fontSize(8.2)
        .fillColor(COLORS.lapis)
        .text(`${idx + 1}.`, MARGIN_X, doc.y, { width: 18, continued: false });
      doc.y -= 10;
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor(COLORS.inkSecondary)
        .text(j, MARGIN_X + 20, doc.y, { width: CONTENT_W - 20, lineGap: 2.5 });
      doc.moveDown(0.45);
    });

    drawSubheading(doc, 'Primary Buyer Personas');
    report.customerProfile.personas.forEach((p) => {
      ensureSpace(doc, 118);
      const boxY = doc.y;
      doc.save().rect(MARGIN_X, boxY, CONTENT_W, 1).fill(COLORS.rule).restore();
      doc.y = boxY + 9;
      doc
        .font('Times-Bold')
        .fontSize(12)
        .fillColor(COLORS.ink)
        .text(`${p.name} — ${p.role}`, MARGIN_X, doc.y);
      doc
        .font('Courier')
        .fontSize(7.8)
        .fillColor(COLORS.inkMuted)
        .text(`${p.segment}  ·  ${p.firmographics}`, MARGIN_X, doc.y + 1);
      doc.moveDown(0.45);

      const kv: [string, string][] = [
        ['Primary Pain', p.primaryPain],
        ['Buying Trigger', p.buyingTrigger],
        ['Key Objection', p.keyObjection],
        ['Messaging Hook', p.messagingHook],
      ];
      for (const [k, v] of kv) {
        doc
          .font('Helvetica-Bold')
          .fontSize(8.4)
          .fillColor(COLORS.ink)
          .text(`${k}: `, MARGIN_X, doc.y, { continued: true })
          .font(k === 'Messaging Hook' ? 'Times-Italic' : 'Helvetica')
          .fillColor(COLORS.inkSecondary)
          .text(v, { width: CONTENT_W, lineGap: 2 });
        doc.moveDown(0.25);
      }
      doc.moveDown(0.6);
    });

    // =========================================================================
    // CHAPTER 06: SWOT
    // =========================================================================
    doc.addPage();
    drawChapterHeader(doc, '06', 'SWOT & Strategic Leverage Synthesis');
    const quadrants: [string, typeof report.swot.strengths][] = [
      ['Strengths', report.swot.strengths],
      ['Weaknesses', report.swot.weaknesses],
      ['Opportunities', report.swot.opportunities],
      ['Threats', report.swot.threats],
    ];
    for (const [heading, items] of quadrants) {
      drawSubheading(doc, heading);
      drawTable(
        doc,
        [
          { label: 'Factor', width: 155 },
          { label: 'Evidence & Assessment', width: 205 },
          { label: 'Recommended Action', width: CONTENT_W - 360 },
        ],
        items.map((i) => [i.title, i.detail, i.action || 'Monitor quarterly']),
      );
    }

    // =========================================================================
    // CHAPTER 07: GROWTH STRATEGY
    // =========================================================================
    doc.addPage();
    drawChapterHeader(doc, '07', 'Growth Strategy & Go-To-Market Playbook', report.growthStrategy.narrative);
    drawGrowthImpactChart(doc, report);

    report.growthStrategy.initiatives.forEach((init) => {
      ensureSpace(doc, 98);
      const iy = doc.y;
      drawRule(doc, iy, COLORS.ruleLight, 0.7);
      doc.y = iy + 8;
      doc
        .font('Times-Bold')
        .fontSize(11.5)
        .fillColor(COLORS.ink)
        .text(`${init.rank}. ${init.title}`, MARGIN_X, doc.y);
      doc
        .font('Courier')
        .fontSize(7.6)
        .fillColor(COLORS.lapis)
        .text(`${init.channel} · Effort: ${init.effort} · ${init.horizon} · Expected: ${init.expectedLift}`, MARGIN_X, doc.y + 1);
      doc.moveDown(0.35);
      doc
        .font('Helvetica-Bold')
        .fontSize(8.2)
        .fillColor(COLORS.ink)
        .text('Primary KPI: ', MARGIN_X, doc.y, { continued: true })
        .font('Helvetica')
        .fillColor(COLORS.inkSecondary)
        .text(init.primaryKpi);
      doc.moveDown(0.25);
      init.steps.forEach((s) => {
        doc
          .font('Helvetica')
          .fontSize(8.4)
          .fillColor(COLORS.inkSecondary)
          .text(`–  ${s}`, MARGIN_X + 10, doc.y, { width: CONTENT_W - 10, lineGap: 2 });
        doc.moveDown(0.18);
      });
      doc.moveDown(0.5);
    });

    drawSubheading(doc, 'Pricing & Packaging Architecture');
    drawTable(
      doc,
      [
        { label: 'Tier', width: 112 },
        { label: 'Target Buyer', width: 105 },
        { label: 'Price', width: 78 },
        { label: 'Rationale', width: CONTENT_W - 295 },
      ],
      report.growthStrategy.pricingRecommendations.map((p) => [
        p.tierName,
        p.targetBuyer,
        p.suggestedPrice,
        `${p.valueMetric}. ${p.rationale}`,
      ]),
    );

    // =========================================================================
    // CHAPTER 08: FINANCIAL FRAMEWORK
    // =========================================================================
    doc.addPage();
    drawChapterHeader(
      doc,
      '08',
      'Three-Year Financial & Unit Economics Framework',
      report.financialFramework.narrative,
    );
    drawRevenueProjectionChart(doc, report);

    drawTable(
      doc,
      [
        { label: 'Year', width: 62 },
        { label: 'Conserv.', width: 58, align: 'right' },
        { label: 'Base Case', width: 62, align: 'right' },
        { label: 'Upside', width: 56, align: 'right' },
        { label: 'Gross M.', width: 58, align: 'right' },
        { label: 'Op. M.', width: 56, align: 'right' },
        { label: 'Scale Assumption', width: CONTENT_W - 352 },
      ],
      report.financialFramework.projections.map((p) => [
        p.year,
        `${p.conservativeM.toFixed(1)}`,
        `${p.baseM.toFixed(1)}`,
        `${p.upsideM.toFixed(1)}`,
        `${p.grossMarginPct.toFixed(0)}%`,
        `${p.operatingMarginPct.toFixed(0)}%`,
        p.customerCountLabel,
      ]),
    );

    drawSubheading(doc, 'Unit Economics Benchmarks');
    drawTable(
      doc,
      [
        { label: 'Metric', width: 150 },
        { label: 'Baseline', width: 68, align: 'right' },
        { label: 'Target', width: 68, align: 'right' },
        { label: 'Primary Lever', width: CONTENT_W - 286 },
      ],
      report.financialFramework.unitEconomics.map((u) => [
        u.metric,
        u.currentEstimate,
        u.targetBenchmark,
        u.lever,
      ]),
    );

    drawBodyParagraph(doc, report.financialFramework.disclaimer, { italic: true, size: 8.5 });

    // =========================================================================
    // CHAPTER 09: ROADMAP
    // =========================================================================
    doc.addPage();
    drawChapterHeader(
      doc,
      '09',
      'Execution Roadmap: 90-Day Sprint & 12-Month Plan',
      report.roadmap.narrative,
    );
    drawTable(
      doc,
      [
        { label: 'Phase', width: 78 },
        { label: 'Window', width: 64 },
        { label: 'Initiative', width: 112 },
        { label: 'Owner', width: 72 },
        { label: 'Success Criteria', width: CONTENT_W - 326 },
      ],
      report.roadmap.milestones.map((m) => [
        m.phase,
        m.timeframe,
        m.initiative,
        m.owner,
        `${m.deliverable} — ${m.successCriteria}`,
      ]),
    );

    // =========================================================================
    // CHAPTER 10: RISK REGISTER
    // =========================================================================
    doc.addPage();
    drawChapterHeader(
      doc,
      '10',
      'Operational Risk Register & Mitigation Matrix',
      report.riskRegister.narrative,
    );
    drawTable(
      doc,
      [
        { label: 'Category', width: 66 },
        { label: 'Risk', width: 110 },
        { label: 'L / S', width: 54 },
        { label: 'Early Indicator', width: 116 },
        { label: 'Mitigation Playbook', width: CONTENT_W - 346 },
      ],
      report.riskRegister.risks.map((r) => [
        r.category,
        r.risk,
        `${r.likelihood[0]} / ${r.severity[0]}`,
        r.earlyIndicator,
        r.mitigation,
      ]),
    );

    // =========================================================================
    // CHAPTER 11: GOVERNANCE & OKRS
    // =========================================================================
    doc.addPage();
    drawChapterHeader(doc, '11', 'Governance Scorecard & Quarterly OKRs', report.governanceOkrs.narrative);
    report.governanceOkrs.objectives.forEach((obj, i) => {
      ensureSpace(doc, 90);
      drawSubheading(doc, `Objective ${i + 1}: ${obj.objective}`);
      doc
        .font('Courier')
        .fontSize(7.6)
        .fillColor(COLORS.inkMuted)
        .text(`Accountable Owner: ${obj.owner}`, MARGIN_X, doc.y - 2);
      doc.moveDown(0.5);
      drawTable(
        doc,
        [
          { label: 'Key Result', width: 320 },
          { label: 'Target', width: 95, align: 'right' },
          { label: 'Cadence', width: CONTENT_W - 415, align: 'right' },
        ],
        obj.keyResults.map((kr) => [kr.kr, kr.target, kr.cadence]),
      );
    });

    // =========================================================================
    // CHAPTER 12: BIBLIOGRAPHY
    // =========================================================================
    doc.addPage();
    drawChapterHeader(
      doc,
      '12',
      'Citations & Research Bibliography',
      'All strategic findings are anchored in the submitted business URL and corroborating public web sources retrieved during analysis.',
    );

    report.sources.forEach((src) => {
      const safeHref = sanitizeExternalHref(src.url);
      ensureSpace(doc, 46);
      const sy = doc.y;
      doc
        .font('Courier-Bold')
        .fontSize(8)
        .fillColor(COLORS.lapis)
        .text(src.id, MARGIN_X, sy, { width: 28 });
      doc
        .font('Helvetica-Bold')
        .fontSize(8.8)
        .fillColor(COLORS.ink)
        .text(`${src.title}  `, MARGIN_X + 30, sy, { continued: true, width: CONTENT_W - 30 })
        .font('Courier')
        .fontSize(7.5)
        .fillColor(COLORS.inkMuted)
        .text(`[${src.category}]`);
      if (safeHref) {
        doc
          .font('Helvetica')
          .fontSize(7.8)
          .fillColor(COLORS.lapis)
          .text(safeHref, MARGIN_X + 30, doc.y + 1, {
            width: CONTENT_W - 30,
            link: safeHref,
            underline: true,
          });
      }
      if (src.snippet) {
        doc
          .font('Helvetica')
          .fontSize(7.8)
          .fillColor(COLORS.inkSecondary)
          .text(src.snippet, MARGIN_X + 30, doc.y + 1, { width: CONTENT_W - 30 });
      }
      doc.moveDown(0.55);
    });

    // =========================================================================
    // RUNNING HEADERS & FOOTERS (All pages except Cover page 0)
    // =========================================================================
    const range = doc.bufferedPageRange();
    const totalPages = range.count;
    for (let p = 1; p < totalPages; p++) {
      doc.switchToPage(p);
      const prevBottom = doc.page.margins.bottom;
      const prevTop = doc.page.margins.top;
      doc.page.margins.bottom = 0;
      doc.page.margins.top = 0;

      const topY = 24;
      doc
        .font('Courier')
        .fontSize(7)
        .fillColor(COLORS.inkMuted)
        .text(`FOLIO STRATEGY  ·  ${report.businessName.toUpperCase()}`, MARGIN_X, topY, {
          width: CONTENT_W - 105,
          height: 10,
          lineBreak: false,
        });
      doc
        .font('Courier')
        .fontSize(7)
        .fillColor(COLORS.inkMuted)
        .text(report.referenceCode, PAGE_W - MARGIN_X - 100, topY, {
          width: 100,
          height: 10,
          align: 'right',
          lineBreak: false,
        });
      drawRule(doc, topY + 12, COLORS.ruleLight, 0.5);

      const footY = PAGE_H - 34;
      drawRule(doc, footY - 8, COLORS.ruleLight, 0.5);
      doc
        .font('Helvetica')
        .fontSize(7)
        .fillColor(COLORS.inkMuted)
        .text(`Prepared for ${report.preparedFor}  ·  ${report.domain}`, MARGIN_X, footY, {
          width: CONTENT_W - 88,
          height: 10,
          lineBreak: false,
        });
      doc
        .font('Courier')
        .fontSize(7)
        .fillColor(COLORS.inkMuted)
        .text(`Page ${p + 1} of ${totalPages}`, PAGE_W - MARGIN_X - 84, footY, {
          width: 84,
          height: 10,
          align: 'right',
          lineBreak: false,
        });

      doc.page.margins.bottom = prevBottom;
      doc.page.margins.top = prevTop;
    }

    doc.end();
  });
}
