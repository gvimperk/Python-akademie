import type { Chapter } from '../../types/curriculum';

export const chapter3: Chapter = {
  id: 'ch3',
  number: 3,
  title: 'Cykly for a while',
  subtitle: 'range(), opakování akcí, sčítání v cyklu a podmínkový cyklus while',
  exercises: [
    {
      id: 'ch3-ex1',
      chapterId: 'ch3',
      orderLabel: '3.1',
      title: 'Malá násobilka cyklem for',
      difficulty: 'Zahřívací',
      theory: {
        summary:
          'Cyklus for s funkcí range() opakuje odsazený blok kódu pro přesně danou řadu čísel.',
        paragraphs: [
          'Zápis range(1, 6) vygeneruje čísla 1, 2, 3, 4, 5 — horní mez (6) se do výsledku už nepočítá. Třetí volitelný parametr určuje krok, např. range(0, 11, 2).',
          'V každém průchodu se do řídicí proměnné (často i) uloží další číslo v pořadí.',
        ],
        cheatsheet: [
          { code: 'for i in range(5):', description: 'Opakuje 5× pro i = 0, 1, 2, 3, 4' },
          { code: 'for i in range(1, 6):', description: 'Opakuje pro i = 1, 2, 3, 4, 5' },
          { code: 'for i in range(2, 11, 2):', description: 'Sudá čísla od 2 do 10 s krokem 2' },
        ],
        exampleTitle: 'Ukázka: Druhé mocniny čísel 1 až 4',
        exampleCode: `for i in range(1, 5):
    print(f"{i} na druhou = {i * i}")`,
      },
      task: {
        description:
          'Načti ze vstupu celé číslo n a pomocí cyklu for vypiš jeho násobky od 1 do 5 ve tvaru „1 x n = výsledek“.',
        requirements: [
          'Načti n = int(input()).',
          'Použij cyklus for s funkcí range(1, 6).',
          'Pro n = 3 vypiš pět řádků od „1 x 3 = 3“ po „5 x 3 = 15“.',
        ],
        expectedExample: `Vstup: 3
Výstup:
1 x 3 = 3
2 x 3 = 6
3 x 3 = 9
4 x 3 = 12
5 x 3 = 15`,
        defaultStdin: '3',
        starterCode: `n = int(input())

# Vypiš násobky čísla n od 1 do 5 pomocí cyklu for
`,
        hint1: 'Hlavička cyklu bude: for i in range(1, 6):',
        hint2: 'Uvnitř cyklu vypiš: print(f"{i} x {n} = {i * n}"). Dej pozor na mezery kolem znaku x a =.',
        solutionCode: `n = int(input())

for i in range(1, 6):
    print(f"{i} x {n} = {i * n}")`,
        tests: [
          {
            id: 'ch3-ex1-t1',
            name: 'Násobilka čísla 3',
            stdin: '3',
            requiredCodePattern: '\\bfor\\b',
            requiredCodeMessage: 'Použij v řešení cyklus for.',
            expectedOutput: `1 x 3 = 3
2 x 3 = 6
3 x 3 = 9
4 x 3 = 12
5 x 3 = 15`,
          },
          {
            id: 'ch3-ex1-t2',
            name: 'Násobilka čísla 7',
            stdin: '7',
            expectedOutput: `1 x 7 = 7
2 x 7 = 14
3 x 7 = 21
4 x 7 = 28
5 x 7 = 35`,
          },
        ],
      },
    },
    {
      id: 'ch3-ex2',
      chapterId: 'ch3',
      orderLabel: '3.2',
      title: 'Součet sudých čísel do N',
      difficulty: 'Procvičovací',
      theory: {
        summary:
          'Při postupném sčítání v cyklu si před cyklem založíme proměnnou (akumulátor) s hodnotou 0 a v každém kroku k ní přičítáme pomocí +=.',
        paragraphs: [
          'Zápis soucet += i je zkrácený tvar pro soucet = soucet + i. Pokud zapomeneš nastavit soucet = 0 před cyklem, Python vyhlásí NameError.',
          'Sudá čísla od 2 do n (včetně) získáš buď krokem 2 v range(2, n + 1, 2), nebo podmínkou if i % 2 == 0: uvnitř cyklu.',
        ],
        cheatsheet: [
          { code: 'soucet = 0', description: 'Inicializace akumulátoru před cyklem' },
          { code: 'soucet += i', description: 'Přičtení hodnoty i k proměnné soucet' },
          { code: 'range(1, n + 1)', description: 'Čísla od 1 včetně samotného n' },
        ],
        exampleTitle: 'Ukázka: Součet čísel od 1 do 5',
        exampleCode: `n = 5
soucet = 0

for i in range(1, n + 1):
    soucet += i

print(f"Součet od 1 do {n} je {soucet}.")`,
      },
      task: {
        description:
          'Načti celé kladné číslo n a vypočítej součet všech sudých čísel od 1 do n (včetně n, pokud je sudé). Vypiš výsledek ve formátu „Součet sudých: X“.',
        requirements: [
          'Načti n = int(input()).',
          'Použij cyklus for a proměnnou soucet.',
          'Pro n = 10 je součet 2 + 4 + 6 + 8 + 10 = 30 → vypiš „Součet sudých: 30“.',
        ],
        expectedExample: `Vstup: 10
Výstup: Součet sudých: 30`,
        defaultStdin: '10',
        starterCode: `n = int(input())
soucet = 0

# Sečti všechna sudá čísla od 1 do n
`,
        hint1: 'Použij for i in range(2, n + 1, 2): nebo for i in range(1, n + 1): s podmínkou if i % 2 == 0:.',
        hint2: 'Po skončení cyklu (bez odsazení!) vypiš: print(f"Součet sudých: {soucet}").',
        solutionCode: `n = int(input())
soucet = 0

for i in range(2, n + 1, 2):
    soucet += i

print(f"Součet sudých: {soucet}")`,
        tests: [
          {
            id: 'ch3-ex2-t1',
            name: 'Součet sudých do 10 → 30',
            stdin: '10',
            requiredCodePattern: '\\bfor\\b',
            requiredCodeMessage: 'Použij cyklus for.',
            expectedOutput: 'Součet sudých: 30',
          },
          {
            id: 'ch3-ex2-t2',
            name: 'Součet sudých do 7 → 12',
            stdin: '7',
            expectedOutput: 'Součet sudých: 12',
          },
          {
            id: 'ch3-ex2-t3',
            name: 'Součet sudých do 1 → 0',
            stdin: '1',
            expectedOutput: 'Součet sudých: 0',
          },
        ],
      },
    },
    {
      id: 'ch3-ex3',
      chapterId: 'ch3',
      orderLabel: '3.3',
      title: 'Pokladnička s cyklem while',
      difficulty: 'Výzva',
      theory: {
        summary:
          'Cyklus while opakuje blok kódu tak dlouho, dokud platí zadaná podmínka. Hodí se tehdy, když předem neznáš počet opakování.',
        paragraphs: [
          'Typickým použitím while je načítání hodnot od uživatele až do zadání ukončovací hodnoty (např. nuly).',
          'Vždy se ujisti, že se uvnitř cyklu mění proměnná v podmínce (nebo používáš break), jinak vznikne nekonečný cyklus. V našem editoru tě případně ochrání 4s limit a tlačítko Stop.',
        ],
        cheatsheet: [
          { code: 'while cislo != 0:', description: 'Opakuje, dokud číslo není nula' },
          { code: 'break', description: 'Okamžitě ukončí aktuální cyklus' },
          { code: 'pocet += 1', description: 'Zvýšení počítadla průchodů o 1' },
        ],
        exampleTitle: 'Ukázka: Odpočet startu rakety',
        exampleCode: `odpocet = 3

while odpocet > 0:
    print(f"Zbývá {odpocet}...")
    odpocet -= 1

print("Start!")`,
      },
      task: {
        description:
          'Napiš program pokladničky, který pomocí cyklu while postupně načítá vložené částky (celá čísla) ze vstupu, dokud uživatel nezadá 0. Nula se už nepočítá. Nakonec vypiš počet vkladů a celkovou naspořenou částku.',
        requirements: [
          'Použij cyklus while a čti částky přes int(input()).',
          'Jakmile přijde 0, cyklus skončí (nulu nepřičítej do počtu).',
          'Vypiš dva řádky: „Počet vkladů: X“ a „Celkem: Y Kč“.',
        ],
        expectedExample: `Vstupy:
50
120
30
0

Výstup:
Počet vkladů: 3
Celkem: 200 Kč`,
        defaultStdin: `50\n120\n30\n0`,
        starterCode: `celkem = 0
pocet = 0

# Načítej částky v cyklu while, dokud nepřijde 0
`,
        hint1: 'Můžeš načíst první částku před cyklem: castka = int(input()), pak while castka != 0: přičíst ji a na konci cyklu načíst další castka = int(input()).',
        hint2: 'Nebo použij while True:, uvnitř castka = int(input()), if castka == 0: break, jinak celkem += castka a pocet += 1.',
        solutionCode: `celkem = 0
pocet = 0

while True:
    castka = int(input())
    if castka == 0:
        break
    celkem += castka
    pocet += 1

print(f"Počet vkladů: {pocet}")
print(f"Celkem: {celkem} Kč")`,
        tests: [
          {
            id: 'ch3-ex3-t1',
            name: 'Tři vklady (50, 120, 30) zakončené nulou',
            stdin: '50\n120\n30\n0',
            requiredCodePattern: '\\bwhile\\b',
            requiredCodeMessage: 'Použij v řešení cyklus while.',
            expectedOutput: `Počet vkladů: 3
Celkem: 200 Kč`,
          },
          {
            id: 'ch3-ex3-t2',
            name: 'Okamžité ukončení nulou (0 vkladů)',
            stdin: '0',
            expectedOutput: `Počet vkladů: 0
Celkem: 0 Kč`,
          },
          {
            id: 'ch3-ex3-t3',
            name: 'Dva vklady (500, 250)',
            stdin: '500\n250\n0',
            expectedOutput: `Počet vkladů: 2
Celkem: 750 Kč`,
          },
        ],
      },
    },
  ],
};
