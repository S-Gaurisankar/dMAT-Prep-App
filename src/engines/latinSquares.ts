import { SeededRng, normalizeSeed } from './prng';
import type {
  Difficulty,
  GeneratorOptions,
  LatinCell,
  LatinDeductionStep,
  LatinLetter,
  LatinSquareQuestion,
} from './types';

export const LATIN_LETTERS: readonly LatinLetter[] = ['A', 'B', 'C', 'D', 'E'];
export const LATIN_SIZE = 5;

/** Two non-isotopic canonical 5x5 Latin squares (cyclic and non-cyclic). */
const BASE_SQUARES: readonly number[][][] = [
  // Cyclic Z_5
  [
    [0, 1, 2, 3, 4],
    [1, 2, 3, 4, 0],
    [2, 3, 4, 0, 1],
    [3, 4, 0, 1, 2],
    [4, 0, 1, 2, 3],
  ],
  // Non-cyclic 5x5 Latin square
  [
    [0, 1, 2, 3, 4],
    [1, 0, 3, 4, 2],
    [2, 4, 1, 0, 3],
    [3, 2, 4, 1, 0],
    [4, 3, 0, 2, 1],
  ],
];

function cloneGrid(grid: LatinCell[][]): LatinCell[][] {
  return grid.map((row) => row.slice());
}

function generateCompleteSquare(rng: SeededRng): LatinLetter[][] {
  const base = rng.pick(BASE_SQUARES);
  const rowPerm = rng.shuffle([0, 1, 2, 3, 4]);
  const colPerm = rng.shuffle([0, 1, 2, 3, 4]);
  const symPerm = rng.shuffle(LATIN_LETTERS);

  return rowPerm.map((r) => colPerm.map((c) => symPerm[base[r][c]]));
}

export function isValidCompleteLatinSquare(grid: LatinLetter[][]): boolean {
  if (grid.length !== LATIN_SIZE) return false;
  for (let r = 0; r < LATIN_SIZE; r++) {
    if (grid[r].length !== LATIN_SIZE) return false;
    if (new Set(grid[r]).size !== LATIN_SIZE) return false;
  }
  for (let c = 0; c < LATIN_SIZE; c++) {
    const col = new Set<LatinLetter>();
    for (let r = 0; r < LATIN_SIZE; r++) {
      const val = grid[r][c];
      if (!LATIN_LETTERS.includes(val)) return false;
      col.add(val);
    }
    if (col.size !== LATIN_SIZE) return false;
  }
  return true;
}

function candidatesFor(grid: LatinCell[][], row: number, col: number): LatinLetter[] {
  if (grid[row][col] !== null) return [];
  const used = new Set<LatinLetter>();
  for (let i = 0; i < LATIN_SIZE; i++) {
    const rv = grid[row][i];
    const cv = grid[i][col];
    if (rv) used.add(rv);
    if (cv) used.add(cv);
  }
  return LATIN_LETTERS.filter((l) => !used.has(l));
}

interface InternalStep extends LatinDeductionStep {
  deps: Set<string>;
}

const cellKey = (r: number, c: number) => `${r},${c}`;

function formatCell(r: number, c: number): string {
  return `R${r + 1}C${c + 1}`;
}

/**
 * Deterministic logical solver using naked singles and row/col hidden singles.
 * Tracks exact prerequisite dependencies so we can trace the minimal chain leading to `?`.
 */
