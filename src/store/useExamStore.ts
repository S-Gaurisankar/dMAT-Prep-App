import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  FULL_EXAM_DIFFICULTY_SEQUENCE,
  QUICK_MOCK_DIFFICULTY_SEQUENCE,
  deriveSeed,
  generateCoreQuestion,
  normalizeSeed,
  scoreFigureSequence,
  scoreMathEquations,
} from '../engines';
import type { CoreSubtestType, Difficulty, MathVar } from '../engines/types';
import type { AcademicPassage } from '../data/academicSchema';
import { BUILTIN_ACADEMIC_PASSAGES } from '../data/academicPassages';

export type ExamPreset = 'full' | 'quick';

export type ExamStage =
  | 'figure-sequences'
  | 'math-equations'
  | 'latin-squares'
  | 'break'
  | 'academic';

export const EXAM_STAGE_ORDER: readonly ExamStage[] = [
  'figure-sequences',
  'math-equations',
  'latin-squares',
  'break',
  'academic',
];

export const STAGE_LABELS: Record<ExamStage, string> = {
  'figure-sequences': 'Core 1 · Figure Sequences',
  'math-equations': 'Core 2 · Mathematical Equations',
  'latin-squares': 'Core 3 · Latin Squares',
  break: 'Optional Break',
  academic: 'General Academic Module',
};

export type ExamStatus = 'idle' | 'briefing' | 'active' | 'completed';

export interface CoreItemRef {
  id: string;
  subtest: CoreSubtestType;
  difficulty: Difficulty;
  seed: number;
}

export interface AcademicItemRef {
  id: string; // question.id
  passageId: string;
  domain: string;
  difficulty: Difficulty;
  skillTag: 'rule-extraction' | 'quantitative-model' | 'graph-table' | 'causal-logic';
  correctIndex: 0 | 1 | 2 | 3;
}

export type ExamAnswer =
  | { kind: 'figure'; m5: number | null; m6: number | null }
  | { kind: 'math'; values: Partial<Record<MathVar, string>> }
  | { kind: 'latin'; letter: string | null }
  | { kind: 'academic'; optionIndex: number | null };

export interface StageState {
  stage: ExamStage;
  status: 'pending' | 'active' | 'locked';
  durationMs: number;
  deadlineMs: number | null;
  startedAt: number | null;
  submittedAt: number | null;
  currentIndex: number;
  answers: Record<string, ExamAnswer>;
  flags: Record<string, boolean>;
  timeSpentMs: Record<string, number>;
  lastVisitAt: number | null;
}

export interface ExamSession {
  sessionId: string;
  preset: ExamPreset;
  baseSeed: number;
  status: ExamStatus;
  currentStageIndex: number;
  stages: Record<ExamStage, StageState>;
  coreItems: Record<CoreSubtestType, CoreItemRef[]>;
  academicPassageIds: string[];
  academicItems: AcademicItemRef[];
  createdAt: number;
  completedAt: number | null;
  /** Ensures completed session is only recorded into history once. */
  archivedToHistory: boolean;
}

function makePresetConfig(preset: ExamPreset, availablePassages: AcademicPassage[]) {
  if (preset === 'full') {
    const coreDiffs = FULL_EXAM_DIFFICULTY_SEQUENCE;
    const passages = availablePassages.slice(0, Math.max(8, availablePassages.length));
    return {
      coreDiffs,
      coreDurationMs: 25 * 60 * 1000, // 25:00 for 20 Qs = 75s/Q
      breakDurationMs: 30 * 60 * 1000, // optional up to 30:00
      academicDurationMs: 90 * 60 * 1000, // 90:00
      passages,
    };
  }
  return {
    coreDiffs: QUICK_MOCK_DIFFICULTY_SEQUENCE,
    coreDurationMs: Math.round(5 * 75 * 1000), // 6:15 for 5 Qs = 75s/Q
    breakDurationMs: 5 * 60 * 1000,
    academicDurationMs: 22 * 60 * 1000,
    passages: availablePassages.slice(0, 2),
  };
}

function createEmptyStage(stage: ExamStage, durationMs: number): StageState {
  return {
    stage,
    status: 'pending',
    durationMs,
    deadlineMs: null,
    startedAt: null,
    submittedAt: null,
    currentIndex: 0,
    answers: {},
    flags: {},
    timeSpentMs: {},
    lastVisitAt: null,
  };
}

