import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download, ExternalLink, FileCode2, Loader2, Printer } from 'lucide-react';
import type { BusinessPlanReport } from '../types/report';
import { countReportWords, estimateReportPages } from '../utils/reportParser';
import { sanitizeExternalHref } from '../utils/validation';
import { resolveAssetUrl } from '../utils/runtime';
import {
  GrowthImpactChart,
  MarketSizingChart,
  PositioningMatrixChart,
  RevenueProjectionChart,
} from './ReportCharts';

interface ReportViewerProps {
  report: BusinessPlanReport;
  isExportingPdf: boolean;
  exportError: string | null;
  onDownloadPdf: (report: BusinessPlanReport) => void;
  onDownloadHtml: (report: BusinessPlanReport) => void;
  onBack: () => void;
}

const CHAPTERS = [
  { id: 'ch-01', num: '01', label: 'Executive Summary' },
  { id: 'ch-02', num: '02', label: 'Knowledge Base Audit' },
  { id: 'ch-03', num: '03', label: 'Market Architecture' },
  { id: 'ch-04', num: '04', label: 'Competitive Landscape' },
  { id: 'ch-05', num: '05', label: 'Customer Profile' },
  { id: 'ch-06', num: '06', label: 'SWOT Synthesis' },
  { id: 'ch-07', num: '07', label: 'Growth Strategy' },
  { id: 'ch-08', num: '08', label: 'Financial Framework' },
  { id: 'ch-09', num: '09', label: 'Execution Roadmap' },
  { id: 'ch-10', num: '10', label: 'Risk Register' },
  { id: 'ch-11', num: '11', label: 'Governance & OKRs' },
  { id: 'ch-12', num: '12', label: 'Citations & Sources' },
];

