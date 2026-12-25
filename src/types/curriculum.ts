export type AppMode = 'course' | 'sandbox';

export type LessonTab = 'theory' | 'task';

export type ExerciseDifficulty = 'Zahřívací' | 'Procvičovací' | 'Výzva';

export interface SyntaxItem {
  code: string;
  description: string;
}

export interface ExerciseTestCase {
  id: string;
  name: string;
  /** Vstupní řádky simulující input() (oddělené \n) */
  stdin?: string;
  /** Volitelný Python kód spuštěný po kódu studenta pro otestování funkcí nebo tříd */
  testCode?: string;
  /** Očekávaný přesný výstup (po normalizaci konců řádků a ořezu bílých znaků na konci) */
  expectedOutput?: string;
  /** Seznam podřetězců, které musí výstup obsahovat */
  expectedContains?: string[];
  /** Volitelné vzory regulárních výrazů pro kontrolu výstupu */
  expectedRegex?: string[];
  /** Volitelná kontrola zdrojového kódu (např. že student opravdu použil cyklus for nebo class) */
  requiredCodePattern?: string;
  requiredCodeMessage?: string;
}

export interface Exercise {
  id: string;
  chapterId: string;
  orderLabel: string;
  title: string;
  difficulty: ExerciseDifficulty;
  theory: {
    summary: string;
    paragraphs: string[];
    cheatsheet: SyntaxItem[];
    exampleTitle: string;
    exampleCode: string;
    exampleStdin?: string;
  };
  task: {
    description: string;
    requirements: string[];
    expectedExample: string;
    defaultStdin?: string;
    starterCode: string;
    hint1: string;
    hint2: string;
    solutionCode: string;
    tests: ExerciseTestCase[];
  };
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  exercises: Exercise[];
}

export interface CzechErrorAdvice {
  errorType: string;
  title: string;
  explanation: string;
  tip: string;
  lineNumber?: number;
}

export interface PythonExecutionResult {
  stdout: string;
  stderr: string;
  error: string | null;
  errorLine: number | null;
  advice: CzechErrorAdvice | null;
  durationMs: number;
  timedOut: boolean;
  stopped: boolean;
}

export interface TestEvaluationResult {
  testId: string;
  name: string;
  passed: boolean;
  expectedSummary: string;
  actualOutput: string;
  errorMessage?: string;
  advice?: CzechErrorAdvice | null;
}

export interface SandboxScript {
  id: string;
  name: string;
  code: string;
  stdin: string;
  updatedAt: string;
}

export interface SandboxTemplate {
  id: string;
  name: string;
  description: string;
  code: string;
  stdin: string;
}

export interface CourseProgressState {
  completedExerciseIds: string[];
  savedCodeByExercise: Record<string, string>;
  lastExerciseId: string;
}
