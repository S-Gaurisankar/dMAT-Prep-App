import { SeededRng, normalizeSeed } from './prng';
import type {
  Difficulty,
  FigureColorRule,
  FigureMatrix,
  FigureMoveRule,
  FigureRotationRule,
  FigureSequenceQuestion,
  FigureShape,
  FigureSymbolRuleSpec,
  FigureSymbolState,
  GeneratorOptions,
  RotationDeg,
} from './types';

export const GRID_SIZE = 5;

export const ALL_SHAPES: readonly FigureShape[] = [
  'arrow',
  'l-shape',
  'triangle-pointer',
  'half-circle',
  'flag',
  'notched-square',
];

/** Colorblind-safe Okabe-Ito-inspired palette with strong contrast on white/light surfaces. */
export const COLORBLIND_PALETTE: readonly string[] = [
  '#0072B2', // Navy Blue
  '#D55E00', // Vermilion
  '#009E73', // Bluish Green
  '#E69F00', // Amber
  '#1E293B', // Deep Slate
  '#CC79A7', // Reddish Purple
];

const COLOR_NAMES: Record<string, string> = {
  '#0072B2': 'Blue',
  '#D55E00': 'Vermilion',
  '#009E73': 'Teal',
  '#E69F00': 'Amber',
  '#1E293B': 'Slate',
  '#CC79A7': 'Magenta',
};

/** 16 perimeter cells of the 5x5 grid in clockwise order. */
export const BORDER_RING: readonly [number, number][] = [
  [0, 0], [0, 1], [0, 2], [0, 3], [0, 4],
  [1, 4], [2, 4], [3, 4], [4, 4],
  [4, 3], [4, 2], [4, 1], [4, 0],
  [3, 0], [2, 0], [1, 0],
];

function borderIndexOf(row: number, col: number): number {
  return BORDER_RING.findIndex(([r, c]) => r === row && c === col);
}

function normalizeRot(deg: number): RotationDeg {
  const m = ((deg % 360) + 360) % 360;
  return (m === 90 || m === 180 || m === 270 ? m : 0) as RotationDeg;
}

function directionLabel(dr: number, dc: number): string {
  const v = dr === -1 ? 'up' : dr === 1 ? 'down' : '';
  const h = dc === -1 ? 'left' : dc === 1 ? 'right' : '';
  if (v && h) return `${v}-${h} diagonally`;
  return v || h || 'stationary';
}

function colorName(hex: string): string {
  return COLOR_NAMES[hex] ?? hex;
}

function shapeLabel(shape: FigureShape): string {
  switch (shape) {
    case 'arrow':
      return 'Arrow';
    case 'l-shape':
      return 'L-Shape';
    case 'triangle-pointer':
      return 'Triangle Pointer';
    case 'half-circle':
      return 'Half-Circle';
    case 'flag':
      return 'Flag';
    case 'notched-square':
      return 'Notched Square';
  }
}

/**
 * Steps a single symbol forward by `steps` transitions (0 -> M1, 4 -> M5, 5 -> M6)
 * using axis-independent billiard reflection for linear bounces.
 */
