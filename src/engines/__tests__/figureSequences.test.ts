import { describe, expect, it } from 'vitest';
import {
  GRID_SIZE,
  generateFigureSequence,
  matrixSignature,
  scoreFigureSequence,
  simulateSymbol,
} from '../figureSequences';
import type { Difficulty, FigureSymbolRuleSpec } from '../types';

describe('Figure Sequences procedural engine', () => {
  const tiers: Difficulty[] = ['low', 'medium', 'high'];

  it('is strictly deterministic for the same seed and difficulty', () => {
    for (const difficulty of tiers) {
      const a = generateFigureSequence({ seed: 'dmat-seed-42', difficulty });
      const b = generateFigureSequence({ seed: 'dmat-seed-42', difficulty });
      expect(a).toEqual(b);
    }
  });

  it('enforces non-overlap, 5x5 bounds, distinct options, and symbol counts across 240 seeds', () => {
    for (const difficulty of tiers) {
      const expectedSymbols = difficulty === 'low' ? 1 : difficulty === 'medium' ? 2 : 3;

      for (let i = 1; i <= 80; i++) {
        const q = generateFigureSequence({ seed: `fig-${difficulty}-${i}`, difficulty });
        expect(q.gridSize).toBe(GRID_SIZE);

        const all = [...q.promptMatrices, q.answerM5, q.answerM6];
        for (const matrix of all) {
          expect(matrix.symbols).toHaveLength(expectedSymbols);
          const occupied = new Set<string>();
          for (const sym of matrix.symbols) {
            expect(sym.row).toBeGreaterThanOrEqual(0);
            expect(sym.row).toBeLessThan(GRID_SIZE);
            expect(sym.col).toBeGreaterThanOrEqual(0);
            expect(sym.col).toBeLessThan(GRID_SIZE);
            expect([0, 90, 180, 270]).toContain(sym.rotation);
            const key = `${sym.row},${sym.col}`;
            expect(occupied.has(key)).toBe(false);
            occupied.add(key);
          }
        }

        // High difficulty must include at least one x+1 acceleration rule
        if (difficulty === 'high') {
          expect(q.rules.some((r) => r.move.accelerate || r.rotate.accelerate)).toBe(true);
        }

        // All 3 options for M5 and M6 must be strictly distinct and contain the true answer
        const m5Sigs = new Set(q.optionsM5.map(matrixSignature));
        const m6Sigs = new Set(q.optionsM6.map(matrixSignature));
        expect(m5Sigs.size).toBe(3);
        expect(m6Sigs.size).toBe(3);
        expect(matrixSignature(q.optionsM5[q.correctM5Index])).toBe(matrixSignature(q.answerM5));
        expect(matrixSignature(q.optionsM6[q.correctM6Index])).toBe(matrixSignature(q.answerM6));

        // Explanations present for every symbol
        expect(q.explanationSteps.length).toBeGreaterThanOrEqual(expectedSymbols + 1);
      }
    }
  });

  it('implements axis-independent billiard reflection on edges and corners', () => {
    const spec: FigureSymbolRuleSpec = {
      id: 'test-sym',
      shape: 'arrow',
      initial: { id: 'test-sym', shape: 'arrow', row: 0, col: 2, rotation: 0, color: '#0072B2' },
      move: { kind: 'linear-bounce', dr: -1, dc: 1, step: 1, accelerate: false },
      rotate: { direction: 'none', quarterTurnsPerStep: 0, accelerate: false },
      color: { palette: ['#0072B2'] },
      explanation: '',
    };

    // Moving (-1, +1) from top edge (0,2) flips ONLY row velocity -> (+1, +1) -> (1,3)
    const states = simulateSymbol(spec, 6);
    expect([states[0].row, states[0].col]).toEqual([0, 2]);
    expect([states[1].row, states[1].col]).toEqual([1, 3]);
    // (1,3) -> (2,4)
    expect([states[2].row, states[2].col]).toEqual([2, 4]);
    // Right wall hit at (2,4) flips ONLY col velocity -> (+1, -1) -> (3,3)
    expect([states[3].row, states[3].col]).toEqual([3, 3]);
    // (3,3) -> (4,2)
    expect([states[4].row, states[4].col]).toEqual([4, 2]);
    // Bottom wall hit at (4,2) flips ONLY row velocity -> (-1, -1) -> (3,1)
    expect([states[5].row, states[5].col]).toEqual([3, 1]);
  });

  it('scores correctly ONLY when both Matrix 5 and Matrix 6 match', () => {
    const q = generateFigureSequence({ seed: 12345, difficulty: 'medium' });
    const wrongM5 = (q.correctM5Index + 1) % 3;
    const wrongM6 = (q.correctM6Index + 1) % 3;

    expect(scoreFigureSequence(q, q.correctM5Index, q.correctM6Index)).toBe(true);
    expect(scoreFigureSequence(q, wrongM5, q.correctM6Index)).toBe(false);
    expect(scoreFigureSequence(q, q.correctM5Index, wrongM6)).toBe(false);
    expect(scoreFigureSequence(q, wrongM5, wrongM6)).toBe(false);
    expect(scoreFigureSequence(q, null, q.correctM6Index)).toBe(false);
    expect(scoreFigureSequence(q, q.correctM5Index, null)).toBe(false);
  });
});
