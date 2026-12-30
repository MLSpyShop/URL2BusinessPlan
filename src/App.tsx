import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { LibraryView } from './components/LibraryView';
import { ReportViewer } from './components/ReportViewer';
import { ResearchProgressView } from './components/ResearchProgressView';
import { StudioView } from './components/StudioView';
import { SAMPLE_REPORT } from './data/sampleReport';
import type {
  AppView,
  BusinessPlanReport,
  ReportSource,
  ResearchProgressEvent,
} from './types/report';
import { generateStandaloneHtmlReport } from './utils/htmlExport';
import {
  deleteReportFromLibrary,
  loadSavedReports,
  saveReportToLibrary,
} from './utils/storage';
import { slugifyFilename } from './utils/validation';
import { apiUrl, hasExternalApiConfigured } from './utils/runtime';

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('studio');
  const [savedReports, setSavedReports] = useState<BusinessPlanReport[]>([]);
  const [currentReport, setCurrentReport] = useState<BusinessPlanReport | null>(null);

  const [researchTarget, setResearchTarget] = useState<{ name: string; url: string } | null>(null);
  const [currentPhase, setCurrentPhase] = useState(1);
  const [draftedChars, setDraftedChars] = useState(0);
  const [events, setEvents] = useState<ResearchProgressEvent[]>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [discoveredSources, setDiscoveredSources] = useState<ReportSource[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);

  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setSavedReports(loadSavedReports());
  }, []);

  const handleNavigate = useCallback((view: AppView) => {
    setExportError(null);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollToSection = useCallback(
    (sectionId: string) => {
      if (activeView !== 'studio') {
        setActiveView('studio');
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [activeView],
  );

  const handleOpenReport = useCallback((report: BusinessPlanReport) => {
    setCurrentReport(report);
    setExportError(null);
    setActiveView('report');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenSample = useCallback(() => {
    handleOpenReport(SAMPLE_REPORT);
  }, [handleOpenReport]);

  const handleCancelResearch = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setActiveView('studio');
  }, []);

  const handleStartResearch = useCallback(async (name: string, normalizedUrl: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setApiError(null);
    setExportError(null);
    setResearchTarget({ name, url: normalizedUrl });
    setCurrentPhase(1);
    setDraftedChars(0);
    setEvents([]);
    setSearchQueries([]);
    setDiscoveredSources([]);
    setActiveView('researching');
    window.scrollTo({ top: 0, behavior: 'auto' });

    try {
      const response = await fetch(apiUrl('/api/research/stream'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, url: normalizedUrl }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorMessage =
          (response.status === 404 || response.status === 405) && !hasExternalApiConfigured()
            ? 'Live report generation requires a connected backend server (GitHub Pages only hosts static files). Connect VITE_API_BASE_URL or inspect the full Sample Report below.'
            : 'Unable to start research. Please verify your URL and try again.';
        try {
          const data = (await response.json()) as { error?: string };
          if (data?.error) errorMessage = data.error;
        } catch {
          // Use fallback message
        }
        setApiError(errorMessage);
        setActiveView('studio');
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        setApiError('Streaming connection unavailable. Please retry.');
        setActiveView('studio');
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let receivedComplete = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split('\n\n');
        buffer = chunks.pop() || '';

        for (const chunk of chunks) {
          const line = chunk
            .split('\n')
            .find((l) => l.startsWith('data:'));
          if (!line) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          let evt: ResearchProgressEvent;
          try {
            evt = JSON.parse(jsonStr) as ResearchProgressEvent;
          } catch {
            continue;
          }

          setEvents((prev) => [...prev, evt]);
          if (evt.phase) setCurrentPhase((prev) => Math.max(prev, evt.phase!));
          if (typeof evt.draftedChars === 'number') setDraftedChars(evt.draftedChars);
          if (evt.type === 'search' && evt.query) {
            setSearchQueries((prev) => (prev.includes(evt.query!) ? prev : [...prev, evt.query!]));
          }
          if (evt.type === 'source' && evt.source) {
            setDiscoveredSources((prev) =>
              prev.some((s) => s.url === evt.source!.url) ? prev : [...prev, evt.source!],
            );
          }
          if (evt.type === 'error') {
            setApiError(evt.message || 'Research encountered an unexpected error.');
            setActiveView('studio');
            return;
          }
          if (evt.type === 'complete' && evt.report) {
            receivedComplete = true;
            const nextList = saveReportToLibrary(evt.report);
            setSavedReports(nextList);
            setCurrentReport(evt.report);
            setActiveView('report');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
        }
      }

      if (!receivedComplete && !controller.signal.aborted) {
        setApiError('The research stream ended before finishing. Please try again.');
        setActiveView('studio');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setApiError(
        err instanceof Error
          ? err.message
          : 'Network error while conducting research. Please retry.',
      );
      setActiveView('studio');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, []);

  const handleDownloadPdf = useCallback(async (report: BusinessPlanReport) => {
    setIsExportingPdf(true);
    setExportError(null);
    try {
      const response = await fetch(apiUrl('/api/export-pdf'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report }),
      });

      if (!response.ok) {
        let message =
          (response.status === 404 || response.status === 405) && !hasExternalApiConfigured()
            ? 'Server-side PDF export is unavailable on static hosting. Use Print (Save as PDF) or Export HTML5 instead.'
            : 'PDF generation failed. Please try again.';
        try {
          const errData = (await response.json()) as { error?: string };
          if (errData?.error) message = errData.error;
        } catch {
          // keep default message
        }
        setExportError(message);
        return;
      }

      const blob = await response.blob();
      const filename = `${slugifyFilename(report.businessName)}-strategic-plan.pdf`;
      triggerBlobDownload(blob, filename);
    } catch {
      setExportError('Unable to download PDF right now. Check your connection and retry.');
    } finally {
      setIsExportingPdf(false);
    }
  }, []);

  const handleDownloadHtml = useCallback((report: BusinessPlanReport) => {
    const html = generateStandaloneHtmlReport(report);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const filename = `${slugifyFilename(report.businessName)}-strategic-plan.html`;
    triggerBlobDownload(blob, filename);
  }, []);

  const handleDeleteReport = useCallback((id: string) => {
    const next = deleteReportFromLibrary(id);
    setSavedReports(next);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F6F1] text-[#181615]">
      <Header
        activeView={activeView}
        libraryCount={savedReports.length}
        onNavigate={handleNavigate}
        onOpenSample={handleOpenSample}
        onScrollToSection={handleScrollToSection}
      />

      <main className="flex-1">
        {activeView === 'studio' && (
          <StudioView
            sampleReport={SAMPLE_REPORT}
            savedCount={savedReports.length}
            apiError={apiError}
            onSubmitResearch={handleStartResearch}
            onOpenSample={handleOpenSample}
            onOpenLibrary={() => handleNavigate('library')}
            onDownloadSamplePdf={() => handleDownloadPdf(SAMPLE_REPORT)}
            isExportingPdf={isExportingPdf}
          />
        )}

        {activeView === 'researching' && researchTarget && (
          <ResearchProgressView
            preparedFor={researchTarget.name}
            businessUrl={researchTarget.url}
            currentPhase={currentPhase}
            draftedChars={draftedChars}
            events={events}
            discoveredSources={discoveredSources}
            searchQueries={searchQueries}
            onCancel={handleCancelResearch}
          />
        )}

        {activeView === 'report' && currentReport && (
          <ReportViewer
            report={currentReport}
            isExportingPdf={isExportingPdf}
            exportError={exportError}
            onDownloadPdf={handleDownloadPdf}
            onDownloadHtml={handleDownloadHtml}
            onBack={() => handleNavigate('studio')}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            reports={savedReports}
            sampleReport={SAMPLE_REPORT}
            isExportingPdf={isExportingPdf}
            onOpenReport={handleOpenReport}
            onDownloadPdf={handleDownloadPdf}
            onDeleteReport={handleDeleteReport}
            onStartNew={() => handleScrollToSection('intake-form')}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#DDD7CB] bg-[#F8F6F1] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 text-[12.5px] text-[#6B655D]">
          <span>Folio Strategy · Strategic Business Plan Monographs</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={handleOpenSample}
              className="cursor-pointer hover:text-[#181615]"
            >
              Sample Report
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('library')}
              className="cursor-pointer hover:text-[#181615]"
            >
              Library
            </button>
            <button
              type="button"
              onClick={() => handleScrollToSection('intake-form')}
              className="cursor-pointer hover:text-[#181615]"
            >
              New Report
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
