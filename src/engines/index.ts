export * from './types';
export * from './prng';
export * from './figureSequences';
export * from './mathEquations';
export * from './latinSquares';

import { deriveSeed } from './prng';
import { generateFigureSequence } from './figureSequences';
import { generateMathEquations } from './mathEquations';
import { generateLatinSquare } from './latinSquares';
import type { CoreQuestion, CoreSubtestType, Difficulty } from './types';

/**
 * Confirmed Full Exam Core difficulty mix:
 * 4 low -> 10 medium -> 6 high (ordered easy to hard).
 */
export const FULL_EXAM_DIFFICULTY_SEQUENCE: readonly Difficulty[] = [
  ...Array<Difficulty>(4).fill('low'),
  ...Array<Difficulty>(10).fill('medium'),
  ...Array<Difficulty>(6).fill('high'),
];

/** Quick Mock Core difficulty mix: 1 low -> 2 medium -> 2 high (5 Qs). */
export const QUICK_MOCK_DIFFICULTY_SEQUENCE: readonly Difficulty[] = [
  'low',
  'medium',
  'medium',
  'high',
  'high',
];

export function generateCoreQuestion(
  subtest: CoreSubtestType,
  difficulty: Difficulty,
  seed: number | string
): CoreQuestion {
  switch (subtest) {
    case 'figure-sequences':
      return generateFigureSequence({ difficulty, seed });
    case 'math-equations':
      return generateMathEquations({ difficulty, seed });
    case 'latin-squares':
      return generateLatinSquare({ difficulty, seed });
  }
}

export function generateCoreSubtest(
  subtest: CoreSubtestType,
  difficulties: readonly Difficulty[],
  baseSeed: number | string
): CoreQuestion[] {
  return difficulties.map((difficulty, idx) =>
    generateCoreQuestion(subtest, difficulty, deriveSeed(baseSeed, `${subtest}:${idx}:${difficulty}`))
  );
}