export function ReportViewer({
  report,
  isExportingPdf,
  exportError,
  onDownloadPdf,
  onDownloadHtml,
  onBack,
}: ReportViewerProps) {
  const [activeChapter, setActiveChapter] = useState('ch-01');
  const [readingProgress, setReadingProgress] = useState(0);
  const [coverFailed, setCoverFailed] = useState(false);

  const wordCount = useMemo(() => countReportWords(report), [report]);
  const estPages = useMemo(() => estimateReportPages(report), [report]);
  const formattedDate = useMemo(
    () =>
      new Date(report.generatedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    [report.generatedAt],
  );

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setReadingProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      }
      for (let i = CHAPTERS.length - 1; i >= 0; i--) {
        const el = document.getElementById(CHAPTERS[i].id);
        if (el && el.getBoundingClientRect().top <= 160) {
          setActiveChapter(CHAPTERS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpToChapter = (id: string) => {
    setActiveChapter(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[#F8F6F1] min-h-screen">
      {/* Sticky Monograph Utility Bar */}
      <div className="no-print sticky top-16 z-30 border-b border-[#DDD7CB] bg-white/95 backdrop-blur-sm">
        <div className="h-[2px] w-full bg-[#EDE9E0]">
          <div
            className="h-full bg-[#1B3B6F] transition-all duration-150"
            style={{ width: `${readingProgress}%` }}
          />
        </div>
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#4B4640] hover:text-[#181615] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <span className="h-4 w-px bg-[#D8D1C5]" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-semibold text-[#181615]">
                {report.businessName}
              </p>
              <p className="hidden sm:block text-[11.5px] text-[#6B655D]">
                {report.referenceCode} · ~{wordCount.toLocaleString()} words · Est. {estPages} pages ·{' '}
                {report.sources.length} sources
                {report.isSample ? ' · Illustrative Sample' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onDownloadHtml(report)}
              className="hidden sm:inline-flex cursor-pointer items-center gap-1.5 border border-[#D8D1C5] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#181615] transition-colors hover:border-[#181615] whitespace-nowrap shrink-0"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              Export HTML5
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden md:inline-flex cursor-pointer items-center gap-1.5 border border-[#D8D1C5] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#181615] transition-colors hover:border-[#181615] whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={() => onDownloadPdf(report)}
              className="inline-flex cursor-pointer items-center gap-2 bg-[#1B3B6F] px-4 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-[#142D56] disabled:opacity-65 whitespace-nowrap shrink-0"
            >
              {isExportingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              {isExportingPdf ? 'Building PDF…' : 'Download PDF Report'}
            </button>
          </div>
        </div>
        {exportError && (
          <div className="border-t border-[#E6C5C5] bg-[#FDF4F4] px-6 py-2 text-center text-[12.5px] text-[#7F2F2F]" role="alert">
            {exportError}
          </div>
        )}
      </div>

      {/* Main Editorial Workspace */}
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:grid lg:grid-cols-[240px_1fr] lg:gap-10 print-reset">
        {/* Left Sticky Chapter Index */}
        <aside className="no-print hidden lg:block">
          <div className="sticky top-36">
            <p className="mb-3 font-mono text-[10.5px] tracking-[0.08em] text-[#6B655D]">
              TABLE OF CONTENTS
            </p>
            <nav aria-label="Report chapters" className="space-y-0.5">
              {CHAPTERS.map((ch) => {
                const isActive = activeChapter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.id)}
                    className={`flex w-full cursor-pointer items-baseline gap-2.5 border-b border-[#EDE9E0] py-2 text-left text-[12.5px] transition-colors ${
                      isActive
                        ? 'font-semibold text-[#1B3B6F]'
                        : 'text-[#4B4640] hover:text-[#181615]'
                    }`}
                  >
                    <span className="font-mono text-[10.5px] text-[#6B655D] shrink-0">{ch.num}</span>
                    <span className="truncate">{ch.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* HTML5 Strategic Monograph Sheet */}
        <article className="border border-[#DDD7CB] bg-white monograph-shadow print-reset">
          {/* COVER SHEET */}
          <section className="border-b border-[#DDD7CB]">
            <div className="relative h-56 w-full overflow-hidden bg-[#EDE9E0] sm:h-72">
              {report.coverImage && !coverFailed ? (
                <img
                  src={resolveAssetUrl(report.coverImage)}
                  alt={`${report.businessName} monograph cover architecture`}
                  referrerPolicy="no-referrer"
                  onError={() => setCoverFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EDE9E0] to-[#DFD9CC] px-8">
                  <span className="font-serif text-[28px] text-[#4B4640]">{report.businessName}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#181615]/75 via-[#181615]/25 to-transparent" />
              <div className="absolute bottom-6 left-8 right-8 text-white">
                <p className="font-mono text-[11px] tracking-[0.08em] text-white/85">
                  {report.isSample ? 'ILLUSTRATIVE ARCHIVE EDITION' : 'STRATEGIC INTELLIGENCE MONOGRAPH'} ·{' '}
                  {report.referenceCode}
                </p>
              </div>
            </div>

            <div className="p-8 sm:p-12 md:p-14">
              <h1 className="font-serif text-[32px] leading-[1.12] font-medium text-[#181615] sm:text-[42px]">
                {report.reportTitle}
              </h1>
              <p className="mt-4 max-w-2xl text-[16.5px] leading-[1.55] text-[#4B4640]">
                {report.reportSubtitle}
              </p>

              <dl className="mt-10 grid grid-cols-1 gap-x-10 gap-y-5 border-t border-[#181615] pt-6 sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#6B655D]">PREPARED FOR</dt>
                  <dd className="mt-1 text-[14.5px] font-medium text-[#181615]">{report.preparedFor}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#6B655D]">
                    OFFICIAL KNOWLEDGE BASE
                  </dt>
                  <dd className="mt-1 text-[14.5px] font-medium text-[#1B3B6F] break-all">
                    {report.businessUrl}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#6B655D]">PUBLICATION DATE</dt>
                  <dd className="mt-1 text-[14.5px] text-[#181615]">{formattedDate}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#6B655D]">EDITION DEPTH</dt>
                  <dd className="mt-1 text-[14.5px] text-[#181615] tabular-nums">
                    12 Chapters · ~{wordCount.toLocaleString()} words · Est. {estPages} PDF pages
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <div className="divide-y divide-[#E6E1D7] px-8 sm:px-12 md:px-14">
            {/* CHAPTER 01 */}
            <section id="ch-01" className="scroll-mt-36 py-12">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 01</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Executive Summary & Strategic Thesis
              </h2>

              <div className="mt-6 max-w-[68ch] space-y-4 text-[15.5px] leading-[1.72] text-[#322E29]">
                <p className="drop-cap">{report.executiveSummary.leadParagraph}</p>
                {report.executiveSummary.narrativeParagraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {report.executiveSummary.headlineMetrics.length > 0 && (
                <div className="mt-9 grid grid-cols-1 gap-6 border-y border-[#D8D1C5] py-7 sm:grid-cols-2 lg:grid-cols-4 print-avoid-break">
                  {report.executiveSummary.headlineMetrics.map((m) => (
                    <div key={m.label}>
                      <p className="font-serif text-[30px] leading-none font-medium text-[#1B3B6F] tabular-nums">
                        {m.value}
                      </p>
                      <p className="mt-2 text-[13px] font-semibold text-[#181615]">{m.label}</p>
                      <p className="mt-1 text-[12px] text-[#6B655D]">
                        {m.context}
                        {m.horizon ? ` · ${m.horizon}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {report.executiveSummary.pullQuote && (
                <blockquote className="my-9 border-y border-[#E6E1D7] py-7 font-serif text-[21px] leading-[1.45] italic text-[#181615] print-avoid-break">
                  {report.executiveSummary.pullQuote}
                </blockquote>
              )}

              <h3 className="mt-8 font-serif text-[20px] font-medium text-[#181615]">
                Core Strategic Mandates
              </h3>
              <ol className="mt-4 divide-y divide-[#EDE9E0]">
                {report.executiveSummary.strategicMandates.map((m, idx) => (
                  <li key={m.title} className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[40px_1fr]">
                    <span className="font-mono text-[12px] font-medium text-[#1B3B6F]">0{idx + 1}</span>
                    <div>
                      <p className="text-[15px] font-semibold text-[#181615]">{m.title}</p>
                      <p className="mt-1 max-w-[65ch] text-[14px] leading-[1.6] text-[#4B4640]">
                        {m.rationale}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* CHAPTER 02 */}
            <section id="ch-02" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 02</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Official Knowledge Base Audit
              </h2>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#322E29]">
                {report.knowledgeBaseAudit.overview}
              </p>

              <dl className="mt-8 grid grid-cols-1 gap-6 border-y border-[#E6E1D7] py-7 md:grid-cols-2">
                <div>
                  <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#6B655D]">VALUE PROPOSITION</dt>
                  <dd className="mt-2 text-[14px] leading-[1.6] text-[#322E29]">
                    {report.knowledgeBaseAudit.valueProposition}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#6B655D]">TARGET MARKET</dt>
                  <dd className="mt-2 text-[14px] leading-[1.6] text-[#322E29]">
                    {report.knowledgeBaseAudit.targetMarket}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#6B655D]">REVENUE MODEL</dt>
                  <dd className="mt-2 text-[14px] leading-[1.6] text-[#322E29]">
                    {report.knowledgeBaseAudit.revenueModel}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#6B655D]">
                    POSITIONING STATEMENT
                  </dt>
                  <dd className="mt-2 text-[14px] leading-[1.6] text-[#322E29]">
                    {report.knowledgeBaseAudit.positioningStatement}
                  </dd>
                </div>
              </dl>

              <h3 className="mt-9 font-serif text-[20px] font-medium text-[#181615]">
                Core Offerings Portfolio
              </h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Offering</th>
                      <th className="px-3 py-2.5 font-medium">Description</th>
                      <th className="px-3 py-2.5 font-medium">Primary Audience</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.knowledgeBaseAudit.coreOfferings.map((o) => (
                      <tr key={o.name}>
                        <td className="px-3 py-3 font-semibold text-[#181615] align-top">{o.name}</td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{o.description}</td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{o.audience}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mt-9 font-serif text-[20px] font-medium text-[#181615]">
                Digital & Messaging Diagnostic
              </h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Dimension</th>
                      <th className="px-3 py-2.5 font-medium">Status</th>
                      <th className="px-3 py-2.5 font-medium">Observation</th>
                      <th className="px-3 py-2.5 font-medium">Recommendation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.knowledgeBaseAudit.digitalAudit.map((d) => (
                      <tr key={d.dimension}>
                        <td className="px-3 py-3 font-semibold text-[#181615] align-top">{d.dimension}</td>
                        <td className="px-3 py-3 font-mono text-[12px] text-[#1B3B6F] align-top">
                          {d.strengthLevel}
                        </td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{d.observation}</td>
                        <td className="px-3 py-3 text-[#322E29] align-top">{d.recommendation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CHAPTER 03 */}
            <section id="ch-03" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 03</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Market Architecture & Macro Dynamics
              </h2>
              <p className="mt-2 font-mono text-[12px] text-[#1B3B6F]">
                {report.marketAnalysis.cagrLabel} · {report.marketAnalysis.geographyScope}
              </p>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#322E29]">
                {report.marketAnalysis.narrative}
              </p>

              <MarketSizingChart report={report} />

              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Tier</th>
                      <th className="px-3 py-2.5 font-medium">Segment Definition</th>
                      <th className="px-3 py-2.5 font-medium text-right">Size</th>
                      <th className="px-3 py-2.5 font-medium">Methodology & Scope</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.marketAnalysis.marketSizing.map((s) => (
                      <tr key={s.tier}>
                        <td className="px-3 py-3 font-mono font-medium text-[#1B3B6F]">{s.tier}</td>
                        <td className="px-3 py-3 font-semibold text-[#181615]">{s.label}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#181615]">
                          {s.displayValue}
                        </td>
                        <td className="px-3 py-3 text-[#4B4640]">{s.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mt-9 font-serif text-[20px] font-medium text-[#181615]">
                Structural Industry Trends
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                {report.marketAnalysis.trends.map((t) => (
                  <div key={t.title} className="border-t border-[#D8D1C5] pt-4 print-avoid-break">
                    <p className="font-mono text-[11px] text-[#6B655D]">
                      {t.direction} · {t.impact} Impact
                    </p>
                    <h4 className="mt-1.5 font-serif text-[17px] font-medium text-[#181615]">
                      {t.title}
                    </h4>
                    <p className="mt-2 text-[13.5px] leading-[1.6] text-[#4B4640]">{t.summary}</p>
                    <p className="mt-2.5 text-[13px] leading-[1.55] text-[#181615]">
                      <span className="font-semibold">Implication:</span> {t.strategicImplication}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* CHAPTER 04 */}
            <section id="ch-04" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 04</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Competitive Landscape & Positioning
              </h2>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#322E29]">
                {report.competitiveLandscape.narrative}
              </p>

              <PositioningMatrixChart report={report} />

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Player</th>
                      <th className="px-3 py-2.5 font-medium">Pricing Model</th>
                      <th className="px-3 py-2.5 font-medium">Core Differentiator</th>
                      <th className="px-3 py-2.5 font-medium">Vulnerability</th>
                      <th className="px-3 py-2.5 font-medium text-right">Est. Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.competitiveLandscape.competitors.map((c) => (
                      <tr key={c.name} className={c.isSubject ? 'bg-[#EEF2F8]/60' : ''}>
                        <td className="px-3 py-3 align-top">
                          <span className="font-semibold text-[#181615]">{c.name}</span>
                          <div className="text-[11.5px] text-[#6B655D]">
                            {c.isSubject ? 'Subject Business' : c.category}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{c.pricingModel}</td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{c.differentiator}</td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{c.vulnerability}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#181615] align-top">
                          {c.marketSharePct.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mt-9 font-serif text-[20px] font-medium text-[#181615]">
                Porter’s Five Forces Diagnostic
              </h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Force</th>
                      <th className="px-3 py-2.5 font-medium">Pressure</th>
                      <th className="px-3 py-2.5 font-medium text-right">Score</th>
                      <th className="px-3 py-2.5 font-medium">Analysis</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.competitiveLandscape.portersForces.map((f) => (
                      <tr key={f.force}>
                        <td className="px-3 py-3 font-semibold text-[#181615] align-top">{f.force}</td>
                        <td className="px-3 py-3 font-mono text-[12px] text-[#4B4640] align-top">
                          {f.rating}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#1B3B6F] align-top">
                          {f.score.toFixed(1)} / 5
                        </td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{f.explanation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-8 border-t border-[#E6E1D7] pt-5">
                <p className="font-mono text-[10.5px] tracking-[0.06em] text-[#6B655D]">
                  DEFENSIBILITY & MOAT ASSESSMENT
                </p>
                <p className="mt-2 max-w-[68ch] text-[14.5px] leading-[1.65] text-[#322E29]">
                  {report.competitiveLandscape.moatAssessment}
                </p>
              </div>
            </section>

            {/* CHAPTER 05 */}
            <section id="ch-05" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 05</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Ideal Customer Profile & Demand Dynamics
              </h2>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#322E29]">
                {report.customerProfile.narrative}
              </p>

              <h3 className="mt-8 font-serif text-[19px] font-medium text-[#181615]">
                Core Jobs-To-Be-Done
              </h3>
              <ol className="mt-3 space-y-2.5 text-[14.5px] text-[#322E29]">
                {report.customerProfile.jobsToBeDone.map((j, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-mono text-[12px] text-[#1B3B6F] mt-0.5 shrink-0">0{i + 1}</span>
                    <span>{j}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-9 divide-y divide-[#D8D1C5] border-y border-[#D8D1C5]">
                {report.customerProfile.personas.map((p) => (
                  <div key={p.name} className="grid grid-cols-1 gap-6 py-7 md:grid-cols-[240px_1fr] print-avoid-break">
                    <div>
                      <p className="font-mono text-[11px] text-[#1B3B6F]">{p.segment}</p>
                      <h3 className="mt-1 font-serif text-[21px] font-medium text-[#181615]">{p.name}</h3>
                      <p className="text-[13.5px] font-medium text-[#4B4640]">{p.role}</p>
                      <p className="mt-2 text-[12.5px] leading-[1.5] text-[#6B655D]">{p.firmographics}</p>
                    </div>
                    <dl className="grid grid-cols-1 gap-4 text-[13.5px] sm:grid-cols-2">
                      <div>
                        <dt className="font-mono text-[10.5px] text-[#6B655D]">PRIMARY PAIN</dt>
                        <dd className="mt-1 text-[#322E29]">{p.primaryPain}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10.5px] text-[#6B655D]">BUYING TRIGGER</dt>
                        <dd className="mt-1 text-[#322E29]">{p.buyingTrigger}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10.5px] text-[#6B655D]">KEY OBJECTION</dt>
                        <dd className="mt-1 text-[#322E29]">{p.keyObjection}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10.5px] text-[#6B655D]">MESSAGING HOOK</dt>
                        <dd className="mt-1 italic text-[#181615]">{p.messagingHook}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </section>

            {/* CHAPTER 06 */}
            <section id="ch-06" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 06</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                SWOT & Strategic Leverage Synthesis
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
                {(
                  [
                    ['Strengths', report.swot.strengths, 'text-[#1E4D3B]'],
                    ['Weaknesses', report.swot.weaknesses, 'text-[#8B6A3E]'],
                    ['Opportunities', report.swot.opportunities, 'text-[#1B3B6F]'],
                    ['Threats', report.swot.threats, 'text-[#7F2F2F]'],
                  ] as const
                ).map(([label, items, color]) => (
                  <div key={label} className="border-t border-[#181615] pt-4 print-avoid-break">
                    <h3 className={`font-serif text-[20px] font-medium ${color}`}>{label}</h3>
                    <ul className="mt-4 space-y-4">
                      {items.map((item) => (
                        <li key={item.title} className="border-b border-[#EDE9E0] pb-3.5 last:border-b-0">
                          <p className="text-[14px] font-semibold text-[#181615]">{item.title}</p>
                          <p className="mt-1 text-[13px] leading-[1.55] text-[#4B4640]">{item.detail}</p>
                          {item.action && (
                            <p className="mt-1.5 text-[12.5px] text-[#1B3B6F]">
                              <span className="font-medium">Action:</span> {item.action}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* CHAPTER 07 */}
            <section id="ch-07" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 07</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Growth Strategy & Go-To-Market Playbook
              </h2>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#322E29]">
                {report.growthStrategy.narrative}
              </p>

              <GrowthImpactChart report={report} />

              <div className="divide-y divide-[#D8D1C5]">
                {report.growthStrategy.initiatives.map((init) => (
                  <div key={init.title} className="py-6 print-avoid-break">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-[19px] font-medium text-[#181615]">
                        0{init.rank}. {init.title}
                      </h3>
                      <span className="font-mono text-[12px] text-[#1B3B6F]">{init.expectedLift}</span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] text-[#6B655D]">
                      {init.channel} · Effort: {init.effort} · {init.horizon} · Primary KPI: {init.primaryKpi}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-[13.5px] text-[#322E29]">
                      {init.steps.map((step, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="text-[#6B655D] shrink-0">—</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <h3 className="mt-9 font-serif text-[20px] font-medium text-[#181615]">
                Pricing & Packaging Recommendations
              </h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[580px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Tier</th>
                      <th className="px-3 py-2.5 font-medium">Target Buyer</th>
                      <th className="px-3 py-2.5 font-medium">Price</th>
                      <th className="px-3 py-2.5 font-medium">Value Metric & Rationale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.growthStrategy.pricingRecommendations.map((p) => (
                      <tr key={p.tierName}>
                        <td className="px-3 py-3 font-semibold text-[#181615] align-top">{p.tierName}</td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{p.targetBuyer}</td>
                        <td className="px-3 py-3 font-mono text-[12.5px] text-[#1B3B6F] tabular-nums align-top">
                          {p.suggestedPrice}
                        </td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">
                          <span className="font-medium text-[#181615]">{p.valueMetric}.</span> {p.rationale}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CHAPTER 08 */}
            <section id="ch-08" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 08</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Three-Year Financial & Unit Economics Framework
              </h2>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#322E29]">
                {report.financialFramework.narrative}
              </p>

              <RevenueProjectionChart report={report} />

              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Fiscal Year</th>
                      <th className="px-3 py-2.5 font-medium text-right">Conservative</th>
                      <th className="px-3 py-2.5 font-medium text-right">Base Case</th>
                      <th className="px-3 py-2.5 font-medium text-right">Upside</th>
                      <th className="px-3 py-2.5 font-medium text-right">Gross Margin</th>
                      <th className="px-3 py-2.5 font-medium text-right">Op. Margin</th>
                      <th className="px-3 py-2.5 font-medium">Scale Assumption</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.financialFramework.projections.map((p) => (
                      <tr key={p.year}>
                        <td className="px-3 py-3 font-semibold text-[#181615]">{p.year}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#4B4640]">
                          {p.conservativeM.toFixed(1)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono font-medium tabular-nums text-[#1B3B6F]">
                          {p.baseM.toFixed(1)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#8B6A3E]">
                          {p.upsideM.toFixed(1)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#181615]">
                          {p.grossMarginPct.toFixed(0)}%
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#4B4640]">
                          {p.operatingMarginPct.toFixed(0)}%
                        </td>
                        <td className="px-3 py-3 text-[#4B4640]">{p.customerCountLabel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mt-9 font-serif text-[20px] font-medium text-[#181615]">
                Unit Economics Benchmarks
              </h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Metric</th>
                      <th className="px-3 py-2.5 font-medium text-right">Estimate</th>
                      <th className="px-3 py-2.5 font-medium text-right">Target</th>
                      <th className="px-3 py-2.5 font-medium">Primary Lever</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.financialFramework.unitEconomics.map((u) => (
                      <tr key={u.metric}>
                        <td className="px-3 py-3 font-semibold text-[#181615]">{u.metric}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#4B4640]">
                          {u.currentEstimate}
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#1B3B6F]">
                          {u.targetBenchmark}
                        </td>
                        <td className="px-3 py-3 text-[#4B4640]">{u.lever}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[12.5px] italic text-[#6B655D]">
                {report.financialFramework.disclaimer}
              </p>
            </section>

            {/* CHAPTER 09 */}
            <section id="ch-09" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 09</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Execution Roadmap: 90-Day Sprint & 12-Month Plan
              </h2>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#322E29]">
                {report.roadmap.narrative}
              </p>
              <div className="mt-7 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Phase</th>
                      <th className="px-3 py-2.5 font-medium">Window</th>
                      <th className="px-3 py-2.5 font-medium">Initiative</th>
                      <th className="px-3 py-2.5 font-medium">Owner</th>
                      <th className="px-3 py-2.5 font-medium">Deliverable & Success Criteria</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.roadmap.milestones.map((m) => (
                      <tr key={`${m.phase}-${m.initiative}`}>
                        <td className="px-3 py-3 font-mono text-[12px] text-[#1B3B6F] align-top">{m.phase}</td>
                        <td className="px-3 py-3 font-mono text-[12px] text-[#4B4640] whitespace-nowrap align-top">
                          {m.timeframe}
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#181615] align-top">{m.initiative}</td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{m.owner}</td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">
                          <span className="text-[#181615]">{m.deliverable}.</span> {m.successCriteria}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CHAPTER 10 */}
            <section id="ch-10" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 10</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Operational Risk Register & Mitigation Matrix
              </h2>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#322E29]">
                {report.riskRegister.narrative}
              </p>
              <div className="mt-7 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                      <th className="px-3 py-2.5 font-medium">Category</th>
                      <th className="px-3 py-2.5 font-medium">Risk</th>
                      <th className="px-3 py-2.5 font-medium">Likelihood / Severity</th>
                      <th className="px-3 py-2.5 font-medium">Early Indicator</th>
                      <th className="px-3 py-2.5 font-medium">Mitigation Playbook</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE9E0]">
                    {report.riskRegister.risks.map((r) => (
                      <tr key={r.risk}>
                        <td className="px-3 py-3 font-mono text-[12px] text-[#6B655D] align-top">{r.category}</td>
                        <td className="px-3 py-3 font-semibold text-[#181615] align-top">{r.risk}</td>
                        <td className="px-3 py-3 font-mono text-[12px] text-[#4B4640] whitespace-nowrap align-top">
                          {r.likelihood} / {r.severity}
                        </td>
                        <td className="px-3 py-3 text-[#4B4640] align-top">{r.earlyIndicator}</td>
                        <td className="px-3 py-3 text-[#322E29] align-top">{r.mitigation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CHAPTER 11 */}
            <section id="ch-11" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 11</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Governance Scorecard & Quarterly OKRs
              </h2>
              <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#322E29]">
                {report.governanceOkrs.narrative}
              </p>

              <div className="mt-8 space-y-8">
                {report.governanceOkrs.objectives.map((obj, idx) => (
                  <div key={obj.objective} className="print-avoid-break">
                    <p className="font-mono text-[11px] text-[#6B655D]">
                      OBJECTIVE 0{idx + 1} · {obj.owner.toUpperCase()}
                    </p>
                    <h3 className="mt-1 font-serif text-[20px] font-medium text-[#181615]">
                      {obj.objective}
                    </h3>
                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full min-w-[480px] border-collapse text-left text-[13.5px]">
                        <thead>
                          <tr className="border-b border-[#181615] bg-[#FAF8F4] font-mono text-[11px] text-[#4B4640]">
                            <th className="px-3 py-2 font-medium">Key Result</th>
                            <th className="px-3 py-2 font-medium text-right">Target</th>
                            <th className="px-3 py-2 font-medium text-right">Cadence</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EDE9E0]">
                          {obj.keyResults.map((kr) => (
                            <tr key={kr.kr}>
                              <td className="px-3 py-2.5 text-[#322E29]">{kr.kr}</td>
                              <td className="px-3 py-2.5 text-right font-mono tabular-nums font-medium text-[#1B3B6F]">
                                {kr.target}
                              </td>
                              <td className="px-3 py-2.5 text-right font-mono text-[12px] text-[#6B655D]">
                                {kr.cadence}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* CHAPTER 12 */}
            <section id="ch-12" className="scroll-mt-36 py-12 print-page-break">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">CHAPTER 12</p>
              <h2 className="mt-2 font-serif text-[28px] font-medium text-[#181615]">
                Citations & Research Bibliography
              </h2>
              <p className="mt-4 max-w-[68ch] text-[14.5px] leading-[1.65] text-[#4B4640]">
                All strategic analyses are anchored in the submitted business URL and corroborating public sources retrieved during research.
              </p>

              <ol className="mt-7 divide-y divide-[#EDE9E0]">
                {report.sources.map((src) => {
                  const href = sanitizeExternalHref(src.url);
                  return (
                    <li key={src.id} className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[44px_1fr]">
                      <span className="font-mono text-[12px] font-medium text-[#1B3B6F]">{src.id}</span>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#181615]">
                          {src.title}
                          <span className="ml-2 font-mono text-[11px] font-normal text-[#6B655D]">
                            {src.category}
                          </span>
                        </p>
                        {href && (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-0.5 inline-flex items-center gap-1 break-all text-[12.5px] text-[#1B3B6F] hover:underline"
                          >
                            {href}
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        )}
                        {src.snippet && (
                          <p className="mt-1 text-[12.5px] text-[#6B655D]">{src.snippet}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Final Colophon CTA */}
              <div className="no-print mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#181615] pt-7">
                <div>
                  <p className="font-serif text-[20px] font-medium text-[#181615]">
                    Ready to distribute this monograph?
                  </p>
                  <p className="mt-1 text-[13.5px] text-[#4B4640]">
                    Download the vector-formatted multi-page PDF or standalone HTML5 edition.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isExportingPdf}
                  onClick={() => onDownloadPdf(report)}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[#1B3B6F] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#142D56] disabled:opacity-65 whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4" />
                  {isExportingPdf ? 'Building PDF…' : 'Download PDF Report'}
                </button>
              </div>
            </section>
          </div>
        </article>
      </div>
    </div>
  );
}
