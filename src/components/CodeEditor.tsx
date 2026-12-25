import React, { useMemo, useRef, useState } from 'react';
import { TOKEN_CLASS_MAP, tokenizePython } from '../engine/syntaxHighlighter';

interface CodeEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  onRunShortcut?: () => void;
  errorLine?: number | null;
  ariaLabel?: string;
}

/**
 * Vlastní lehký React editor pro Python se synchronizovaným zvýrazněním syntaxe,
 * číslováním řádků, podporou klávesy Tab (4 mezery) a automatickým odsazením po dvojtečce.
 */
export function CodeEditor({
  value,
  onChange,
  onRunShortcut,
  errorLine = null,
  ariaLabel = 'Editor kódu Python',
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const [activeLine, setActiveLine] = useState<number>(1);

  const tokens = useMemo(() => tokenizePython(value), [value]);
  const lineCount = useMemo(() => Math.max(1, value.split('\n').length), [value]);

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const updateActiveLine = (el: HTMLTextAreaElement) => {
    const pos = el.selectionStart ?? 0;
    const lineNum = el.value.slice(0, pos).split('\n').length;
    setActiveLine(lineNum);
  };

  const applyEdit = (nextValue: string, nextSelectionStart: number, nextSelectionEnd = nextSelectionStart) => {
    onChange(nextValue);
    requestAnimationFrame(() => {
      const ta = textareaRef.current;
      if (ta) {
        ta.selectionStart = nextSelectionStart;
        ta.selectionEnd = nextSelectionEnd;
        updateActiveLine(ta);
        syncScroll();
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;

    // Ctrl+Enter / Cmd+Enter spustí kód
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunShortcut?.();
      return;
    }

    // Tab: vloží 4 mezery nebo odsadí vybrané řádky; Shift+Tab ubere 4 mezery
    if (e.key === 'Tab') {
      e.preventDefault();

      if (start === end && !e.shiftKey) {
        const nextVal = `${value.slice(0, start)}    ${value.slice(end)}`;
        applyEdit(nextVal, start + 4);
        return;
      }

      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const selectedBlock = value.slice(lineStart, end);
      const lines = selectedBlock.split('\n');

      if (e.shiftKey) {
        let removedBeforeStart = 0;
        let totalRemoved = 0;
        const updatedLines = lines.map((line, index) => {
          const match = line.match(/^( {1,4}|\t)/);
          if (!match) return line;
          const removed = match[0].length;
          if (index === 0) {
            removedBeforeStart = Math.min(removed, start - lineStart);
          }
          totalRemoved += removed;
          return line.slice(removed);
        });
        const nextVal = `${value.slice(0, lineStart)}${updatedLines.join('\n')}${value.slice(end)}`;
        applyEdit(
          nextVal,
          Math.max(lineStart, start - removedBeforeStart),
          Math.max(lineStart, end - totalRemoved)
        );
      } else {
        const updatedLines = lines.map((line) => `    ${line}`);
        const nextVal = `${value.slice(0, lineStart)}${updatedLines.join('\n')}${value.slice(end)}`;
        applyEdit(nextVal, start + 4, end + lines.length * 4);
      }
      return;
    }

    // Enter: zachová aktuální odsazení a po dvojtečce (:) přidá +4 mezery
    if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const currentLineBeforeCursor = value.slice(lineStart, start);
      const indentMatch = currentLineBeforeCursor.match(/^([ \t]*)/);
      const baseIndent = indentMatch ? indentMatch[1] : '';

      // Ignorujeme komentář za znakem # při zjišťování, zda řádek končí dvojtečkou
      const codeWithoutComment = currentLineBeforeCursor.replace(/#.*$/, '').trimEnd();
      const extraIndent = codeWithoutComment.endsWith(':') ? '    ' : '';

      const insertion = `\n${baseIndent}${extraIndent}`;
      const nextVal = `${value.slice(0, start)}${insertion}${value.slice(end)}`;
      applyEdit(nextVal, start + insertion.length);
    }
  };

  return (
    <div className="relative flex flex-1 min-h-0 bg-white font-mono text-[14.5px] leading-[1.65] overflow-hidden">
      {/* Sloupec s čísly řádků */}
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="w-12 shrink-0 bg-slate-50 border-r border-slate-200 py-3.5 text-right select-none overflow-hidden tabular-nums"
      >
        {Array.from({ length: lineCount }, (_, idx) => {
          const lineNumber = idx + 1;
          const isError = errorLine === lineNumber;
          const isActive = activeLine === lineNumber;
          return (
            <div
              key={lineNumber}
              className={`pr-3 text-xs leading-[1.65] h-[23.92px] flex items-center justify-end ${
                isError
                  ? 'bg-red-100 text-red-700 font-semibold'
                  : isActive
                    ? 'text-slate-800 font-medium'
                    : 'text-slate-400'
              }`}
            >
              {lineNumber}
            </div>
          );
        })}
      </div>

      {/* Synchronizovaná vrstva zvýrazněné syntaxe + interaktivní textarea */}
      <div className="relative flex-1 min-w-0 min-h-0 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-0 py-3.5 px-4 overflow-hidden whitespace-pre font-mono text-[14.5px] leading-[1.65] tab-size-4"
        >
          <code>
            {tokens.map((token, idx) => (
              <span key={idx} className={TOKEN_CLASS_MAP[token.type]}>
                {token.value}
              </span>
            ))}
            {value.endsWith('\n') ? ' ' : ''}
          </code>
        </pre>

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            updateActiveLine(e.target);
          }}
          onKeyDown={handleKeyDown}
          onScroll={syncScroll}
          onClick={(e) => updateActiveLine(e.currentTarget)}
          onKeyUp={(e) => updateActiveLine(e.currentTarget)}
          aria-label={ariaLabel}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          wrap="off"
          className="academy-scroll absolute inset-0 w-full h-full resize-none bg-transparent py-3.5 px-4 font-mono text-[14.5px] leading-[1.65] text-transparent caret-slate-900 selection:bg-blue-200/70 focus:outline-none overflow-auto whitespace-pre"
        />
      </div>
    </div>
  );
}
