import { Download, FileText, Trash2 } from 'lucide-react';
import type { BusinessPlanReport } from '../types/report';
import { countReportWords, estimateReportPages } from '../utils/reportParser';

interface LibraryViewProps {
  reports: BusinessPlanReport[];
  sampleReport: BusinessPlanReport;
  isExportingPdf: boolean;
  onOpenReport: (report: BusinessPlanReport) => void;
  onDownloadPdf: (report: BusinessPlanReport) => void;
  onDeleteReport: (id: string) => void;
  onStartNew: () => void;
}

export function LibraryView({
  reports,
  sampleReport,
  isExportingPdf,
  onOpenReport,
  onDownloadPdf,
  onDeleteReport,
  onStartNew,
}: LibraryViewProps) {
  return (
    <section className="mx-auto max-w-[1120px] px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#181615] pb-6">
        <div>
          <p className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">ARCHIVE</p>
          <h1 className="mt-2 font-serif text-[36px] leading-[1.15] font-medium text-[#181615]">
            Report Library
          </h1>
          <p className="mt-2 text-[15px] text-[#4B4640]">
            Generated monographs saved in this browser for instant reading and PDF download.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNew}
          className="cursor-pointer bg-[#1B3B6F] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#142D56] whitespace-nowrap shrink-0"
        >
          Generate New Report
        </button>
      </div>

      {/* User Saved Reports */}
      <div className="mt-10">
        <h2 className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">
          YOUR GENERATED REPORTS ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <div className="mt-4 border border-[#DDD7CB] bg-white px-8 py-12 text-center">
            <p className="font-serif text-[21px] text-[#181615]">No saved reports yet</p>
            <p className="mx-auto mt-2 max-w-md text-[14px] text-[#4B4640]">
              Enter your name and business URL in the studio to generate your first strategic business plan monograph.
            </p>
            <button
              type="button"
              onClick={onStartNew}
              className="mt-6 cursor-pointer bg-[#1B3B6F] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#142D56]"
            >
              Go to Studio
            </button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[#DDD7CB] border-y border-[#DDD7CB] bg-white">
            {reports.map((rep) => {
              const words = countReportWords(rep);
              const pages = estimateReportPages(rep);
              const dateStr = new Date(rep.generatedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });
              return (
                <li
                  key={rep.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-5"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-[#6B655D]">
                      {rep.referenceCode} · {dateStr} · ~{words.toLocaleString()} words · Est. {pages} pp.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenReport(rep)}
                      className="mt-1 cursor-pointer text-left font-serif text-[20px] font-medium text-[#181615] hover:text-[#1B3B6F]"
                    >
                      {rep.reportTitle}
                    </button>
                    <p className="mt-0.5 text-[13px] text-[#4B4640]">
                      Prepared for {rep.preparedFor} · {rep.domain}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenReport(rep)}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D8D1C5] px-3.5 py-2 text-[12.5px] font-medium text-[#181615] hover:border-[#181615] whitespace-nowrap"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Open
                    </button>
                    <button
                      type="button"
                      disabled={isExportingPdf}
                      onClick={() => onDownloadPdf(rep)}
                      className="inline-flex cursor-pointer items-center gap-1.5 bg-[#1B3B6F] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[#142D56] disabled:opacity-65 whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReport(rep.id)}
                      aria-label={`Delete ${rep.businessName} report`}
                      className="inline-flex cursor-pointer items-center justify-center border border-[#D8D1C5] p-2 text-[#6B655D] hover:border-[#7F2F2F] hover:text-[#7F2F2F]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Reference Archive Sample */}
      <div className="mt-12">
        <h2 className="font-mono text-[11px] tracking-[0.08em] text-[#6B655D]">
          ILLUSTRATIVE ARCHIVE EDITION
        </h2>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border border-[#DDD7CB] bg-white px-6 py-5">
          <div className="min-w-0">
            <p className="font-mono text-[11px] text-[#6B655D]">
              {sampleReport.referenceCode} · Sample Benchmark · 12 Chapters · {sampleReport.sources.length} sources
            </p>
            <button
              type="button"
              onClick={() => onOpenReport(sampleReport)}
              className="mt-1 cursor-pointer text-left font-serif text-[20px] font-medium text-[#181615] hover:text-[#1B3B6F]"
            >
              {sampleReport.reportTitle}
            </button>
            <p className="mt-0.5 text-[13px] text-[#4B4640]">
              Explore a complete 12-chapter strategic monograph and test instant PDF download.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenReport(sampleReport)}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D8D1C5] px-3.5 py-2 text-[12.5px] font-medium text-[#181615] hover:border-[#181615] whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" />
              Read Sample
            </button>
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={() => onDownloadPdf(sampleReport)}
              className="inline-flex cursor-pointer items-center gap-1.5 bg-[#1B3B6F] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[#142D56] disabled:opacity-65 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              PDF
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