export function solveTargetLogically(
  puzzle: LatinCell[][],
  targetRow: number,
  targetCol: number
): {
  solved: boolean;
  value: LatinLetter | null;
  targetMethod: LatinDeductionStep['method'] | null;
  chain: LatinDeductionStep[];
  prerequisiteCount: number;
} {
  const work = cloneGrid(puzzle);
  const deducedBy = new Map<string, InternalStep>();

  function rowMissingList(r: number): string {
    const seen: LatinLetter[] = [];
    for (let c = 0; c < LATIN_SIZE; c++) {
      if (work[r][c]) seen.push(work[r][c]!);
    }
    return seen.sort().join(', ');
  }

  function colMissingList(c: number): string {
    const seen: LatinLetter[] = [];
    for (let r = 0; r < LATIN_SIZE; r++) {
      if (work[r][c]) seen.push(work[r][c]!);
    }
    return seen.sort().join(', ');
  }

  let progress = true;
  while (progress) {
    progress = false;

    // 1. Check naked singles (prioritize target cell if immediately forced)
    const nakedOrder: [number, number][] = [];
    for (let r = 0; r < LATIN_SIZE; r++) {
      for (let c = 0; c < LATIN_SIZE; c++) {
        if (work[r][c] === null) nakedOrder.push([r, c]);
      }
    }
    // Check target first so low-tier naked singles record 0 prerequisites immediately
    nakedOrder.sort((a, b) => {
      const aT = a[0] === targetRow && a[1] === targetCol ? -1 : 0;
      const bT = b[0] === targetRow && b[1] === targetCol ? -1 : 0;
      return aT - bT;
    });

    for (const [r, c] of nakedOrder) {
      const cands = candidatesFor(work, r, c);
      if (cands.length === 1) {
        const val = cands[0];
        const deps = new Set<string>();
        for (let i = 0; i < LATIN_SIZE; i++) {
          if (i !== c && deducedBy.has(cellKey(r, i))) deps.add(cellKey(r, i));
          if (i !== r && deducedBy.has(cellKey(i, c))) deps.add(cellKey(i, c));
        }

        const isTarget = r === targetRow && c === targetCol;
        const step: InternalStep = {
          row: r,
          col: c,
          value: val,
          method: 'naked-single',
          isTarget,
          reason: `${isTarget ? '? (' + formatCell(r, c) + ')' : formatCell(r, c)} must be ${val} — Row ${r + 1} has {${rowMissingList(r)}} and Col ${c + 1} has {${colMissingList(c)}}.`,
          deps,
        };
        work[r][c] = val;
        deducedBy.set(cellKey(r, c), step);
        progress = true;
        if (isTarget) {
          return finalizeChain(deducedBy, targetRow, targetCol);
        }
        break;
      }
    }
    if (progress) continue;

    // 2. Hidden singles in rows
    for (let r = 0; r < LATIN_SIZE && !progress; r++) {
      for (const letter of LATIN_LETTERS) {
        if (work[r].includes(letter)) continue;
        const positions: number[] = [];
        for (let c = 0; c < LATIN_SIZE; c++) {
          if (work[r][c] === null && candidatesFor(work, r, c).includes(letter)) {
            positions.push(c);
          }
        }
        if (positions.length === 1) {
          const c = positions[0];
          const deps = new Set<string>();
          for (let i = 0; i < LATIN_SIZE; i++) {
            if (deducedBy.has(cellKey(r, i))) deps.add(cellKey(r, i));
            // Any deduced cell in another empty column containing `letter` blocks it
            if (i !== c && work[r][i] === null) {
              for (let rr = 0; rr < LATIN_SIZE; rr++) {
                if (work[rr][i] === letter && deducedBy.has(cellKey(rr, i))) {
                  deps.add(cellKey(rr, i));
                }
              }
            }
          }

          const isTarget = r === targetRow && c === targetCol;
          const step: InternalStep = {
            row: r,
            col: c,
            value: letter,
            method: 'hidden-single-row',
            isTarget,
            reason: `In Row ${r + 1}, ${letter} can only go in ${isTarget ? '? (' + formatCell(r, c) + ')' : formatCell(r, c)} because all other open cells in Row ${r + 1} already see ${letter} in their column.`,
            deps,
          };
          work[r][c] = letter;
          deducedBy.set(cellKey(r, c), step);
          progress = true;
          if (isTarget) {
            return finalizeChain(deducedBy, targetRow, targetCol);
          }
          break;
        }
      }
    }
    if (progress) continue;

    // 3. Hidden singles in columns
    for (let c = 0; c < LATIN_SIZE && !progress; c++) {
      for (const letter of LATIN_LETTERS) {
        let alreadyInCol = false;
        for (let r = 0; r < LATIN_SIZE; r++) {
          if (work[r][c] === letter) {
            alreadyInCol = true;
            break;
          }
        }
        if (alreadyInCol) continue;

        const positions: number[] = [];
        for (let r = 0; r < LATIN_SIZE; r++) {
          if (work[r][c] === null && candidatesFor(work, r, c).includes(letter)) {
            positions.push(r);
          }
        }
        if (positions.length === 1) {
          const r = positions[0];
          const deps = new Set<string>();
          for (let i = 0; i < LATIN_SIZE; i++) {
            if (deducedBy.has(cellKey(i, c))) deps.add(cellKey(i, c));
            if (i !== r && work[i][c] === null) {
              for (let cc = 0; cc < LATIN_SIZE; cc++) {
                if (work[i][cc] === letter && deducedBy.has(cellKey(i, cc))) {
                  deps.add(cellKey(i, cc));
                }
              }
            }
          }

          const isTarget = r === targetRow && c === targetCol;
          const step: InternalStep = {
            row: r,
            col: c,
            value: letter,
            method: 'hidden-single-col',
            isTarget,
            reason: `In Col ${c + 1}, ${letter} can only go in ${isTarget ? '? (' + formatCell(r, c) + ')' : formatCell(r, c)} because all other open cells in Col ${c + 1} already see ${letter} in their row.`,
            deps,
          };
          work[r][c] = letter;
          deducedBy.set(cellKey(r, c), step);
          progress = true;
          if (isTarget) {
            return finalizeChain(deducedBy, targetRow, targetCol);
          }
          break;
        }
      }
    }
  }

  return {
    solved: false,
    value: null,
    targetMethod: null,
    chain: [],
    prerequisiteCount: 0,
  };
}

