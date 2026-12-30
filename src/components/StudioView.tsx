import { useState, type FormEvent } from 'react';
import { ArrowRight, Download, FileText } from 'lucide-react';
import type { BusinessPlanReport } from '../types/report';
import { countReportWords, estimateReportPages } from '../utils/reportParser';
import { validateIntakeForm } from '../utils/validation';
import { resolveAssetUrl } from '../utils/runtime';

interface StudioViewProps {
  sampleReport: BusinessPlanReport;
  savedCount: number;
  apiError: string | null;
  onSubmitResearch: (name: string, normalizedUrl: string) => void;
  onOpenSample: () => void;
  onOpenLibrary: () => void;
  onDownloadSamplePdf: () => void;
  isExportingPdf: boolean;
}

const SYLLABUS = [
  ['01', 'Executive Summary & Thesis'],
  ['02', 'Official Knowledge Base Audit'],
  ['03', 'Market Architecture & Sizing'],
  ['04', 'Competitive Landscape & Matrix'],
  ['05', 'Customer Profile & Personas'],
  ['06', 'SWOT & Leverage Synthesis'],
  ['07', 'Growth & GTM Playbook'],
  ['08', '3-Year Financial Framework'],
  ['09', '90-Day & 12-Month Roadmap'],
  ['10', 'Operational Risk Register'],
  ['11', 'Governance & Quarterly OKRs'],
  ['12', 'Citations & Bibliography'],
];

const HERO_IMAGE = resolveAssetUrl('/src/assets/images/hero_monograph_desk_1798638715541.jpg');

