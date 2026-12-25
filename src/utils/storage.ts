import type { CourseProgressState, SandboxScript } from '../types/curriculum';

export const COURSE_PROGRESS_KEY = 'python_akademie_progress_v1';
export const SANDBOX_SCRIPTS_KEY = 'python_akademie_sandbox_v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const getDefaultStorage = (): StorageLike | null => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  return window.localStorage;
};

/**
 * Bezpečně načte postup žáka v kurzu z localStorage.
 */
export const loadCourseProgress = (
  fallbackExerciseId: string,
  storage: StorageLike | null = getDefaultStorage()
): CourseProgressState => {
  const fallback: CourseProgressState = {
    completedExerciseIds: [],
    savedCodeByExercise: {},
    lastExerciseId: fallbackExerciseId,
  };

  if (!storage) return fallback;

  try {
    const raw = storage.getItem(COURSE_PROGRESS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<CourseProgressState>;

    const completedExerciseIds = Array.isArray(parsed.completedExerciseIds)
      ? Array.from(new Set(parsed.completedExerciseIds.filter((id): id is string => typeof id === 'string')))
      : [];

    const savedCodeByExercise: Record<string, string> = {};
    if (parsed.savedCodeByExercise && typeof parsed.savedCodeByExercise === 'object') {
      Object.entries(parsed.savedCodeByExercise).forEach(([k, v]) => {
        if (typeof v === 'string') {
          savedCodeByExercise[k] = v;
        }
      });
    }

    const lastExerciseId =
      typeof parsed.lastExerciseId === 'string' && parsed.lastExerciseId.trim()
        ? parsed.lastExerciseId
        : fallbackExerciseId;

    return {
      completedExerciseIds,
      savedCodeByExercise,
      lastExerciseId,
    };
  } catch {
    return fallback;
  }
};

/**
 * Uloží postup žáka v kurzu do localStorage.
 */
export const saveCourseProgress = (
  progress: CourseProgressState,
  storage: StorageLike | null = getDefaultStorage()
): void => {
  if (!storage) return;
  try {
    storage.setItem(COURSE_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignorujeme chybu plné kvóty úložiště, aby aplikace nespadla
  }
};

/**
 * Ověří a normalizuje název Python skriptu (zabrání prázdnému názvu a doplní příponu .py).
 */
export const validateScriptName = (
  rawName: string
): { valid: true; normalizedName: string } | { valid: false; error: string } => {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return { valid: false, error: 'Zadej prosím název skriptu.' };
  }
  if (trimmed.length > 60) {
    return { valid: false, error: 'Název skriptu může mít nejvýše 60 znaků.' };
  }
  const normalizedName = trimmed.endsWith('.py') ? trimmed : `${trimmed}.py`;
  return { valid: true, normalizedName };
};

/**
 * Načte uložené sandbox skripty z localStorage, případně založí výchozí skript.
 */
export const loadSandboxScripts = (
  defaultScripts: SandboxScript[],
  storage: StorageLike | null = getDefaultStorage()
): SandboxScript[] => {
  if (!storage) return defaultScripts;
  try {
    const raw = storage.getItem(SANDBOX_SCRIPTS_KEY);
    if (!raw) return defaultScripts;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return defaultScripts;

    const validScripts = parsed.filter(
      (item): item is SandboxScript =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.code === 'string' &&
        typeof item.stdin === 'string' &&
        typeof item.updatedAt === 'string'
    );

    return validScripts.length > 0 ? validScripts : defaultScripts;
  } catch {
    return defaultScripts;
  }
};

/**
 * Uloží seznam sandbox skriptů do localStorage.
 */
export const saveSandboxScripts = (
  scripts: SandboxScript[],
  storage: StorageLike | null = getDefaultStorage()
): void => {
  if (!storage) return;
  try {
    storage.setItem(SANDBOX_SCRIPTS_KEY, JSON.stringify(scripts));
  } catch {
    // Ignorujeme chybu kvóty úložiště
  }
};

/**
 * Vygeneruje bezpečný název souboru pro stažení jako .py.
 */
export const sanitizeDownloadFilename = (name: string): string => {
  const cleaned = name
    .trim()
    .replace(/\.py$/i, '')
    .replace(/[^a-zA-Z0-9_\-\u00C0-\u024F ]/g, '')
    .replace(/\s+/g, '_');
  return `${cleaned || 'skript'}.py`;
};