function activeItemId(session: ExamSession, stage: ExamStage, index: number): string | null {
  if (stage === 'break') return null;
  if (stage === 'academic') return session.academicItems[index]?.id ?? null;
  return session.coreItems[stage]?.[index]?.id ?? null;
}

function flushElapsed(stageState: StageState, itemId: string | null, now: number): StageState {
  if (!itemId || !stageState.lastVisitAt || stageState.status !== 'active') {
    return { ...stageState, lastVisitAt: stageState.status === 'active' ? now : null };
  }
  const delta = Math.max(0, Math.min(now - stageState.lastVisitAt, 15 * 60 * 1000));
  return {
    ...stageState,
    timeSpentMs: {
      ...stageState.timeSpentMs,
      [itemId]: (stageState.timeSpentMs[itemId] ?? 0) + delta,
    },
    lastVisitAt: now,
  };
}

interface ExamStore {
  session: ExamSession | null;
  prepareExam: (preset: ExamPreset, extraPassages?: AcademicPassage[], seed?: number | string) => void;
  startExamFromBriefing: (now?: number) => void;
  setAnswer: (stage: ExamStage, itemId: string, answer: ExamAnswer) => void;
  toggleFlag: (stage: ExamStage, itemId: string) => void;
  navigateQuestion: (stage: ExamStage, index: number, now?: number) => void;
  /** Permanently locks the current subtest (no rollover, no back nav) and activates the next. */
  submitCurrentStage: (now?: number) => void;
  /** Checks wall-clock deadline and auto-submits/locks if expired (refresh/crash resilience). */
  reconcileClock: (now?: number) => void;
  markArchived: () => void;
  abandonExam: () => void;
}

