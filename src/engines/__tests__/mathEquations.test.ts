import { describe, expect, it } from 'vitest';
import {
  MATH_MAX,
  MATH_MIN,
  checkEquation,
  generateMathEquations,
  scoreMathEquations,
  verifyUniqueSolution,
} from '../mathEquations';
import type { Difficulty } from '../types';

describe('Mathematical Equations procedural engine', () => {
  const tiers: Difficulty[] = ['low', 'medium', 'high'];

  it('is strictly deterministic for the same seed and difficulty', () => {
    for (const difficulty of tiers) {
      const a = generateMathEquations({ seed: 'math-check-77', difficulty });
      const b = generateMathEquations({ seed: 'math-check-77', difficulty });
      expect(a).toEqual(b);
    }
  });

  it('guarantees distinct [1,20] integer solutions, non-negative intermediates, and unique solutions across 150 seeds', () => {
    for (const difficulty of tiers) {
      for (let i = 1; i <= 50; i++) {
        const q = generateMathEquations({ seed: `math-${difficulty}-${i}`, difficulty });

        if (difficulty === 'low') expect(q.variables).toHaveLength(2);
        if (difficulty === 'medium') expect(q.variables).toHaveLength(3);
        if (difficulty === 'high') expect([3, 4]).toContain(q.variables.length);

        const vals = q.variables.map((v) => q.solution[v]!);
        for (const val of vals) {
          expect(Number.isInteger(val)).toBe(true);
          expect(val).toBeGreaterThanOrEqual(MATH_MIN);
          expect(val).toBeLessThanOrEqual(MATH_MAX);
        }
        // Distinct integers enforced
        expect(new Set(vals).size).toBe(q.variables.length);

        // Non-negative integer intermediates at every AST node
        for (const eq of q.equations) {
          expect(checkEquation(eq, q.solution, true)).toBe(true);
        }

        // Independent uniqueness check
        const verification = verifyUniqueSolution(q.equations, q.variables);
        expect(verification.unique).toBe(true);
        expect(verification.count).toBe(1);
        expect(verification.solution).toEqual(q.solution);

        // Explanation steps present
        expect(q.explanationSteps.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('scores variable entries accurately', () => {
    const q = generateMathEquations({ seed: 999, difficulty: 'medium' });
    const exactStrings = Object.fromEntries(
      q.variables.map((v) => [v, String(q.solution[v])])
    );
    expect(scoreMathEquations(q, exactStrings)).toBe(true);

    const wrong = { ...exactStrings, [q.variables[0]]: String((q.solution[q.variables[0]]! % 20) + 1) };
    expect(scoreMathEquations(q, wrong)).toBe(false);

    const missing = { ...exactStrings, [q.variables[0]]: '' };
    expect(scoreMathEquations(q, missing)).toBe(false);
  });
});
