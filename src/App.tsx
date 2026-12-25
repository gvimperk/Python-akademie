import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Download, Play, RotateCcw, Square } from 'lucide-react';
import { ChapterSidebar } from './components/ChapterSidebar';
import { CodeEditor } from './components/CodeEditor';
import { ConsoleAndTestsPanel, type OutputPanelTab } from './components/ConsoleAndTestsPanel';
import { LessonPane } from './components/LessonPane';
import { SandboxSidebar } from './components/SandboxSidebar';
import { TopBar } from './components/TopBar';
import {
  ALL_EXERCISES,
  CHAPTERS,
  TOTAL_EXERCISES,
  findChapterByExerciseId,
  findExerciseById,
  findNextExercise,
} from './data/chapters';
import { SANDBOX_TEMPLATES, createInitialSandboxScripts } from './data/sandboxTemplates';
import { type EngineStatus, pythonEngine } from './engine/pythonRunner';
import { runExerciseTests } from './engine/testEvaluator';
import type {
  AppMode,
  CourseProgressState,
  LessonTab,
  PythonExecutionResult,
  SandboxScript,
  SandboxTemplate,
  TestEvaluationResult,
} from './types/curriculum';
import {
  loadCourseProgress,
  loadSandboxScripts,
  sanitizeDownloadFilename,
  saveCourseProgress,
  saveSandboxScripts,
} from './utils/storage';

/**
 * Hlavní komponenta aplikace Python Akademie.
 * Propojuje 2 režimy (Kurz / Volný Sandbox), Pyodide Web Worker a trvalé ukládání v localStorage.
 */
