import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Flag,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { generateCoreQuestion } from '../engines';
import { BUILTIN_ACADEMIC_PASSAGES } from '../data/academicPassages';
import type { AcademicPassage } from '../data/academicSchema';
import {
  EXAM_STAGE_ORDER,
  STAGE_LABELS,
  gradeExamSession,
  useExamStore,
} from '../store/useExamStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { useVaultStore } from '../store/useVaultStore';
import { formatTimer } from '../utils/scoring';
import { FigureSequenceView } from '../components/core/FigureSequenceView';
import { MathEquationsView } from '../components/core/MathEquationsView';
import { LatinSquareView } from '../components/core/LatinSquareView';
import { SplitPaneReader } from '../components/academic/SplitPaneReader';

interface Props {
  onComplete: (attemptId: string) => void;
  onExit: () => void;
}

export function ExamSimulator({ onComplete, onExit }: Props) {
  const {
    session,
    prepareExam,
    startExamFromBriefing,
    setAnswer,
    toggleFlag,
    navigateQuestion,
    submitCurrentStage,
    reconcileClock,
    markArchived,
    abandonExam,
  } = useExamStore();

  const recordExamAttempt = useHistoryStore((s) => s.recordExamAttempt);
  const customPacks = useVaultStore((s) => s.customPacks);

  const [rulesAck, setRulesAck] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  // Tick timer every 500ms & auto-submit/lock at 00:00
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      reconcileClock(t);
    }, 500);
    return () => window.clearInterval(id);
  }, [reconcileClock]);

  // Once session completes, archive once into history and redirect to Diagnostics
  useEffect(() => {
    if (!session || session.status !== 'completed') return;
    if (!session.archivedToHistory) {
      const graded = gradeExamSession(session, customPacks);
      recordExamAttempt({
        id: session.sessionId,
        completedAt: session.completedAt ?? Date.now(),
        preset: session.preset,
        coreCorrect: graded.coreCorrect,
        coreTotal: graded.coreTotal,
        academicCorrect: graded.academicCorrect,
        academicTotal: graded.academicTotal,
        totalCorrect: graded.totalCorrect,
        totalQuestions: graded.totalQuestions,
        coreAvgSeconds: graded.coreAvgSeconds,
        academicAvgSeconds: graded.academicAvgSeconds,
        items: graded.itemResults,
      });
      markArchived();
    }
    onComplete(session.sessionId);
  }, [session, customPacks, recordExamAttempt, markArchived, onComplete]);

  const passageMap = useMemo(() => {
    const map = new Map<string, AcademicPassage>();
    for (const p of [...BUILTIN_ACADEMIC_PASSAGES, ...customPacks]) {
      map.set(p.id, p);
    }
    return map;
  }, [customPacks]);

  // No session -> quick launcher
  if (!session || session.status === 'idle') {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <ShieldCheck className="mx-auto h-10 w-10 text-sky-600" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100">
          Strict dMAT Exam Simulator
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Choose a preset to enter the pre-exam briefing screen.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => prepareExam('full', customPacks)}
            className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            Full Exam (60 Core + 52 Academic)
          </button>
          <button
            type="button"
            onClick={() => prepareExam('quick', customPacks)}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            Quick Mock (15 Core + 2 Passages)
          </button>
        </div>
      </div>
    );
  }

  // Briefing screen
  if (session.status === 'briefing') {
    const isFull = session.preset === 'full';
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5 text-sky-700 dark:text-sky-400">
          <ShieldCheck className="h-6 w-6" />
          <span className="text-xs font-bold uppercase tracking-wider">Strict CBT Briefing</span>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-slate-100">
          {isFull ? 'Full Timed dMAT Exam Simulation' : 'Quick Timed dMAT Mock'}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          This simulator faithfully replicates the official computer-based test environment and rules.
        </p>

        <div className="mt-5 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/50">
          {EXAM_STAGE_ORDER.map((stage) => {
            const st = session.stages[stage];
            const count =
              stage === 'break'
                ? 'Optional (skippable)'
                : stage === 'academic'
                  ? `${session.academicItems.length} MCQs (${session.academicPassageIds.length} passages)`
                  : `${session.coreItems[stage].length} questions`;
            return (
              <div key={stage} className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {STAGE_LABELS[stage]}
                </span>
                <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                  {count} · {formatTimer(st.durationMs)}
                </span>
              </div>
            );
          })}
        </div>

        <ul className="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>No notes or calculators:</strong> Digital scratchpads, calculators, and cell-penciling widgets are intentionally disabled. Put away pen and paper for realistic practice.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>
              <strong>Zero rollover &amp; permanent locks:</strong> Unused time never carries over. Once you submit a subtest or hit 00:00, it auto-submits and locks permanently.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>Blind grading &amp; no negative marking:</strong> Answers and explanations are hidden until the final diagnostic screen. Unanswered items score 0.
            </span>
          </li>
        </ul>

        <label className="mt-6 flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <input
            type="checkbox"
            checked={rulesAck}
            onChange={(e) => setRulesAck(e.target.checked)}
            className="h-4 w-4 accent-sky-600"
          />
          I understand the strict no-notes, no-rollover, and locked-subtest exam rules.
        </label>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              abandonExam();
              onExit();
            }}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!rulesAck}
            onClick={() => startExamFromBriefing(Date.now())}
            className="rounded-xl bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Begin Subtest 1
          </button>
        </div>
      </div>
    );
  }

  // Active exam session
  const currentStage = EXAM_STAGE_ORDER[session.currentStageIndex];
  const st = session.stages[currentStage];
  const remainingMs = st.deadlineMs !== null ? Math.max(0, st.deadlineMs - now) : st.durationMs;
  const timerUrgent = remainingMs <= 60_000;
  const timerWarn = !timerUrgent && remainingMs <= 3 * 60_000;

  // Break screen
  if (currentStage === 'break') {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <Coffee className="mx-auto h-10 w-10 text-amber-600" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100">
          Scheduled Break (Core Module Locked)
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          All three Core subtests are submitted and permanently locked. Remaining break time does{' '}
          <strong>not</strong> transfer to the General Academic Module.
        </p>
        <div className="my-6 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-3 font-mono text-4xl font-bold text-slate-900 tabular-nums dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
          <Clock className="h-7 w-7 text-amber-600" />
          {formatTimer(remainingMs)}
        </div>
        <div>
          <button
            type="button"
            onClick={() => submitCurrentStage(Date.now())}
            className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-700"
          >
            Skip Break &amp; Start General Academic Module
          </button>
        </div>
      </div>
    );
  }

  const totalItems =
    currentStage === 'academic'
      ? session.academicItems.length
      : session.coreItems[currentStage].length;
  const idx = st.currentIndex;

  const isAnswered = (i: number): boolean => {
    const id =
      currentStage === 'academic'
        ? session.academicItems[i].id
        : session.coreItems[currentStage][i].id;
    const ans = st.answers[id];
    if (!ans) return false;
    if (ans.kind === 'figure') return ans.m5 !== null && ans.m6 !== null;
    if (ans.kind === 'math') return Object.values(ans.values).some((v) => v && v.trim() !== '');
    if (ans.kind === 'latin') return ans.letter !== null;
    return ans.optionIndex !== null;
  };

  const currentItemId =
    currentStage === 'academic'
      ? session.academicItems[idx].id
      : session.coreItems[currentStage][idx].id;

  const isFlagged = Boolean(st.flags[currentItemId]);

  const answeredCount = Array.from({ length: totalItems }, (_, i) => isAnswered(i)).filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Strict CBT Header Bar */}
      <div className="sticky top-0 z-20 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-xs backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {EXAM_STAGE_ORDER.map((stage, sIdx) => {
              const locked = session.stages[stage].status === 'locked';
              const active = sIdx === session.currentStageIndex;
              return (
                <span
                  key={stage}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    active
                      ? 'bg-sky-600 text-white'
                      : locked
                        ? 'bg-slate-200 text-slate-500 line-through dark:bg-slate-800 dark:text-slate-500'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400'
                  }`}
                >
                  {locked && <Lock className="h-3 w-3" />}
                  {stage === 'figure-sequences'
                    ? 'Core 1'
                    : stage === 'math-equations'
                      ? 'Core 2'
                      : stage === 'latin-squares'
                        ? 'Core 3'
                        : stage === 'break'
                          ? 'Break'
                          : 'Academic'}
                </span>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400">
              {answeredCount}/{totalItems} answered
            </span>
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-base font-bold tabular-nums ${
                timerUrgent
                  ? 'animate-pulse border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  : timerWarn
                    ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                    : 'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
              }`}
              aria-live="polite"
            >
              <Clock className="h-4 w-4" />
              {formatTimer(remainingMs)}
            </div>
            <button
              type="button"
              onClick={() => setConfirmSubmit(true)}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-rose-600 dark:hover:bg-rose-500"
            >
              Submit Subtest
            </button>
          </div>
        </div>

        {/* Subtest Title + Item Meta */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs dark:border-slate-800">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {STAGE_LABELS[currentStage]} · Question {idx + 1} of {totalItems}
          </span>
          <div className="flex items-center gap-3">
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Strict Mode · No Notes / No Calc
            </span>
            <button
              type="button"
              onClick={() => toggleFlag(currentStage, currentItemId)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold transition ${
                isFlagged
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              {isFlagged ? 'Flagged' : 'Flag'}
            </button>
          </div>
        </div>
      </div>

      {/* Active Question View (Strict Mode: showResult=false, no hints, no scratchpad) */}
      {currentStage !== 'academic' ? (
        (() => {
          const ref = session.coreItems[currentStage][idx];
          const q = generateCoreQuestion(ref.subtest, ref.difficulty, ref.seed);
          const ans = st.answers[ref.id];

          if (q.type === 'figure-sequences') {
            const m5 = ans?.kind === 'figure' ? ans.m5 : null;
            const m6 = ans?.kind === 'figure' ? ans.m6 : null;
            return (
              <FigureSequenceView
                question={q}
                selectedM5={m5}
                selectedM6={m6}
                onSelectM5={(v) => setAnswer(currentStage, ref.id, { kind: 'figure', m5: v, m6 })}
                onSelectM6={(v) => setAnswer(currentStage, ref.id, { kind: 'figure', m5, m6: v })}
              />
            );
          }

          if (q.type === 'math-equations') {
            const values = ans?.kind === 'math' ? ans.values : {};
            return (
              <MathEquationsView
                question={q}
                values={values}
                onChange={(next) => setAnswer(currentStage, ref.id, { kind: 'math', values: next })}
              />
            );
          }

          const letter = ans?.kind === 'latin' ? ans.letter : null;
          return (
            <LatinSquareView
              question={q}
              selectedLetter={letter}
              onSelect={(l) => setAnswer(currentStage, ref.id, { kind: 'latin', letter: l })}
            />
          );
        })()
      ) : (
        (() => {
          const ref = session.academicItems[idx];
          const passage = passageMap.get(ref.passageId);
          const question = passage?.questions.find((q) => q.id === ref.id);
          if (!passage || !question) {
            return (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
                Missing academic passage ({ref.passageId}). If this was a custom pack, please re-import it.
              </div>
            );
          }
          const ans = st.answers[ref.id];
          const sel = ans?.kind === 'academic' ? ans.optionIndex : null;
          return (
            <SplitPaneReader
              passage={passage}
              question={question}
              selectedOption={sel}
              questionLabel={`Academic Q${idx + 1} / ${totalItems}`}
              onSelect={(opt) =>
                setAnswer('academic', ref.id, { kind: 'academic', optionIndex: opt })
              }
            />
          );
        })()
      )}

      {/* Question Navigator + Prev/Next */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => navigateQuestion(currentStage, idx - 1, Date.now())}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <button
            type="button"
            onClick={() => setConfirmAbandon(true)}
            className="text-xs font-medium text-slate-400 hover:text-rose-600"
          >
            Abandon Exam
          </button>

          {idx < totalItems - 1 ? (
            <button
              type="button"
              onClick={() => navigateQuestion(currentStage, idx + 1, Date.now())}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSubmit(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-rose-600"
            >
              Submit Subtest
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {Array.from({ length: totalItems }, (_, i) => {
            const id =
              currentStage === 'academic'
                ? session.academicItems[i].id
                : session.coreItems[currentStage][i].id;
            const answered = isAnswered(i);
            const flagged = Boolean(st.flags[id]);
            const active = i === idx;

            return (
              <button
                key={i}
                type="button"
                onClick={() => navigateQuestion(currentStage, i, Date.now())}
                className={`relative h-8 w-8 rounded-md font-mono text-xs font-semibold transition ${
                  active
                    ? 'bg-sky-600 text-white ring-2 ring-sky-500/40'
                    : answered
                      ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {i + 1}
                {flagged && (
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-500 ring-1 ring-white dark:ring-slate-900" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {confirmSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Lock &amp; Submit {STAGE_LABELS[currentStage]}?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              You have answered <strong>{answeredCount}</strong> of <strong>{totalItems}</strong>{' '}
              questions. Remaining time (<strong>{formatTimer(remainingMs)}</strong>) will be{' '}
              <strong>discarded</strong> and you will not be able to return to this subtest.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Keep Working
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSubmit(false);
                  submitCurrentStage(Date.now());
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Submit &amp; Lock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Abandon Confirmation Modal */}
      {confirmAbandon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Abandon Active Exam?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Your current session will be cleared without saving to history.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmAbandon(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmAbandon(false);
                  abandonExam();
                  onExit();
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Abandon
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
