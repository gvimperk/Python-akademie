import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenizePython } from './syntaxHighlighter';

test('tokenizePython preserves exact input text round-trip for complex Python code', () => {
  const sample = `# Komentář s diakritikou: žluťoučký kůň
class BankovniUcet:
    def __init__(self, vlastnik, zustatek=0):
        self.vlastnik = vlastnik
        self.zustatek = zustatek  # Kč

    @property
    def popis(self):
        return f"{self.vlastnik}: {self.zustatek:.2f} Kč"

cisla = [1, 2.5, 0xFF, 1_000]
text = """víceřádkový
řetězec"""
print(len(cisla), text)
`;
  const tokens = tokenizePython(sample);
  const reconstructed = tokens.map((t) => t.value).join('');
  assert.equal(reconstructed, sample);
});

test('tokenizePython classifies keywords, definitions, builtins, strings, and comments', () => {
  const tokens = tokenizePython('def pozdrav(jmeno):\n    # ok\n    print(f"Ahoj {jmeno}")\n');
  assert.ok(tokens.some((t) => t.type === 'keyword' && t.value === 'def'));
  assert.ok(tokens.some((t) => t.type === 'definition' && t.value === 'pozdrav'));
  assert.ok(tokens.some((t) => t.type === 'comment' && t.value === '# ok'));
  assert.ok(tokens.some((t) => t.type === 'builtin' && t.value === 'print'));
  assert.ok(tokens.some((t) => t.type === 'string' && t.value === 'f"Ahoj {jmeno}"'));
});
