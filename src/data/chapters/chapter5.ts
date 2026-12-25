import type { Chapter } from '../../types/curriculum';

export const chapter5: Chapter = {
  id: 'ch5',
  number: 5,
  title: 'Funkce a Kontejnery II',
  subtitle: 'def/return, slovníky dict, n-tice tuple, množiny set a try/except',
  exercises: [
    {
      id: 'ch5-ex1',
      chapterId: 'ch5',
      orderLabel: '5.1',
      title: 'Funkce s return a n-tice (tuple)',
      difficulty: 'Zahřívací',
      theory: {
        summary:
          'Funkce definovaná přes def pojmenuje znovupoužitelný kus logiky. Pomocí return může funkce vrátit i více hodnot najednou jako neměnnou n-tici (tuple).',
        paragraphs: [
          'Zásadní rozdíl: print() pouze zobrazí text na obrazovce, zatímco return předá vypočítanou hodnotu zpět volajícímu kódu, aby se s ní dalo dál pracovat.',
          'N-tice (tuple) se zapisuje v kulatých závorkách (a, b) a lze ji při volání elegantně rozbalit do dvou proměnných: obvod, obsah = vypocitej_obdelnik(5, 3).',
        ],
        cheatsheet: [
          { code: 'def soucet(a, b):', description: 'Definice funkce se dvěma parametry' },
          { code: 'return (obvod, obsah)', description: 'Návrat dvou hodnot jako n-tice (tuple)' },
          { code: 'o, s = funkce(5, 3)', description: 'Rozbalení vrácené n-tice do proměnných' },
        ],
        exampleTitle: 'Ukázka: Funkce vracející minimum a maximum',
        exampleCode: `def krajni_hodnoty(cisla):
    return (min(cisla), max(cisla))

nejmensi, nejvetsi = krajni_hodnoty([4, 1, 9, 3])
print(f"Min: {nejmensi}, Max: {nejvetsi}")`,
      },
      task: {
        description:
          'Napiš funkci vypocitej_obdelnik(sirka, vyska), která spočítá obvod a obsah obdélníku a vrátí je jako n-tici (obvod, obsah). Poté funkci vyzkoušej pro obdélník 5 × 3 a výsledky vypiš.',
        requirements: [
          'Definuj funkci def vypocitej_obdelnik(sirka, vyska):',
          'Funkce musí vracet n-tici (tuple) ve tvaru (obvod, obsah) pomocí return.',
          'Obvod je 2 * (sirka + vyska), obsah je sirka * vyska.',
        ],
        expectedExample: `vypocitej_obdelnik(5, 3) → (16, 15)
vypocitej_obdelnik(10, 4) → (28, 40)`,
        starterCode: `# Definuj funkci vypocitej_obdelnik(sirka, vyska) vracející (obvod, obsah)
def vypocitej_obdelnik(sirka, vyska):
    pass

# Vyzkoušej funkci (pro vlastní kontrolu v konzoli)
`,
        hint1: 'Uvnitř funkce spočítej obvod = 2 * (sirka + vyska) a obsah = sirka * vyska.',
        hint2: 'Nahraď pass příkazem return (obvod, obsah). Nezapomeň, že funkce musí hodnotu vracet (return), ne jen tisknout.',
        solutionCode: `def vypocitej_obdelnik(sirka, vyska):
    obvod = 2 * (sirka + vyska)
    obsah = sirka * vyska
    return (obvod, obsah)

o, s = vypocitej_obdelnik(5, 3)
print(f"Obvod: {o}, Obsah: {s}")`,
        tests: [
          {
            id: 'ch5-ex1-t1',
            name: 'Obdélník 5 × 3 vrací tuple (16, 15)',
            requiredCodePattern: 'def\\s+vypocitej_obdelnik\\s*\\(',
            requiredCodeMessage: 'Definuj funkci s přesným názvem vypocitej_obdelnik.',
            testCode: `res = vypocitej_obdelnik(5, 3)
assert isinstance(res, tuple), "Funkce musí vrátit n-tici (tuple)"
print(res)`,
            expectedOutput: '(16, 15)',
          },
          {
            id: 'ch5-ex1-t2',
            name: 'Obdélník 10 × 4 vrací tuple (28, 40)',
            testCode: `print(vypocitej_obdelnik(10, 4))`,
            expectedOutput: '(28, 40)',
          },
          {
            id: 'ch5-ex1-t3',
            name: 'Čtverec 7 × 7 vrací tuple (28, 49)',
            testCode: `print(vypocitej_obdelnik(7, 7))`,
            expectedOutput: '(28, 49)',
          },
        ],
      },
    },
    {
      id: 'ch5-ex2',
      chapterId: 'ch5',
      orderLabel: '5.2',
      title: 'Slovník četnosti slov (dict)',
      difficulty: 'Procvičovací',
      theory: {
        summary:
          'Slovník (dict) ukládá dvojice klíč: hodnota ve složených závorkách {}. Umožňuje bleskové vyhledávání podle klíče a skvěle se hodí na počítání výskytů.',
        paragraphs: [
          'Pomocí slovnik.get(klic, 0) bezpečně přečteš hodnotu klíče, a pokud klíč ještě neexistuje, dostaneš výchozí hodnotu 0 místo chyby KeyError.',
          'Procházení slovníku po dvojicích se nejčastěji píše pomocí for klic, hodnota in slovnik.items():.',
        ],
        cheatsheet: [
          { code: 'pocty = {}', description: 'Vytvoření prázdného slovníku' },
          { code: 'pocty[slovo] = pocty.get(slovo, 0) + 1', description: 'Zvýšení počtu výskytů slova o 1' },
          { code: 'for k, v in pocty.items():', description: 'Průchod všemi dvojicemi klíč–hodnota' },
        ],
        exampleTitle: 'Ukázka: Sklad ovoce ve slovníku',
        exampleCode: `sklad = {"jablka": 12, "hrušky": 5}
sklad["banány"] = 8
sklad["jablka"] += 3

for druh, pocet in sklad.items():
    print(f"{druh}: {pocet} ks")`,
      },
      task: {
        description:
          'Napiš funkci spocitej_slova(text), která převede text na malá písmena, rozdělí jej na slova podle mezer a vrátí slovník (dict), kde klíčem je slovo a hodnotou počet jeho výskytů.',
        requirements: [
          'Definuj funkci def spocitej_slova(text):',
          'Ignoruj velikost písmen pomocí text.lower().',
          'Vrať slovník s počty výskytů (např. pro "Python je super python" → {"python": 2, "je": 1, "super": 1}).',
        ],
        expectedExample: `spocitej_slova("Python je super python")
→ {'python': 2, 'je': 1, 'super': 1}`,
        starterCode: `def spocitej_slova(text):
    # Vytvoř prázdný slovník a spočítej výskyty jednotlivých slov
    pass

print(spocitej_slova("Python je super python"))`,
        hint1: 'Získej seznam slov pomocí slova = text.lower().split() a založ prázdný slovník pocty = {}.',
        hint2: 'V cyklu for slovo in slova: aktualizuj slovník řádkem pocty[slovo] = pocty.get(slovo, 0) + 1 a na konci napiš return pocty.',
        solutionCode: `def spocitej_slova(text):
    pocty = {}
    for slovo in text.lower().split():
        pocty[slovo] = pocty.get(slovo, 0) + 1
    return pocty

print(spocitej_slova("Python je super python"))`,
        tests: [
          {
            id: 'ch5-ex2-t1',
            name: 'Počítání slov bez rozlišení velikosti písmen',
            requiredCodePattern: 'def\\s+spocitej_slova\\s*\\(',
            requiredCodeMessage: 'Definuj funkci spocitej_slova(text).',
            testCode: `res = spocitej_slova("Python je super python")
assert isinstance(res, dict), "Funkce musí vrátit slovník (dict)"
print(res["python"], res["je"], res["super"], len(res))`,
            expectedOutput: '2 1 1 3',
          },
          {
            id: 'ch5-ex2-t2',
            name: 'Opakovaná slova v delší větě',
            testCode: `res = spocitej_slova("pes kočka pes pes kůň kočka")
print(res["pes"], res["kočka"], res["kůň"])`,
            expectedOutput: '3 2 1',
          },
          {
            id: 'ch5-ex2-t3',
            name: 'Prázdný text vrátí prázdný slovník',
            testCode: `print(spocitej_slova(""))`,
            expectedOutput: '{}',
          },
        ],
      },
    },
    {
      id: 'ch5-ex3',
      chapterId: 'ch5',
      orderLabel: '5.3',
      title: 'Množiny (set) a ošetření chyb try/except',
      difficulty: 'Výzva',
      theory: {
        summary:
          'Množina (set) automaticky odstraňuje duplicitní prvky. Blok try / except zachytí chybu (např. nečíselný text v int()) a zabrání pádu programu.',
        paragraphs: [
          'Prázdnou množinu vytvoříš zápisem set() (nikoli {}, což je prázdný slovník). Prvky se přidávají metodou .add().',
          'Při zpracování reálných dat se často objeví poškozené hodnoty. Když převod int(polozka) zabalíš do try / except ValueError:, chybnou položku bezpečně přeskočíš.',
        ],
        cheatsheet: [
          { code: 'unikatni = set()', description: 'Prázdná množina bez duplicit' },
          { code: 'unikatni.add(x)', description: 'Přidání prvku do množiny' },
          { code: 'try: ... except ValueError:', description: 'Zachycení chyby neplatného převodu' },
        ],
        exampleTitle: 'Ukázka: Bezpečný převod ze vstupu',
        exampleCode: `vstupy = ["10", "abc", "20", "10"]
cisla = set()

for v in vstupy:
    try:
        cisla.add(int(v))
    except ValueError:
        print(f"Přeskakuji neplatný údaj: {v}")

print("Seřazená unikátní čísla:", sorted(cisla))`,
      },
      task: {
        description:
          'Napiš funkci nacti_unikatni_cisla(polozky), která přijme seznam textů, pomocí try / except ValueError bezpečně převede platná celá čísla, odstraní duplicity pomocí množiny (set) a vrátí seřazený seznam (sorted) těchto unikátních čísel.',
        requirements: [
          'Definuj funkci def nacti_unikatni_cisla(polozky):',
          'Neplatné texty (např. "chyba", "abc") bezpečně přeskoč pomocí try / except ValueError.',
          'Použij set pro odstranění duplicit a vrať sorted(unikatni).',
        ],
        expectedExample: `nacti_unikatni_cisla(["5", "chyba", "2", "5", "8", "x"])
→ [2, 5, 8]`,
        starterCode: `def nacti_unikatni_cisla(polozky):
    # Převeď platná čísla pomocí try/except, odstraň duplicity a vrať seřazený seznam
    pass

print(nacti_unikatni_cisla(["5", "chyba", "2", "5", "8", "x"]))`,
        hint1: 'Založ unikatni = set() a v cyklu for prvek in polozky: zkus uvnitř try: přidat int(prvek) do množiny.',
        hint2: 'V bloku except ValueError: napiš pass (neplatnou položku přeskočíš). Na konci vrať return sorted(unikatni).',
        solutionCode: `def nacti_unikatni_cisla(polozky):
    unikatni = set()
    for prvek in polozky:
        try:
            unikatni.add(int(prvek))
        except ValueError:
            pass
    return sorted(unikatni)

print(nacti_unikatni_cisla(["5", "chyba", "2", "5", "8", "x"]))`,
        tests: [
          {
            id: 'ch5-ex3-t1',
            name: 'Směs platných čísel, duplicit a textů',
            requiredCodePattern: '(?=.*\\btry\\b)(?=.*\\bexcept\\b)(?=.*\\bset\\()',
            requiredCodeMessage: 'Použij blok try/except a množinu set().',
            testCode: `print(nacti_unikatni_cisla(["5", "chyba", "2", "5", "8", "x"]))`,
            expectedOutput: '[2, 5, 8]',
          },
          {
            id: 'ch5-ex3-t2',
            name: 'Záporná čísla a duplicity',
            testCode: `print(nacti_unikatni_cisla(["-3", "0", "-3", "10", "3.5"]))`,
            expectedOutput: '[-3, 0, 10]',
          },
          {
            id: 'ch5-ex3-t3',
            name: 'Pouze neplatné vstupy vrátí prázdný seznam',
            testCode: `print(nacti_unikatni_cisla(["nic", "text"]))`,
            expectedOutput: '[]',
          },
        ],
      },
    },
  ],
};
