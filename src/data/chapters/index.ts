import type { Chapter, Exercise } from '../../types/curriculum';
import { chapter1 } from './chapter1';
import { chapter2 } from './chapter2';
import { chapter3 } from './chapter3';
import { chapter4 } from './chapter4';
import { chapter5 } from './chapter5';
import { chapter6 } from './chapter6';

export const CHAPTERS: Chapter[] = [
  chapter1,
  chapter2,
  chapter3,
  chapter4,
  chapter5,
  chapter6,
];

export const ALL_EXERCISES: Exercise[] = CHAPTERS.flatMap((chapter) => chapter.exercises);

export const TOTAL_EXERCISES = ALL_EXERCISES.length;

/**
 * Vyhledá úlohu podle jejího ID. Pokud neexistuje, vrátí první úlohu kurzu.
 */
export const findExerciseById = (exerciseId: string): Exercise =>
  ALL_EXERCISES.find((ex) => ex.id === exerciseId) ?? ALL_EXERCISES[0];

/**
 * Vrátí následující úlohu v osnově nebo null, pokud jde o poslední úlohu kurzu.
 */
export const findNextExercise = (exerciseId: string): Exercise | null => {
  const index = ALL_EXERCISES.findIndex((ex) => ex.id === exerciseId);
  if (index === -1 || index + 1 >= ALL_EXERCISES.length) {
    return null;
  }
  return ALL_EXERCISES[index + 1];
};

/**
 * Vyhledá kapitolu, do které daná úloha patří.
 */
export const findChapterByExerciseId = (exerciseId: string): Chapter =>
  CHAPTERS.find((ch) => ch.exercises.some((ex) => ex.id === exerciseId)) ?? CHAPTERS[0];
