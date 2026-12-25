import type {
  ExerciseTestCase,
  PythonExecutionResult,
  TestEvaluationResult,
} from '../types/curriculum';
import type { PythonEngine } from './pythonRunner';

/**
 * Normalizuje textový výstup programu pro spolehlivé porovnání v automatických testech.
 */
export const normalizeOutput = (text: string): string =>
  text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();

/**
 * Vyhodnotí jeden automatický test na základě zdrojového kódu studenta a výsledku běhu Pythonu.
 */
export const evaluateTestCase = (
  studentCode: string,
  testCase: ExerciseTestCase,
  execResult: PythonExecutionResult
): TestEvaluationResult => {
  const actualNormalized = normalizeOutput(execResult.stdout);

  // 1. Kontrola povinné struktury kódu (např. zda student opravdu použil cyklus nebo třídu)
  if (testCase.requiredCodePattern) {
    const pattern = new RegExp(testCase.requiredCodePattern, 'ms');
    if (!pattern.test(studentCode)) {
      return {
        testId: testCase.id,
        name: testCase.name,
        passed: false,
        expectedSummary: testCase.requiredCodeMessage ?? 'Použití požadované konstrukce v kódu.',
        actualOutput: actualNormalized,
        errorMessage:
          testCase.requiredCodeMessage ?? 'V řešení chybí požadovaná programovací konstrukce.',
      };
    }
  }

  // 2. Kontrola chyb běhu / timeoutu / zastavení
  if (execResult.stopped) {
    return {
      testId: testCase.id,
      name: testCase.name,
      passed: false,
      expectedSummary: buildExpectedSummary(testCase),
      actualOutput: actualNormalized,
      errorMessage: 'Test byl přerušen tlačítkem Stop.',
      advice: execResult.advice,
    };
  }

  if (execResult.timedOut) {
    return {
      testId: testCase.id,
      name: testCase.name,
      passed: false,
      expectedSummary: buildExpectedSummary(testCase),
      actualOutput: actualNormalized,
      errorMessage: 'Program překročil limit 4 sekundy (pravděpodobně nekonečný cyklus).',
      advice: execResult.advice,
    };
  }

  if (execResult.error) {
    return {
      testId: testCase.id,
      name: testCase.name,
      passed: false,
      expectedSummary: buildExpectedSummary(testCase),
      actualOutput: actualNormalized,
      errorMessage: execResult.error,
      advice: execResult.advice,
    };
  }

  // 3. Přesná shoda výstupu
  if (testCase.expectedOutput !== undefined) {
    const expectedNorm = normalizeOutput(testCase.expectedOutput);
    if (actualNormalized !== expectedNorm) {
      return {
        testId: testCase.id,
        name: testCase.name,
        passed: false,
        expectedSummary: expectedNorm,
        actualOutput: actualNormalized || '(prázdný výstup)',
        errorMessage: 'Výstup programu se liší od očekávaného výsledku.',
      };
    }
  }

  // 4. Povinné podřetězce ve výstupu
  if (testCase.expectedContains && testCase.expectedContains.length > 0) {
    const missing = testCase.expectedContains.filter((part) => !actualNormalized.includes(part));
    if (missing.length > 0) {
      return {
        testId: testCase.id,
        name: testCase.name,
        passed: false,
        expectedSummary: `Výstup musí obsahovat: ${testCase.expectedContains.join(' | ')}`,
        actualOutput: actualNormalized || '(prázdný výstup)',
        errorMessage: `Ve výstupu chybí očekávaná část: „${missing[0]}“.`,
      };
    }
  }

  // 5. Regulární výrazy
  if (testCase.expectedRegex && testCase.expectedRegex.length > 0) {
    for (const rawRegex of testCase.expectedRegex) {
      const re = new RegExp(rawRegex, 'i');
      if (!re.test(actualNormalized)) {
        return {
          testId: testCase.id,
          name: testCase.name,
          passed: false,
          expectedSummary: buildExpectedSummary(testCase),
          actualOutput: actualNormalized || '(prázdný výstup)',
          errorMessage: 'Formát výstupu neodpovídá zadání úlohy.',
        };
      }
    }
  }

  return {
    testId: testCase.id,
    name: testCase.name,
    passed: true,
    expectedSummary: buildExpectedSummary(testCase),
    actualOutput: actualNormalized,
  };
};

const buildExpectedSummary = (testCase: ExerciseTestCase): string => {
  if (testCase.expectedOutput !== undefined) {
    return normalizeOutput(testCase.expectedOutput);
  }
  if (testCase.expectedContains && testCase.expectedContains.length > 0) {
    return testCase.expectedContains.join(', ');
  }
  return 'Úspěšné splnění testu';
};

/**
 * Spustí postupně všechny automatické testy vybrané úlohy v prohlížečovém Pythonu.
 */
export const runExerciseTests = async (
  engine: PythonEngine,
  studentCode: string,
  tests: ExerciseTestCase[]
): Promise<TestEvaluationResult[]> => {
  const results: TestEvaluationResult[] = [];

  for (const testCase of tests) {
    const execResult = await engine.run({
      code: studentCode,
      stdin: testCase.stdin ?? '',
      echoPrompt: false,
      testCode: testCase.testCode ?? '',
      timeoutMs: 4000,
    });

    const evaluated = evaluateTestCase(studentCode, testCase, execResult);
    results.push(evaluated);

    // Pokud uživatel testy zastavil ručně, nepokračujeme dalšími testy
    if (execResult.stopped) {
      break;
    }
  }

  return results;
};