export function simulateSymbol(
  spec: FigureSymbolRuleSpec,
  matrixCount: number,
  options?: { ignoreBounce?: boolean; rotationDeltaPerStep?: number; colorOffset?: number; stepOffset?: number }
): FigureSymbolState[] {
  const states: FigureSymbolState[] = [];
  let row = spec.initial.row;
  let col = spec.initial.col;
  let rotation = spec.initial.rotation;
  let dr = spec.move.kind === 'linear-bounce' ? spec.move.dr : 0;
  let dc = spec.move.kind === 'linear-bounce' ? spec.move.dc : 0;
  let borderIdx = spec.move.kind === 'border-walk' ? borderIndexOf(row, col) : 0;

  const colorOffset = options?.colorOffset ?? 0;
  const palette = spec.color.palette;

  const initialColorIdx = palette.length > 0 ? ((0 + colorOffset) % palette.length + palette.length) % palette.length : 0;
  states.push({
    id: spec.id,
    shape: spec.shape,
    row,
    col,
    rotation,
    color: palette[initialColorIdx] ?? spec.initial.color,
  });

  for (let t = 0; t < matrixCount - 1; t++) {
    // 1. Movement
    if (spec.move.kind === 'linear-bounce') {
      const baseStep = spec.move.accelerate ? t + 1 : spec.move.step;
      const moveSteps = Math.max(0, baseStep + (options?.stepOffset ?? 0));
      for (let s = 0; s < moveSteps; s++) {
        if (options?.ignoreBounce) {
          // Plausible distractor: clamps instead of reflecting on boundary
          row = Math.max(0, Math.min(GRID_SIZE - 1, row + dr));
          col = Math.max(0, Math.min(GRID_SIZE - 1, col + dc));
        } else {
          if (row + dr < 0 || row + dr >= GRID_SIZE) {
            dr = -dr as -1 | 0 | 1;
          }
          if (col + dc < 0 || col + dc >= GRID_SIZE) {
            dc = -dc as -1 | 0 | 1;
          }
          row += dr;
          col += dc;
        }
      }
    } else {
      const baseStep = spec.move.accelerate ? t + 1 : spec.move.step;
      const moveSteps = Math.max(0, baseStep + (options?.stepOffset ?? 0));
      const sign = spec.move.direction === 'cw' ? 1 : -1;
      borderIdx = ((borderIdx + sign * moveSteps) % BORDER_RING.length + BORDER_RING.length) % BORDER_RING.length;
      [row, col] = BORDER_RING[borderIdx];
    }

    // 2. Rotation
    const rotTurns = spec.rotate.direction === 'none'
      ? 0
      : spec.rotate.accelerate
        ? t + 1
        : spec.rotate.quarterTurnsPerStep;
    const rotSign = spec.rotate.direction === 'cw' ? 1 : spec.rotate.direction === 'ccw' ? -1 : 0;
    rotation = normalizeRot(rotation + rotSign * rotTurns * 90 + (options?.rotationDeltaPerStep ?? 0));

    // 3. Color
    const nextColorIdx =
      palette.length > 0
        ? ((t + 1 + colorOffset) % palette.length + palette.length) % palette.length
        : 0;

    states.push({
      id: spec.id,
      shape: spec.shape,
      row,
      col,
      rotation,
      color: palette[nextColorIdx] ?? spec.initial.color,
    });
  }

  return states;
}

export function matrixSignature(matrix: FigureMatrix): string {
  return matrix.symbols
    .slice()
    .sort((a, b) => a.shape.localeCompare(b.shape) || a.id.localeCompare(b.id))
    .map((s) => `${s.shape}:${s.row},${s.col}:${s.rotation}:${s.color}`)
    .join('|');
}

