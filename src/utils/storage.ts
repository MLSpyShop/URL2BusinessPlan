import type { BusinessPlanReport } from '../types/report';

const STORAGE_KEY = 'folio_strategy_reports_v1';
const MAX_SAVED_REPORTS = 15;

export function loadSavedReports(): BusinessPlanReport[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is BusinessPlanReport =>
        Boolean(item && typeof item === 'object' && typeof item.id === 'string' && typeof item.reportTitle === 'string'),
    );
  } catch {
    return [];
  }
}

export function saveReportToLibrary(report: BusinessPlanReport): BusinessPlanReport[] {
  if (report.isSample) return loadSavedReports();
  const current = loadSavedReports().filter((r) => r.id !== report.id);
  const next = [report, ...current].slice(0, MAX_SAVED_REPORTS);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function deleteReportFromLibrary(id: string): BusinessPlanReport[] {
  const next = loadSavedReports().filter((r) => r.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors gracefully
  }
  return next;
}