function finalizeChain(
  deducedBy: Map<string, InternalStep>,
  targetRow: number,
  targetCol: number
): {
  solved: boolean;
  value: LatinLetter;
  targetMethod: LatinDeductionStep['method'];
  chain: LatinDeductionStep[];
  prerequisiteCount: number;
} {
  const needed = new Set<string>();
  const targetKey = cellKey(targetRow, targetCol);
  const stack = [targetKey];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (needed.has(cur)) continue;
    const step = deducedBy.get(cur);
    if (!step) continue;
    needed.add(cur);
    for (const d of step.deps) {
      if (!needed.has(d)) stack.push(d);
    }
  }

  // Keep chronological order matching deduction order
  const chain: LatinDeductionStep[] = [];
  for (const [key, step] of deducedBy.entries()) {
    if (!needed.has(key)) continue;
    chain.push({
      row: step.row,
      col: step.col,
      value: step.value,
      method: step.method,
      isTarget: step.isTarget,
      reason: step.reason,
    });
  }

  const targetStep = deducedBy.get(targetKey)!;
  return {
    solved: true,
    value: targetStep.value,
    targetMethod: targetStep.method,
    chain,
    prerequisiteCount: chain.length - 1,
  };
}

/**
 * Independent backtracking verifier confirming how many distinct letters can occupy
 * `(targetRow, targetCol)` across ALL valid 5x5 Latin square completions of `puzzle`.
 * Stops early once >= 2 distinct letters are found (fast even on sparse grids).
 */
export function findPossibleTargetValues(
  puzzle: LatinCell[][],
  targetRow: number,
  targetCol: number
): Set<LatinLetter> {
  const grid = cloneGrid(puzzle);
  const found = new Set<LatinLetter>();

  function search(): void {
    if (found.size >= 2) return;

    // MRV (minimum remaining values) heuristic for fast search
    let bestR = -1;
    let bestC = -1;
    let bestCands: LatinLetter[] = [];
    let bestLen = 6;

    for (let r = 0; r < LATIN_SIZE; r++) {
      for (let c = 0; c < LATIN_SIZE; c++) {
        if (grid[r][c] !== null) continue;
        const cands = candidatesFor(grid, r, c);
        if (cands.length === 0) return; // dead branch
        if (cands.length < bestLen) {
          bestLen = cands.length;
          bestR = r;
          bestC = c;
          bestCands = cands;
          if (bestLen === 1) break;
        }
      }
      if (bestLen === 1) break;
    }

    if (bestR === -1) {
      const val = grid[targetRow][targetCol];
      if (val) found.add(val);
      return;
    }

    for (const letter of bestCands) {
      // Skip trying letters we already proved are possible for the target cell
      if (bestR === targetRow && bestC === targetCol && found.has(letter)) continue;
      grid[bestR][bestC] = letter;
      search();
      grid[bestR][bestC] = null;
      if (found.size >= 2) return;
    }
  }

  search();
  return found;
}

function isDifficultyMatch(difficulty: Difficulty, prereqs: number, method: LatinDeductionStep['method']): boolean {
  if (difficulty === 'low') {
    return prereqs === 0 && method === 'naked-single';
  }
  if (difficulty === 'medium') {
    return prereqs >= 1 && prereqs <= 2;
  }
  return prereqs >= 3;
}