export const useExamStore = create<ExamStore>()(
  persist(
    (set, get) => ({
      session: null,

      prepareExam: (preset, extraPassages = [], seed) => {
        const baseSeed = normalizeSeed(seed ?? `${Date.now()}-${Math.random()}`);
        const allPassages = [...BUILTIN_ACADEMIC_PASSAGES, ...extraPassages];
        const cfg = makePresetConfig(preset, allPassages);
        const now = Date.now();

        const buildRefs = (subtest: CoreSubtestType): CoreItemRef[] =>
          cfg.coreDiffs.map((difficulty, idx) => {
            const qSeed = deriveSeed(baseSeed, `${subtest}:${idx}:${difficulty}`);
            return {
              id: `${subtest}-${idx}-${qSeed}`,
              subtest,
              difficulty,
              seed: qSeed,
            };
          });

        const academicItems: AcademicItemRef[] = cfg.passages.flatMap((p) =>
          p.questions.map((q) => ({
            id: q.id,
            passageId: p.id,
            domain: p.domain,
            difficulty: q.difficulty,
            skillTag: q.skillTag,
            correctIndex: q.correctIndex,
          }))
        );

        const session: ExamSession = {
          sessionId: `exam-${now}-${baseSeed}`,
          preset,
          baseSeed,
          status: 'briefing',
          currentStageIndex: 0,
          stages: {
            'figure-sequences': createEmptyStage('figure-sequences', cfg.coreDurationMs),
            'math-equations': createEmptyStage('math-equations', cfg.coreDurationMs),
            'latin-squares': createEmptyStage('latin-squares', cfg.coreDurationMs),
            break: createEmptyStage('break', cfg.breakDurationMs),
            academic: createEmptyStage('academic', cfg.academicDurationMs),
          },
          coreItems: {
            'figure-sequences': buildRefs('figure-sequences'),
            'math-equations': buildRefs('math-equations'),
            'latin-squares': buildRefs('latin-squares'),
          },
          academicPassageIds: cfg.passages.map((p) => p.id),
          academicItems,
          createdAt: now,
          completedAt: null,
          archivedToHistory: false,
        };

        set({ session });
      },

      startExamFromBriefing: (now = Date.now()) => {
        const s = get().session;
        if (!s || s.status !== 'briefing') return;
        const firstStage = EXAM_STAGE_ORDER[0];
        const st = s.stages[firstStage];
        set({
          session: {
            ...s,
            status: 'active',
            currentStageIndex: 0,
            stages: {
              ...s.stages,
              [firstStage]: {
                ...st,
                status: 'active',
                startedAt: now,
                deadlineMs: now + st.durationMs, // strictly fresh timer
                lastVisitAt: now,
              },
            },
          },
        });
      },

      setAnswer: (stage, itemId, answer) => {
        const s = get().session;
        if (!s || s.status !== 'active') return;
        const st = s.stages[stage];
        if (st.status !== 'active') return; // locked subtests are immutable
        set({
          session: {
            ...s,
            stages: {
              ...s.stages,
              [stage]: {
                ...st,
                answers: {
                  ...st.answers,
                  [itemId]: answer,
                },
              },
            },
          },
        });
      },

      toggleFlag: (stage, itemId) => {
        const s = get().session;
        if (!s || s.status !== 'active') return;
        const st = s.stages[stage];
        if (st.status !== 'active') return;
        set({
          session: {
            ...s,
            stages: {
              ...s.stages,
              [stage]: {
                ...st,
                flags: {
                  ...st.flags,
                  [itemId]: !st.flags[itemId],
                },
              },
            },
          },
        });
      },

      navigateQuestion: (stage, index, now = Date.now()) => {
        const s = get().session;
        if (!s || s.status !== 'active') return;
        const st = s.stages[stage];
        if (st.status !== 'active') return;

        const maxLen =
          stage === 'academic'
            ? s.academicItems.length
            : stage === 'break'
              ? 0
              : s.coreItems[stage].length;
        if (index < 0 || index >= maxLen || index === st.currentIndex) return;

        const prevItemId = activeItemId(s, stage, st.currentIndex);
        const flushed = flushElapsed(st, prevItemId, now);

        set({
          session: {
            ...s,
            stages: {
              ...s.stages,
              [stage]: {
                ...flushed,
                currentIndex: index,
                lastVisitAt: now,
              },
            },
          },
        });
      },

      submitCurrentStage: (now = Date.now()) => {
        const s = get().session;
        if (!s || s.status !== 'active') return;

        const currentStage = EXAM_STAGE_ORDER[s.currentStageIndex];
        const st = s.stages[currentStage];
        if (st.status === 'locked') return;

        const curItemId = activeItemId(s, currentStage, st.currentIndex);
        const flushed = flushElapsed(st, curItemId, Math.min(now, st.deadlineMs ?? now));

        // Lock current stage permanently — unused time is strictly discarded (NO rollover)
        const lockedCurrent: StageState = {
          ...flushed,
          status: 'locked',
          submittedAt: now,
          lastVisitAt: null,
        };

        const nextIdx = s.currentStageIndex + 1;
        if (nextIdx >= EXAM_STAGE_ORDER.length) {
          set({
            session: {
              ...s,
              status: 'completed',
              completedAt: now,
              stages: {
                ...s.stages,
                [currentStage]: lockedCurrent,
              },
            },
          });
          return;
        }

        const nextStage = EXAM_STAGE_ORDER[nextIdx];
        const nextSt = s.stages[nextStage];
        set({
          session: {
            ...s,
            currentStageIndex: nextIdx,
            stages: {
              ...s.stages,
              [currentStage]: lockedCurrent,
              [nextStage]: {
                ...nextSt,
                status: 'active',
                startedAt: now,
                deadlineMs: now + nextSt.durationMs, // strictly zero rollover from previous subtest
                lastVisitAt: now,
              },
            },
          },
        });
      },

      reconcileClock: (now = Date.now()) => {
        const s = get().session;
        if (!s || s.status !== 'active') return;
        const currentStage = EXAM_STAGE_ORDER[s.currentStageIndex];
        const st = s.stages[currentStage];
        if (st.status === 'active' && st.deadlineMs !== null && now >= st.deadlineMs) {
          get().submitCurrentStage(now);
        }
      },

      markArchived: () => {
        const s = get().session;
        if (!s || s.archivedToHistory) return;
        set({ session: { ...s, archivedToHistory: true } });
      },

      abandonExam: () => set({ session: null }),
    }),
    {
      name: 'dmat-exam-session-v1',
      version: 1,
    }
  )
);

