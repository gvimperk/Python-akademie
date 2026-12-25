import { BookOpen, CheckCircle2, ClipboardList, KeyRound, Lightbulb, Play } from 'lucide-react';
import { TOKEN_CLASS_MAP, tokenizePython } from '../engine/syntaxHighlighter';
import type { Chapter, Exercise, LessonTab } from '../types/curriculum';

interface LessonPaneProps {
  chapter: Chapter;
  exercise: Exercise;
  isCompleted: boolean;
  activeTab: LessonTab;
  onTabChange: (tab: LessonTab) => void;
  revealedSupportStep: number; // 0 = nic, 1 = Nápověda 1, 2 = Nápověda 2, 3 = Vzorové řešení
  onRevealNextSupport: (step: number) => void;
  onLoadExample: (code: string, stdin?: string) => void;
  onInsertSolution: (code: string) => void;
}

/**
 * Zobrazí barevně zvýrazněný úryvek Python kódu jen pro čtení (ukázky v teorii a vzorové řešení).
 */
function HighlightedCodeBlock({ code }: { code: string }) {
  const tokens = tokenizePython(code);
  return (
    <pre className="academy-scroll m-0 p-3.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[13.5px] leading-relaxed overflow-x-auto">
      <code>
        {tokens.map((token, idx) => (
          <span key={idx} className={TOKEN_CLASS_MAP[token.type]}>
            {token.value}
          </span>
        ))}
      </code>
    </pre>
  );
}

/**
 * Panel výuky s hlavičkou lekce a dvěma čistými záložkami: Teorie a Úkol.
 */
export function LessonPane({
  chapter,
  exercise,
  isCompleted,
  activeTab,
  onTabChange,
  revealedSupportStep,
  onRevealNextSupport,
  onLoadExample,
  onInsertSolution,
}: LessonPaneProps) {
  return (
    <section
      aria-label="Obsah lekce"
      className="shrink-0 max-h-[380px] lg:max-h-none lg:flex-1 lg:max-w-[500px] xl:max-w-[540px] min-w-0 min-h-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col"
    >
      {/* Hlavička aktuální úlohy */}
      <div className="px-5 pt-4 pb-3 border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Kapitola {chapter.number}</span>
          <span aria-hidden="true">·</span>
          <span>{exercise.difficulty}</span>
          {isCompleted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Splněno
              </span>
            </>
          )}
        </div>

        <h1 className="mt-1 text-lg font-bold tracking-tight text-slate-900 leading-snug">
          <span className="font-mono tabular-nums text-blue-700">{exercise.orderLabel}</span>{' '}
          {exercise.title}
        </h1>

        {/* 2 čisté záložky: Teorie / Úkol */}
        <div role="tablist" aria-label="Části úlohy" className="mt-3 flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'theory'}
            onClick={() => onTabChange('theory')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'theory'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Teorie</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'task'}
            onClick={() => onTabChange('task')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'task'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
            <span>Úkol</span>
          </button>
        </div>
      </div>

      {/* Scrollovatelný obsah záložky */}
      <div className="academy-scroll flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {activeTab === 'theory' ? (
          <>
            <div className="space-y-3">
              <p className="text-[15px] font-medium text-slate-900 leading-relaxed">
                {exercise.theory.summary}
              </p>
              {exercise.theory.paragraphs.map((paragraph, index) => (
                <p key={index} className="text-[15px] text-slate-700 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Tahák syntaxe */}
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold text-slate-900">Tahák syntaxe</h2>
              <div className="rounded-lg border border-slate-200 divide-y divide-slate-200 overflow-hidden bg-white">
                {exercise.theory.cheatsheet.map((item, idx) => (
                  <div key={idx} className="px-3.5 py-2.5 flex flex-col gap-1">
                    <code className="text-[13px] font-semibold text-blue-800">{item.code}</code>
                    <span className="text-xs text-slate-600">{item.description}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Spustitelná ukázka */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">{exercise.theory.exampleTitle}</h2>
                <button
                  type="button"
                  onClick={() => onLoadExample(exercise.theory.exampleCode, exercise.theory.exampleStdin)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold hover:bg-blue-100 transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Vyzkoušet ukázku v editoru</span>
                </button>
              </div>
              <HighlightedCodeBlock code={exercise.theory.exampleCode} />
              {exercise.theory.exampleStdin && (
                <p className="text-xs text-slate-500">
                  Vzorový vstup pro <code className="text-slate-700">input()</code>:{' '}
                  <code className="text-slate-800">{exercise.theory.exampleStdin.replace(/\n/g, ' ↵ ')}</code>
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Zadání úlohy bez spoilerů */}
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Zadání</h2>
              <p className="text-[15px] text-slate-800 leading-relaxed">{exercise.task.description}</p>
              <ul className="space-y-1.5 list-disc pl-5 text-sm text-slate-700 leading-relaxed">
                {exercise.task.requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </div>

            {/* Ukázka očekávaného výstupu */}
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-slate-900">Ukázka očekávaného výstupu</h2>
              <pre className="m-0 p-3.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[13.5px] leading-relaxed text-slate-900 whitespace-pre-wrap">
                {exercise.task.expectedExample}
              </pre>
            </div>

            {/* Stupňovaná podpora: Nápověda 1 -> Nápověda 2 -> Vzorové řešení */}
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <h2 className="text-sm font-bold text-slate-900">Potřebuješ pomoct?</h2>

              <div className="flex flex-wrap items-center gap-2">
                {revealedSupportStep < 1 && (
                  <button
                    type="button"
                    onClick={() => onRevealNextSupport(1)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100 transition-colors whitespace-nowrap"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    <span>Nápověda 1</span>
                  </button>
                )}

                {revealedSupportStep === 1 && (
                  <button
                    type="button"
                    onClick={() => onRevealNextSupport(2)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100 transition-colors whitespace-nowrap"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    <span>Nápověda 2</span>
                  </button>
                )}

                {revealedSupportStep === 2 && (
                  <button
                    type="button"
                    onClick={() => onRevealNextSupport(3)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                    <span>Zobrazit vzorové řešení</span>
                  </button>
                )}
              </div>

              {revealedSupportStep >= 1 && (
                <div className="rounded-lg bg-amber-50/80 border border-amber-200 p-3.5 space-y-1">
                  <div className="text-xs font-bold text-amber-900">Nápověda 1</div>
                  <p className="text-sm text-amber-950 leading-relaxed">{exercise.task.hint1}</p>
                </div>
              )}

              {revealedSupportStep >= 2 && (
                <div className="rounded-lg bg-amber-50/80 border border-amber-200 p-3.5 space-y-1">
                  <div className="text-xs font-bold text-amber-900">Nápověda 2</div>
                  <p className="text-sm text-amber-950 leading-relaxed">{exercise.task.hint2}</p>
                </div>
              )}

              {revealedSupportStep >= 3 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">Vzorové řešení</span>
                    <button
                      type="button"
                      onClick={() => onInsertSolution(exercise.task.solutionCode)}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline"
                    >
                      Vložit řešení do editoru
                    </button>
                  </div>
                  <HighlightedCodeBlock code={exercise.task.solutionCode} />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
