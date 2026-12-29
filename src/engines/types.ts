export type Difficulty = 'low' | 'medium' | 'high';

export type CoreSubtestType = 'figure-sequences' | 'math-equations' | 'latin-squares';

export interface GeneratorOptions {
  seed?: number | string;
  difficulty: Difficulty;
}

/* ===========================
 * 1. Figure Sequences
 * =========================== */

export type FigureShape =
  | 'arrow'
  | 'l-shape'
  | 'triangle-pointer'
  | 'half-circle'
  | 'flag'
  | 'notched-square';

export type RotationDeg = 0 | 90 | 180 | 270;

export interface FigureSymbolState {
  id: string;
  shape: FigureShape;
  row: number; // 0..4
  col: number; // 0..4
  rotation: RotationDeg;
  color: string; // hex from colorblind-safe palette
}

export interface FigureMatrix {
  symbols: FigureSymbolState[];
}

export type FigureMoveRule =
  | {
      kind: 'linear-bounce';
      dr: -1 | 0 | 1;
      dc: -1 | 0 | 1;
      step: number;
      accelerate: boolean; // true -> step magnitude grows +1 per transition: 1,2,3,4,5
    }
  | {
      kind: 'border-walk';
      direction: 'cw' | 'ccw';
      step: 1 | 2;
      accelerate: boolean;
    };

export interface FigureRotationRule {
  direction: 'cw' | 'ccw' | 'none';
  quarterTurnsPerStep: 0 | 1;
  accelerate: boolean; // true -> 1,2,3,4,5 quarter turns per step
}

export interface FigureColorRule {
  palette: string[]; // length 1 (static), 2 (alternation), or 3 (3-color cycle)
}

export interface FigureSymbolRuleSpec {
  id: string;
  shape: FigureShape;
  initial: FigureSymbolState;
  move: FigureMoveRule;
  rotate: FigureRotationRule;
  color: FigureColorRule;
  explanation: string;
}

export interface FigureSequenceQuestion {
  id: string;
  type: 'figure-sequences';
  seed: number;
  difficulty: Difficulty;
  gridSize: 5;
  promptMatrices: [FigureMatrix, FigureMatrix, FigureMatrix, FigureMatrix]; // M1..M4
  optionsM5: [FigureMatrix, FigureMatrix, FigureMatrix];
  optionsM6: [FigureMatrix, FigureMatrix, FigureMatrix];
  correctM5Index: 0 | 1 | 2;
  correctM6Index: 0 | 1 | 2;
  answerM5: FigureMatrix;
  answerM6: FigureMatrix;
  rules: FigureSymbolRuleSpec[];
  hint: string;
  explanationSteps: string[];
}

/* ===========================
 * 2. Mathematical Equations
 * =========================== */

export type MathVar = 'A' | 'B' | 'C' | 'D';

export type ExprNode =
  | { kind: 'num'; value: number }
  | { kind: 'var'; name: MathVar }
  | { kind: 'bin'; op: '+' | '-' | '*' | '/'; left: ExprNode; right: ExprNode };

export interface MathEquation {
  lhs: ExprNode;
  rhs: ExprNode;
  text: string;
}

export interface MathEquationsQuestion {
  id: string;
  type: 'math-equations';
  seed: number;
  difficulty: Difficulty;
  variables: MathVar[];
  equations: MathEquation[];
  solution: Partial<Record<MathVar, number>>;
  hint: string;
  explanationSteps: string[];
}

/* ===========================
 * 3. Latin Squares
 * =========================== */

export type LatinLetter = 'A' | 'B' | 'C' | 'D' | 'E';

export type LatinCell = LatinLetter | null;

export interface LatinDeductionStep {
  row: number;
  col: number;
  value: LatinLetter;
  method: 'naked-single' | 'hidden-single-row' | 'hidden-single-col';
  isTarget: boolean;
  reason: string;
}

export interface LatinSquareQuestion {
  id: string;
  type: 'latin-squares';
  seed: number;
  difficulty: Difficulty;
  gridSize: 5;
  letters: LatinLetter[];
  puzzle: LatinCell[][]; // 5×5 with nulls
  solution: LatinLetter[][]; // complete valid 5×5
  targetRow: number;
  targetCol: number;
  correctLetter: LatinLetter;
  prerequisiteCount: number;
  deductionSteps: LatinDeductionStep[];
  hint: string;
  explanationSteps: string[];
}

export type CoreQuestion =
  | FigureSequenceQuestion
  | MathEquationsQuestion
  | LatinSquareQuestion;
