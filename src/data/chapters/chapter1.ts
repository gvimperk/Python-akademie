import type { Chapter } from '../../types/curriculum';

export const chapter1: Chapter = {
  id: 'ch1',
  number: 1,
  title: 'Výstup, proměnné a výpočty',
  subtitle: 'print(), proměnné, datové typy, f-stringy a aritmetika',
  exercises: [
    {
      id: 'ch1-ex1',
      chapterId: 'ch1',
      orderLabel: '1.1',
      title: 'Pozdrav a digitální vizitka',
      difficulty: 'Zahřívací',
      theory: {
        summary:
          'Funkce print() vypisuje text na obrazovku. Hodnoty ukládáme do proměnných a elegantně je vkládáme do textu pomocí f-stringů.',
        paragraphs: [
          'Proměnná je pojmenovaný štítek pro hodnotu v paměti počítače. V Pythonu nemusíš typ psát ručně — text v uvozovkách je řetězec (str) a celé číslo je typ int.',
          'Nejčitelnější způsob, jak spojit text s proměnnými, je formátovaný řetězec (f-string): před uvozovky napíšeš písmeno f a názvy proměnných vložíš do složených závorek {}.',
        ],
        cheatsheet: [
          { code: 'jmeno = "Eva"', description: 'Vytvoření textové proměnné (str)' },
          { code: 'vek = 16', description: 'Vytvoření celočíselné proměnné (int)' },
          { code: 'print(f"Ahoj, {jmeno}!")', description: 'Výpis textu s vloženou proměnnou' },
        ],
        exampleTitle: 'Ukázka: Představení studenta',
        exampleCode: `jmeno = "Klára"
mesto = "Brno"
rocnik = 2

print(f"Jmenuji se {jmeno} a bydlím v {mesto}.")
print(f"Studuji {rocnik}. ročník střední školy.")`,
      },
      task: {
        description:
          'Vytvoř proměnné jmeno s hodnotou "Petr", jazyk s hodnotou "Python" a lekce s hodnotou 1. Pomocí f-stringu a funkce print() vypiš přesně dva řádky podle vzoru níže.',
        requirements: [
          'Ulož hodnoty do proměnných jmeno, jazyk a lekce.',
          'První řádek výstupu: Ahoj, jmenuji se Petr.',
          'Druhý řádek výstupu: Učím se Python, jsem na lekci 1.',
        ],
        expectedExample: `Ahoj, jmenuji se Petr.
Učím se Python, jsem na lekci 1.`,
        starterCode: `# Doplň výpis dvou řádků pomocí f-stringu
jmeno = "Petr"
jazyk = "Python"
lekce = 1

`,
        hint1:
          'Použij dvakrát funkci print(). Před úvodní uvozovky napiš písmeno f, například print(f"Ahoj, jmenuji se {jmeno}.").',
        hint2:
          'Druhý řádek vypiš pomocí: print(f"Učím se {jazyk}, jsem na lekci {lekce}."). Dej pozor na čárku a tečku na konci.',
        solutionCode: `jmeno = "Petr"
jazyk = "Python"
lekce = 1

print(f"Ahoj, jmenuji se {jmeno}.")
print(f"Učím se {jazyk}, jsem na lekci {lekce}.")`,
        tests: [
          {
            id: 'ch1-ex1-t1',
            name: 'Přesný text dvouřádkové vizitky',
            expectedOutput: `Ahoj, jmenuji se Petr.
Učím se Python, jsem na lekci 1.`,
          },
          {
            id: 'ch1-ex1-t2',
            name: 'Použití f-stringu a proměnných',
            requiredCodePattern: 'f["\'].*\\{.*\\}',
            requiredCodeMessage: 'Použij ve svém řešení f-string se složenými závorkami {promenna}.',
            expectedContains: ['Petr', 'Python', 'lekci 1'],
          },
        ],
      },
    },
    {
      id: 'ch1-ex2',
      chapterId: 'ch1',
      orderLabel: '1.2',
      title: 'Kalkulačka nákupu s DPH',
      difficulty: 'Procvičovací',
      theory: {
        summary:
          'Python zvládá základní aritmetiku (+, -, *, /) nad celými čísly (int) i desetinnými čísly (float). Výsledky lze zaokrouhlit pomocí formátování :.2f.',
        paragraphs: [
          'Desetinná čísla se v Pythonu vždy píší s desetinnou tečkou, například 0.21 místo 0,21. Výsledek dělení jedním lomítkem (/) je vždy desetinné číslo typu float.',
          'Ve f-stringu můžeme určit počet desetinných míst zápisem {hodnota:.2f}, který číslo přehledně zobrazí na dvě desetinná místa.',
        ],
        cheatsheet: [
          { code: 'cena = 250.0', description: 'Desetinné číslo (float)' },
          { code: 'celkem = cena * 1.21', description: 'Výpočet ceny včetně 21 % DPH' },
          { code: 'f"{celkem:.2f} Kč"', description: 'Formátování na 2 desetinná místa' },
        ],
        exampleTitle: 'Ukázka: Výpočet slevy na sluchátka',
        exampleCode: `cena = 1200
sleva = 0.15
po_sleve = cena * (1 - sleva)

print(f"Původní cena: {cena} Kč")
print(f"Cena po slevě 15 %: {po_sleve:.2f} Kč")`,
      },
      task: {
        description:
          'Spočítej celkovou cenu nákupu 3 kusů zboží za 140 Kč (bez DPH) a připočítej 21 % DPH. Vypiš cenu bez DPH i konečnou cenu s DPH na dvě desetinná místa.',
        requirements: [
          'Spočítej mezisoučet: cena_bez_dph = pocet * cena_za_kus.',
          'Spočítej cenu s DPH: cena_s_dph = cena_bez_dph * 1.21.',
          'Vypiš přesně: Bez DPH: 420.00 Kč a na druhém řádku S DPH: 508.20 Kč.',
        ],
        expectedExample: `Bez DPH: 420.00 Kč
S DPH: 508.20 Kč`,
        starterCode: `pocet = 3
cena_za_kus = 140
sazba_dph = 0.21

# Spočítej cena_bez_dph a cena_s_dph, poté oba výsledky vypiš
`,
        hint1:
          'Nejprve napiš cena_bez_dph = pocet * cena_za_kus a poté cena_s_dph = cena_bez_dph * (1 + sazba_dph).',
        hint2:
          'Pro výpis se dvěma desetinnými místy použij print(f"Bez DPH: {cena_bez_dph:.2f} Kč") a obdobně pro S DPH.',
        solutionCode: `pocet = 3
cena_za_kus = 140
sazba_dph = 0.21

cena_bez_dph = pocet * cena_za_kus
cena_s_dph = cena_bez_dph * (1 + sazba_dph)

print(f"Bez DPH: {cena_bez_dph:.2f} Kč")
print(f"S DPH: {cena_s_dph:.2f} Kč")`,
        tests: [
          {
            id: 'ch1-ex2-t1',
            name: 'Správný výpočet a formátování na 2 desetinná místa',
            expectedOutput: `Bez DPH: 420.00 Kč
S DPH: 508.20 Kč`,
          },
          {
            id: 'ch1-ex2-t2',
            name: 'Výpočet pomocí aritmetiky (nikoli napevno opsaný výsledek)',
            requiredCodePattern: '\\*',
            requiredCodeMessage: 'Vypočítej cenu v kódu pomocí násobení (*).',
            expectedContains: ['420.00', '508.20'],
          },
        ],
      },
    },
    {
      id: 'ch1-ex3',
      chapterId: 'ch1',
      orderLabel: '1.3',
      title: 'Převod minut na hodiny a minuty',
      difficulty: 'Výzva',
      theory: {
        summary:
          'Operátor celočíselného dělení // vrací kolikrát se číslo vejde beze zbytku, operátor modulo % vrací samotný zbytek po dělení.',
        paragraphs: [
          'Když chceš rozdělit 135 minut na celé hodiny a zbývající minuty, běžné dělení (135 / 60 = 2.25) nestačí. Potřebuješ celé hodiny a zbytek.',
          'Zápis 135 // 60 vrátí 2 (celé hodiny) a 135 % 60 vrátí 15 (zbývající minuty). Tyto dva operátory patří k nejužitečnějším nástrojům programátora.',
        ],
        cheatsheet: [
          { code: '17 // 5', description: 'Celočíselné dělení → výsledek 3' },
          { code: '17 % 5', description: 'Zbytek po dělení (modulo) → výsledek 2' },
          { code: '2 ** 3', description: 'Mocnina (2 na třetí) → výsledek 8' },
        ],
        exampleTitle: 'Ukázka: Balení jablek do bedýnek po 12 kusech',
        exampleCode: `jablka = 53
plne_bedynky = jablka // 12
zbytek = jablka % 12

print(f"Plných bedýnek: {plne_bedynky}")
print(f"Zbylo jablek: {zbytek}")`,
      },
      task: {
        description:
          'Máš celkovou délku filmu v proměnné celkem_minut = 197. Pomocí operátorů // a % zjisti počet celých hodin a zbývajících minut a výsledek přehledně vypiš.',
        requirements: [
          'Vypočítej hodiny pomocí // 60 a zbytek_minut pomocí % 60.',
          'Vypiš přesně řádek: 197 minut = 3 h 17 min',
        ],
        expectedExample: '197 minut = 3 h 17 min',
        starterCode: `celkem_minut = 197

# Spočítej hodiny a zbývající minuty pomocí // a %
`,
        hint1: 'Hodiny získáš výrazem hodiny = celkem_minut // 60.',
        hint2: 'Zbývající minuty jsou minuty = celkem_minut % 60. Výpis: print(f"{celkem_minut} minut = {hodiny} h {minuty} min").',
        solutionCode: `celkem_minut = 197

hodiny = celkem_minut // 60
minuty = celkem_minut % 60

print(f"{celkem_minut} minut = {hodiny} h {minuty} min")`,
        tests: [
          {
            id: 'ch1-ex3-t1',
            name: 'Přesný převod 197 minut',
            expectedOutput: '197 minut = 3 h 17 min',
          },
          {
            id: 'ch1-ex3-t2',
            name: 'Použití operátorů // a %',
            requiredCodePattern: '(?=.*//)(?=.*%)',
            requiredCodeMessage: 'Použij pro výpočet oba operátory: // i %.',
            expectedOutput: '197 minut = 3 h 17 min',
          },
        ],
      },
    },
  ],
};
