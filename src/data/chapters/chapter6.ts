import type { Chapter } from '../../types/curriculum';

export const chapter6: Chapter = {
  id: 'ch6',
  number: 6,
  title: 'Základy OOP (Třídy a objekty)',
  subtitle: 'class, konstruktor __init__, self, metody, seznam objektů a dědičnost',
  exercises: [
    {
      id: 'ch6-ex1',
      chapterId: 'ch6',
      orderLabel: '6.1',
      title: 'Třída BankovniUcet (__init__ a metody)',
      difficulty: 'Zahřívací',
      theory: {
        summary:
          'Třída (class) je šablona pro vytváření objektů. Konstruktor __init__ nastaví počáteční atributy objektu přes parametr self a metody definují jeho chování.',
        paragraphs: [
          'Parametr self odkazuje na konkrétní instanci objektu, se kterou zrovna pracujeme. Při volání metody jej Python doplní automaticky — píšeme ucet.vloz(500), nikoli ucet.vloz(ucet, 500).',
          'Objekt drží svá data (atributy jako self.zustatek) a operace nad nimi (metody vloz, vyber) pohromadě na jednom bezpečném místě.',
        ],
        cheatsheet: [
          { code: 'class Student:', description: 'Definice nové třídy (název s velkým písmenem)' },
          { code: 'def __init__(self, jmeno):', description: 'Konstruktor spouštěný při vytvoření objektu' },
          { code: 'self.jmeno = jmeno', description: 'Uložení atributu konkrétní instance' },
        ],
        exampleTitle: 'Ukázka: Třída Počítadlo',
        exampleCode: `class Pocitadlo:
    def __init__(self, nazev):
        self.nazev = nazev
        self.hodnota = 0

    def pricti(self, kolik=1):
        self.hodnota += kolik

    def popis(self):
        return f"{self.nazev}: {self.hodnota}"

p = Pocitadlo("Kroky")
p.pricti(500)
p.pricti(250)
print(p.popis())`,
      },
      task: {
        description:
          'Vytvoř třídu BankovniUcet s atributy vlastnik a zustatek (výchozí hodnota 0). Implementuj metody vloz(castka) (přičte kladnou částku), vyber(castka) (odečte částku, jen pokud je kladná a nepřesahuje zůstatek; vrátí True při úspěchu, jinak False) a stav() (vrátí text „<vlastnik>: <zustatek> Kč“).',
        requirements: [
          'Konstruktor: def __init__(self, vlastnik, zustatek=0):',
          'Metoda vloz(self, castka): přičte částku k self.zustatek (pokud castka > 0).',
          'Metoda vyber(self, castka): pokud 0 < castka <= self.zustatek, odečte ji a vrátí True, jinak vrátí False.',
          'Metoda stav(self): vrátí f"{self.vlastnik}: {self.zustatek} Kč".',
        ],
        expectedExample: `ucet = BankovniUcet("Jana", 1000)
ucet.vloz(500)
ucet.vyber(300)  # True
ucet.vyber(2000) # False
ucet.stav()      # "Jana: 1200 Kč"`,
        starterCode: `class BankovniUcet:
    def __init__(self, vlastnik, zustatek=0):
        # Ulož atributy vlastnik a zustatek
        pass

    def vloz(self, castka):
        pass

    def vyber(self, castka):
        pass

    def stav(self):
        pass

ucet = BankovniUcet("Jana", 1000)
ucet.vloz(500)
print(ucet.vyber(300))
print(ucet.stav())`,
        hint1: 'V __init__ nastav self.vlastnik = vlastnik a self.zustatek = zustatek. V metodě vloz ověř if castka > 0: self.zustatek += castka.',
        hint2: 'V metodě vyber zkontroluj if 0 < castka <= self.zustatek: self.zustatek -= castka; return True, jinak return False.',
        solutionCode: `class BankovniUcet:
    def __init__(self, vlastnik, zustatek=0):
        self.vlastnik = vlastnik
        self.zustatek = zustatek

    def vloz(self, castka):
        if castka > 0:
            self.zustatek += castka

    def vyber(self, castka):
        if 0 < castka <= self.zustatek:
            self.zustatek -= castka
            return True
        return False

    def stav(self):
        return f"{self.vlastnik}: {self.zustatek} Kč"

ucet = BankovniUcet("Jana", 1000)
ucet.vloz(500)
print(ucet.vyber(300))
print(ucet.stav())`,
        tests: [
          {
            id: 'ch6-ex1-t1',
            name: 'Vklad a platný výběr aktualizují zůstatek',
            requiredCodePattern: 'class\\s+BankovniUcet\\b',
            requiredCodeMessage: 'Definuj třídu class BankovniUcet.',
            testCode: `u = BankovniUcet("Jana", 1000)
u.vloz(500)
ok = u.vyber(300)
print(ok, u.stav())`,
            expectedOutput: 'True Jana: 1200 Kč',
          },
          {
            id: 'ch6-ex1-t2',
            name: 'Odmítnutí výběru přesahujícího zůstatek',
            testCode: `u = BankovniUcet("Karel")
u.vloz(200)
ok = u.vyber(500)
print(ok, u.stav())`,
            expectedOutput: 'False Karel: 200 Kč',
          },
        ],
      },
    },
    {
      id: 'ch6-ex2',
      chapterId: 'ch6',
      orderLabel: '6.2',
      title: 'Seznam objektů (Knihovna)',
      difficulty: 'Procvičovací',
      theory: {
        summary:
          'Objekty jedné třídy můžeme ukládat do běžného seznamu a procházet je cyklem for stejně jako čísla nebo řetězce.',
        paragraphs: [
          'Když máš seznam objektů knihovna = [Kniha(...), Kniha(...)], v cyklu for kniha in knihovna: přistupuješ přímo k jejich atributům (kniha.nazev, kniha.strany).',
          'Spojením kontejnerů (list) a objektů (class) vznikají přehledné modely reálných aplikací — e-shopů, katalogů i her.',
        ],
        cheatsheet: [
          { code: 'seznam = [Objekt("A"), Objekt("B")]', description: 'Seznam instancí třídy' },
          { code: 'for item in seznam:', description: 'Iterace přes jednotlivé objekty' },
          { code: 'item.atribut', description: 'Čtení atributu aktuálního objektu' },
        ],
        exampleTitle: 'Ukázka: Celková cena košíku produktů',
        exampleCode: `class Produkt:
    def __init__(self, nazev, cena):
        self.nazev = nazev
        self.cena = cena

kosik = [Produkt("Myš", 490), Produkt("Klávesnice", 1290)]
celkem = sum(p.cena for p in kosik)
print(f"Celkem za {len(kosik)} položky: {celkem} Kč")`,
      },
      task: {
        description:
          'Vytvoř třídu Kniha s atributy nazev a strany. Napiš samostatnou funkci celkem_stran(knihy), která vrátí celkový součet stran všech knih v seznamu, a funkci dlouhe_knihy(knihy, limit), která vrátí seznam názvů knih majících alespoň limit stran.',
        requirements: [
          'Třída Kniha s konstruktorem __init__(self, nazev, strany).',
          'Funkce celkem_stran(knihy) vrací součet atributů k.strany.',
          'Funkce dlouhe_knihy(knihy, limit) vrací seznam řetězců (názvů knih s k.strany >= limit).',
        ],
        expectedExample: `knihy = [Kniha("Hobit", 310), Kniha("Malý princ", 96), Kniha("Duna", 590)]
celkem_stran(knihy) → 996
dlouhe_knihy(knihy, 300) → ['Hobit', 'Duna']`,
        starterCode: `class Kniha:
    def __init__(self, nazev, strany):
        self.nazev = nazev
        self.strany = strany

def celkem_stran(knihy):
    # Vrať součet stran všech knih v seznamu
    pass

def dlouhe_knihy(knihy, limit):
    # Vrať seznam názvů knih, které mají alespoň limit stran
    pass

seznam = [Kniha("Hobit", 310), Kniha("Malý princ", 96), Kniha("Duna", 590)]
print(celkem_stran(seznam))
print(dlouhe_knihy(seznam, 300))`,
        hint1: 'V celkem_stran(knihy) projdi seznam cyklem for k in knihy: a přičítej k.strany do proměnné soucet.',
        hint2: 'V dlouhe_knihy(knihy, limit) založ vysledek = [] a pokud k.strany >= limit:, přidej k.nazev pomocí vysledek.append(k.nazev).',
        solutionCode: `class Kniha:
    def __init__(self, nazev, strany):
        self.nazev = nazev
        self.strany = strany

def celkem_stran(knihy):
    soucet = 0
    for k in knihy:
        soucet += k.strany
    return soucet

def dlouhe_knihy(knihy, limit):
    vysledek = []
    for k in knihy:
        if k.strany >= limit:
            vysledek.append(k.nazev)
    return vysledek

seznam = [Kniha("Hobit", 310), Kniha("Malý princ", 96), Kniha("Duna", 590)]
print(celkem_stran(seznam))
print(dlouhe_knihy(seznam, 300))`,
        tests: [
          {
            id: 'ch6-ex2-t1',
            name: 'Součet stran pro tři knihy',
            requiredCodePattern: 'class\\s+Kniha\\b',
            requiredCodeMessage: 'Definuj třídu Kniha.',
            testCode: `ks = [Kniha("Hobit", 310), Kniha("Malý princ", 96), Kniha("Duna", 590)]
print(celkem_stran(ks))`,
            expectedOutput: '996',
          },
          {
            id: 'ch6-ex2-t2',
            name: 'Filtrování dlouhých knih (limit 300)',
            testCode: `ks = [Kniha("Hobit", 310), Kniha("Malý princ", 96), Kniha("Duna", 590)]
print(dlouhe_knihy(ks, 300))`,
            expectedOutput: "['Hobit', 'Duna']",
          },
          {
            id: 'ch6-ex2-t3',
            name: 'Hraniční hodnota limitu (limit == strany)',
            testCode: `ks = [Kniha("Krátká", 100), Kniha("Přesná", 200)]
print(dlouhe_knihy(ks, 200))`,
            expectedOutput: "['Přesná']",
          },
        ],
      },
    },
    {
      id: 'ch6-ex3',
      chapterId: 'ch6',
      orderLabel: '6.3',
      title: 'Dědičnost: Zvire, Pes a Kocka',
      difficulty: 'Výzva',
      theory: {
        summary:
          'Dědičnost umožňuje vytvořit novou třídu (potomka) na základě existující třídy (rodiče). Potomek zdědí atributy i metody a může si je přizpůsobit.',
        paragraphs: [
          'Zápis class Pes(Zvire): znamená, že Pes dědí z třídy Zvire. V metodě potomka můžeme zavolat konstruktor rodiče přes super().__init__(...).',
          'Když potomek definuje metodu se stejným názvem jako rodič (např. zvuk()), přepíše ji vlastním chováním — tomu říkáme polymorfismus.',
        ],
        cheatsheet: [
          { code: 'class Pes(Zvire):', description: 'Třída Pes dědí ze třídy Zvire' },
          { code: 'super().__init__(jmeno)', description: 'Zavolání konstruktoru rodičovské třídy' },
          { code: 'isinstance(p, Zvire)', description: 'Ověří, že Pes je zároveň Zvire (True)' },
        ],
        exampleTitle: 'Ukázka: Dopravní prostředky s dědičností',
        exampleCode: `class Vozidlo:
    def __init__(self, znacka):
        self.znacka = znacka

    def popis(self):
        return f"Vozidlo {self.znacka}"

class Elektromobil(Vozidlo):
    def __init__(self, znacka, dojezd):
        super().__init__(znacka)
        self.dojezd = dojezd

    def popis(self):
        return f"Elektromobil {self.znacka} (dojezd {self.dojezd} km)"

auto = Elektromobil("Škoda", 520)
print(auto.popis())`,
      },
      task: {
        description:
          'Vytvoř rodičovskou třídu Zvire(jmeno) s metodou zvuk() vracející "..." a metodou predstav_se() vracející f"{self.jmeno} dělá {self.zvuk()}". Poté vytvoř dva potomky Pes(Zvire) (metoda zvuk() vrátí "Haf!") a Kocka(Zvire) (metoda zvuk() vrátí "Mňau!").',
        requirements: [
          'Rodičovská třída Zvire má __init__(self, jmeno), zvuk(self) a predstav_se(self).',
          'Třída Pes dědí ze Zvire a přepisuje zvuk(self) na "Haf!".',
          'Třída Kocka dědí ze Zvire a přepisuje zvuk(self) na "Mňau!".',
          'Metoda predstav_se() se dědí z rodiče a funguje pro oba potomky.',
        ],
        expectedExample: `Pes("Rex").predstav_se()   → "Rex dělá Haf!"
Kocka("Míca").predstav_se() → "Míca dělá Mňau!"`,
        starterCode: `class Zvire:
    def __init__(self, jmeno):
        self.jmeno = jmeno

    def zvuk(self):
        return "..."

    def predstav_se(self):
        return f"{self.jmeno} dělá {self.zvuk()}"

# Vytvoř podtřídy Pes a Kocka dědící ze Zvire


zvirata = [Pes("Rex"), Kocka("Míca")]
for z in zvirata:
    print(z.predstav_se())`,
        hint1: 'Zapiš class Pes(Zvire): a uvnitř definuj jen metodu def zvuk(self): return "Haf!". Konstruktor __init__ i predstav_se() se zdědí automaticky.',
        hint2: 'Stejně vytvoř class Kocka(Zvire): s metodou def zvuk(self): return "Mňau!".',
        solutionCode: `class Zvire:
    def __init__(self, jmeno):
        self.jmeno = jmeno

    def zvuk(self):
        return "..."

    def predstav_se(self):
        return f"{self.jmeno} dělá {self.zvuk()}"

class Pes(Zvire):
    def zvuk(self):
        return "Haf!"

class Kocka(Zvire):
    def zvuk(self):
        return "Mňau!"

zvirata = [Pes("Rex"), Kocka("Míca")]
for z in zvirata:
    print(z.predstav_se())`,
        tests: [
          {
            id: 'ch6-ex3-t1',
            name: 'Pes dědí ze Zvire a umí se představit',
            requiredCodePattern: 'class\\s+Pes\\s*\\(\\s*Zvire\\s*\\)',
            requiredCodeMessage: 'Třída Pes musí dědit ze třídy Zvire: class Pes(Zvire):',
            testCode: `p = Pes("Rex")
assert isinstance(p, Zvire), "Pes musí být potomek Zvire"
print(p.predstav_se())`,
            expectedOutput: 'Rex dělá Haf!',
          },
          {
            id: 'ch6-ex3-t2',
            name: 'Kocka dědí ze Zvire a umí se představit',
            requiredCodePattern: 'class\\s+Kocka\\s*\\(\\s*Zvire\\s*\\)',
            requiredCodeMessage: 'Třída Kocka musí dědit ze třídy Zvire: class Kocka(Zvire):',
            testCode: `k = Kocka("Míca")
assert isinstance(k, Zvire), "Kocka musí být potomek Zvire"
print(k.predstav_se())`,
            expectedOutput: 'Míca dělá Mňau!',
          },
          {
            id: 'ch6-ex3-t3',
            name: 'Polymorfní průchod seznamem zvířat',
            testCode: `for z in [Pes("Alík"), Kocka("Mourek")]:
    print(z.predstav_se())`,
            expectedOutput: `Alík dělá Haf!
Mourek dělá Mňau!`,
          },
        ],
      },
    },
  ],
};
