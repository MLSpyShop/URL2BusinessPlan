import type { AppView } from '../types/report';

interface HeaderProps {
  activeView: AppView;
  libraryCount: number;
  onNavigate: (view: AppView) => void;
  onOpenSample: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export function Header({
  activeView,
  libraryCount,
  onNavigate,
  onOpenSample,
  onScrollToSection,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#DDD7CB] bg-[#F8F6F1]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        <button
          type="button"
          onClick={() => onNavigate('studio')}
          className="font-serif text-[21px] font-medium tracking-[-0.015em] text-[#181615] transition-opacity hover:opacity-75 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Folio Strategy
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-[#4B4640]"
        >
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 transition-colors hover:text-[#181615] ${
              activeView === 'studio'
                ? 'text-[#181615] border-b border-[#1B3B6F]'
                : 'border-b border-transparent'
            }`}
          >
            Studio
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('methodology')}
            className="whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b border-transparent transition-colors hover:text-[#181615]"
          >
            Methodology
          </button>
          <button
            type="button"
            onClick={onOpenSample}
            className="whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b border-transparent transition-colors hover:text-[#181615]"
          >
            Sample Report
          </button>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 transition-colors hover:text-[#181615] ${
              activeView === 'library'
                ? 'text-[#181615] border-b border-[#1B3B6F]'
                : 'border-b border-transparent'
            }`}
          >
            Library{libraryCount > 0 ? ` (${libraryCount})` : ''}
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onScrollToSection('intake-form')}
            className="whitespace-nowrap shrink-0 cursor-pointer bg-[#1B3B6F] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#142D56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
          >
            New Report
          </button>
        </div>
      </div>
    </header>
  );
}
