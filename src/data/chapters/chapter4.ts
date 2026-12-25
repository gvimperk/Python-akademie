import type { Chapter } from '../../types/curriculum';

export const chapter4: Chapter = {
  id: 'ch4',
  number: 4,
  title: 'Kontejnery I (Seznamy a text)',
  subtitle: 'list, indexace, append(), len/sum/min/max a metody řetězců (strip, split)',
  exercises: [
    {
      id: 'ch4-ex1',
      chapterId: 'ch4',
      orderLabel: '4.1',
      title: 'Nákupní seznam a indexace',
      difficulty: 'Zahřívací',
      theory: {
        summary:
          'Seznam (list) uchovává uspořádanou řadu hodnot v hranatých závorkách []. Nové položky přidáváme metodou append() a k prvkům přistupujeme přes index od 0.',
        paragraphs: [
          'První prvek seznamu má vždy index 0 (seznam[0]). Velmi šikovný je záporný index -1, který vždy vrátí poslední prvek bez ohledu na délku seznamu.',
          'Počet prvků v seznamu zjistíš funkcí len(seznam).',
        ],
        cheatsheet: [
          { code: 'polozky = ["mléko", "rohlík"]', description: 'Vytvoření seznamu se dvěma prvky' },
          { code: 'polozky.append("máslo")', description: 'Přidání položky na konec seznamu' },
          { code: 'polozky[0] / polozky[-1]', description: 'První a poslední prvek seznamu' },
        ],
        exampleTitle: 'Ukázka: Oblíbené předměty',
        exampleCode: `predmety = ["Informatika", "Matematika"]
predmety.append("Fyzika")

print(f"Počet: {len(predmety)}")
print(f"První: {predmety[0]}, poslední: {predmety[-1]}")`,
      },
      task: {
        description:
          'Máš počáteční seznam nakup = ["chleba", "mléko"]. Přidej na jeho konec položku načtenou z input() pomocí metody append() a vypiš počet položek, první položku a poslední položku.',
        requirements: [
          'Načti novou položku: nova = input().',
          'Přidej ji do seznamu nakup pomocí nakup.append(nova).',
          'Vypiš tři řádky: Počet: 3, První: chleba, Poslední: <nova>.',
        ],
        expectedExample: `Vstup: jablka
Výstup:
Počet: 3
První: chleba
Poslední: jablka`,
        defaultStdin: 'jablka',
        starterCode: `nakup = ["chleba", "mléko"]
nova = input()

# Přidej položku do seznamu a vypiš počet, první a poslední položku
`,
        hint1: 'Zavolej nakup.append(nova). Poté zjisti délku pomocí len(nakup).',
        hint2: 'První prvek je nakup[0], poslední prvek je nakup[-1]. Výpis udělej třemi příkazy print(f"...").',
        solutionCode: `nakup = ["chleba", "mléko"]
nova = input()
nakup.append(nova)

print(f"Počet: {len(nakup)}")
print(f"První: {nakup[0]}")
print(f"Poslední: {nakup[-1]}")`,
        tests: [
          {
            id: 'ch4-ex1-t1',
            name: 'Přidání položky „jablka“',
            stdin: 'jablka',
            requiredCodePattern: '\\.append\\(',
            requiredCodeMessage: 'Použij pro přidání položky metodu .append().',
            expectedOutput: `Počet: 3
První: chleba
Poslední: jablka`,
          },
          {
            id: 'ch4-ex1-t2',
            name: 'Přidání položky „sýr“',
            stdin: 'sýr',
            expectedOutput: `Počet: 3
První: chleba
Poslední: sýr`,
          },
        ],
      },
    },
    {
      id: 'ch4-ex2',
      chapterId: 'ch4',
      orderLabel: '4.2',
      title: 'Statistika denních teplot',
      difficulty: 'Procvičovací',
      theory: {
        summary:
          'Nad číselnými seznamy má Python hotové funkce sum(), min(), max() a len(). Prvky seznamu lze procházet přímo cyklem for prvek in seznam:.',
        paragraphs: [
          'Průměr spočítáš jednoduše jako sum(teploty) / len(teploty). Díky přímému průchodu for t in teploty: nemusíš vůbec řešit indexy.',
          'Kombinace vestavěných funkcí a cyklu for umožňuje rychle spočítat statistiky i vyfiltrovat hodnoty nad průměrem.',
        ],
        cheatsheet: [
          { code: 'min(cisla) / max(cisla)', description: 'Nejmenší a největší hodnota v seznamu' },
          { code: 'sum(cisla) / len(cisla)', description: 'Aritmetický průměr seznamu' },
          { code: 'for t in teploty:', description: 'Postupný průchod všemi prvky seznamu' },
        ],
        exampleTitle: 'Ukázka: Analýza bodů ze hry',
        exampleCode: `body = [12, 18, 9, 25, 16]
prumer = sum(body) / len(body)

print(f"Maximum: {max(body)}, Průměr: {prumer:.1f}")
for b in body:
    if b > prumer:
        print(f"Nad průměrem: {b}")`,
      },
      task: {
        description:
          'Pro zadaný seznam teploty = [18, 22, 15, 25, 20] vypiš nejnižší teplotu, nejvyšší teplotu, průměrnou teplotu (na 1 desetinné místo) a kolik dní bylo nadprůměrných (teplota > průměr).',
        requirements: [
          'Vypočítej min, max a průměr pomocí vestavěných funkcí.',
          'Cyklem for spočítej počet teplot striktně větších než průměr.',
          'Vypiš 4 řádky přesně podle vzoru níže.',
        ],
        expectedExample: `Minimum: 15
Maximum: 25
Průměr: 20.0
Nad průměrem: 2`,
        starterCode: `teploty = [18, 22, 15, 25, 20]

# Spočítej minimum, maximum, průměr a počet nadprůměrných dní
`,
        hint1: 'Průměr je prumer = sum(teploty) / len(teploty). Pro výpis na 1 desetinné místo použij {prumer:.1f}.',
        hint2: 'Založ nad_prumerem = 0 a v cyklu for t in teploty: přičti 1, pokud t > prumer.',
        solutionCode: `teploty = [18, 22, 15, 25, 20]

prumer = sum(teploty) / len(teploty)
nad_prumerem = 0

for t in teploty:
    if t > prumer:
        nad_prumerem += 1

print(f"Minimum: {min(teploty)}")
print(f"Maximum: {max(teploty)}")
print(f"Průměr: {prumer:.1f}")
print(f"Nad průměrem: {nad_prumerem}")`,
        tests: [
          {
            id: 'ch4-ex2-t1',
            name: 'Kompletní statistika teplot',
            expectedOutput: `Minimum: 15
Maximum: 25
Průměr: 20.0
Nad průměrem: 2`,
          },
          {
            id: 'ch4-ex2-t2',
            name: 'Použití funkcí sum/min/max a cyklu for',
            requiredCodePattern: '(?=.*\\bsum\\()(?=.*\\bmin\\()(?=.*\\bmax\\()(?=.*\\bfor\\b)',
            requiredCodeMessage: 'Použij vestavěné funkce sum(), min(), max() a cyklus for.',
            expectedContains: ['Minimum: 15', 'Maximum: 25', 'Průměr: 20.0', 'Nad průměrem: 2'],
          },
        ],
      },
    },
    {
      id: 'ch4-ex3',
      chapterId: 'ch4',
      orderLabel: '4.3',
      title: 'Čištění a rozdělení textu (strip & split)',
      difficulty: 'Výzva',
      theory: {
        summary:
          'Texty od uživatelů často obsahují přebytečné mezery nebo jsou oddělené čárkou. Metoda strip() odstraní okrajové mezery a split() rozdělí text na seznam.',
        paragraphs: [
          'Zápis "  jablko, hruška  ".split(",") vrátí seznam ["  jablko", " hruška  "]. Proto je dobré každou položku ještě očistit metodou .strip().',
          'Řetězce v Pythonu jsou neměnné (immutable) — metody jako strip() nebo lower() původní text nezmění, ale vrátí nový upravený řetězec.',
        ],
        cheatsheet: [
          { code: 'text.strip()', description: 'Odstraní mezery a nové řádky na začátku a konci' },
          { code: 'text.split(",")', description: 'Rozdělí řetězec podle čárky na seznam' },
          { code: '", ".join(seznam)', description: 'Spojí seznam textů zpět do jednoho řetězce' },
        ],
        exampleTitle: 'Ukázka: Zpracování seznamu jmen',
        exampleCode: `vstup = "  Anna ,  Lukáš, Tereza  "
jmena = [j.strip() for j in vstup.split(",")]

for idx, jmeno in enumerate(jmena, start=1):
    print(f"{idx}. {jmeno}")`,
      },
      task: {
        description:
          'Načti řádek textu obsahující názvy měst oddělené čárkou (mohou mít kolem sebe mezery navíc). Rozděl text podle čárky, každé město očisti pomocí strip() a vypiš je očíslovaná od 1, a na posledním řádku vypiš jejich celkový počet.',
        requirements: [
          'Načti vstupní řetězec pomocí input().',
          'Použij .split(",") a .strip() na každou položku.',
          'Vypiš položky ve tvaru „1. Praha“, „2. Brno“... a nakonec „Celkem měst: X“.',
        ],
        expectedExample: `Vstup:  Praha ,  Brno, Ostrava 
Výstup:
1. Praha
2. Brno
3. Ostrava
Celkem měst: 3`,
        defaultStdin: ' Praha ,  Brno, Ostrava ',
        starterCode: `radek = input()

# Rozděl text podle čárky, očisti mezery a očíslovaně vypiš
`,
        hint1: 'Rozděl řádek pomocí casti = radek.split(","). Pro každé město zavolej mesto = polozka.strip().',
        hint2: 'Pro číslování od 1 můžeš použít proměnnou poradi = 1 (v cyklu přičítat += 1) nebo enumerate(cista_mesta, start=1).',
        solutionCode: `radek = input()
casti = radek.split(",")
mesta = []

for polozka in casti:
    ciste = polozka.strip()
    if ciste:
        mesta.append(ciste)

for i, mesto in enumerate(mesta, start=1):
    print(f"{i}. {mesto}")

print(f"Celkem měst: {len(mesta)}")`,
        tests: [
          {
            id: 'ch4-ex3-t1',
            name: 'Tři města s mezerami navíc',
            stdin: ' Praha ,  Brno, Ostrava ',
            requiredCodePattern: '(?=.*\\.split\\()(?=.*\\.strip\\()',
            requiredCodeMessage: 'Použij metody .split() a .strip().',
            expectedOutput: `1. Praha
2. Brno
3. Ostrava
Celkem měst: 3`,
          },
          {
            id: 'ch4-ex3-t2',
            name: 'Dvě města s různými mezerami',
            stdin: 'Plzeň,   Olomouc  ',
            expectedOutput: `1. Plzeň
2. Olomouc
Celkem měst: 2`,
          },
        ],
      },
    },
  ],
};
