import test from 'node:test';
import assert from 'node:assert/strict';
import { extractErrorLine, getCzechErrorAdvice } from './pythonErrorAdvisor';

test('extractErrorLine extracts student line number from traceback', () => {
  const tb = `Traceback (most recent call last):
  File "<student.py>", line 4, in <module>
    print(nezname_jmeno)
NameError: name 'nezname_jmeno' is not defined`;
  assert.equal(extractErrorLine(tb), 4);
});

test('getCzechErrorAdvice translates NameError with identifier name', () => {
  const advice = getCzechErrorAdvice(`File "<student.py>", line 2\nNameError: name 'vek' is not defined`);
  assert.ok(advice);
  assert.equal(advice.errorType, 'NameError');
  assert.equal(advice.lineNumber, 2);
  assert.match(advice.title, /vek/);
});

test('getCzechErrorAdvice translates SyntaxError missing colon', () => {
  const advice = getCzechErrorAdvice(`File "<student.py>", line 3\nSyntaxError: expected ':'`);
  assert.ok(advice);
  assert.equal(advice.errorType, 'SyntaxError');
  assert.match(advice.tip, /dvojtečka/i);
});

test('getCzechErrorAdvice translates EOFError for missing input()', () => {
  const advice = getCzechErrorAdvice(`File "<student.py>", line 1\nEOFError: Nezbývá žádný další vstup`);
  assert.ok(advice);
  assert.equal(advice.errorType, 'EOFError');
  assert.match(advice.tip, /Vstupy/);
});

test('getCzechErrorAdvice handles timeout and manual stop cleanly', () => {
  const timeoutAdvice = getCzechErrorAdvice(null, { timedOut: true });
  assert.ok(timeoutAdvice);
  assert.equal(timeoutAdvice.errorType, 'TimeoutError');
  assert.match(timeoutAdvice.explanation, /nekonečný cyklus/i);

  const stopAdvice = getCzechErrorAdvice(null, { stopped: true });
  assert.ok(stopAdvice);
  assert.equal(stopAdvice.errorType, 'Stopped');
});
