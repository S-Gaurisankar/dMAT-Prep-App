import { SeededRng, normalizeSeed } from './prng';
import type {
  ExprNode,
  GeneratorOptions,
  MathEquation,
  MathEquationsQuestion,
  MathVar,
} from './types';

export const MATH_MIN = 1;
export const MATH_MAX = 20;

const num = (value: number): ExprNode => ({ kind: 'num', value });
const v = (name: MathVar): ExprNode => ({ kind: 'var', name });
const add = (left: ExprNode, right: ExprNode): ExprNode => ({ kind: 'bin', op: '+', left, right });
const sub = (left: ExprNode, right: ExprNode): ExprNode => ({ kind: 'bin', op: '-', left, right });
const mul = (left: ExprNode, right: ExprNode): ExprNode => ({ kind: 'bin', op: '*', left, right });
const div = (left: ExprNode, right: ExprNode): ExprNode => ({ kind: 'bin', op: '/', left, right });

const OP_PRECEDENCE: Record<'+' | '-' | '*' | '/', number> = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
};

const OP_SYMBOL: Record<'+' | '-' | '*' | '/', string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

export function formatExpr(node: ExprNode, parentOp?: '+' | '-' | '*' | '/', isRight = false): string {
  if (node.kind === 'num') return String(node.value);
  if (node.kind === 'var') return node.name;

  const leftStr = formatExpr(node.left, node.op, false);
  const rightStr = formatExpr(node.right, node.op, true);
  const inner = `${leftStr} ${OP_SYMBOL[node.op]} ${rightStr}`;

  if (!parentOp) return inner;
  const p = OP_PRECEDENCE[node.op];
  const pp = OP_PRECEDENCE[parentOp];
  if (p < pp) return `(${inner})`;
  if (isRight && p === pp && (parentOp === '-' || parentOp === '/')) return `(${inner})`;
  return inner;
}

export function makeEquation(lhs: ExprNode, rhs: ExprNode): MathEquation {
  return { lhs, rhs, text: `${formatExpr(lhs)} = ${formatExpr(rhs)}` };
}

/**
 * Evaluates an AST node under an assignment.
 * Returns null if division by zero or non-integer division occurs.
 * When `requireNonNegative` is true, also rejects any negative intermediate value.
 */
export function evaluateExpr(
  node: ExprNode,
  assignment: Partial<Record<MathVar, number>>,
  requireNonNegative = false
): number | null {
  if (node.kind === 'num') {
    if (requireNonNegative && node.value < 0) return null;
    return node.value;
  }
  if (node.kind === 'var') {
    const val = assignment[node.name];
    if (val === undefined) return null;
    if (requireNonNegative && val < 0) return null;
    return val;
  }

  const l = evaluateExpr(node.left, assignment, requireNonNegative);
  if (l === null) return null;
  const r = evaluateExpr(node.right, assignment, requireNonNegative);
  if (r === null) return null;

  let res: number;
  switch (node.op) {
    case '+':
      res = l + r;
      break;
    case '-':
      res = l - r;
      break;
    case '*':
      res = l * r;
      break;
    case '/':
      if (r === 0 || l % r !== 0) return null;
      res = l / r;
      break;
  }
  if (!Number.isInteger(res)) return null;
  if (requireNonNegative && res < 0) return null;
  return res;
}

export function collectVars(node: ExprNode, out = new Set<MathVar>()): Set<MathVar> {
  if (node.kind === 'var') out.add(node.name);
  else if (node.kind === 'bin') {
    collectVars(node.left, out);
    collectVars(node.right, out);
  }
  return out;
}

function equationVars(eq: MathEquation): MathVar[] {
  const set = collectVars(eq.lhs);
  collectVars(eq.rhs, set);
  return Array.from(set);
}

export function checkEquation(
  eq: MathEquation,
  assignment: Partial<Record<MathVar, number>>,
  requireNonNegative = false
): boolean {
  const l = evaluateExpr(eq.lhs, assignment, requireNonNegative);
  const r = evaluateExpr(eq.rhs, assignment, requireNonNegative);
  return l !== null && r !== null && l === r;
}

/**
 * Independent verifier confirming EXACTLY ONE distinct integer assignment
 * in [1, 20]^n satisfies all equations.
 * Uses constraint-ordered backtracking with distinctness pruning.
 */
