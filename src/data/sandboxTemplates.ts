import type { SandboxScript, SandboxTemplate } from '../types/curriculum';

export const SANDBOX_TEMPLATES: SandboxTemplate[] = [
  {
    id: 'tpl-empty',
    name: 'Prázdný skript',
    description: 'Čistý prostor pro vlastní experimenty s Pythonem',
    code: `# Volný Python Sandbox — napiš vlastní kód a klikni na Spustit
print("Ahoj z Python Akademie!")
`,
    stdin: '',
  },
  {
    id: 'tpl-dict-list',
    name: 'Práce se slovníkem a seznamem',
    description: 'Ukázka analýzy studijních výsledků pomocí dict a list',
    code: `# Přehled známek studentů pomocí slovníku a seznamů
znamky = {
    "Anna": [1, 2, 1, 1],
    "Jakub": [2, 3, 2, 1],
    "Tereza": [1, 1, 1, 2],
}

print("Studijní průměry:")
nejlepsi_jmeno = ""
nejlepsi_prumer = 5.0

for jmeno, seznam in znamky.items():
    prumer = sum(seznam) / len(seznam)
    print(f" - {jmeno}: průměr {prumer:.2f} (známky: {seznam})")
    if prumer < nejlepsi_prumer:
        nejlepsi_prumer = prumer
        nejlepsi_jmeno = jmeno

print(f"\\nNejlepší průměr má {nejlepsi_jmeno} ({nejlepsi_prumer:.2f}).")
`,
    stdin: '',
  },
  {
    id: 'tpl-oop',
    name: 'Ukázka OOP třídy',
    description: 'Třída, metody, dědičnost a práce se seznamem objektů',
    code: `# Ukázka objektově orientovaného programování (OOP)
class Ukol:
    def __init__(self, nazev, priorita="běžná"):
        self.nazev = nazev
        self.priorita = priorita
        self.hotovo = False

    def splnit(self):
        self.hotovo = True

    def vypis(self):
        stav = "✓" if self.hotovo else "○"
        return f"[{stav}] {self.nazev} (priorita: {self.priorita})"


seznam_ukolu = [
    Ukol("Procvičit cykly for a while", "vysoká"),
    Ukol("Napsat vlastní třídu v Pythonu", "vysoká"),
    Ukol("Uložit si skript jako .py soubor"),
]

seznam_ukolu[0].splnit()

print("Můj studijní plán:")
for ukol in seznam_ukolu:
    print(ukol.vypis())
`,
    stdin: '',
  },
];

export const createInitialSandboxScripts = (): SandboxScript[] => [
  {
    id: 'script-welcome',
    name: 'muj_prvni_skript.py',
    code: SANDBOX_TEMPLATES[1].code,
    stdin: SANDBOX_TEMPLATES[1].stdin,
    updatedAt: new Date().toISOString(),
  },
];
