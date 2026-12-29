import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Play,
  Target,
  XCircle,
} from 'lucide-react';
import { generateCoreQuestion } from '../engines';
import { BUILTIN_ACADEMIC_PASSAGES } from '../data/academicPassages';
import { useHistoryStore } from '../store/useHistoryStore';
import { useVaultStore } from '../store/useVaultStore';
import {
  CORE_TARGET_SECONDS,
  computeUnofficialScaledScore,
  formatPercentage,
  formatSeconds,
} from '../utils/scoring';
import type { ReplayTarget } from './PracticeLab';

interface Props {
  initialAttemptId?: string | null;
  onReplay: (target: ReplayTarget) => void;
}

export function Diagnostics({ initialAttemptId, onReplay }: Props) {
  const { attempts } = useHistoryStore();
  const { customPacks } = useVaultStore();

  const [selectedId, setSelectedId] = useState<string>(
    initialAttemptId ?? attempts[0]?.id ?? ''
  );
  const [filterWrong, setFilterWrong] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const activeAttempt =
    attempts.find((a) => a.id === selectedId) ?? attempts[0] ?? null;

  const passageQuestionMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of [...BUILTIN_ACADEMIC_PASSAGES, ...customPacks]) {
      for (const q of p.questions) {
        map.set(q.id, q.explanation);
      }
    }
    return map;
  }, [customPacks]);

  if (!activeAttempt) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <Target className="mx-auto h-10 w-10 text-slate-400" />
        <h1 className="mt-3 text-xl font-bold text-slate-900 dark:text-slate-100">
          No Completed Exams Yet
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Finish a Full Exam or Quick Mock to unlock blind-graded diagnostics, pacing vs. the 75s Core target, and step-by-step solutions.
        </p>
      </div>
    );
  }

  // Subtest / Domain breakdowns
  const groupStats = (keyFn: (item: (typeof activeAttempt.items)[number]) => string | undefined) => {
    const groups = new Map<string, { correct: number; total: number; timeMs: number }>();
    for (const item of activeAttempt.items) {
      const k = keyFn(item);
      if (!k) continue;
      const prev = groups.get(k) ?? { correct: 0, total: 0, timeMs: 0 };
      groups.set(k, {
        correct: prev.correct + (item.correct ? 1 : 0),
        total: prev.total + 1,
        timeMs: prev.timeMs + item.timeSpentMs,
      });
    }
    return Array.from(groups.entries());
  };

  const subtestBreakdown = groupStats((i) => i.subtestOrDomain);
  const diffBreakdown = groupStats((i) => i.difficulty);
  const skillBreakdown = groupStats((i) => i.skillTag);

  const visibleItems = filterWrong
    ? activeAttempt.items.filter((i) => !i.correct)
    : activeAttempt.items;

  const getExplanation = (item: (typeof activeAttempt.items)[number]): string[] => {
    if (item.module === 'academic') {
      return [passageQuestionMap.get(item.id) ?? 'Custom passage explanation unavailable.'];
    }
    if (item.coreSubtest && item.seed !== undefined) {
      const q = generateCoreQuestion(item.coreSubtest, item.difficulty, item.seed);
      return q.explanationSteps;
    }
    return [];
  };

  const scaledTotal = computeUnofficialScaledScore(
    activeAttempt.totalCorrect,
    activeAttempt.totalQuestions
  );
  const scaledCore = computeUnofficialScaledScore(
    activeAttempt.coreCorrect,
    activeAttempt.coreTotal
  );
  const scaledAcad = computeUnofficialScaledScore(
    activeAttempt.academicCorrect,
    activeAttempt.academicTotal
  );

  return (
    <div className="space-y-6">
      {/* Header + Attempt Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            Post-Test Diagnostics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {activeAttempt.preset === 'full' ? 'Full Exam' : 'Quick Mock'} · Completed{' '}
            {new Date(activeAttempt.completedAt).toLocaleString()}
          </p>
        </div>

        {attempts.length > 1 && (
          <select
            value={activeAttempt.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {attempts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.preset === 'full' ? 'Full Exam' : 'Quick Mock'} —{' '}
                {new Date(a.completedAt).toLocaleDateString()} ({a.totalCorrect}/{a.totalQuestions})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Score Cards with Unofficial Badge */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            label: 'Combined Score',
            raw: activeAttempt.totalCorrect,
            tot: activeAttempt.totalQuestions,
            scaled: scaledTotal,
            avg: null as number | null,
          },
          {
            label: 'Core Module',
            raw: activeAttempt.coreCorrect,
            tot: activeAttempt.coreTotal,
            scaled: scaledCore,
            avg: activeAttempt.coreAvgSeconds,
          },
          {
            label: 'General Academic Module',
            raw: activeAttempt.academicCorrect,
            tot: activeAttempt.academicTotal,
            scaled: scaledAcad,
            avg: activeAttempt.academicAvgSeconds,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {card.label}
              </span>
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                Unofficial Estimated Score
              </span>
            </div>
            <p className="mt-2 font-mono text-3xl font-extrabold text-slate-900 tabular-nums dark:text-slate-100">
              {card.scaled} <span className="text-base font-normal text-slate-400">/ 200</span>
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              Raw: <strong>{card.raw}/{card.tot}</strong> ({formatPercentage(card.raw, card.tot)})
            </p>
            {card.avg !== null && (
              <p
                className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold ${
                  card.label === 'Core Module' && card.avg > CORE_TARGET_SECONDS
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                Avg {formatSeconds(card.avg)} / Q
                {card.label === 'Core Module' && ` (target ≤ ${CORE_TARGET_SECONDS}s)`}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Breakdown Bars */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
            Accuracy &amp; Pacing by Subtest / Domain
          </h2>
          <div className="space-y-3">
            {subtestBreakdown.map(([name, stat]) => {
              const pct = Math.round((stat.correct / stat.total) * 100);
              const avgSec = stat.timeMs / 1000 / stat.total;
              return (
                <div key={name}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{name}</span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {stat.correct}/{stat.total} ({pct}%) · {formatSeconds(avgSec)}/Q
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 75 ? 'bg-emerald-600' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
              By Difficulty Tier
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {diffBreakdown.map(([diff, stat]) => (
                <div
                  key={diff}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-700 dark:bg-slate-800/60"
                >
                  <p className="text-xs font-bold uppercase text-slate-500">{diff}</p>
                  <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-slate-100">
                    {stat.correct}/{stat.total}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {formatPercentage(stat.correct, stat.total)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {skillBreakdown.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                Academic Skill Tags
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {skillBreakdown.map(([tag, stat]) => (
                  <div
                    key={tag}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
                  >
                    <span className="font-medium text-slate-700 dark:text-slate-300">{tag}</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      {stat.correct}/{stat.total}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Blind-Graded Question Review */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Item-by-Item Answer Reveal ({visibleItems.length})
          </h2>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={filterWrong}
              onChange={(e) => setFilterWrong(e.target.checked)}
              className="accent-rose-600"
            />
            Show missed / skipped only
          </label>
        </div>

        <div className="space-y-2">
          {visibleItems.map((item) => {
            const expanded = expandedId === item.id;
            const steps = expanded ? getExplanation(item) : [];
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    {item.correct ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {item.subtestOrDomain}{' '}
                        <span className="font-normal capitalize text-slate-500">
                          · {item.difficulty}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        You: <strong>{item.userAnswerSummary}</strong> · Correct:{' '}
                        <strong>{item.correctAnswerSummary}</strong> ·{' '}
                        {formatSeconds(item.timeSpentMs / 1000)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onReplay({
                          module: item.module,
                          coreSubtest: item.coreSubtest,
                          seed: item.seed,
                          difficulty: item.difficulty,
                          passageId: item.passageId,
                          questionId: item.id,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Play className="h-3 w-3" />
                      Replay
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : item.id)}
                      className="rounded-md p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
                      aria-label="Toggle solution"
                    >
                      {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-slate-200 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-700 dark:text-slate-300">
                    <ol className="list-decimal space-y-1 pl-5">
                      {steps.map((s, si) => (
                        <li key={si}>{s}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
