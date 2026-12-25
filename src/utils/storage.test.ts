import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadCourseProgress,
  loadSandboxScripts,
  sanitizeDownloadFilename,
  saveCourseProgress,
  saveSandboxScripts,
  validateScriptName,
  type StorageLike,
} from './storage';

const createMemoryStorage = (): StorageLike => {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
};

test('course progress saves and restores cleanly from storage', () => {
  const storage = createMemoryStorage();
  const initial = loadCourseProgress('ch1-ex1', storage);
  assert.deepEqual(initial.completedExerciseIds, []);
  assert.equal(initial.lastExerciseId, 'ch1-ex1');

  saveCourseProgress(
    {
      completedExerciseIds: ['ch1-ex1', 'ch1-ex2'],
      savedCodeByExercise: { 'ch1-ex1': 'print("ok")' },
      lastExerciseId: 'ch1-ex3',
    },
    storage
  );

  const loaded = loadCourseProgress('ch1-ex1', storage);
  assert.deepEqual(loaded.completedExerciseIds, ['ch1-ex1', 'ch1-ex2']);
  assert.equal(loaded.savedCodeByExercise['ch1-ex1'], 'print("ok")');
  assert.equal(loaded.lastExerciseId, 'ch1-ex3');
});

test('validateScriptName rejects empty names and appends .py suffix', () => {
  const empty = validateScriptName('   ');
  assert.equal(empty.valid, false);

  const okNoExt = validateScriptName('kalkulacka');
  assert.equal(okNoExt.valid, true);
  if (okNoExt.valid) {
    assert.equal(okNoExt.normalizedName, 'kalkulacka.py');
  }

  const okWithExt = validateScriptName('ukol.py');
  assert.equal(okWithExt.valid, true);
  if (okWithExt.valid) {
    assert.equal(okWithExt.normalizedName, 'ukol.py');
  }
});

test('sandbox scripts persist and recover from corrupted JSON', () => {
  const storage = createMemoryStorage();
  const fallback = [
    { id: 's1', name: 'init.py', code: 'print(1)', stdin: '', updatedAt: '2026-01-01T00:00:00Z' },
  ];

  storage.setItem('python_akademie_sandbox_v1', '{invalid-json');
  assert.deepEqual(loadSandboxScripts(fallback, storage), fallback);

  const next = [
    { id: 's2', name: 'test.py', code: 'print(42)', stdin: '5', updatedAt: '2026-01-02T00:00:00Z' },
  ];
  saveSandboxScripts(next, storage);
  assert.deepEqual(loadSandboxScripts(fallback, storage), next);
});

test('sanitizeDownloadFilename produces safe .py filename', () => {
  assert.equal(sanitizeDownloadFilename('Můj první skript'), 'Můj_první_skript.py');
  assert.equal(sanitizeDownloadFilename('test.py'), 'test.py');
  assert.equal(sanitizeDownloadFilename('   '), 'skript.py');
});
