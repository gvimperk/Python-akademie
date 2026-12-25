import type { Chapter } from '../../types/curriculum';

export const chapter2: Chapter = {
  id: 'ch2',
  number: 2,
  title: 'Vstup a větvení',
  subtitle: 'input(), převod int(), podmínky if / elif / else a logické operátory',
  exercises: [
    {
      id: 'ch2-ex1',
      chapterId: 'ch2',
      orderLabel: '2.1',
      title: 'Kontrola plnoletosti',
      difficulty: 'Zahřívací',
      theory: {
        summary:
          'Funkce input() načte text od uživatele. Pokud chceš pracovat s číslem, musíš text převést pomocí int() a pak se můžeš rozhodovat pomocí if / else.',
        paragraphs: [
          'Funkce input() vrací vždy text (str), i když uživatel napíše 18. Proto jej převádíme zápisem vek = int(input()). V naší konzoli zadej vstup do pole „Vstupy“ pod editorem.',
          'Příkaz if vyhodnotí podmínku (např. vek >= 18). Pokud platí, provede se odsazený blok pod if; jinak se provede blok pod else.',
        ],
        cheatsheet: [
          { code: 'vek = int(input())', description: 'Načtení celého čísla ze vstupu' },
          { code: 'if vek >= 18:', description: 'Začátek podmínky (nezapomeň dvojtečku!)' },
          { code: 'else:', description: 'Větev, když podmínka neplatí' },
        ],
        exampleTitle: 'Ukázka: Kontrola vstupu na horskou dráhu',
        exampleCode: `vyska = int(input("Zadej výšku v cm: "))

if vyska >= 140:
    print("Můžeš nastoupit na horskou dráhu.")
else:
    print("Na tuto atrakci ještě potřebuješ vyrůst.")`,
        exampleStdin: '152',
      },
      task: {
        description:
          'Načti ze vstupu věk uživatele jako celé číslo. Pokud je věk alespoň 18, vypiš "Přístup povolen", jinak vypiš "Přístup zamítnut".',
        requirements: [
          'Použij int(input()) pro načtení věku.',
          'Pro věk >= 18 vypiš přesně: Přístup povolen',
          'Pro věk < 18 vypiš přesně: Přístup zamítnut',
        ],
        expectedExample: `Vstup: 20
Výstup: Přístup povolen`,
        defaultStdin: '20',
        starterCode: `# Načti věk ze vstupu a rozhodni o přístupu
vek = int(input())

`,
        hint1: 'Porovnej proměnnou vek pomocí podmínky: if vek >= 18:',
        hint2: 'Nezapomeň na 4 mezery odsazení pod if i pod else a na přesnou diakritiku slov Přístup povolen / Přístup zamítnut.',
        solutionCode: `vek = int(input())

if vek >= 18:
    print("Přístup povolen")
else:
    print("Přístup zamítnut")`,
        tests: [
          {
            id: 'ch2-ex1-t1',
            name: 'Věk 20 → Přístup povolen',
            stdin: '20',
            expectedOutput: 'Přístup povolen',
          },
          {
            id: 'ch2-ex1-t2',
            name: 'Hraniční věk 18 → Přístup povolen',
            stdin: '18',
            expectedOutput: 'Přístup povolen',
          },
          {
            id: 'ch2-ex1-t3',
            name: 'Věk 15 → Přístup zamítnut',
            stdin: '15',
            expectedOutput: 'Přístup zamítnut',
          },
        ],
      },
    },
    {
      id: 'ch2-ex2',
      chapterId: 'ch2',
      orderLabel: '2.2',
      title: 'Klasifikace výsledku testu',
      difficulty: 'Procvičovací',
      theory: {
        summary:
          'Když potřebuješ rozlišit více než dvě možnosti, zřetězíš podmínky pomocí elif („jinak pokud“). Python provede pouze první větev, jejíž podmínka platí.',
        paragraphs: [
          'Pořadí podmínek u if / elif je klíčové: postupuj od nejvyšší hranice dolů (nebo od nejnižší nahoru). Jakmile některá větev uspěje, zbytek se přeskočí.',
          'Závěrečná větev else je volitelná, ale zachytí všechny zbývající případy bez nutnosti psát složitou podmínku.',
        ],
        cheatsheet: [
          { code: 'if body >= 90:', description: 'První kontrolovaná hranice' },
          { code: 'elif body >= 75:', description: 'Další větev, pokud první neplatila' },
          { code: '==  !=  <  <=  >  >=', description: 'Relační operátory porovnání' },
        ],
        exampleTitle: 'Ukázka: Teplotní hlášení',
        exampleCode: `teplota = int(input("Teplota (°C): "))

if teplota >= 25:
    print("Horko")
elif teplota >= 10:
    print("Příjemně")
else:
    print("Zima")`,
        exampleStdin: '18',
      },
      task: {
        description:
          'Načti ze vstupu počet bodů z písemky (0–100) a vypiš slovní hodnocení podle stupnice: 90 a více → "Výborně", 75–89 → "Chvalitebně", 50–74 → "Dobře", méně než 50 → "Nedostatečně".',
        requirements: [
          'Načti celé číslo body pomocí int(input()).',
          'Použij větvení if / elif / else.',
          'Vypiš přesně jedno ze čtyř slov: Výborně, Chvalitebně, Dobře, Nedostatečně.',
        ],
        expectedExample: `Vstup: 82
Výstup: Chvalitebně`,
        defaultStdin: '82',
        starterCode: `body = int(input())

# Vypiš slovní hodnocení podle počtu bodů
`,
        hint1: 'Začni od nejvyšší hranice: if body >= 90: print("Výborně"), pak elif body >= 75: ...',
        hint2: 'Protože elif se provede jen tehdy, když předchozí větev neplatila, stačí podmínky >= 90, >= 75, >= 50 a nakonec else.',
        solutionCode: `body = int(input())

if body >= 90:
    print("Výborně")
elif body >= 75:
    print("Chvalitebně")
elif body >= 50:
    print("Dobře")
else:
    print("Nedostatečně")`,
        tests: [
          {
            id: 'ch2-ex2-t1',
            name: '95 bodů → Výborně',
            stdin: '95',
            expectedOutput: 'Výborně',
          },
          {
            id: 'ch2-ex2-t2',
            name: '75 bodů → Chvalitebně',
            stdin: '75',
            expectedOutput: 'Chvalitebně',
          },
          {
            id: 'ch2-ex2-t3',
            name: '50 bodů → Dobře',
            stdin: '50',
            expectedOutput: 'Dobře',
          },
          {
            id: 'ch2-ex2-t4',
            name: '49 bodů → Nedostatečně',
            stdin: '49',
            expectedOutput: 'Nedostatečně',
          },
        ],
      },
    },
    {
      id: 'ch2-ex3',
      chapterId: 'ch2',
      orderLabel: '2.3',
      title: 'Přestupný rok a logické operátory',
      difficulty: 'Výzva',
      theory: {
        summary:
          'Logické operátory and (a zároveň), or (nebo) a not (negace) umožňují skládat složitější podmínky do jednoho přehledného výrazu.',
        paragraphs: [
          'Operátor and je pravdivý pouze tehdy, když platí obě části. Operátor or je pravdivý, když platí alespoň jedna část.',
          'Když kombinuješ and a or v jedné podmínce, vždy používej závorky (), aby bylo na první pohled jasné, co patří k sobě.',
        ],
        cheatsheet: [
          { code: 'a > 0 and b > 0', description: 'Platí obě podmínky současně' },
          { code: 'den == "so" or den == "ne"', description: 'Platí alespoň jedna podmínka' },
          { code: 'rok % 4 == 0', description: 'Test dělitelnosti čtyřmi beze zbytku' },
        ],
        exampleTitle: 'Ukázka: Sleva pro studenty a seniory',
        exampleCode: `vek = int(input("Věk: "))
je_student = input("Student (ano/ne): ")

if vek < 15 or vek >= 65 or je_student == "ano":
    print("Nárok na zlevněné jízdné")
else:
    print("Plné jízdné")`,
        exampleStdin: '17\nano',
      },
      task: {
        description:
          'Načti ze vstupu rok (celé číslo) a zjisti, zda je přestupný. Rok je přestupný, pokud je dělitelný 400, NEBO je dělitelný 4 a zároveň NENÍ dělitelný 100. Vypiš "Přestupný" nebo "Nepřestupný".',
        requirements: [
          'Načti rok = int(input()).',
          'Ověř pravidlo přestupného roku pomocí %, and a or.',
          'Vypiš přesně "Přestupný" nebo "Nepřestupný".',
        ],
        expectedExample: `Vstup: 2024
Výstup: Přestupný`,
        defaultStdin: '2024',
        starterCode: `rok = int(input())

# Ověř, zda je rok přestupný
`,
        hint1: 'Dělitelnost zkontroluješ pomocí zbytku: rok % 4 == 0 znamená dělitelný 4, rok % 100 != 0 znamená nedělitelný 100.',
        hint2: 'Celá podmínka zní: if (rok % 4 == 0 and rok % 100 != 0) or (rok % 400 == 0):',
        solutionCode: `rok = int(input())

if (rok % 4 == 0 and rok % 100 != 0) or (rok % 400 == 0):
    print("Přestupný")
else:
    print("Nepřestupný")`,
        tests: [
          {
            id: 'ch2-ex3-t1',
            name: 'Rok 2024 → Přestupný',
            stdin: '2024',
            expectedOutput: 'Přestupný',
          },
          {
            id: 'ch2-ex3-t2',
            name: 'Rok 1900 (dělitelný 100, ne 400) → Nepřestupný',
            stdin: '1900',
            expectedOutput: 'Nepřestupný',
          },
          {
            id: 'ch2-ex3-t3',
            name: 'Rok 2000 (dělitelný 400) → Přestupný',
            stdin: '2000',
            expectedOutput: 'Přestupný',
          },
          {
            id: 'ch2-ex3-t4',
            name: 'Rok 2023 → Nepřestupný',
            stdin: '2023',
            expectedOutput: 'Nepřestupný',
          },
        ],
      },
    },
  ],
};
