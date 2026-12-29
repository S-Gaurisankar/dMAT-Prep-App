import { describe, expect, it } from 'vitest';
import {
  findPossibleTargetValues,
  generateLatinSquare,
  isValidCompleteLatinSquare,
  solveTargetLogically,
} from '../latinSquares';
import type { Difficulty } from '../types';

describe('Latin Squares procedural engine', () => {
  const tiers: Difficulty[] = ['low', 'medium', 'high'];

  it('is strictly deterministic for the same seed and difficulty', () => {
    for (const difficulty of tiers) {
      const a = generateLatinSquare({ seed: 'lat-seed-9', difficulty });
      const b = generateLatinSquare({ seed: 'lat-seed-9', difficulty });
      expect(a).toEqual(b);
    }
  });

  it('guarantees valid 5x5 squares, unique forced ? letter, and calibrated deduction depth across 150 seeds', () => {
    for (const difficulty of tiers) {
      for (let i = 1; i <= 50; i++) {
        const q = generateLatinSquare({ seed: `lat-${difficulty}-${i}`, difficulty });

        expect(q.gridSize).toBe(5);
        expect(isValidCompleteLatinSquare(q.solution)).toBe(true);
        expect(q.puzzle[q.targetRow][q.targetCol]).toBeNull();
        expect(q.correctLetter).toBe(q.solution[q.targetRow][q.targetCol]);

        // Visible clues match solution
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 5; c++) {
            if (q.puzzle[r][c] !== null) {
              expect(q.puzzle[r][c]).toBe(q.solution[r][c]);
            }
          }
        }

        // Independent completion verifier: target cell takes strictly ONE letter across ALL valid completions
        const possible = findPossibleTargetValues(q.puzzle, q.targetRow, q.targetCol);
        expect(possible.size).toBe(1);
        expect(possible.has(q.correctLetter)).toBe(true);

        // Deterministic logical solver matches answer and difficulty tier
        const logical = solveTargetLogically(q.puzzle, q.targetRow, q.targetCol);
        expect(logical.solved).toBe(true);
        expect(logical.value).toBe(q.correctLetter);

        if (difficulty === 'low') {
          expect(q.prerequisiteCount).toBe(0);
        } else if (difficulty === 'medium') {
          expect(q.prerequisiteCount).toBeGreaterThanOrEqual(1);
          expect(q.prerequisiteCount).toBeLessThanOrEqual(2);
        } else {
          expect(q.prerequisiteCount).toBeGreaterThanOrEqual(3);
        }

        expect(q.explanationSteps.length).toBe(q.prerequisiteCount + 1);
      }
    }
  });
});