export function verifyUniqueSolution(
  equations: MathEquation[],
  vars: MathVar[]
): { unique: boolean; count: number; solution: Partial<Record<MathVar, number>> | null } {
  const eqVarLists = equations.map((eq) => equationVars(eq));

  // Order variables greedily to attach equations as early as possible for instant pruning
  const remaining = new Set<MathVar>(vars);
  const orderedVars: MathVar[] = [];
  const assigned = new Set<MathVar>();

  while (remaining.size > 0) {
    let bestVar: MathVar | null = null;
    let bestCompleted = -1;
    let bestTouch = -1;

    for (const candidate of remaining) {
      let completed = 0;
      let touch = 0;
      for (const vl of eqVarLists) {
        if (!vl.includes(candidate)) continue;
        touch++;
        if (vl.every((x) => x === candidate || assigned.has(x))) {
          completed++;
        }
      }
      if (completed > bestCompleted || (completed === bestCompleted && touch > bestTouch)) {
        bestVar = candidate;
        bestCompleted = completed;
        bestTouch = touch;
      }
    }

    const chosen = bestVar!;
    remaining.delete(chosen);
    assigned.add(chosen);
    orderedVars.push(chosen);
  }

  // Precompute which equations become fully decidable at each depth
  const eqAtDepth: MathEquation[][] = orderedVars.map(() => []);
  const placed = new Set<number>();
  const prefix = new Set<MathVar>();
  for (let d = 0; d < orderedVars.length; d++) {
    prefix.add(orderedVars[d]);
    for (let i = 0; i < equations.length; i++) {
      if (placed.has(i)) continue;
      if (eqVarLists[i].every((x) => prefix.has(x))) {
        eqAtDepth[d].push(equations[i]);
        placed.add(i);
      }
    }
  }

  const current: Partial<Record<MathVar, number>> = {};
  const used = new Uint8Array(MATH_MAX + 1);
  let count = 0;
  let firstSol: Partial<Record<MathVar, number>> | null = null;

  function dfs(depth: number): void {
    if (count > 1) return; // early stop once non-unique
    if (depth === orderedVars.length) {
      count++;
      if (count === 1) {
        firstSol = { ...current };
      }
      return;
    }

    const varName = orderedVars[depth];
    const checks = eqAtDepth[depth];

    for (let val = MATH_MIN; val <= MATH_MAX; val++) {
      if (used[val]) continue;
      current[varName] = val;

      let ok = true;
      for (let i = 0; i < checks.length; i++) {
        if (!checkEquation(checks[i], current, false)) {
          ok = false;
          break;
        }
      }

      if (ok) {
        used[val] = 1;
        dfs(depth + 1);
        used[val] = 0;
        if (count > 1) {
          delete current[varName];
          return;
        }
      }
    }
    delete current[varName];
  }

  dfs(0);
  return { unique: count === 1, count, solution: firstSol };
}

function allIntermediatesNonNegative(
  equations: MathEquation[],
  sol: Partial<Record<MathVar, number>>
): boolean {
  return equations.every((eq) => checkEquation(eq, sol, true));
}

function buildLow(rng: SeededRng): {
  vars: MathVar[];
  equations: MathEquation[];
  sol: Partial<Record<MathVar, number>>;
  steps: string[];
  hint: string;
} | null {
  const vars: MathVar[] = ['A', 'B'];
  const [A, B] = rng.sample(Array.from({ length: MATH_MAX }, (_, i) => i + 1), 2);
  const sol: Partial<Record<MathVar, number>> = { A, B };

  // Equation 1: direct anchor for A
  let eq1: MathEquation;
  let step1: string;
  const t1 = rng.int(0, 3);
  if (t1 === 0) {
    const k = rng.int(2, 12);
    eq1 = makeEquation(add(v('A'), num(k)), num(A + k));
    step1 = `From ${eq1.text}, subtract ${k} from both sides: A = ${A}.`;
  } else if (t1 === 1 && A > 3) {
    const k = rng.int(1, A - 1);
    eq1 = makeEquation(sub(v('A'), num(k)), num(A - k));
    step1 = `From ${eq1.text}, add ${k} to both sides: A = ${A}.`;
  } else if (t1 === 2 && A <= 10) {
    const c = rng.int(2, 4);
    eq1 = makeEquation(mul(num(c), v('A')), num(c * A));
    step1 = `From ${eq1.text}, divide both sides by ${c}: A = ${A}.`;
  } else if (A % 2 === 0 && A >= 4) {
    eq1 = makeEquation(div(v('A'), num(2)), num(A / 2));
    step1 = `From ${eq1.text}, multiply both sides by 2: A = ${A}.`;
  } else {
    const k = rng.int(3, 10);
    eq1 = makeEquation(add(v('A'), num(k)), num(A + k));
    step1 = `From ${eq1.text}, subtract ${k}: A = ${A}.`;
  }

  // Equation 2: relate B and A
  let eq2: MathEquation;
  let step2: string;
  const t2 = rng.int(0, 2);
  if (t2 === 0) {
    eq2 = makeEquation(add(v('A'), v('B')), num(A + B));
    step2 = `Substitute A = ${A} into ${eq2.text}: ${A} + B = ${A + B} → B = ${B}.`;
  } else if (t2 === 1 && B > A) {
    const d = B - A;
    eq2 = makeEquation(sub(v('B'), num(d)), v('A'));
    step2 = `Substitute A = ${A} into ${eq2.text}: B − ${d} = ${A} → B = ${B}.`;
  } else if (A > B) {
    const d = A - B;
    eq2 = makeEquation(sub(v('A'), v('B')), num(d));
    step2 = `Substitute A = ${A} into ${eq2.text}: ${A} − B = ${d} → B = ${B}.`;
  } else {
    const d = B - A;
    eq2 = makeEquation(sub(v('B'), v('A')), num(d));
    step2 = `Substitute A = ${A} into ${eq2.text}: B − ${A} = ${d} → B = ${B}.`;
  }

  const equations = rng.shuffle([eq1, eq2]);
  return {
    vars,
    equations,
    sol,
    steps: [step1, step2],
    hint: `Start with the single-variable equation to pin down A, then substitute into the other.`,
  };
}