function hasOverlap(matrix: FigureMatrix): boolean {
  const seen = new Set<string>();
  for (const s of matrix.symbols) {
    const key = `${s.row},${s.col}`;
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}

function isInBounds(matrix: FigureMatrix): boolean {
  return matrix.symbols.every(
    (s) => s.row >= 0 && s.row < GRID_SIZE && s.col >= 0 && s.col < GRID_SIZE
  );
}

function buildRuleExplanation(spec: FigureSymbolRuleSpec): string {
  const parts: string[] = [];
  const label = shapeLabel(spec.shape);

  if (spec.move.kind === 'linear-bounce') {
    if (spec.move.accelerate) {
      parts.push(
        `moves ${directionLabel(spec.move.dr, spec.move.dc)} with x+1 acceleration (1, 2, 3, 4, 5 cells per step) and reflects on grid edges`
      );
    } else {
      parts.push(
        `moves ${spec.move.step} cell${spec.move.step > 1 ? 's' : ''} ${directionLabel(spec.move.dr, spec.move.dc)} per step, bouncing off edges independently per axis`
      );
    }
  } else {
    const dir = spec.move.direction === 'cw' ? 'clockwise' : 'counter-clockwise';
    if (spec.move.accelerate) {
      parts.push(`walks ${dir} along the outer border with x+1 acceleration (1, 2, 3, 4, 5 cells per step)`);
    } else {
      parts.push(
        `walks ${spec.move.step} cell${spec.move.step > 1 ? 's' : ''} ${dir} along the outer border each step`
      );
    }
  }

  if (spec.rotate.direction !== 'none') {
    const dir = spec.rotate.direction === 'cw' ? 'clockwise' : 'counter-clockwise';
    if (spec.rotate.accelerate) {
      parts.push(`rotates ${dir} by +90° more each step (90°, 180°, 270°, 360°, 450°)`);
    } else {
      parts.push(`rotates 90° ${dir} per step`);
    }
  } else {
    parts.push('keeps a constant orientation');
  }

  if (spec.color.palette.length === 1) {
    parts.push(`stays ${colorName(spec.color.palette[0])}`);
  } else {
    parts.push(`cycles color: ${spec.color.palette.map(colorName).join(' → ')}`);
  }

  return `${label} (starts at row ${spec.initial.row + 1}, col ${spec.initial.col + 1}, ${spec.initial.rotation}°): ${parts.join('; ')}.`;
}

function createSymbolRule(
  rng: SeededRng,
  index: number,
  shape: FigureShape,
  difficulty: Difficulty,
  forceAccelerate: boolean,
  usedColors: Set<string>
): FigureSymbolRuleSpec {
  const id = `sym-${index}`;
  const availableColors = COLORBLIND_PALETTE.filter((c) => !usedColors.has(c));
  const primaryColor = availableColors.length > 0 ? rng.pick(availableColors) : rng.pick(COLORBLIND_PALETTE);
  usedColors.add(primaryColor);

  // Choose movement family
  const useBorder =
    difficulty === 'low'
      ? rng.chance(0.35)
      : rng.chance(0.45);

  const accelerateMove = forceAccelerate && rng.chance(0.6);
  const accelerateRotate = forceAccelerate && !accelerateMove;

  let move: FigureMoveRule;
  let startRow: number;
  let startCol: number;

  if (useBorder) {
    const startIdx = rng.int(0, BORDER_RING.length - 1);
    [startRow, startCol] = BORDER_RING[startIdx];
    move = {
      kind: 'border-walk',
      direction: rng.chance(0.5) ? 'cw' : 'ccw',
      step: difficulty === 'low' ? 1 : rng.chance(0.55) ? 1 : 2,
      accelerate: accelerateMove,
    };
  } else {
    const dirs: readonly [-1 | 0 | 1, -1 | 0 | 1][] =
      difficulty === 'low'
        ? [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1]]
        : [
            [0, 1], [0, -1], [1, 0], [-1, 0],
            [1, 1], [1, -1], [-1, 1], [-1, -1],
          ];
    const [dr, dc] = rng.pick(dirs);
    startRow = rng.int(0, GRID_SIZE - 1);
    startCol = rng.int(0, GRID_SIZE - 1);
    move = {
      kind: 'linear-bounce',
      dr,
      dc,
      step: difficulty === 'low' ? 1 : rng.chance(0.75) ? 1 : 2,
      accelerate: accelerateMove,
    };
  }

  // Rotation rule
  let rotate: FigureRotationRule;
  if (accelerateRotate) {
    rotate = {
      direction: rng.chance(0.5) ? 'cw' : 'ccw',
      quarterTurnsPerStep: 1,
      accelerate: true,
    };
  } else if (difficulty === 'low' && rng.chance(0.3)) {
    rotate = { direction: 'none', quarterTurnsPerStep: 0, accelerate: false };
  } else {
    rotate = {
      direction: rng.chance(0.5) ? 'cw' : 'ccw',
      quarterTurnsPerStep: 1,
      accelerate: false,
    };
  }

  // Color cycling rule
  let palette: string[];
  const colorRoll = rng.next();
  const otherColors = COLORBLIND_PALETTE.filter((c) => c !== primaryColor);
  if (difficulty === 'low') {
    palette = colorRoll < 0.55 ? [primaryColor] : [primaryColor, rng.pick(otherColors)];
  } else if (difficulty === 'medium') {
    palette = colorRoll < 0.3 ? [primaryColor] : colorRoll < 0.8 ? [primaryColor, rng.pick(otherColors)] : [primaryColor, ...rng.sample(otherColors, 2)];
  } else {
    palette = colorRoll < 0.2 ? [primaryColor] : colorRoll < 0.6 ? [primaryColor, rng.pick(otherColors)] : [primaryColor, ...rng.sample(otherColors, 2)];
  }

  const color: FigureColorRule = { palette };
  const initialRotation = rng.pick([0, 90, 180, 270] as const);

  const spec: FigureSymbolRuleSpec = {
    id,
    shape,
    initial: {
      id,
      shape,
      row: startRow,
      col: startCol,
      rotation: initialRotation,
      color: palette[0],
    },
    move,
    rotate,
    color,
    explanation: '',
  };
  spec.explanation = buildRuleExplanation(spec);
  return spec;
}

/**
 * Generates two distinct plausible single-rule perturbations for a target matrix (M5 or M6).
 * Strictly enforces bounds and non-overlap.
 */
