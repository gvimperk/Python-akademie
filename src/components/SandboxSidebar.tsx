import React, { useState } from 'react';
import { FileCode2, FolderPlus, Layers, Trash2 } from 'lucide-react';
import type { SandboxScript, SandboxTemplate } from '../types/curriculum';
import { validateScriptName } from '../utils/storage';

interface SandboxSidebarProps {
  scripts: SandboxScript[];
  activeScriptId: string;
  templates: SandboxTemplate[];
  onSelectScript: (id: string) => void;
  onCreateScript: (name: string) => void;
  onDeleteScript: (id: string) => void;
  onApplyTemplate: (template: SandboxTemplate) => void;
}

/**
 * Levý panel pro režim Volný Sandbox: správa vlastních .py skriptů v localStorage
 * a 3 startovací šablony.
 */
export function SandboxSidebar({
  scripts,
  activeScriptId,
  templates,
  onSelectScript,
  onCreateScript,
  onDeleteScript,
  onApplyTemplate,
}: SandboxSidebarProps) {
  const [newScriptName, setNewScriptName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateScriptName(newScriptName);
    if (!validation.valid) {
      setFormError(validation.error);
      return;
    }
    setFormError(null);
    onCreateScript(validation.normalizedName);
    setNewScriptName('');
  };

  return (
    <aside
      aria-label="Správce skriptů v Sandboxu"
      className="w-full lg:w-80 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col min-h-0"
    >
      <div className="academy-scroll flex-1 overflow-y-auto p-4 space-y-6">
        {/* Formulář pro vytvoření nového skriptu */}
        <section aria-label="Nový skript" className="space-y-2.5">
          <h2 className="text-sm font-bold text-slate-900">Nový Python skript</h2>
          <form onSubmit={handleFormSubmit} className="space-y-2" noValidate>
            <div className="flex gap-2">
              <label htmlFor="new-script-name" className="sr-only">
                Název nového skriptu
              </label>
              <input
                id="new-script-name"
                type="text"
                value={newScriptName}
                onChange={(e) => {
                  setNewScriptName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="např. kalkulacka.py"
                className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Vytvořit</span>
              </button>
            </div>
            {formError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {formError}
              </p>
            )}
          </form>
        </section>

        {/* Seznam uložených skriptů */}
        <section aria-label="Uložené skripty" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Moje skripty</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">{scripts.length}</span>
          </div>

          <ul className="space-y-1.5">
            {scripts.map((script) => {
              const isActive = script.id === activeScriptId;
              const isConfirming = confirmDeleteId === script.id;

              return (
                <li
                  key={script.id}
                  className={`rounded-lg border transition-colors ${
                    isActive
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectScript(script.id);
                        setConfirmDeleteId(null);
                      }}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left"
                    >
                      <FileCode2
                        className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-700' : 'text-slate-400'}`}
                        aria-hidden="true"
                      />
                      <span
                        className={`text-xs font-mono truncate ${
                          isActive ? 'text-blue-900 font-semibold' : 'text-slate-800'
                        }`}
                      >
                        {script.name}
                      </span>
                    </button>

                    {scripts.length > 1 && !isConfirming && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(script.id)}
                        aria-label={`Smazat skript ${script.name}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {isConfirming && (
                    <div className="px-2.5 pb-2 pt-1 border-t border-slate-200/80 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600">Smazat soubor?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium"
                        >
                          Zrušit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteScript(script.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700 font-medium"
                        >
                          Smazat
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* 3 startovací šablony */}
        <section aria-label="Startovací šablony" className="space-y-2.5 pt-3 border-t border-slate-200">
          <div className="flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Startovací šablony</h2>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Kliknutím načteš hotovou ukázku do aktuálního skriptu v editoru.
          </p>

          <div className="space-y-2">
            {templates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => onApplyTemplate(template)}
                className="w-full text-left p-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-400 transition-colors space-y-1"
              >
                <div className="text-xs font-semibold text-slate-900">{template.name}</div>
                <div className="text-xs text-slate-600 leading-snug">{template.description}</div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
}