function buildMedium(rng: SeededRng): {
  vars: MathVar[];
  equations: MathEquation[];
  sol: Partial<Record<MathVar, number>>;
  steps: string[];
  hint: string;
} | null {
  const vars: MathVar[] = ['A', 'B', 'C'];
  const template = rng.int(0, 2);

  if (template === 0) {
    // B = c * A, A + B = s, C - B = d (or B - C = d)
    const c = rng.pick([2, 3]);
    const A = rng.int(2, Math.floor(MATH_MAX / c));
    const B = c * A;
    const C = rng.int(MATH_MIN, MATH_MAX);
    if (B === C || A === C || A === B) return null;

    const eq1 = makeEquation(v('B'), mul(num(c), v('A')));
    const eq2 = makeEquation(add(v('A'), v('B')), num(A + B));
    const eq3 =
      C > B
        ? makeEquation(sub(v('C'), v('B')), num(C - B))
        : makeEquation(sub(v('B'), v('C')), num(B - C));

    return {
      vars,
      equations: rng.shuffle([eq1, eq2, eq3]),
      sol: { A, B, C },
      steps: [
        `Substitute ${eq1.text} into ${eq2.text}: A + ${c}A = ${A + B} → ${c + 1}A = ${A + B} → A = ${A}.`,
        `From ${eq1.text}: B = ${c} × ${A} = ${B}.`,
        `Substitute B = ${B} into ${eq3.text}: C = ${C}.`,
      ],
      hint: `Replace B in the sum equation using the multiplication relationship to solve for A first.`,
    };
  }

  if (template === 1) {
    // (A + B) / 2 = C, A = k (via anchor), B - A = d
    const [A, B] = rng.sample(Array.from({ length: MATH_MAX }, (_, i) => i + 1), 2);
    if ((A + B) % 2 !== 0) return null;
    const C = (A + B) / 2;
    if (C === A || C === B) return null;

    const m = rng.int(2, 4);
    const eq1 = makeEquation(mul(num(m), v('A')), num(m * A));
    const eq2 =
      B > A
        ? makeEquation(sub(v('B'), v('A')), num(B - A))
        : makeEquation(sub(v('A'), v('B')), num(A - B));
    const eq3 = makeEquation(div(add(v('A'), v('B')), num(2)), v('C'));

    return {
      vars,
      equations: rng.shuffle([eq1, eq2, eq3]),
      sol: { A, B, C },
      steps: [
        `From ${eq1.text}, divide by ${m}: A = ${A}.`,
        `Substitute A = ${A} into ${eq2.text}: B = ${B}.`,
        `Substitute A = ${A} and B = ${B} into ${eq3.text}: (${A} + ${B}) ÷ 2 = ${C}, so C = ${C}.`,
      ],
      hint: `Solve the multiplication equation for A, then find B, and finally evaluate the average for C.`,
    };
  }

  // Template 2: A + B = s, B + C = t, c * A = m
  const [A, B, C] = rng.sample(Array.from({ length: MATH_MAX }, (_, i) => i + 1), 3);
  const k = rng.int(2, 9);
  const eq1 = makeEquation(add(v('A'), num(k)), num(A + k));
  const eq2 = makeEquation(add(v('A'), v('B')), num(A + B));
  const eq3 = makeEquation(add(v('B'), v('C')), num(B + C));
  // Make it slightly richer by swapping anchor for A - C or 2*A - C when valid
  if (2 * A > C) {
    const eqAlt = makeEquation(sub(mul(num(2), v('A')), v('C')), num(2 * A - C));
    return {
      vars,
      equations: rng.shuffle([eqAlt, eq2, eq3]),
      sol: { A, B, C },
      steps: [
        `From ${eq2.text}, B = ${A + B} − A. Substitute into ${eq3.text}: (${A + B} − A) + C = ${B + C} → C − A = ${C - A}.`,
        `Combine with ${eqAlt.text}: 2A − C = ${2 * A - C}. Adding gives A = ${A}.`,
        `Substitute A = ${A} into ${eq2.text}: B = ${B}. Then from ${eq3.text}: C = ${C}.`,
      ],
      hint: `Eliminate B between the two sum equations to link A and C, then pair with the 2A − C equation.`,
    };
  }

  return {
    vars,
    equations: rng.shuffle([eq1, eq2, eq3]),
    sol: { A, B, C },
    steps: [
      `From ${eq1.text}: A = ${A}.`,
      `Substitute A = ${A} into ${eq2.text}: B = ${B}.`,
      `Substitute B = ${B} into ${eq3.text}: C = ${C}.`,
    ],
    hint: `Start with the anchor equation for A and cascade through the sums.`,
  };
}