function buildDistractors(
  rng: SeededRng,
  rules: FigureSymbolRuleSpec[],
  matrixIndex: 4 | 5, // 4 = M5, 5 = M6
  correctMatrix: FigureMatrix
): [FigureMatrix, FigureMatrix] {
  const correctSig = matrixSignature(correctMatrix);
  const usedSigs = new Set<string>([correctSig]);
  const distractors: FigureMatrix[] = [];

  const candidateFactories: (() => FigureMatrix | null)[] = [];

  for (let symIdx = 0; symIdx < rules.length; symIdx++) {
    const rule = rules[symIdx];

    // 1. Rotation perturbation (+90 or -90)
    for (const rotErr of [90, -90, 180]) {
      candidateFactories.push(() => {
        const cloned = correctMatrix.symbols.map((s, i) =>
          i === symIdx ? { ...s, rotation: normalizeRot(s.rotation + rotErr) } : { ...s }
        );
        return { symbols: cloned };
      });
    }

    // 2. Wrong color step (when color cycles)
    if (rule.color.palette.length >= 2) {
      candidateFactories.push(() => {
        const pal = rule.color.palette;
        const curr = correctMatrix.symbols[symIdx].color;
        const idx = pal.indexOf(curr);
        const wrongColor = pal[(idx + 1) % pal.length];
        const cloned = correctMatrix.symbols.map((s, i) =>
          i === symIdx ? { ...s, color: wrongColor } : { ...s }
        );
        return { symbols: cloned };
      });
    }

    // 3. Missed bounce / clamped edge
    if (rule.move.kind === 'linear-bounce') {
      candidateFactories.push(() => {
        const sim = simulateSymbol(rule, matrixIndex + 1, { ignoreBounce: true });
        const cloned = correctMatrix.symbols.map((s, i) => (i === symIdx ? sim[matrixIndex] : { ...s }));
        return { symbols: cloned };
      });
    }

    // 4. Off-by-one step magnitude
    for (const delta of [1, -1]) {
      candidateFactories.push(() => {
        const sim = simulateSymbol(rule, matrixIndex + 1, { stepOffset: delta });
        const cloned = correctMatrix.symbols.map((s, i) => (i === symIdx ? sim[matrixIndex] : { ...s }));
        return { symbols: cloned };
      });
    }

    // 5. Reversed border walk direction
    if (rule.move.kind === 'border-walk') {
      const borderMove = rule.move;
      candidateFactories.push(() => {
        const flipped: FigureSymbolRuleSpec = {
          ...rule,
          move: { ...borderMove, direction: borderMove.direction === 'cw' ? 'ccw' : 'cw' },
        };
        const sim = simulateSymbol(flipped, matrixIndex + 1);
        const cloned = correctMatrix.symbols.map((s, i) => (i === symIdx ? sim[matrixIndex] : { ...s }));
        return { symbols: cloned };
      });
    }

    // 6. Rotation skipped / wrong direction on the last step
    if (rule.rotate.direction !== 'none') {
      candidateFactories.push(() => {
        const flipped: FigureSymbolRuleSpec = {
          ...rule,
          rotate: { ...rule.rotate, direction: rule.rotate.direction === 'cw' ? 'ccw' : 'cw' },
        };
        const sim = simulateSymbol(flipped, matrixIndex + 1);
        const cloned = correctMatrix.symbols.map((s, i) => (i === symIdx ? sim[matrixIndex] : { ...s }));
        return { symbols: cloned };
      });
    }

    // 7. Forget acceleration (uses constant step = 1)
    if (rule.move.accelerate || rule.rotate.accelerate) {
      candidateFactories.push(() => {
        const noAccel: FigureSymbolRuleSpec = {
          ...rule,
          move: { ...rule.move, accelerate: false },
          rotate: { ...rule.rotate, accelerate: false },
        };
        const sim = simulateSymbol(noAccel, matrixIndex + 1);
        const cloned = correctMatrix.symbols.map((s, i) => (i === symIdx ? sim[matrixIndex] : { ...s }));
        return { symbols: cloned };
      });
    }
  }

  for (const make of rng.shuffle(candidateFactories)) {
    if (distractors.length === 2) break;
    const cand = make();
    if (!cand) continue;
    if (!isInBounds(cand) || hasOverlap(cand)) continue;
    const sig = matrixSignature(cand);
    if (usedSigs.has(sig)) continue;
    usedSigs.add(sig);
    distractors.push(cand);
  }

  // Deterministic fallback perturbation if somehow fewer than 2 unique distractors were found
  let fallbackStep = 0;
  while (distractors.length < 2 && fallbackStep < 40) {
    fallbackStep++;
    const symIdx = fallbackStep % rules.length;
    const s = correctMatrix.symbols[symIdx];
    const shifts: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const [dr, dc] = shifts[fallbackStep % 4];
    const nr = (s.row + dr + GRID_SIZE) % GRID_SIZE;
    const nc = (s.col + dc + GRID_SIZE) % GRID_SIZE;
    const rot = normalizeRot(s.rotation + (fallbackStep >= 8 ? 90 : 0));
    const cand: FigureMatrix = {
      symbols: correctMatrix.symbols.map((sym, i) =>
        i === symIdx ? { ...sym, row: nr, col: nc, rotation: rot } : { ...sym }
      ),
    };
    const sig = matrixSignature(cand);
    if (!hasOverlap(cand) && isInBounds(cand) && !usedSigs.has(sig)) {
      usedSigs.add(sig);
      distractors.push(cand);
    }
  }

  return [distractors[0], distractors[1]];
}

