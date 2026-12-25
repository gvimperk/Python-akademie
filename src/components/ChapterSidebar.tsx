import { CheckCircle2, ChevronDown, ChevronRight, Circle, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type { Chapter } from '../types/curriculum';

interface ChapterSidebarProps {
  chapters: Chapter[];
  activeExerciseId: string;
  completedIds: string[];
  expandedChapters: Record<string, boolean>;
  onToggleChapter: (chapterId: string) => void;
  onSelectExercise: (exerciseId: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

/**
 * Zavíratelný strom 6 kapitol kurzu s průběžným odškrtáváním splněných úloh.
 */
export function ChapterSidebar({
  chapters,
  activeExerciseId,
  completedIds,
  expandedChapters,
  onToggleChapter,
  onSelectExercise,
  collapsed,
  onToggleCollapse,
}: ChapterSidebarProps) {
  const completedSet = new Set(completedIds);

  if (collapsed) {
    return (
      <div className="hidden lg:flex flex-col items-center w-12 shrink-0 bg-white border-r border-slate-200 py-3 gap-3">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="Rozbalit osnovu kapitol"
          title="Rozbalit osnovu kapitol"
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center gap-2 mt-1">
          {chapters.map((chapter) => {
            const doneCount = chapter.exercises.filter((ex) => completedSet.has(ex.id)).length;
            const isCurrent = chapter.exercises.some((ex) => ex.id === activeExerciseId);
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => {
                  onToggleCollapse();
                  onSelectExercise(chapter.exercises[0].id);
                }}
                aria-label={`Kapitola ${chapter.number}: ${chapter.title} (${doneCount}/${chapter.exercises.length})`}
                title={`Kapitola ${chapter.number}: ${chapter.title}`}
                className={`w-8 h-8 rounded-md text-xs font-mono font-semibold tabular-nums transition-colors ${
                  isCurrent
                    ? 'bg-blue-700 text-white'
                    : doneCount === chapter.exercises.length
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {chapter.number}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <aside
      aria-label="Osnova kurzu"
      className="w-full lg:w-72 shrink-0 bg-white border-r border-slate-200 flex flex-col min-h-0"
    >
      <div className="h-11 px-4 border-b border-slate-200 flex items-center justify-between shrink-0">
        <span className="text-xs font-semibold text-slate-700">Osnova kurzu (6 kapitol)</span>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="Sbalit panel kapitol"
          title="Sbalit panel kapitol"
          className="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      <nav className="academy-scroll flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {chapters.map((chapter) => {
          const isOpen = expandedChapters[chapter.id] ?? true;
          const chapterDone = chapter.exercises.filter((ex) => completedSet.has(ex.id)).length;
          const allDone = chapterDone === chapter.exercises.length;

          return (
            <div key={chapter.id} className="rounded-lg border border-slate-200/80 bg-slate-50/40 overflow-hidden">
              <button
                type="button"
                onClick={() => onToggleChapter(chapter.id)}
                aria-expanded={isOpen}
                className="w-full px-3 py-2.5 flex items-start justify-between gap-2 text-left hover:bg-slate-100/80 transition-colors"
              >
                <div className="flex items-start gap-2 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 leading-snug">
                      {chapter.number}. {chapter.title}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-xs font-mono tabular-nums shrink-0 ${
                    allDone ? 'text-emerald-700 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {chapterDone}/{chapter.exercises.length}
                </span>
              </button>

              {isOpen && (
                <ul className="px-1.5 pb-1.5 space-y-0.5">
                  {chapter.exercises.map((exercise) => {
                    const isCompleted = completedSet.has(exercise.id);
                    const isActive = exercise.id === activeExerciseId;

                    return (
                      <li key={exercise.id}>
                        <button
                          type="button"
                          onClick={() => onSelectExercise(exercise.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`w-full px-2.5 py-2 rounded-md flex items-center gap-2 text-left text-xs transition-colors ${
                            isActive
                              ? 'bg-blue-700 text-white font-medium'
                              : 'text-slate-700 hover:bg-white hover:text-slate-900'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-300' : 'text-emerald-600'}`}
                              aria-label="Splněno"
                            />
                          ) : (
                            <Circle
                              className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-blue-200' : 'text-slate-300'}`}
                              aria-hidden="true"
                            />
                          )}
                          <span className="font-mono tabular-nums opacity-80 shrink-0">{exercise.orderLabel}</span>
                          <span className="truncate">{exercise.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