export function StudioView({
  sampleReport,
  savedCount,
  apiError,
  onSubmitResearch,
  onOpenSample,
  onOpenLibrary,
  onDownloadSamplePdf,
  isExportingPdf,
}: StudioViewProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [errors, setErrors] = useState<{ name?: string; url?: string }>({});
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateIntakeForm(name, url);
    if (!result.valid || !result.normalizedName || !result.normalizedUrl) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    onSubmitResearch(result.normalizedName, result.normalizedUrl);
  };

  const sampleWords = countReportWords(sampleReport);
  const samplePages = estimateReportPages(sampleReport);

  return (
    <div>
      {/* HERO & STRICT TWO-INPUT INTAKE */}
      <section className="mx-auto max-w-[1200px] px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch lg:gap-14">
          {/* Left Column: Headline + Two-Field Intake Form */}
          <div className="flex flex-col justify-center">
            <p className="font-mono text-[12px] text-[#6B655D]">
              Deep research intelligence · Instant PDF monograph
            </p>
            <h1 className="mt-4 font-serif text-[clamp(2.35rem,4.1vw,3.55rem)] leading-[1.08] font-medium tracking-[-0.02em] text-[#181615]">
              Turn your website into a boardroom business plan.
            </h1>
            <p className="mt-5 max-w-[54ch] text-[16px] leading-[1.65] text-[#4B4640]">
              Supply your name and business URL. We inspect your site as the official knowledge base, run live web market analysis, and compile a comprehensive 12-chapter HTML5 report ready for instant PDF download.
            </p>

            <form
              id="intake-form"
              onSubmit={handleSubmit}
              noValidate
              className="mt-8 border border-[#DDD7CB] bg-white p-6 sm:p-7 monograph-shadow"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="founder-name"
                    className="block text-[12.5px] font-medium text-[#4B4640]"
                  >
                    Your Name
                  </label>
                  <input
                    id="founder-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Claire Bennett"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    className="mt-2 w-full border-b border-[#BDB5A6] bg-[#FAF8F4] px-3.5 py-2.5 text-[14.5px] text-[#181615] placeholder:text-[#8E877D] focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
                  />
                  {errors.name && (
                    <p id="name-error" className="mt-1.5 text-[12px] text-[#7F2F2F]" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="business-url"
                    className="block text-[12.5px] font-medium text-[#4B4640]"
                  >
                    Business URL
                  </label>
                  <input
                    id="business-url"
                    name="url"
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    placeholder="https://yourcompany.com"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      if (errors.url) setErrors((prev) => ({ ...prev, url: undefined }));
                    }}
                    aria-invalid={Boolean(errors.url)}
                    aria-describedby={errors.url ? 'url-error' : undefined}
                    className="mt-2 w-full border-b border-[#BDB5A6] bg-[#FAF8F4] px-3.5 py-2.5 text-[14.5px] text-[#181615] placeholder:text-[#8E877D] focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
                  />
                  {errors.url && (
                    <p id="url-error" className="mt-1.5 text-[12px] text-[#7F2F2F]" role="alert">
                      {errors.url}
                    </p>
                  )}
                </div>
              </div>

              {apiError && (
                <div
                  role="alert"
                  className="mt-4 border border-[#E6C5C5] bg-[#FDF4F4] px-4 py-3 text-[13px] leading-[1.5] text-[#7F2F2F]"
                >
                  {apiError}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#1B3B6F] px-6 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#142D56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F] whitespace-nowrap shrink-0"
                >
                  Generate Report
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="text-[12.5px] text-[#6B655D]">
                  Two inputs only · Grounded live web research
                </p>
              </div>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-[13px] text-[#4B4640]">
              <button
                type="button"
                onClick={onOpenSample}
                className="cursor-pointer font-medium text-[#1B3B6F] underline underline-offset-4 hover:text-[#142D56]"
              >
                Inspect sample monograph
              </button>
              {savedCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="cursor-pointer text-[#4B4640] underline underline-offset-4 hover:text-[#181615]"
                >
                  Open saved library ({savedCount})
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Editorial Monograph Photograph */}
          <figure className="flex flex-col">
            <div className="relative min-h-[300px] flex-1 overflow-hidden border border-[#DDD7CB] bg-[#EDE9E0]">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Open printed strategic business monograph and fountain pen resting on a limestone desk"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EDE9E0] to-[#DFD9CC] p-10 text-center">
                  <p className="font-serif text-[26px] text-[#4B4640]">
                    12-Chapter Strategic Intelligence Monograph
                  </p>
                </div>
              )}
            </div>
            <figcaption className="mt-2.5 flex items-baseline justify-between gap-4 font-serif text-[12.5px] italic text-[#6B655D]">
              <span>Fig. 0 — Archival HTML5 &amp; vector PDF layout.</span>
              <span className="font-mono not-italic text-[11px] shrink-0">US Letter</span>
            </figcaption>
          </figure>
        </div>

        {/* Full-Width Key Specs Strip */}
        <div className="mt-14 grid grid-cols-2 gap-6 border-y border-[#D8D1C5] py-7 lg:grid-cols-4">
          <div>
            <p className="font-serif text-[28px] leading-none font-medium text-[#181615] tabular-nums">12</p>
            <p className="mt-2 text-[13px] font-medium text-[#181615]">Structured Chapters</p>
            <p className="mt-0.5 text-[12px] text-[#6B655D]">Audit to OKR scorecard</p>
          </div>
          <div>
            <p className="font-serif text-[28px] leading-none font-medium text-[#181615] tabular-nums">4</p>
            <p className="mt-2 text-[13px] font-medium text-[#181615]">Vector Analytical Charts</p>
            <p className="mt-0.5 text-[12px] text-[#6B655D]">TAM/SAM/SOM, Matrix &amp; Scenarios</p>
          </div>
          <div>
            <p className="font-serif text-[28px] leading-none font-medium text-[#181615] tabular-nums">2</p>
            <p className="mt-2 text-[13px] font-medium text-[#181615]">Required Inputs</p>
            <p className="mt-0.5 text-[12px] text-[#6B655D]">Name &amp; official website URL</p>
          </div>
          <div>
            <p className="font-serif text-[28px] leading-none font-medium text-[#181615] tabular-nums">PDF</p>
            <p className="mt-2 text-[13px] font-medium text-[#181615]">Instant Binary Export</p>
            <p className="mt-0.5 text-[12px] text-[#6B655D]">Plus standalone HTML5 file</p>
          </div>
        </div>
      </section>

      {/* METHODOLOGY SECTION */}
      <section id="methodology" className="scroll-mt-20 border-t border-[#DDD7CB] bg-white py-20">
        <div className="mx-auto max-w-[1200px] px-6">
          <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">RESEARCH METHODOLOGY</p>
          <h2 className="mt-2 max-w-2xl font-serif text-[34px] leading-[1.15] font-medium text-[#181615]">
            Three disciplined phases from raw URL to finished PDF.
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            <div className="border-t border-[#181615] pt-5">
              <p className="font-mono text-[12px] text-[#1B3B6F]">01</p>
              <h3 className="mt-3 font-serif text-[22px] font-medium text-[#181615]">
                Official Knowledge Base Extraction
              </h3>
              <p className="mt-3 text-[14.5px] leading-[1.65] text-[#4B4640]">
                Your URL is inspected directly to catalog core offerings, positioning, target segments, revenue mechanics, and observable digital conversion gaps—eliminating generic guesswork.
              </p>
            </div>
            <div className="border-t border-[#181615] pt-5">
              <p className="font-mono text-[12px] text-[#1B3B6F]">02</p>
              <h3 className="mt-3 font-serif text-[22px] font-medium text-[#181615]">
                Live Web Market & Competitor Analysis
              </h3>
              <p className="mt-3 text-[14.5px] leading-[1.65] text-[#4B4640]">
                Autonomous Google Search rounds gather current category sizing, CAGR outlook, named competitor pricing models, unit economics benchmarks, and verifiable citation URLs.
              </p>
            </div>
            <div className="border-t border-[#181615] pt-5">
              <p className="font-mono text-[12px] text-[#1B3B6F]">03</p>
              <h3 className="mt-3 font-serif text-[22px] font-medium text-[#181615]">
                HTML5 Monograph & Vector PDF Output
              </h3>
              <p className="mt-3 text-[14.5px] leading-[1.65] text-[#4B4640]">
                Findings are synthesized into 12 cohesive chapters featuring interactive SVG charts, structured tables, 90-day sprints, and a multi-page PDF built for immediate distribution.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 12-CHAPTER SYLLABUS + SAMPLE EDITION PREVIEW */}
      <section className="border-t border-[#DDD7CB] bg-[#F8F6F1] py-20">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-start">
            <div>
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">REPORT ARCHITECTURE</p>
              <h2 className="mt-2 font-serif text-[32px] leading-[1.15] font-medium text-[#181615]">
                Inside every generated monograph
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                {SYLLABUS.map(([num, title]) => (
                  <div
                    key={num}
                    className="flex items-baseline gap-3 border-b border-[#DDD7CB] py-3 text-[14px]"
                  >
                    <span className="font-mono text-[11.5px] text-[#1B3B6F] shrink-0">{num}</span>
                    <span className="text-[#181615]">{title}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[#DDD7CB] bg-white p-8 monograph-shadow">
              <p className="font-mono text-[11px] tracking-[0.06em] text-[#6B655D]">
                REFERENCE EDITION · {sampleReport.referenceCode}
              </p>
              <h3 className="mt-3 font-serif text-[25px] leading-[1.2] font-medium text-[#181615]">
                {sampleReport.reportTitle}
              </h3>
              <p className="mt-3 text-[14px] leading-[1.6] text-[#4B4640]">
                {sampleReport.reportSubtitle}
              </p>
              <p className="mt-4 font-mono text-[11.5px] text-[#6B655D] tabular-nums">
                ~{sampleWords.toLocaleString()} words · Est. {samplePages} PDF pages ·{' '}
                {sampleReport.sources.length} cited sources
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenSample}
                  className="inline-flex cursor-pointer items-center gap-2 border border-[#181615] px-4 py-2.5 text-[13px] font-medium text-[#181615] transition-colors hover:bg-[#181615] hover:text-white whitespace-nowrap shrink-0"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Read Sample Report
                </button>
                <button
                  type="button"
                  disabled={isExportingPdf}
                  onClick={onDownloadSamplePdf}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[#1B3B6F] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#142D56] disabled:opacity-65 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  {isExportingPdf ? 'Building PDF…' : 'Download Sample PDF'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