export function generateFigureSequence(options: GeneratorOptions): FigureSequenceQuestion {
  const seed = normalizeSeed(options.seed);
  const rng = new SeededRng(seed);
  const { difficulty } = options;
  const symbolCount = difficulty === 'low' ? 1 : difficulty === 'medium' ? 2 : 3;

  for (let attempt = 0; attempt < 250; attempt++) {
    const shapes = rng.sample(ALL_SHAPES, symbolCount);
    const usedColors = new Set<string>();
    const accelIdx = difficulty === 'high' ? rng.int(0, symbolCount - 1) : -1;

    const rules = shapes.map((shape, idx) =>
      createSymbolRule(rng, idx, shape, difficulty, idx === accelIdx, usedColors)
    );

    const timelines = rules.map((r) => simulateSymbol(r, 6));
    const allMatrices: FigureMatrix[] = Array.from({ length: 6 }, (_, m) => ({
      symbols: timelines.map((tl) => tl[m]),
    }));

    // Enforce hard invariants across ALL 6 matrices
    if (allMatrices.some((m) => !isInBounds(m) || hasOverlap(m))) {
      continue;
    }

    // Ensure movement actually produces distinct matrices (not stuck)
    if (
      matrixSignature(allMatrices[0]) === matrixSignature(allMatrices[1]) &&
      matrixSignature(allMatrices[1]) === matrixSignature(allMatrices[2])
    ) {
      continue;
    }

    const answerM5 = allMatrices[4];
    const answerM6 = allMatrices[5];

    const [d5a, d5b] = buildDistractors(rng, rules, 4, answerM5);
    const [d6a, d6b] = buildDistractors(rng, rules, 5, answerM6);
    if (!d5a || !d5b || !d6a || !d6b) continue;

    const taggedM5 = rng.shuffle([
      { m: answerM5, correct: true },
      { m: d5a, correct: false },
      { m: d5b, correct: false },
    ]);
    const taggedM6 = rng.shuffle([
      { m: answerM6, correct: true },
      { m: d6a, correct: false },
      { m: d6b, correct: false },
    ]);

    const correctM5Index = taggedM5.findIndex((x) => x.correct) as 0 | 1 | 2;
    const correctM6Index = taggedM6.findIndex((x) => x.correct) as 0 | 1 | 2;

    const accelNote = rules.some((r) => r.move.accelerate || r.rotate.accelerate)
      ? 'Watch for x+1 acceleration: one symbol changes step size (1 → 2 → 3 → 4 → 5).'
      : 'Track one symbol at a time: position first, then rotation, then color.';

    const explanationSteps = [
      ...rules.map((r) => r.explanation),
      `Applying these rules to Matrix 4 yields Matrix 5 (Option ${correctM5Index + 1}) and applying one more step yields Matrix 6 (Option ${correctM6Index + 1}).`,
    ];

    return {
      id: `fig-${difficulty}-${seed}`,
      type: 'figure-sequences',
      seed,
      difficulty,
      gridSize: 5,
      promptMatrices: [allMatrices[0], allMatrices[1], allMatrices[2], allMatrices[3]],
      optionsM5: [taggedM5[0].m, taggedM5[1].m, taggedM5[2].m],
      optionsM6: [taggedM6[0].m, taggedM6[1].m, taggedM6[2].m],
      correctM5Index,
      correctM6Index,
      answerM5,
      answerM6,
      rules,
      hint: accelNote,
      explanationSteps,
    };
  }

  // Should never be reached with 250 attempts on 5x5 grids
  throw new Error(`Failed to generate valid Figure Sequence (seed=${seed}, difficulty=${difficulty})`);
}

/** Official scoring rule: correct ONLY if both Matrix 5 and Matrix 6 match. */
export function scoreFigureSequence(
  question: Pick<FigureSequenceQuestion, 'correctM5Index' | 'correctM6Index'>,
  selectedM5: number | null | undefined,
  selectedM6: number | null | undefined
): boolean {
  return selectedM5 === question.correctM5Index && selectedM6 === question.correctM6Index;
}
