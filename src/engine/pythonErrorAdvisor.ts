import type { CzechErrorAdvice } from '../types/curriculum';

/**
 * Extrahuje číslo řádku chyby ze studentova kódu (<student.py>) z Python tracebacku.
 */
export const extractErrorLine = (errorText: string | null): number | null => {
  if (!errorText) return null;

  // Hledáme poslední výskyt souboru studenta v tracebacku
  const studentMatches = [...errorText.matchAll(/File "<student\.py>", line (\d+)/g)];
  if (studentMatches.length > 0) {
    const last = studentMatches[studentMatches.length - 1];
    const parsed = Number.parseInt(last[1], 10);
    return Number.isNaN(parsed) ? null : parsed;
  }

  const genericMatches = [...errorText.matchAll(/line (\d+)/g)];
  if (genericMatches.length > 0) {
    const last = genericMatches[genericMatches.length - 1];
    const parsed = Number.parseInt(last[1], 10);
    return Number.isNaN(parsed) ? null : parsed;
  }

  return null;
};

/**
 * Analyzuje chybovou hlášku z Pythonu a vrátí srozumitelnou českou radu, jak ji opravit.
 */
export const getCzechErrorAdvice = (
  errorText: string | null,
  options?: { timedOut?: boolean; stopped?: boolean }
): CzechErrorAdvice | null => {
  if (options?.timedOut) {
    return {
      errorType: 'TimeoutError',
      title: 'Kód běžel příliš dlouho (limit 4 sekundy)',
      explanation:
        'Program byl automaticky zastaven, protože pravděpodobně obsahuje nekonečný cyklus (například while True bez break nebo neměnící se podmínku).',
      tip: 'Zkontroluj, že se uvnitř cyklu while mění řídicí proměnná tak, aby podmínka jednou přestala platit, nebo použij příkaz break.',
    };
  }

  if (options?.stopped) {
    return {
      errorType: 'Stopped',
      title: 'Běh programu byl ručně zastaven',
      explanation: 'Ukončil(a) jsi provádění programu tlačítkem Stop.',
      tip: 'Uprav kód a spusť jej znovu tlačítkem Spustit.',
    };
  }

  if (!errorText || !errorText.trim()) {
    return null;
  }

  const lineNumber = extractErrorLine(errorText) ?? undefined;
  const linePrefix = lineNumber ? `Na řádku ${lineNumber}: ` : '';

  if (/IndentationError|TabError/.test(errorText)) {
    return {
      errorType: 'IndentationError',
      title: 'Chyba odsazení kódu',
      explanation: `${linePrefix}Python používá mezery na začátku řádku k určení, co patří do podmínky, cyklu nebo funkce.`,
      tip: 'Používej jednotně 4 mezery (klávesa Tab v editoru). Zkontroluj, že blok po dvojtečce (:) je odsazený a neobsahuje náhodné mezery navíc.',
      lineNumber,
    };
  }

  if (/SyntaxError/.test(errorText)) {
    const missingColon = /expected ':'/i.test(errorText);
    const unclosedQuote = /unterminated string literal|EOL while scanning string/i.test(errorText);
    const unclosedBracket = /was never closed|unexpected EOF/i.test(errorText);
    const assignInCond = /cannot assign to|invalid syntax.*==/i.test(errorText);

    let tip =
      'Zkontroluj dvojtečky (:) na konci if/for/while/def/class, párování závorek () [] {} a uvozovky kolem textů.';
    if (missingColon) {
      tip = 'Na konci hlavičky podmínky (if/elif/else), cyklu (for/while), funkce (def) nebo třídy (class) chybí dvojtečka (:).';
    } else if (unclosedQuote) {
      tip = 'Některý textový řetězec má neuzavřené uvozovky ("..." nebo \'...\'). Zkontroluj, že každá otevřená uvozovka má svůj pár.';
    } else if (unclosedBracket) {
      tip = 'Chybí uzavírací závorka ), ] nebo }. Spočítej, zda ke každé otevírací závorce existuje odpovídající uzavírací.';
    } else if (assignInCond) {
      tip = 'Pro porovnání rovnosti v podmínce používej dvě rovnítka (==), nikoli jedno (=).';
    }

    return {
      errorType: 'SyntaxError',
      title: 'Syntaktická chyba (překlep v zápisu)',
      explanation: `${linePrefix}Python nerozumí zápisu kódu, protože porušuje pravidla jazyka.`,
      tip,
      lineNumber,
    };
  }

  if (/NameError/.test(errorText)) {
    const varMatch = errorText.match(/name '([^']+)' is not defined/);
    const missingName = varMatch ? varMatch[1] : null;
    return {
      errorType: 'NameError',
      title: missingName ? `Neznámý název „${missingName}“` : 'Neznámý název proměnné nebo funkce',
      explanation: `${linePrefix}Python nezná ${missingName ? `identifikátor „${missingName}“` : 'použitou proměnnou nebo funkci'}.`,
      tip: 'Zkontroluj překlepy (Python rozlišuje VELKÁ a malá písmena), pořadí definice proměnné před jejím použitím a uvozovky u textových hodnot.',
      lineNumber,
    };
  }

  if (/TypeError/.test(errorText)) {
    const isStrInt = /can only concatenate str|unsupported operand type.*str.*int|unsupported operand type.*int.*str/i.test(
      errorText
    );
    const isArgs = /positional argument|required positional|takes \d+ positional/i.test(errorText);
    let tip = 'Zkontroluj datové typy proměnných (pomocí funkce type()) a počet argumentů předávaných funkcím či metodám.';
    if (isStrInt) {
      tip = 'Sčítáš nebo kombinuješ text (str) s číslem (int/float). Použij f-string f"Výsledek: {cislo}" nebo převeď text z input() pomocí int() či float().';
    } else if (isArgs) {
      tip = 'Voláš funkci nebo metodu se špatným počtem argumentů. U metod ve třídě nezapomeň na první parametr self v definici def metoda(self, ...).';
    }

    return {
      errorType: 'TypeError',
      title: 'Neslučitelný datový typ nebo počet argumentů',
      explanation: `${linePrefix}Operace byla použita na hodnoty, které spolu nelze tímto způsobem zkombinovat.`,
      tip,
      lineNumber,
    };
  }

  if (/ValueError/.test(errorText)) {
    return {
      errorType: 'ValueError',
      title: 'Neplatná hodnota pro převod nebo operaci',
      explanation: `${linePrefix}Funkce dostala správný datový typ, ale nevhodnou hodnotu (např. převod nečíselného textu na int).`,
      tip: 'Zkontroluj, co zadáváš v poli Vstupy nebo do funkcí int()/float(). Pokud vstup může být chybný, ošetři převod blokem try / except ValueError.',
      lineNumber,
    };
  }

  if (/ZeroDivisionError/.test(errorText)) {
    return {
      errorType: 'ZeroDivisionError',
      title: 'Dělení nulou',
      explanation: `${linePrefix}Program se pokusil dělit nulou, což není v matematice ani v Pythonu povoleno.`,
      tip: 'Před dělením ověř podmínkou (if delitel != 0:), že dělitel není nula, nebo použij try / except ZeroDivisionError.',
      lineNumber,
    };
  }

  if (/IndexError/.test(errorText)) {
    return {
      errorType: 'IndexError',
      title: 'Index mimo rozsah seznamu nebo textu',
      explanation: `${linePrefix}Pokoušíš se přistoupit k prvku na pozici, která neexistuje.`,
      tip: 'Pamatuj, že v Pythonu se indexuje od 0. Poslední prvek seznamu o délce N má index N - 1 (nebo jednoduše -1).',
      lineNumber,
    };
  }

  if (/KeyError/.test(errorText)) {
    const keyMatch = errorText.match(/KeyError:\s*(.+)/);
    const keyName = keyMatch ? keyMatch[1].trim() : '';
    return {
      errorType: 'KeyError',
      title: keyName ? `Klíč ${keyName} ve slovníku neexistuje` : 'Klíč ve slovníku neexistuje',
      explanation: `${linePrefix}Slovník neobsahuje hledaný klíč.`,
      tip: 'Ověř klíč pomocí podmínky „if klic in slovnik:“ nebo použij bezpečnou metodu slovnik.get(klic, vychozi_hodnota).',
      lineNumber,
    };
  }

  if (/AttributeError/.test(errorText)) {
    return {
      errorType: 'AttributeError',
      title: 'Objekt nemá tento atribut nebo metodu',
      explanation: `${linePrefix}Voláš metodu nebo čteš atribut, který u tohoto datového typu či třídy neexistuje.`,
      tip: 'Zkontroluj překlep v názvu metody (např. append, strip, split) a u vlastních tříd ověř, že atribut vytváříš v __init__ přes self.nazev = ....',
      lineNumber,
    };
  }

  if (/EOFError/.test(errorText)) {
    return {
      errorType: 'EOFError',
      title: 'Chybí vstup pro funkci input()',
      explanation: `${linePrefix}Program zavolal funkci input(), ale v poli „Vstupy“ nezbyl žádný další řádek.`,
      tip: 'Doplň potřebné vstupní hodnoty do pole „Vstupy (každý vstup na nový řádek)“ pod editorem a spusť program znovu.',
      lineNumber,
    };
  }

  if (/RecursionError/.test(errorText)) {
    return {
      errorType: 'RecursionError',
      title: 'Příliš hluboká rekurze',
      explanation: `${linePrefix}Funkce volá stále dokola sama sebe bez ukončovací podmínky.`,
      tip: 'Přidej základní případ (podmínku if), který rekurzivní volání včas ukončí.',
      lineNumber,
    };
  }

  if (/AssertionError/.test(errorText)) {
    return {
      errorType: 'AssertionError',
      title: 'Testovací ověření (assert) nesplnilo podmínku',
      explanation: `${linePrefix}Návratová hodnota funkce nebo stav objektu neodpovídá očekávanému výsledku.`,
      tip: 'Zkontroluj přesné názvy funkcí, tříd, atributů a to, zda funkce hodnotu vrací pomocí return (nejen vypisuje přes print).',
      lineNumber,
    };
  }

  if (/ModuleNotFoundError|ImportError/.test(errorText)) {
    return {
      errorType: 'ImportError',
      title: 'Modul nelze načíst',
      explanation: `${linePrefix}Požadovaný modul nebyl nalezen nebo je jeho název napsaný s překlepem.`,
      tip: 'V prohlížečovém Pythonu jsou ihned dostupné standardní knihovny jako math, random, datetime, statistics nebo json.',
      lineNumber,
    };
  }

  return {
    errorType: 'RuntimeError',
    title: 'Běhová chyba v programu',
    explanation: `${linePrefix}Při běhu programu nastala neočekávaná chyba.`,
    tip: 'Přečti si poslední řádek chybového výpisu v konzoli — obsahuje typ chyby a přesný popis problému.',
    lineNumber,
  };
};