function buildHigh(rng: SeededRng): {
  vars: MathVar[];
  equations: MathEquation[];
  sol: Partial<Record<MathVar, number>>;
  steps: string[];
  hint: string;
} | null {
  const template = rng.int(0, 2);

  if (template === 0) {
    // 4 vars: B = 2*A, 2*(A + B) = m, C = B + A (or 3*A + d), D + C = s -> check distinct
    const vars: MathVar[] = ['A', 'B', 'C', 'D'];
    const mult = rng.pick([2, 3]);
    const A = rng.int(2, Math.floor(MATH_MAX / mult));
    const B = mult * A;
    const d = rng.int(1, 7);
    const C = rng.chance(0.5) ? A + d : Math.min(MATH_MAX, B + rng.int(1, 4));
    const D = rng.int(MATH_MIN, MATH_MAX);
    if (new Set([A, B, C, D]).size !== 4) return null;

    const eq1 = makeEquation(mul(num(2), add(v('A'), v('B'))), num(2 * (A + B)));
    const eq2 = makeEquation(v('B'), mul(num(mult), v('A')));
    const eq3 =
      C > B
        ? makeEquation(sub(v('C'), v('B')), num(C - B))
        : C > A
          ? makeEquation(sub(v('C'), v('A')), num(C - A))
          : makeEquation(add(v('C'), v('A')), num(C + A));
    const eq4 =
      D + B > C
        ? makeEquation(sub(add(v('D'), v('B')), v('C')), num(D + B - C))
        : makeEquation(add(v('D'), v('C')), num(D + C));

    return {
      vars,
      equations: rng.shuffle([eq1, eq2, eq3, eq4]),
      sol: { A, B, C, D },
      steps: [
        `Divide ${eq1.text} by 2: A + B = ${A + B}.`,
        `Substitute ${eq2.text} into A + B = ${A + B}: ${mult + 1}A = ${A + B} → A = ${A}, then B = ${mult} × ${A} = ${B}.`,
        `Substitute into ${eq3.text}: C = ${C}.`,
        `Substitute B = ${B} and C = ${C} into ${eq4.text}: D = ${D}.`,
      ],
      hint: `Divide the parenthesized equation by 2 first, then substitute B in terms of A.`,
    };
  }

  if (template === 1) {
    // 4 vars: A + B = s1, B + C = s2, (A + C) / 2 = m, D = 2 * B - A (non-neg)
    const vars: MathVar[] = ['A', 'B', 'C', 'D'];
    const [A, B, C] = rng.sample(Array.from({ length: MATH_MAX }, (_, i) => i + 1), 3);
    if ((A + C) % 2 !== 0) return null;
    const D = 2 * B - A;
    if (D < MATH_MIN || D > MATH_MAX || D === A || D === B || D === C) return null;
    if (B + A <= C) return null;

    const eq1 = makeEquation(add(v('A'), v('B')), num(A + B));
    const eq2 = makeEquation(add(v('B'), v('C')), num(B + C));
    const eq3 = makeEquation(div(add(v('A'), v('C')), num(2)), num((A + C) / 2));
    const eq4 = makeEquation(add(v('D'), v('A')), mul(num(2), v('B')));

    return {
      vars,
      equations: rng.shuffle([eq1, eq2, eq3, eq4]),
      sol: { A, B, C, D },
      steps: [
        `Multiply ${eq3.text} by 2: A + C = ${A + C}.`,
        `Add ${eq1.text}, ${eq2.text}, and A + C = ${A + C}: 2(A + B + C) = ${2 * (A + B + C)} → A + B + C = ${A + B + C}.`,
        `Subtract each pair from the total: C = ${C}, A = ${A}, B = ${B}.`,
        `Substitute A = ${A} and B = ${B} into ${eq4.text}: D + ${A} = ${2 * B} → D = ${D}.`,
      ],
      hint: `Turn the average equation into A + C, then add all three pairwise sums to get 2(A + B + C).`,
    };
  }

  // Template 2: 3 vars with nested coefficients: 2*(A + B) - C = m, B = A + d, C = 2*A + e
  const vars: MathVar[] = ['A', 'B', 'C'];
  const A = rng.int(2, 10);
  const d1 = rng.int(1, 6);
  const B = A + d1;
  const C = rng.int(MATH_MIN, MATH_MAX);
  if (B > MATH_MAX || new Set([A, B, C]).size !== 3) return null;
  if (2 * (A + B) <= C) return null;
  const coeff = rng.pick([2, 3]);
  if (coeff * A < B) return null;

  const eq1 = makeEquation(sub(mul(num(2), add(v('A'), v('B'))), v('C')), num(2 * (A + B) - C));
  const eq2 = makeEquation(v('B'), add(v('A'), num(d1)));
  const eq3 = makeEquation(add(v('C'), v('A')), num(C + A));

  // Double-check linear independence in template 2: substituting B=A+d1, C=s-A => 2(2A+d1)-(s-A)=5A+2d1-s (coeff 5 != 0, always unique!)
  return {
    vars,
    equations: rng.shuffle([eq1, eq2, eq3]),
    sol: { A, B, C },
    steps: [
      `Express B and C in terms of A: from ${eq2.text}, B = A + ${d1}; from ${eq3.text}, C = ${C + A} − A.`,
      `Substitute into ${eq1.text}: 2(2A + ${d1}) − (${C + A} − A) = ${2 * (A + B) - C} → 5A = ${5 * A} → A = ${A}.`,
      `Back-substitute: B = ${A} + ${d1} = ${B}, and C = ${C + A} − ${A} = ${C}.`,
    ],
    hint: `Write both B and C in terms of A, then substitute into the parenthesized equation.`,
  };
}

