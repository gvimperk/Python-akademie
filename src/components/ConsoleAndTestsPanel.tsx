import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  Loader2,
  Terminal,
  XCircle,
} from 'lucide-react';
import type { EngineStatus } from '../engine/pythonRunner';
import type { PythonExecutionResult, TestEvaluationResult } from '../types/curriculum';

export type OutputPanelTab = 'console' | 'tests';

interface ConsoleAndTestsPanelProps {
  stdin: string;
  onStdinChange: (value: string) => void;
  activeTab: OutputPanelTab;
  onTabChange: (tab: OutputPanelTab) => void;
  showTestsTab: boolean;
  engineStatus: EngineStatus;
  executionResult: PythonExecutionResult | null;
  testResults: TestEvaluationResult[] | null;
  isRunningTests: boolean;
  hasNextExercise: boolean;
  onNextExercise?: () => void;
}

/**
 * Spodní panel s polem vstupů pro input(), výstupem konzole (včetně českých rad k chybám)
 * a přehledem výsledků automatických testů.
 */
export function ConsoleAndTestsPanel({
  stdin,
  onStdinChange,
  activeTab,
  onTabChange,
  showTestsTab,
  engineStatus,
  executionResult,
  testResults,
  isRunningTests,
  hasNextExercise,
  onNextExercise,
}: ConsoleAndTestsPanelProps) {
  const passedTestsCount = testResults ? testResults.filter((t) => t.passed).length : 0;
  const totalTestsCount = testResults ? testResults.length : 0;
  const allTestsPassed = Boolean(testResults && totalTestsCount > 0 && passedTestsCount === totalTestsCount);

  return (
    <section
      aria-label="Konzole a automatické testy"
      className="h-[290px] lg:h-[310px] shrink-0 border-t border-slate-200 bg-slate-50 flex flex-col"
    >
      {/* Horní pruh panelu: záložky Konzole / Testy + stav motoru */}
      <div className="px-4 h-10 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Výstup programu" className="flex items-center gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'console'}
            onClick={() => onTabChange('console')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'console'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Konzole</span>
          </button>

          {showTestsTab && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tests'}
              onClick={() => onTabChange('tests')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'tests'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Automatické testy</span>
              {testResults && (
                <span className="font-mono tabular-nums opacity-90">
                  ({passedTestsCount}/{totalTestsCount})
                </span>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap">
          {engineStatus === 'loading' && (
            <span className="inline-flex items-center gap-1.5 text-blue-700 font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              Načítám Python…
            </span>
          )}
          {engineStatus === 'running' && (
            <span className="inline-flex items-center gap-1.5 text-blue-700 font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              {isRunningTests ? 'Vyhodnocuji testy…' : 'Spouštím kód…'}
            </span>
          )}
          {engineStatus === 'ready' && executionResult && !executionResult.error && !executionResult.stopped && (
            <span className="font-mono tabular-nums text-slate-500">
              Hotovo za {executionResult.durationMs} ms
            </span>
          )}
        </div>
      </div>

      {/* Obsah záložky Konzole */}
      {activeTab === 'console' && (
        <div className="flex-1 min-h-0 flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
          {/* Levý sloupec konzole: Pole pro vstupy input() */}
          <div className="sm:w-56 lg:w-64 shrink-0 p-3 bg-white flex flex-col gap-1.5">
            <label htmlFor="python-stdin-input" className="text-xs font-semibold text-slate-700">
              Vstupy (každý vstup na nový řádek)
            </label>
            <textarea
              id="python-stdin-input"
              value={stdin}
              onChange={(e) => onStdinChange(e.target.value)}
              placeholder="Např. 20 (každý vstup na nový řádek)"
              spellCheck={false}
              className="academy-scroll h-16 sm:h-auto sm:flex-1 w-full resize-none rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Pravý sloupec konzole: Výstup stdout + případná chyba s českou radou */}
          <div className="academy-scroll flex-1 min-w-0 p-3.5 overflow-y-auto space-y-3 bg-slate-50/70">
            {!executionResult ? (
              <p className="text-sm text-slate-500">
                Výstup programu se zobrazí zde po kliknutí na <strong>Spustit</strong> (nebo zkratkou{' '}
                <kbd className="px-1.5 py-0.5 text-xs bg-white border border-slate-200 rounded font-mono text-slate-700">
                  Ctrl+Enter
                </kbd>
                ).
              </p>
            ) : (
              <>
                {executionResult.stdout && (
                  <div>
                    <div className="text-xs font-medium text-slate-500 mb-1">Výstup programu</div>
                    <pre
                      data-testid="console-stdout"
                      className="m-0 p-3 rounded-lg bg-white border border-slate-200 font-mono text-sm leading-relaxed text-slate-900 whitespace-pre-wrap break-words"
                    >
                      {executionResult.stdout}
                    </pre>
                  </div>
                )}

                {!executionResult.stdout &&
                  !executionResult.error &&
                  !executionResult.stopped &&
                  !executionResult.timedOut && (
                    <p className="text-sm text-slate-500">
                      Program proběhl bez chyby a nic nevypisoval (nepoužil <code className="text-slate-700">print()</code>).
                    </p>
                  )}

                {executionResult.advice && (
                  <div
                    role="alert"
                    data-testid="czech-error-advice"
                    className={`rounded-lg border p-3.5 space-y-2 ${
                      executionResult.stopped
                        ? 'bg-amber-50 border-amber-200 text-amber-950'
                        : 'bg-red-50 border-red-200 text-red-950'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          executionResult.stopped ? 'text-amber-600' : 'text-red-600'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">
                          {executionResult.advice.title}
                        </div>
                        <p className="text-xs leading-relaxed mt-0.5 opacity-90">
                          {executionResult.advice.explanation}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 pt-1.5 border-t border-black/10 text-xs leading-relaxed">
                      <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
                      <span>
                        <strong>Jak to opravit:</strong> {executionResult.advice.tip}
                      </span>
                    </div>
                  </div>
                )}

                {executionResult.error && (
                  <details className="group" open>
                    <summary className="cursor-pointer text-xs font-medium text-slate-600 hover:text-slate-900 select-none">
                      Technický výpis chyby z Pythonu
                    </summary>
                    <pre
                      data-testid="console-error"
                      className="mt-1.5 p-2.5 rounded-lg bg-white border border-red-200 font-mono text-xs leading-relaxed text-red-800 whitespace-pre-wrap break-words"
                    >
                      {executionResult.error}
                    </pre>
                  </details>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Obsah záložky Automatické testy */}
      {activeTab === 'tests' && showTestsTab && (
        <div className="academy-scroll flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3 bg-slate-50/70">
          {!testResults ? (
            <p className="text-sm text-slate-500">
              Klikni na tlačítko <strong>Zkontrolovat úkol</strong> nad editorem. Tvůj kód otestujeme na několika
              vstupech a ověříme správnost výsledku.
            </p>
          ) : (
            <>
              {allTestsPassed && (
                <div
                  data-testid="all-tests-passed"
                  className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 text-emerald-900">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-sm font-semibold">Výborně! Všechny testy prošly.</div>
                      <div className="text-xs text-emerald-800">Úloha byla označena jako splněná.</div>
                    </div>
                  </div>

                  {hasNextExercise && onNextExercise && (
                    <button
                      type="button"
                      onClick={onNextExercise}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors whitespace-nowrap"
                    >
                      <span>Další úloha</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              <ul className="space-y-2" data-testid="test-results-list">
                {testResults.map((result) => (
                  <li
                    key={result.testId}
                    className={`rounded-lg border p-3 bg-white ${
                      result.passed ? 'border-emerald-200' : 'border-red-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {result.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
                        )}
                        <span className="text-sm font-medium text-slate-900 truncate">{result.name}</span>
                      </div>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          result.passed ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {result.passed ? 'Splněno' : 'Nesplněno'}
                      </span>
                    </div>

                    {!result.passed && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-2 text-xs">
                        {result.errorMessage && (
                          <p className="text-red-700 font-medium">{result.errorMessage}</p>
                        )}
                        {result.advice && (
                          <p className="text-slate-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                            <strong>Rada:</strong> {result.advice.tip}
                          </p>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <div>
                            <div className="text-slate-500 font-medium mb-1">Očekávaný výstup</div>
                            <pre className="p-2 rounded bg-slate-50 border border-slate-200 font-mono text-slate-800 whitespace-pre-wrap">
                              {result.expectedSummary}
                            </pre>
                          </div>
                          <div>
                            <div className="text-slate-500 font-medium mb-1">Tvůj výstup</div>
                            <pre className="p-2 rounded bg-slate-50 border border-slate-200 font-mono text-slate-800 whitespace-pre-wrap">
                              {result.actualOutput || '(prázdný výstup)'}
                            </pre>
                          </div>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