/** Evaluates a completed exam session strictly after completion (blind grading). */
export function gradeExamSession(session: ExamSession, customPassages: AcademicPassage[] = []) {
  const passageMap = new Map<string, AcademicPassage>();
  for (const p of [...BUILTIN_ACADEMIC_PASSAGES, ...customPassages]) {
    passageMap.set(p.id, p);
  }

  const coreSubtests: CoreSubtestType[] = ['figure-sequences', 'math-equations', 'latin-squares'];

  const itemResults: Array<{
    id: string;
    module: 'core' | 'academic';
    subtestOrDomain: string;
    coreSubtest?: CoreSubtestType;
    passageId?: string;
    seed?: number;
    difficulty: Difficulty;
    skillTag?: string;
    correct: boolean;
    answered: boolean;
    timeSpentMs: number;
    userAnswerSummary: string;
    correctAnswerSummary: string;
  }> = [];

  for (const subtest of coreSubtests) {
    const st = session.stages[subtest];
    for (const ref of session.coreItems[subtest]) {
      const q = generateCoreQuestion(subtest, ref.difficulty, ref.seed);
      const ans = st.answers[ref.id];
      const timeSpentMs = st.timeSpentMs[ref.id] ?? 0;

      if (q.type === 'figure-sequences') {
        const m5 = ans?.kind === 'figure' ? ans.m5 : null;
        const m6 = ans?.kind === 'figure' ? ans.m6 : null;
        const answered = m5 !== null || m6 !== null;
        const correct = scoreFigureSequence(q, m5, m6);
        itemResults.push({
          id: ref.id,
          module: 'core',
          subtestOrDomain: 'Figure Sequences',
          coreSubtest: subtest,
          seed: ref.seed,
          difficulty: ref.difficulty,
          correct,
          answered,
          timeSpentMs,
          userAnswerSummary: `M5: ${m5 !== null ? `Opt ${m5 + 1}` : '—'}, M6: ${m6 !== null ? `Opt ${m6 + 1}` : '—'}`,
          correctAnswerSummary: `M5: Opt ${q.correctM5Index + 1}, M6: Opt ${q.correctM6Index + 1}`,
        });
      } else if (q.type === 'math-equations') {
        const values = ans?.kind === 'math' ? ans.values : {};
        const answered = q.variables.some((v) => (values[v] ?? '').trim() !== '');
        const correct = scoreMathEquations(q, values);
        itemResults.push({
          id: ref.id,
          module: 'core',
          subtestOrDomain: 'Mathematical Equations',
          coreSubtest: subtest,
          seed: ref.seed,
          difficulty: ref.difficulty,
          correct,
          answered,
          timeSpentMs,
          userAnswerSummary: q.variables.map((v) => `${v}=${values[v] || '—'}`).join(', '),
          correctAnswerSummary: q.variables.map((v) => `${v}=${q.solution[v]}`).join(', '),
        });
      } else {
        const letter = ans?.kind === 'latin' ? ans.letter : null;
        const answered = letter !== null;
        const correct = letter === q.correctLetter;
        itemResults.push({
          id: ref.id,
          module: 'core',
          subtestOrDomain: 'Latin Squares',
          coreSubtest: subtest,
          seed: ref.seed,
          difficulty: ref.difficulty,
          correct,
          answered,
          timeSpentMs,
          userAnswerSummary: letter ?? '—',
          correctAnswerSummary: q.correctLetter,
        });
      }
    }
  }

  const acadSt = session.stages.academic;
  for (const ref of session.academicItems) {
    const ans = acadSt.answers[ref.id];
    const optIdx = ans?.kind === 'academic' ? ans.optionIndex : null;
    const answered = optIdx !== null;
    const correct = optIdx === ref.correctIndex;
    const timeSpentMs = acadSt.timeSpentMs[ref.id] ?? 0;
    const letter = ['A', 'B', 'C', 'D'];

    itemResults.push({
      id: ref.id,
      module: 'academic',
      subtestOrDomain: ref.domain,
      passageId: ref.passageId,
      difficulty: ref.difficulty,
      skillTag: ref.skillTag,
      correct,
      answered,
      timeSpentMs,
      userAnswerSummary: optIdx !== null ? letter[optIdx] : '—',
      correctAnswerSummary: letter[ref.correctIndex],
    });
  }

  const coreResults = itemResults.filter((r) => r.module === 'core');
  const academicResults = itemResults.filter((r) => r.module === 'academic');

  const coreCorrect = coreResults.filter((r) => r.correct).length;
  const academicCorrect = academicResults.filter((r) => r.correct).length;
  const totalCorrect = coreCorrect + academicCorrect;

  return {
    itemResults,
    coreCorrect,
    coreTotal: coreResults.length,
    academicCorrect,
    academicTotal: academicResults.length,
    totalCorrect,
    totalQuestions: itemResults.length,
    coreAvgSeconds:
      coreResults.length > 0
        ? coreResults.reduce((s, r) => s + r.timeSpentMs, 0) / 1000 / coreResults.length
        : 0,
    academicAvgSeconds:
      academicResults.length > 0
        ? academicResults.reduce((s, r) => s + r.timeSpentMs, 0) / 1000 / academicResults.length
        : 0,
  };
}