export function generateMathEquations(options: GeneratorOptions): MathEquationsQuestion {
  const seed = normalizeSeed(options.seed);
  const rng = new SeededRng(seed);
  const { difficulty } = options;

  for (let attempt = 0; attempt < 400; attempt++) {
    const built =
      difficulty === 'low'
        ? buildLow(rng)
        : difficulty === 'medium'
          ? buildMedium(rng)
          : buildHigh(rng);

    if (!built) continue;

    // Enforce distinct integers strictly in [1, 20]
    const vals = built.vars.map((name) => built.sol[name]);
    if (vals.some((x) => x === undefined || !Number.isInteger(x) || x < MATH_MIN || x > MATH_MAX)) {
      continue;
    }
    if (new Set(vals).size !== built.vars.length) continue;

    // Enforce non-negative integer intermediates at every AST node
    if (!allIntermediatesNonNegative(built.equations, built.sol)) continue;

    // Independent uniqueness verifier across ALL distinct integer assignments in [1, 20]^n
    const verification = verifyUniqueSolution(built.equations, built.vars);
    if (!verification.unique || verification.count !== 1) continue;

    return {
      id: `math-${difficulty}-${seed}`,
      type: 'math-equations',
      seed,
      difficulty,
      variables: built.vars,
      equations: built.equations,
      solution: built.sol,
      hint: built.hint,
      explanationSteps: built.steps,
    };
  }

  throw new Error(`Failed to generate unique Math Equations system (seed=${seed}, difficulty=${difficulty})`);
}

export function scoreMathEquations(
  question: Pick<MathEquationsQuestion, 'variables' | 'solution'>,
  userValues: Partial<Record<MathVar, string | number>>
): boolean {
  return question.variables.every((name) => {
    const raw = userValues[name];
    if (raw === undefined || raw === '') return false;
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed === question.solution[name];
  });
}
