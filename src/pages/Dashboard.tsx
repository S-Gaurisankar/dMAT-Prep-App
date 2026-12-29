import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  Clock,
  Layers,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  Target,
  TrendingUp,
} from 'lucide-react';
import { PREP_CHECKLIST } from '../data/resources';
import { useExamStore, STAGE_LABELS, EXAM_STAGE_ORDER } from '../store/useExamStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { useVaultStore } from '../store/useVaultStore';
import {
  CORE_TARGET_SECONDS,
  computeUnofficialScaledScore,
  formatPercentage,
  formatSeconds,
} from '../utils/scoring';

export type AppRoute =
  | 'dashboard'
  | 'exam'
  | 'practice'
  | 'diagnostics'
  | 'mistakes'
  | 'vault'
  | 'settings';

interface Props {
  onNavigate: (route: AppRoute, payload?: { attemptId?: string }) => void;
}

export function Dashboard({ onNavigate }: Props) {
  const { session, prepareExam } = useExamStore();
  const { attempts, mistakes, bookmarks, practiceLogs } = useHistoryStore();
  const { checklist, customPacks } = useVaultStore();

  const latestAttempt = attempts[0] ?? null;

  // Compute Core pacing average across practice logs + latest exam
  const coreLogs = practiceLogs.filter((l) => l.module === 'core');
  const practiceCoreAvg =
    coreLogs.length > 0
      ? coreLogs.reduce((sum, l) => sum + l.timeSpentMs, 0) / 1000 / coreLogs.length
      : null;
  const displayCorePace = latestAttempt?.coreAvgSeconds ?? practiceCoreAvg;

  const doneCount = PREP_CHECKLIST.filter((c) => checklist[c.id]).length;
  const checklistPct = Math.round((doneCount / PREP_CHECKLIST.length) * 100);

  const startPreset = (preset: 'full' | 'quick') => {
    prepareExam(preset, customPacks);
    onNavigate('exam');
  };

  return (
    <div className="space-y-6">
      {/* Resume Active Exam Banner */}
      {session && session.status === 'active' && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-xs dark:border-amber-700/70 dark:bg-amber-950/35">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-100">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-950 dark:text-amber-100">
                Active Exam Session in Progress ({session.preset === 'full' ? 'Full Exam' : 'Quick Mock'})
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Currently in: <strong>{STAGE_LABELS[EXAM_STAGE_ORDER[session.currentStageIndex]]}</strong>.
                Timer keeps running against wall-clock time.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('exam')}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Resume Exam
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Hero Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800 dark:bg-sky-900/40 dark:text-sky-200">
              <ShieldAlert className="h-3.5 w-3.5" />
              100% Original · Offline-Capable · Strict Exam Realism
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              dMAT Prep Lab
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Master the Digital Master Test (<strong>Core Module + General Academic Module</strong>) for
              APS India and German Master’s admissions with mathematically verified procedural generators,
              split-pane academic passages, and a zero-rollover timed CBT simulator.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => startPreset('full')}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              <PlayCircle className="h-4 w-4" />
              Start Full Exam
            </button>
            <button
              type="button"
              onClick={() => startPreset('quick')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Clock className="h-4 w-4" />
              Quick Mock (~40m)
            </button>
          </div>
        </div>

        {/* Strict Mode Info Strip */}
        <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:grid-cols-3 dark:border-slate-800 dark:text-slate-400">
          <div>
            <strong className="text-slate-800 dark:text-slate-200">Core Difficulty Mix:</strong> 4 low → 10 medium → 6 high per 20-Q subtest (75s/Q).
          </div>
          <div>
            <strong className="text-slate-800 dark:text-slate-200">No Notes / No Calculator:</strong> Strict CBT mode omits scratchpads and cell-penciling.
          </div>
          <div>
            <strong className="text-slate-800 dark:text-slate-200">Local Persistence:</strong> All progress, attempts &amp; packs stay in browser <code className="font-mono">localStorage</code>.
          </div>
        </div>
      </section>

      {/* Metrics Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wide">Core Pacing</span>
            <Target className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {displayCorePace !== null ? formatSeconds(displayCorePace) : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Target: ≤ {CORE_TARGET_SECONDS}s / question
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wide">Latest Exam</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          {latestAttempt ? (
            <>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {computeUnofficialScaledScore(latestAttempt.totalCorrect, latestAttempt.totalQuestions)}{' '}
                <span className="text-sm font-normal text-slate-500">/ 200</span>
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  Unofficial Estimated Score
                </span>
                <span>
                  {latestAttempt.totalCorrect}/{latestAttempt.totalQuestions} (
                  {formatPercentage(latestAttempt.totalCorrect, latestAttempt.totalQuestions)})
                </span>
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-2xl font-bold text-slate-400">—</p>
              <p className="mt-1 text-xs text-slate-500">Complete a mock to see diagnostics</p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('mistakes')}
          className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-rose-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-rose-700"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wide">Mistake Bank</span>
            <RotateCcw className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {mistakes.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {bookmarks.length} bookmarked · Click to replay
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('vault')}
          className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-700"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wide">Prep Checklist</span>
            <CheckSquare className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {doneCount}/{PREP_CHECKLIST.length}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div className="h-full rounded-full bg-emerald-600" style={{ width: `${checklistPct}%` }} />
          </div>
        </button>
      </section>

      {/* Quick Launch Modules */}
      <section className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('practice')}
          className="group rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600"
        >
          <Layers className="h-6 w-6 text-sky-600 dark:text-sky-400" />
          <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
            Infinite Core Practice Lab
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Seedable drills for Figure Sequences, Mathematical Equations (keypad), and 5×5 Latin Squares with hints &amp; step-by-step proofs.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('diagnostics')}
          className="group rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600"
        >
          <TrendingUp className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-emerald-700 dark:text-slate-100 dark:group-hover:text-emerald-400">
            Analytics &amp; History
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review accuracy by subtest, Academic domain, skill tag, and pacing vs. the 75s Core target ({attempts.length} recorded exams).
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('vault')}
          className="group rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-600"
        >
          <BookOpen className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-amber-700 dark:text-slate-100 dark:group-hover:text-amber-400">
            Curated Resource Vault
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Verified external official links (d-mat.de, aps-india.de, testas.de) and free third-party guides — zero copyrighted PDFs hosted.
          </p>
        </button>
      </section>
    </div>
  );
}
