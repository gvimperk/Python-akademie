import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateTestCase, normalizeOutput } from './testEvaluator';
import { ALL_EXERCISES, CHAPTERS, TOTAL_EXERCISES } from '../data/chapters';
import { SANDBOX_TEMPLATES } from '../data/sandboxTemplates';

test('normalizeOutput trims trailing spaces and normalizes CRLF', () => {
  assert.equal(normalizeOutput('Ahoj  \r\nSvěte   \r\n\n'), 'Ahoj\nSvěte');
});

test('evaluateTestCase passes exact match and fails mismatch', () => {
  const tc = {
    id: 't1',
    name: 'Test',
    expectedOutput: 'Přístup povolen',
  };

  const pass = evaluateTestCase('print("Přístup povolen")', tc, {
    stdout: 'Přístup povolen\n',
    stderr: '',
    error: null,
    errorLine: null,
    advice: null,
    durationMs: 5,
    timedOut: false,
    stopped: false,
  });
  assert.equal(pass.passed, true);

  const fail = evaluateTestCase('print("Jinak")', tc, {
    stdout: 'Jinak\n',
    stderr: '',
    error: null,
    errorLine: null,
    advice: null,
    durationMs: 5,
    timedOut: false,
    stopped: false,
  });
  assert.equal(fail.passed, false);
});

test('evaluateTestCase enforces requiredCodePattern', () => {
  const tc = {
    id: 't2',
    name: 'Musí použít for',
    requiredCodePattern: '\\bfor\\b',
    requiredCodeMessage: 'Použij cyklus for.',
    expectedOutput: '10',
  };

  const fail = evaluateTestCase('print(10)', tc, {
    stdout: '10\n',
    stderr: '',
    error: null,
    errorLine: null,
    advice: null,
    durationMs: 2,
    timedOut: false,
    stopped: false,
  });
  assert.equal(fail.passed, false);
  assert.equal(fail.errorMessage, 'Použij cyklus for.');
});

test('curriculum integrity: 6 chapters, 18 exercises, complete pedagogy and tests', () => {
  assert.equal(CHAPTERS.length, 6);
  assert.equal(TOTAL_EXERCISES, 18);

  const ids = new Set<string>();
  for (const chapter of CHAPTERS) {
    assert.equal(chapter.exercises.length, 3, `Kapitola ${chapter.id} musí mít 3 úlohy`);
    for (const ex of chapter.exercises) {
      assert.ok(!ids.has(ex.id), `Duplicitní ID úlohy: ${ex.id}`);
      ids.add(ex.id);
      assert.ok(ex.theory.summary.length > 10);
      assert.ok(ex.theory.cheatsheet.length >= 2);
      assert.ok(ex.theory.exampleCode.trim().length > 0);
      assert.ok(ex.task.description.length > 10);
      assert.ok(ex.task.hint1.length > 5);
      assert.ok(ex.task.hint2.length > 5);
      assert.ok(ex.task.solutionCode.trim().length > 0);
      assert.ok(ex.task.tests.length >= 2, `Úloha ${ex.id} musí mít alespoň 2 testy`);

      // Ověříme, že vzorové řešení splňuje všechny requiredCodePattern testy
      for (const tc of ex.task.tests) {
        if (tc.requiredCodePattern) {
          const regex = new RegExp(tc.requiredCodePattern, 'ms');
          assert.ok(
            regex.test(ex.task.solutionCode),
            `Vzorové řešení ${ex.id} nesplňuje pattern testu ${tc.id}`
          );
        }
      }
    }
  }

  assert.equal(SANDBOX_TEMPLATES.length, 3);
  assert.equal(ALL_EXERCISES.length, 18);
});