export default function App() {
  const [mode, setMode] = useState<AppMode>('course');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Stav postupu v kurzu (uložený v localStorage)
  const [progress, setProgress] = useState<CourseProgressState>(() =>
    loadCourseProgress(ALL_EXERCISES[0].id)
  );
  const [lessonTab, setLessonTab] = useState<LessonTab>('theory');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    CHAPTERS.forEach((ch) => {
      initial[ch.id] = true;
    });
    return initial;
  });

  // Stupňovaná podpora pro aktuální úlohu (0 = skryto, 1 = Nápověda 1, 2 = Nápověda 2, 3 = Řešení)
  const [supportStepByExercise, setSupportStepByExercise] = useState<Record<string, number>>({});

  // Vstup pro input() v režimu Kurz
  const [courseStdinByExercise, setCourseStdinByExercise] = useState<Record<string, string>>({});

  // Stav Volného Sandboxu (uložený v localStorage)
  const [sandboxScripts, setSandboxScripts] = useState<SandboxScript[]>(() =>
    loadSandboxScripts(createInitialSandboxScripts())
  );
  const [activeSandboxId, setActiveSandboxId] = useState<string>(() => {
    const initial = loadSandboxScripts(createInitialSandboxScripts());
    return initial[0].id;
  });

  // Stav běhového motoru Python a výstupů
  const [engineStatus, setEngineStatus] = useState<EngineStatus>(pythonEngine.getStatus());
  const [outputTab, setOutputTab] = useState<OutputPanelTab>('console');
  const [executionResult, setExecutionResult] = useState<PythonExecutionResult | null>(null);
  const [testResults, setTestResults] = useState<TestEvaluationResult[] | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [editorNotice, setEditorNotice] = useState<string | null>(null);

  // Předehřátí Pyodide Web Workeru při startu aplikace
  useEffect(() => {
    const unsubscribe = pythonEngine.subscribeStatus(setEngineStatus);
    pythonEngine.warmup();
    return unsubscribe;
  }, []);

  // Automatické ukládání postupu kurzu do localStorage
  useEffect(() => {
    saveCourseProgress(progress);
  }, [progress]);

  // Automatické ukládání skriptů ze Sandboxu do localStorage
  useEffect(() => {
    saveSandboxScripts(sandboxScripts);
  }, [sandboxScripts]);

  // Aktuální úloha a kapitola
  const activeExercise = useMemo(
    () => findExerciseById(progress.lastExerciseId),
    [progress.lastExerciseId]
  );
  const activeChapter = useMemo(
    () => findChapterByExerciseId(activeExercise.id),
    [activeExercise.id]
  );
  const nextExercise = useMemo(
    () => findNextExercise(activeExercise.id),
    [activeExercise.id]
  );

  // Aktuální skript v Sandboxu
  const activeSandboxScript = useMemo(
    () => sandboxScripts.find((s) => s.id === activeSandboxId) ?? sandboxScripts[0],
    [sandboxScripts, activeSandboxId]
  );

  // Kód a stdin zobrazené v editoru podle režimu
  const currentCode =
    mode === 'course'
      ? (progress.savedCodeByExercise[activeExercise.id] ?? activeExercise.task.starterCode)
      : activeSandboxScript.code;

  const currentStdin =
    mode === 'course'
      ? (courseStdinByExercise[activeExercise.id] ?? activeExercise.task.defaultStdin ?? '')
      : activeSandboxScript.stdin;

  const isBusy = engineStatus === 'running' || isRunningTests;

  const flashNotice = useCallback((message: string) => {
    setEditorNotice(message);
    window.setTimeout(() => {
      setEditorNotice((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const handleCodeChange = useCallback(
    (nextCode: string) => {
      if (mode === 'course') {
        setProgress((prev) => ({
          ...prev,
          savedCodeByExercise: {
            ...prev.savedCodeByExercise,
            [activeExercise.id]: nextCode,
          },
        }));
      } else {
        setSandboxScripts((prev) =>
          prev.map((script) =>
            script.id === activeSandboxScript.id
              ? { ...script, code: nextCode, updatedAt: new Date().toISOString() }
              : script
          )
        );
      }
    },
    [mode, activeExercise.id, activeSandboxScript.id]
  );

  const handleStdinChange = useCallback(
    (nextStdin: string) => {
      if (mode === 'course') {
        setCourseStdinByExercise((prev) => ({
          ...prev,
          [activeExercise.id]: nextStdin,
        }));
      } else {
        setSandboxScripts((prev) =>
          prev.map((script) =>
            script.id === activeSandboxScript.id
              ? { ...script, stdin: nextStdin, updatedAt: new Date().toISOString() }
              : script
          )
        );
      }
    },
    [mode, activeExercise.id, activeSandboxScript.id]
  );

  const handleSelectExercise = useCallback((exerciseId: string) => {
    const chapter = findChapterByExerciseId(exerciseId);
    setProgress((prev) => ({ ...prev, lastExerciseId: exerciseId }));
    setExpandedChapters((prev) => ({ ...prev, [chapter.id]: true }));
    setExecutionResult(null);
    setTestResults(null);
    setOutputTab('console');
    setMobileNavOpen(false);
  }, []);

  const handleModeChange = useCallback((nextMode: AppMode) => {
    setMode(nextMode);
    setExecutionResult(null);
    setTestResults(null);
    setOutputTab('console');
    setMobileNavOpen(false);
  }, []);

  /**
   * Spustí aktuální kód v editoru pomocí Pyodide Web Workeru.
   */
  const handleRunCode = useCallback(async () => {
    setOutputTab('console');
    const result = await pythonEngine.run({
      code: currentCode,
      stdin: currentStdin,
      echoPrompt: true,
      timeoutMs: 4000,
    });
    setExecutionResult(result);
  }, [currentCode, currentStdin]);

  /**
   * Spustí všechny automatické testy pro aktuální úlohu a při 100 % úspěchu ji odškrtne.
   */
  const handleCheckTask = useCallback(async () => {
    if (mode !== 'course') return;
    setIsRunningTests(true);
    setOutputTab('tests');
    setTestResults(null);

    try {
      const results = await runExerciseTests(
        pythonEngine,
        currentCode,
        activeExercise.task.tests
      );
      setTestResults(results);

      const allPassed =
        results.length === activeExercise.task.tests.length &&
        results.every((item) => item.passed);

      if (allPassed) {
        setProgress((prev) => {
          if (prev.completedExerciseIds.includes(activeExercise.id)) {
            return prev;
          }
          return {
            ...prev,
            completedExerciseIds: [...prev.completedExerciseIds, activeExercise.id],
          };
        });
      }
    } finally {
      setIsRunningTests(false);
    }
  }, [mode, currentCode, activeExercise]);

  /**
   * Bezpečně ukončí běžící Python worker (worker.terminate()) a nastartuje čerstvý.
   */
  const handleStop = useCallback(() => {
    pythonEngine.stop();
    setIsRunningTests(false);
  }, []);

  /**
   * Obnoví výchozí startovací kód vybrané úlohy.
   */
  const handleResetExercise = useCallback(() => {
    setProgress((prev) => {
      const nextSaved = { ...prev.savedCodeByExercise };
      delete nextSaved[activeExercise.id];
      return { ...prev, savedCodeByExercise: nextSaved };
    });
    setCourseStdinByExercise((prev) => ({
      ...prev,
      [activeExercise.id]: activeExercise.task.defaultStdin ?? '',
    }));
    setExecutionResult(null);
    setTestResults(null);
    flashNotice('Zadání bylo obnoveno do výchozího stavu.');
  }, [activeExercise, flashNotice]);

  /**
   * Načte spustitelnou ukázku z teorie přímo do editoru.
   */
  const handleLoadExample = useCallback(
    (exampleCode: string, exampleStdin?: string) => {
      handleCodeChange(exampleCode);
      if (exampleStdin !== undefined) {
        handleStdinChange(exampleStdin);
      }
      setExecutionResult(null);
      setOutputTab('console');
      flashNotice('Ukázka byla vložena do editoru. Klikni na Spustit.');
    },
    [handleCodeChange, handleStdinChange, flashNotice]
  );

  const handleInsertSolution = useCallback(
    (solutionCode: string) => {
      handleCodeChange(solutionCode);
      flashNotice('Vzorové řešení bylo vloženo do editoru.');
    },
    [handleCodeChange, flashNotice]
  );

  // Operace ve Volném Sandboxu
  const handleCreateScript = useCallback(
    (normalizedName: string) => {
      const newScript: SandboxScript = {
        id: `script-${Date.now()}`,
        name: normalizedName,
        code: `# ${normalizedName}\nprint("Ahoj ze skriptu ${normalizedName}!")\n`,
        stdin: '',
        updatedAt: new Date().toISOString(),
      };
      setSandboxScripts((prev) => [newScript, ...prev]);
      setActiveSandboxId(newScript.id);
      setExecutionResult(null);
      setMobileNavOpen(false);
      flashNotice(`Skript ${normalizedName} byl vytvořen.`);
    },
    [flashNotice]
  );

  const handleDeleteScript = useCallback(
    (scriptId: string) => {
      setSandboxScripts((prev) => {
        if (prev.length <= 1) return prev;
        const filtered = prev.filter((s) => s.id !== scriptId);
        if (activeSandboxId === scriptId && filtered.length > 0) {
          setActiveSandboxId(filtered[0].id);
        }
        return filtered;
      });
    },
    [activeSandboxId]
  );

  const handleApplyTemplate = useCallback(
    (template: SandboxTemplate) => {
      setSandboxScripts((prev) =>
        prev.map((script) =>
          script.id === activeSandboxScript.id
            ? {
                ...script,
                code: template.code,
                stdin: template.stdin,
                updatedAt: new Date().toISOString(),
              }
            : script
        )
      );
      setExecutionResult(null);
      setMobileNavOpen(false);
      flashNotice(`Načtena šablona „${template.name}“.`);
    },
    [activeSandboxScript.id, flashNotice]
  );

  /**
   * Stáhne aktuální kód ze Sandboxu jako soubor .py.
   */
  const handleDownloadPy = useCallback(() => {
    const filename = sanitizeDownloadFilename(activeSandboxScript.name);
    const blob = new Blob([activeSandboxScript.code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    flashNotice(`Soubor ${filename} byl stažen.`);
  }, [activeSandboxScript, flashNotice]);

  return (
    <div className="h-screen flex flex-col bg-slate-50 text-slate-900 overflow-hidden">
      <TopBar
        mode={mode}
        onModeChange={handleModeChange}
        completedCount={progress.completedExerciseIds.length}
        totalCount={TOTAL_EXERCISES}
        mobileNavOpen={mobileNavOpen}
        onToggleMobileNav={() => setMobileNavOpen((open) => !open)}
      />

      <main className="relative flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        {/* Mobilní vysouvací panel navigace */}
        {mobileNavOpen && (
          <div className="lg:hidden fixed inset-0 top-14 z-30 flex bg-slate-900/35">
            <div className="w-80 max-w-[85vw] h-full bg-white shadow-xl flex flex-col overflow-hidden">
              {mode === 'course' ? (
                <ChapterSidebar
                  chapters={CHAPTERS}
                  activeExerciseId={activeExercise.id}
                  completedIds={progress.completedExerciseIds}
                  expandedChapters={expandedChapters}
                  onToggleChapter={(id) =>
                    setExpandedChapters((prev) => ({ ...prev, [id]: !prev[id] }))
                  }
                  onSelectExercise={handleSelectExercise}
                  collapsed={false}
                  onToggleCollapse={() => setMobileNavOpen(false)}
                />
              ) : (
                <SandboxSidebar
                  scripts={sandboxScripts}
                  activeScriptId={activeSandboxScript.id}
                  templates={SANDBOX_TEMPLATES}
                  onSelectScript={(id) => {
                    setActiveSandboxId(id);
                    setExecutionResult(null);
                    setMobileNavOpen(false);
                  }}
                  onCreateScript={handleCreateScript}
                  onDeleteScript={handleDeleteScript}
                  onApplyTemplate={handleApplyTemplate}
                />
              )}
            </div>
            <button
              type="button"
              aria-label="Zavřít navigaci"
              onClick={() => setMobileNavOpen(false)}
              className="flex-1 cursor-default"
            />
          </div>
        )}

        {/* Levá část na desktopu: v režimu Kurz strom kapitol + výukový panel; v režimu Sandbox správce skriptů */}
        {mode === 'course' ? (
          <>
            <div className="hidden lg:flex min-h-0 shrink-0">
              <ChapterSidebar
                chapters={CHAPTERS}
                activeExerciseId={activeExercise.id}
                completedIds={progress.completedExerciseIds}
                expandedChapters={expandedChapters}
                onToggleChapter={(id) =>
                  setExpandedChapters((prev) => ({ ...prev, [id]: !prev[id] }))
                }
                onSelectExercise={handleSelectExercise}
                collapsed={sidebarCollapsed}
                onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
              />
            </div>

            <LessonPane
              chapter={activeChapter}
              exercise={activeExercise}
              isCompleted={progress.completedExerciseIds.includes(activeExercise.id)}
              activeTab={lessonTab}
              onTabChange={setLessonTab}
              revealedSupportStep={supportStepByExercise[activeExercise.id] ?? 0}
              onRevealNextSupport={(step) =>
                setSupportStepByExercise((prev) => ({
                  ...prev,
                  [activeExercise.id]: Math.max(prev[activeExercise.id] ?? 0, step),
                }))
              }
              onLoadExample={handleLoadExample}
              onInsertSolution={handleInsertSolution}
            />
          </>
        ) : (
          <div className="hidden lg:flex min-h-0 shrink-0">
            <SandboxSidebar
              scripts={sandboxScripts}
              activeScriptId={activeSandboxScript.id}
              templates={SANDBOX_TEMPLATES}
              onSelectScript={(id) => {
                setActiveSandboxId(id);
                setExecutionResult(null);
              }}
              onCreateScript={handleCreateScript}
              onDeleteScript={handleDeleteScript}
              onApplyTemplate={handleApplyTemplate}
            />
          </div>
        )}

        {/* Pravý panel: nástrojová lišta editoru + editor kódu + spodní konzole / testy */}
        <section
          aria-label="Pracovní prostor editoru"
          className="flex-1 min-w-0 min-h-[560px] lg:min-h-0 flex flex-col bg-white overflow-hidden"
        >
          {/* Nástrojová lišta nad editorem */}
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-xs font-semibold text-slate-700 truncate">
                {mode === 'course' ? `uloha_${activeExercise.orderLabel.replace('.', '_')}.py` : activeSandboxScript.name}
              </span>
              {editorNotice && (
                <span role="status" className="text-xs font-medium text-blue-700 truncate">
                  · {editorNotice}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRunCode}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Spustit</span>
              </button>

              {mode === 'course' && (
                <button
                  type="button"
                  onClick={handleCheckTask}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Zkontrolovat úkol</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleStop}
                disabled={!isBusy && engineStatus !== 'loading'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-300 bg-white text-red-700 text-xs font-semibold hover:bg-red-50 disabled:opacity-45 disabled:hover:bg-white transition-colors whitespace-nowrap"
              >
                <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Stop</span>
              </button>

              {mode === 'course' ? (
                <button
                  type="button"
                  onClick={handleResetExercise}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Obnovit zadání</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadPy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Stáhnout .py</span>
                </button>
              )}
            </div>
          </div>

          {/* Editor kódu Python */}
          <CodeEditor
            value={currentCode}
            onChange={handleCodeChange}
            onRunShortcut={handleRunCode}
            errorLine={executionResult?.errorLine ?? null}
            ariaLabel={
              mode === 'course'
                ? `Editor kódu pro úlohu ${activeExercise.title}`
                : `Editor kódu pro skript ${activeSandboxScript.name}`
            }
          />

          {/* Spodní panel: Konzole (s poli pro input()) a Automatické testy */}
          <ConsoleAndTestsPanel
            stdin={currentStdin}
            onStdinChange={handleStdinChange}
            activeTab={mode === 'sandbox' ? 'console' : outputTab}
            onTabChange={setOutputTab}
            showTestsTab={mode === 'course'}
            engineStatus={engineStatus}
            executionResult={executionResult}
            testResults={testResults}
            isRunningTests={isRunningTests}
            hasNextExercise={Boolean(nextExercise)}
            onNextExercise={() => {
              if (nextExercise) {
                handleSelectExercise(nextExercise.id);
                setLessonTab('theory');
              }
            }}
          />
        </section>
      </main>
    </div>
  );
}
