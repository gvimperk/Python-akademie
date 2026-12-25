import { BookOpen, Code2, Menu, TerminalSquare, X } from 'lucide-react';
import type { AppMode } from '../types/curriculum';

interface TopBarProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  completedCount: number;
  totalCount: number;
  mobileNavOpen: boolean;
  onToggleMobileNav: () => void;
}

/**
 * Horní navigační lišta se 3 zónami: název aplikace, přepínač režimů (Kurz / Sandbox) a postup kurzem.
 */
export function TopBar({
  mode,
  onModeChange,
  completedCount,
  totalCount,
  mobileNavOpen,
  onToggleMobileNav,
}: TopBarProps) {
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-4">
      {/* Zóna 1: Název aplikace + mobilní tlačítko menu */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileNav}
          aria-label={mobileNavOpen ? 'Zavřít navigaci kapitol' : 'Otevřít navigaci kapitol'}
          aria-expanded={mobileNavOpen}
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <div
            aria-hidden="true"
            className="hidden sm:flex w-8 h-8 rounded-lg bg-blue-700 text-white items-center justify-center shrink-0"
          >
            <Code2 className="w-4 h-4" />
          </div>
          <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            Python Akademie
          </span>
        </div>
      </div>

      {/* Zóna 2: Přepínač dvou hlavních režimů */}
      <nav aria-label="Hlavní režimy aplikace" className="flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/80 shrink-0">
        <button
          type="button"
          onClick={() => onModeChange('course')}
          aria-pressed={mode === 'course'}
          className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
            mode === 'course'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Kurz (Teorie + Úkoly)</span>
          <span className="sm:hidden">Kurz</span>
        </button>

        <button
          type="button"
          onClick={() => onModeChange('sandbox')}
          aria-pressed={mode === 'sandbox'}
          className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
            mode === 'sandbox'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <TerminalSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Volný Sandbox</span>
          <span className="sm:hidden">Sandbox</span>
        </button>
      </nav>

      {/* Zóna 3: Přehled postupu v kurzu */}
      <div className="hidden md:flex items-center gap-3 shrink-0" aria-label={`Splněno ${completedCount} z ${totalCount} úloh`}>
        <div className="text-right">
          <div className="text-xs font-semibold text-slate-900 font-mono tabular-nums whitespace-nowrap">
            {completedCount} / {totalCount} splněno
          </div>
          <div className="w-28 h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
