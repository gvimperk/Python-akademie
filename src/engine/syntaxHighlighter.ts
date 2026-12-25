export type PythonTokenType =
  | 'plain'
  | 'keyword'
  | 'builtin'
  | 'string'
  | 'number'
  | 'comment'
  | 'decorator'
  | 'definition'
  | 'operator';

export interface PythonToken {
  type: PythonTokenType;
  value: string;
}

const KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
  'match',
  'case',
]);

const BUILTINS = new Set([
  'abs',
  'all',
  'any',
  'bool',
  'dict',
  'enumerate',
  'filter',
  'float',
  'input',
  'int',
  'isinstance',
  'len',
  'list',
  'map',
  'max',
  'min',
  'print',
  'range',
  'round',
  'self',
  'set',
  'sorted',
  'str',
  'sum',
  'super',
  'tuple',
  'type',
  'zip',
]);

const isIdentStart = (ch: string): boolean => /[A-Za-z_\u00C0-\u024F]/.test(ch);
const isIdentPart = (ch: string): boolean => /[A-Za-z0-9_\u00C0-\u024F]/.test(ch);
const isDigit = (ch: string): boolean => ch >= '0' && ch <= '9';

/**
 * Rozdělí Python zdrojový kód na typované tokeny pro zvýraznění syntaxe.
 * Garantuje 100% shodu spojení všech tokenů se vstupním textem (důležité pro zarovnání kurzoru v editoru).
 */
export const tokenizePython = (code: string): PythonToken[] => {
  const tokens: PythonToken[] = [];
  const len = code.length;
  let i = 0;
  let expectDefinitionName = false;

  const pushToken = (type: PythonTokenType, value: string) => {
    if (!value) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === type) {
      prev.value += value;
    } else {
      tokens.push({ type, value });
    }
  };

  while (i < len) {
    const ch = code[i];

    // 1. Komentář (# až do konce řádku)
    if (ch === '#') {
      const start = i;
      while (i < len && code[i] !== '\n') i++;
      pushToken('comment', code.slice(start, i));
      continue;
    }

    // 2. Řetězce včetně prefixů f/r/b/u a trojitých uvozovek
    const stringPrefixMatch = code.slice(i, i + 3).match(/^([fFrRbBuU]{1,2})?("""|'''|"|')/);
    if (stringPrefixMatch && (ch === '"' || ch === "'" || stringPrefixMatch[1])) {
      const prefix = stringPrefixMatch[1] ?? '';
      const quote = stringPrefixMatch[2];
      const start = i;
      i += prefix.length + quote.length;

      if (quote.length === 3) {
        while (i < len) {
          if (code[i] === '\\') {
            i += 2;
            continue;
          }
          if (code.slice(i, i + 3) === quote) {
            i += 3;
            break;
          }
          i++;
        }
      } else {
        while (i < len && code[i] !== '\n') {
          if (code[i] === '\\') {
            i += 2;
            continue;
          }
          if (code[i] === quote) {
            i++;
            break;
          }
          i++;
        }
      }
      pushToken('string', code.slice(start, i));
      expectDefinitionName = false;
      continue;
    }

    // 3. Dekorátor (@property apod.)
    if (ch === '@' && i + 1 < len && isIdentStart(code[i + 1])) {
      const start = i;
      i++;
      while (i < len && (isIdentPart(code[i]) || code[i] === '.')) i++;
      pushToken('decorator', code.slice(start, i));
      continue;
    }

    // 4. Čísla (celá, desetinná, hex, s podtržítky)
    if (isDigit(ch) || (ch === '.' && i + 1 < len && isDigit(code[i + 1]))) {
      const start = i;
      if (ch === '0' && (code[i + 1] === 'x' || code[i + 1] === 'X' || code[i + 1] === 'b' || code[i + 1] === 'o')) {
        i += 2;
        while (i < len && /[0-9a-fA-F_]/.test(code[i])) i++;
      } else {
        while (i < len && (isDigit(code[i]) || code[i] === '_')) i++;
        if (code[i] === '.' && code[i + 1] !== '.') {
          i++;
          while (i < len && (isDigit(code[i]) || code[i] === '_')) i++;
        }
        if ((code[i] === 'e' || code[i] === 'E') && i + 1 < len) {
          const next = code[i + 1];
          if (isDigit(next) || ((next === '+' || next === '-') && isDigit(code[i + 2] ?? ''))) {
            i += next === '+' || next === '-' ? 2 : 1;
            while (i < len && (isDigit(code[i]) || code[i] === '_')) i++;
          }
        }
      }
      pushToken('number', code.slice(start, i));
      expectDefinitionName = false;
      continue;
    }

    // 5. Identifikátory, klíčová slova a vestavěné funkce
    if (isIdentStart(ch)) {
      const start = i;
      i++;
      while (i < len && isIdentPart(code[i])) i++;
      const word = code.slice(start, i);

      if (expectDefinitionName) {
        pushToken('definition', word);
        expectDefinitionName = false;
      } else if (KEYWORDS.has(word)) {
        pushToken('keyword', word);
        expectDefinitionName = word === 'def' || word === 'class';
      } else if (BUILTINS.has(word)) {
        pushToken('builtin', word);
      } else {
        pushToken('plain', word);
      }
      continue;
    }

    // 6. Operátory
    if (/[=+\-*/%<>!&|^~:]/.test(ch)) {
      pushToken('operator', ch);
      if (ch !== ' ') expectDefinitionName = false;
      i++;
      continue;
    }

    // 7. Mezery, nové řádky a ostatní znaky
    if (ch === '\n') {
      expectDefinitionName = false;
    }
    pushToken('plain', ch);
    i++;
  }

  return tokens;
};

/**
 * Mapování typů tokenů na kontrastní Tailwind třídy pro světlý editor čitelný na projektoru.
 */
export const TOKEN_CLASS_MAP: Record<PythonTokenType, string> = {
  plain: 'text-slate-900',
  keyword: 'text-blue-700 font-semibold',
  builtin: 'text-teal-700 font-medium',
  string: 'text-emerald-700',
  number: 'text-amber-700',
  comment: 'text-slate-400 italic',
  decorator: 'text-violet-700 font-medium',
  definition: 'text-indigo-700 font-semibold',
  operator: 'text-slate-600',
};
