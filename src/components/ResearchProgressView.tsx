import { useEffect, useState } from 'react';
import { Check, ExternalLink, Loader2 } from 'lucide-react';
import type { ReportSource, ResearchProgressEvent } from '../types/report';
import { sanitizeExternalHref } from '../utils/validation';

interface ResearchProgressViewProps {
  preparedFor: string;
  businessUrl: string;
  currentPhase: number;
  draftedChars: number;
  events: ResearchProgressEvent[];
  discoveredSources: ReportSource[];
  searchQueries: string[];
  onCancel: () => void;
}

const PHASES = [
  { num: 1, title: 'Official Knowledge Base Audit', desc: 'Inspecting submitted business URL for offerings, positioning, and pricing.' },
  { num: 2, title: 'Market & Competitive Intelligence', desc: 'Searching live market sizing, CAGR trends, competitors, and benchmarks.' },
  { num: 3, title: 'Strategic Synthesis & Monograph Assembly', desc: 'Drafting 12 chapters, financial frameworks, charts, and 12-month roadmap.' },
  { num: 4, title: 'Report Finalization', desc: 'Preparing interactive HTML5 monograph and downloadable PDF.' },
];

function formatElapsed(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function ResearchProgressView({
  preparedFor,
  businessUrl,
  currentPhase,
  draftedChars,
  events,
  discoveredSources,
  searchQueries,
  onCancel,
}: ResearchProgressViewProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const latestMessage =
    [...events].reverse().find((e) => e.message)?.message || 'Preparing research session…';

  return (
    <section className="mx-auto max-w-[1040px] px-6 py-16">
      <div className="border border-[#DDD7CB] bg-white p-8 md:p-12 monograph-shadow">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E6E1D7] pb-6">
          <div>
            <p className="font-mono text-[11.5px] tracking-[0.06em] text-[#6B655D]">
              Live research session · Prepared for {preparedFor} · Elapsed{' '}
              <span className="tabular-nums text-[#181615]">{formatElapsed(elapsedSeconds)}</span>
            </p>
            <h1 className="mt-2 font-serif text-[32px] leading-[1.15] font-medium text-[#181615]">
              Compiling strategic monograph
            </h1>
            <p className="mt-2 text-[14.5px] text-[#4B4640] break-all">{businessUrl}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer border border-[#D8D1C5] px-4 py-2 text-[13px] font-medium text-[#4B4640] transition-colors hover:border-[#181615] hover:text-[#181615] whitespace-nowrap shrink-0"
          >
            Cancel Research
          </button>
        </div>

        {/* Phase stepper */}
        <ol className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-4">
          {PHASES.map((phase) => {
            const done = currentPhase > phase.num;
            const active = currentPhase === phase.num;
            return (
              <li key={phase.num} className="border-t border-[#E6E1D7] pt-4">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.05em]">
                  {done ? (
                    <span className="inline-flex h-5 w-5 items-center justify-center bg-[#1E4D3B] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : active ? (
                    <span className="inline-flex h-5 w-5 items-center justify-center bg-[#1B3B6F] text-white">
                      <Loader2 className="h-3 w-3 animate-spin" />
                    </span>
                  ) : (
                    <span className="inline-flex h-5 w-5 items-center justify-center border border-[#D8D1C5] text-[#6B655D]">
                      {phase.num}
                    </span>
                  )}
                  <span className={active ? 'text-[#1B3B6F] font-medium' : done ? 'text-[#1E4D3B]' : 'text-[#6B655D]'}>
                    {done ? 'Complete' : active ? 'In progress' : 'Queued'}
                  </span>
                </div>
                <h2 className="mt-2.5 font-serif text-[16px] font-medium text-[#181615]">
                  {phase.title}
                </h2>
                <p className="mt-1 text-[12.5px] leading-[1.55] text-[#6B655D]">{phase.desc}</p>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 bg-[#F8F6F1] px-5 py-4 border border-[#E6E1D7]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13.5px] font-medium text-[#181615]" aria-live="polite">
              {latestMessage}
            </p>
            {draftedChars > 0 && (
              <span className="font-mono text-[12px] text-[#1B3B6F] tabular-nums">
                {draftedChars.toLocaleString()} chars streamed
              </span>
            )}
          </div>
          {elapsedSeconds >= 20 && currentPhase < 4 && (
            <p className="mt-1.5 text-[12.5px] text-[#6B655D]">
              Deep site reading and live web search typically take 30–90 seconds depending on API demand. Keep this tab open while streaming completes.
            </p>
          )}
        </div>

        {/* Live research trail */}
        <div className="mt-8 grid grid-cols-1 gap-8 border-t border-[#E6E1D7] pt-8 md:grid-cols-2">
          <div>
            <h3 className="font-mono text-[11px] tracking-[0.06em] text-[#6B655D]">
              Research queries ({searchQueries.length})
            </h3>
            {searchQueries.length === 0 ? (
              <p className="mt-3 text-[13px] text-[#6B655D]">
                Queries appear here as live web market research runs.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-[13px] text-[#4B4640]">
                {searchQueries.map((q, idx) => (
                  <li key={`${q}-${idx}`} className="border-b border-[#EDE9E0] pb-2">
                    {q}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="font-mono text-[11px] tracking-[0.06em] text-[#6B655D]">
              Grounded sources ({discoveredSources.length})
            </h3>
            <ul className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pr-1 text-[13px]">
              {discoveredSources.map((src, idx) => {
                const href = sanitizeExternalHref(src.url);
                return (
                  <li key={`${src.url}-${idx}`} className="border-b border-[#EDE9E0] pb-2">
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-[#1B3B6F] hover:underline"
                      >
                        <span className="truncate max-w-[340px]">{src.title || src.domain}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="font-medium text-[#181615]">{src.title}</span>
                    )}
                    <p className="font-mono text-[11px] text-[#6B655D]">
                      {src.domain} · {src.category}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