export function generateLatinSquare(options: GeneratorOptions): LatinSquareQuestion {
  const seed = normalizeSeed(options.seed);
  const rng = new SeededRng(seed);
  const { difficulty } = options;

  for (let attempt = 0; attempt < 250; attempt++) {
    const solution = generateCompleteSquare(rng);
    const targetRow = rng.int(0, LATIN_SIZE - 1);
    const targetCol = rng.int(0, LATIN_SIZE - 1);
    const correctLetter = solution[targetRow][targetCol];

    const puzzle: LatinCell[][] = solution.map((r) => r.slice());
    puzzle[targetRow][targetCol] = null;

    if (difficulty === 'low') {
      // Keep enough clues around target row/col so target is a clean naked single,
      // then prune a few irrelevant cells to look realistic like the real dMAT.
      const removable = rng.shuffle(
        Array.from({ length: 25 }, (_, i) => [Math.floor(i / 5), i % 5] as [number, number]).filter(
          ([r, c]) => !(r === targetRow && c === targetCol)
        )
      );
      const targetBlanks = rng.int(6, 10);
      let blanks = 1;
      for (const [r, c] of removable) {
        if (blanks >= targetBlanks) break;
        const prev = puzzle[r][c];
        puzzle[r][c] = null;
        // Must stay a direct naked single at target
        if (candidatesFor(puzzle, targetRow, targetCol).length !== 1) {
          puzzle[r][c] = prev;
        } else {
          blanks++;
        }
      }

      const solved = solveTargetLogically(puzzle, targetRow, targetCol);
      if (
        solved.solved &&
        solved.value === correctLetter &&
        solved.targetMethod &&
        isDifficultyMatch('low', solved.prerequisiteCount, solved.targetMethod) &&
        findPossibleTargetValues(puzzle, targetRow, targetCol).size === 1
      ) {
        return {
          id: `lat-${difficulty}-${seed}`,
          type: 'latin-squares',
          seed,
          difficulty,
          gridSize: 5,
          letters: LATIN_LETTERS.slice(),
          puzzle,
          solution,
          targetRow,
          targetCol,
          correctLetter,
          prerequisiteCount: solved.prerequisiteCount,
          deductionSteps: solved.chain,
          hint: `Look straight across Row ${targetRow + 1} and down Col ${targetCol + 1} — only one letter is missing.`,
          explanationSteps: solved.chain.map((s) => s.reason),
        };
      }
      continue;
    }

    // For medium and high: remove all cells except a random minimal clue set,
    // preferring to remove cells in the target's row/column first so chained deductions are forced.
    const others = rng.shuffle(
      Array.from({ length: 25 }, (_, i) => [Math.floor(i / 5), i % 5] as [number, number]).filter(
        ([r, c]) => !(r === targetRow && c === targetCol)
      )
    );
    // Bias removing target row/col clues early so it isn't trivially a naked single
    others.sort((a, b) => {
      const aRC = a[0] === targetRow || a[1] === targetCol ? -1 : 0;
      const bRC = b[0] === targetRow || b[1] === targetCol ? -1 : 0;
      return aRC - bRC;
    });

    let lastValidMatch: {
      puzzle: LatinCell[][];
      chain: LatinDeductionStep[];
      prereqs: number;
    } | null = null;

    let blanks = 1;
    const maxBlanks = difficulty === 'medium' ? 14 : 16;

    for (const [r, c] of others) {
      if (blanks >= maxBlanks) break;
      const prev = puzzle[r][c];
      puzzle[r][c] = null;

      // Reject early if already unsolvable logically
      const check = solveTargetLogically(puzzle, targetRow, targetCol);
      if (!check.solved || check.value !== correctLetter) {
        puzzle[r][c] = prev;
        continue;
      }

      blanks++;
      if (check.targetMethod && isDifficultyMatch(difficulty, check.prerequisiteCount, check.targetMethod)) {
        lastValidMatch = {
          puzzle: cloneGrid(puzzle),
          chain: check.chain,
          prereqs: check.prerequisiteCount,
        };
        if (difficulty === 'medium' && blanks >= rng.int(10, 13)) break;
      }
    }

    if (lastValidMatch) {
      const possible = findPossibleTargetValues(lastValidMatch.puzzle, targetRow, targetCol);
      if (possible.size === 1 && possible.has(correctLetter)) {
        const firstStep = lastValidMatch.chain[0];
        return {
          id: `lat-${difficulty}-${seed}`,
          type: 'latin-squares',
          seed,
          difficulty,
          gridSize: 5,
          letters: LATIN_LETTERS.slice(),
          puzzle: lastValidMatch.puzzle,
          solution,
          targetRow,
          targetCol,
          correctLetter,
          prerequisiteCount: lastValidMatch.prereqs,
          deductionSteps: lastValidMatch.chain,
          hint: firstStep
            ? `Start by checking ${formatCell(firstStep.row, firstStep.col)} before solving ? (${formatCell(targetRow, targetCol)}).`
            : `Check Row ${targetRow + 1} and Col ${targetCol + 1} to narrow down the candidates.`,
          explanationSteps: lastValidMatch.chain.map((s) => s.reason),
        };
      }
    }
  }

  throw new Error(`Failed to generate Latin Square (seed=${seed}, difficulty=${difficulty})`);
}
