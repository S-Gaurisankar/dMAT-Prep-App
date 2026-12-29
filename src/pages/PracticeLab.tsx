import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  FileJson,
  Lightbulb,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import {
  generateCoreQuestion,
  scoreFigureSequence,
  scoreMathEquations,
} from '../engines';
import type { CoreSubtestType, Difficulty, LatinLetter, MathVar } from '../engines/types';
import { BUILTIN_ACADEMIC_PASSAGES } from '../data/academicPassages';
import { useHistoryStore } from '../store/useHistoryStore';
import { useVaultStore } from '../store/useVaultStore';
import { CORE_TARGET_SECONDS, formatSeconds } from '../utils/scoring';
import { FigureSequenceView } from '../components/core/FigureSequenceView';
import { MathEquationsView } from '../components/core/MathEquationsView';
import { LatinSquareView } from '../components/core/LatinSquareView';
import { SplitPaneReader } from '../components/academic/SplitPaneReader';
import { PackImporterModal } from '../components/academic/PackImporterModal';

type PracticeTab = CoreSubtestType | 'academic';

export interface ReplayTarget {
  module: 'core' | 'academic';
  coreSubtest?: CoreSubtestType;
  seed?: number;
  difficulty?: Difficulty;
  passageId?: string;
  questionId?: string;
  mistakeKey?: string;
}

interface Props {
  initialReplay?: ReplayTarget | null;
  onClearReplay?: () => void;
}

export function PracticeLab({ initialReplay, onClearReplay }: Props) {
  const { customPacks } = useVaultStore();
  const { recordPracticeItem, addMistake, removeMistake, toggleBookmark, bookmarks } =
    useHistoryStore();

  const allPassages = useMemo(
    () => [...BUILTIN_ACADEMIC_PASSAGES, ...customPacks],
    [customPacks]
  );

  const [tab, setTab] = useState<PracticeTab>(
    initialReplay?.module === 'academic'
      ? 'academic'
      : initialReplay?.coreSubtest ?? 'figure-sequences'
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(initialReplay?.difficulty ?? 'medium');
  const [seed, setSeed] = useState<string>(
    initialReplay?.seed !== undefined ? String(initialReplay.seed) : String(Math.floor(Math.random() * 90000) + 10000)
  );
  const [activePassageId, setActivePassageId] = useState<string>(
    initialReplay?.passageId ?? BUILTIN_ACADEMIC_PASSAGES[0].id
  );
  const [acadQIdx, setAcadQIdx] = useState<number>(0);
  const [activeMistakeKey, setActiveMistakeKey] = useState<string | null>(
    initialReplay?.mistakeKey ?? null
  );

  // Answers
  const [m5, setM5] = useState<number | null>(null);
  const [m6, setM6] = useState<number | null>(null);
  const [mathValues, setMathValues] = useState<Partial<Record<MathVar, string>>>({});
  const [latinChoice, setLatinChoice] = useState<LatinLetter | null>(null);
  const [acadChoice, setAcadChoice] = useState<number | null>(null);

  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [elapsedMs, setElapsedMs] = useState(0);
  const [importerOpen, setImporterOpen] = useState(false);

  // Sync replay target if passed
  useEffect(() => {
    if (!initialReplay) return;
    if (initialReplay.module === 'academic' && initialReplay.passageId) {
      setTab('academic');
      setActivePassageId(initialReplay.passageId);
      const p = allPassages.find((x) => x.id === initialReplay.passageId);
      if (p && initialReplay.questionId) {
        const idx = p.questions.findIndex((q) => q.id === initialReplay.questionId);
        if (idx >= 0) setAcadQIdx(idx);
      }
    } else if (initialReplay.coreSubtest) {
      setTab(initialReplay.coreSubtest);
      if (initialReplay.difficulty) setDifficulty(initialReplay.difficulty);
      if (initialReplay.seed !== undefined) setSeed(String(initialReplay.seed));
    }
    setActiveMistakeKey(initialReplay.mistakeKey ?? null);
    resetAttempt();
    onClearReplay?.();
  }, [initialReplay, allPassages, onClearReplay]);

  // Elapsed timer while unanswered
  useEffect(() => {
    if (submitted) return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 250);
    return () => window.clearInterval(id);
  }, [submitted, startedAt]);

  const resetAttempt = () => {
    setM5(null);
    setM6(null);
    setMathValues({});
    setLatinChoice(null);
    setAcadChoice(null);
    setShowHint(false);
    setSubmitted(false);
    setIsCorrect(false);
    setStartedAt(Date.now());
    setElapsedMs(0);
  };

  const nextRandomQuestion = () => {
    setActiveMistakeKey(null);
    if (tab === 'academic') {
      const p = allPassages.find((x) => x.id === activePassageId) ?? allPassages[0];
      setAcadQIdx((prev) => (prev + 1) % p.questions.length);
    } else {
      setSeed(String(Math.floor(Math.random() * 900000) + 100000));
    }
    resetAttempt();
  };

  const coreQuestion = useMemo(() => {
    if (tab === 'academic') return null;
    return generateCoreQuestion(tab, difficulty, seed || '1');
  }, [tab, difficulty, seed]);

  const currentPassage = useMemo(
    () => allPassages.find((p) => p.id === activePassageId) ?? allPassages[0],
    [allPassages, activePassageId]
  );
  const currentAcadQ =
    currentPassage.questions[Math.min(acadQIdx, currentPassage.questions.length - 1)];

  const itemBookmarkKey =
    tab === 'academic'
      ? `acad:${currentPassage.id}:${currentAcadQ.id}`
      : `core:${tab}:${difficulty}:${coreQuestion?.seed}`;
  const bookmarked = bookmarks.some((b) => b.key === itemBookmarkKey);

  const handleSubmit = () => {
    const spent = Date.now() - startedAt;
    setElapsedMs(spent);
    let ok = false;

    if (tab === 'academic') {
      ok = acadChoice === currentAcadQ.correctIndex;
      recordPracticeItem({
        id: `prac-${Date.now()}`,
        timestamp: Date.now(),
        module: 'academic',
        subtestOrDomain: currentPassage.domain,
        difficulty: currentAcadQ.difficulty,
        correct: ok,
        timeSpentMs: spent,
      });
      if (ok && activeMistakeKey) {
        removeMistake(activeMistakeKey);
      } else if (!ok) {
        addMistake({
          key: itemBookmarkKey,
          module: 'academic',
          passageId: currentPassage.id,
          questionId: currentAcadQ.id,
          difficulty: currentAcadQ.difficulty,
          label: `${currentPassage.domain} · ${currentAcadQ.id}`,
          reason: acadChoice === null ? 'skipped' : 'wrong',
        });
      }
    } else if (coreQuestion) {
      if (coreQuestion.type === 'figure-sequences') {
        ok = scoreFigureSequence(coreQuestion, m5, m6);
      } else if (coreQuestion.type === 'math-equations') {
        ok = scoreMathEquations(coreQuestion, mathValues);
      } else {
        ok = latinChoice === coreQuestion.correctLetter;
      }
      recordPracticeItem({
        id: `prac-${Date.now()}`,
        timestamp: Date.now(),
        module: 'core',
        subtestOrDomain:
          tab === 'figure-sequences'
            ? 'Figure Sequences'
            : tab === 'math-equations'
              ? 'Mathematical Equations'
              : 'Latin Squares',
        difficulty,
        correct: ok,
        timeSpentMs: spent,
      });
      if (ok && activeMistakeKey) {
        removeMistake(activeMistakeKey);
      } else if (!ok) {
        const subLabel =
          tab === 'figure-sequences'
            ? 'Figure Sequences'
            : tab === 'math-equations'
              ? 'Mathematical Equations'
              : 'Latin Squares';
        addMistake({
          key: itemBookmarkKey,
          module: 'core',
          coreSubtest: tab,
          seed: coreQuestion.seed,
          difficulty,
          label: `${subLabel} (${difficulty})`,
          reason: 'wrong',
        });
      }
    }

    setIsCorrect(ok);
    setSubmitted(true);
  };

  const canSubmit =
    tab === 'academic'
      ? acadChoice !== null
      : tab === 'figure-sequences'
        ? m5 !== null && m6 !== null
        : tab === 'latin-squares'
          ? latinChoice !== null
          : coreQuestion?.type === 'math-equations'
            ? coreQuestion.variables.every((v) => (mathValues[v] ?? '').trim() !== '')
            : false;

  const elapsedSec = elapsedMs / 1000;
  const paceColor =
    tab !== 'academic' && elapsedSec > CORE_TARGET_SECONDS
      ? 'text-rose-600 dark:text-rose-400'
      : 'text-slate-700 dark:text-slate-200';

  return (
    <div className="space-y-5">
      {/* Controls Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['figure-sequences', 'Figure Sequences'],
                ['math-equations', 'Math Equations'],
                ['latin-squares', 'Latin Squares'],
                ['academic', 'General Academic'],
              ] as Array<[PracticeTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  setActiveMistakeKey(null);
                  resetAttempt();
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  tab === key
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className={`inline-flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums ${paceColor}`}>
              <Clock className="h-4 w-4" />
              {formatSeconds(elapsedSec)}
              {tab !== 'academic' && (
                <span className="font-sans text-[11px] font-normal text-slate-400">
                  / {CORE_TARGET_SECONDS}s
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  key: itemBookmarkKey,
                  module: tab === 'academic' ? 'academic' : 'core',
                  coreSubtest: tab === 'academic' ? undefined : tab,
                  seed: coreQuestion?.seed,
                  passageId: tab === 'academic' ? currentPassage.id : undefined,
                  questionId: tab === 'academic' ? currentAcadQ.id : undefined,
                  difficulty: tab === 'academic' ? currentAcadQ.difficulty : difficulty,
                  label:
                    tab === 'academic'
                      ? `${currentPassage.domain} · ${currentAcadQ.id}`
                      : `${tab} (${difficulty})`,
                })
              }
              aria-label="Bookmark item"
              className={`rounded-lg border p-2 transition ${
                bookmarked
                  ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                  : 'border-slate-300 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        {/* Sub-controls */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          {tab !== 'academic' ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-500">Difficulty:</span>
                {(['low', 'medium', 'high'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setDifficulty(d);
                      resetAttempt();
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${
                      difficulty === d
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-1.5 text-xs text-slate-500">
                Seed:
                <input
                  type="text"
                  value={seed}
                  onChange={(e) => {
                    setSeed(e.target.value);
                    resetAttempt();
                  }}
                  className="w-28 rounded-md border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />
              </label>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={currentPassage.id}
                onChange={(e) => {
                  setActivePassageId(e.target.value);
                  setAcadQIdx(0);
                  resetAttempt();
                }}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {allPassages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.domain}: {p.title} ({p.questions.length} Qs)
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1">
                {currentPassage.questions.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setAcadQIdx(i);
                      resetAttempt();
                    }}
                    className={`h-7 w-7 rounded-md font-mono text-xs font-semibold ${
                      i === acadQIdx
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setImporterOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FileJson className="h-3.5 w-3.5 text-sky-600" />
                Import JSON Pack
              </button>
            </div>
          )}

          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Mental-only practice (no scratchpad/calc) · Hints optional
          </span>
        </div>
      </div>

      {/* Question Renderer */}
      {tab === 'academic' ? (
        <SplitPaneReader
          passage={currentPassage}
          question={currentAcadQ}
          selectedOption={acadChoice}
          onSelect={(opt) => !submitted && setAcadChoice(opt)}
          showResult={submitted}
          disabled={submitted}
          questionLabel={`Question ${acadQIdx + 1} of ${currentPassage.questions.length}`}
        />
      ) : coreQuestion?.type === 'figure-sequences' ? (
        <FigureSequenceView
          question={coreQuestion}
          selectedM5={m5}
          selectedM6={m6}
          onSelectM5={(v) => !submitted && setM5(v)}
          onSelectM6={(v) => !submitted && setM6(v)}
          showResult={submitted}
          disabled={submitted}
        />
      ) : coreQuestion?.type === 'math-equations' ? (
        <MathEquationsView
          question={coreQuestion}
          values={mathValues}
          onChange={setMathValues}
          showResult={submitted}
          disabled={submitted}
        />
      ) : coreQuestion?.type === 'latin-squares' ? (
        <LatinSquareView
          question={coreQuestion}
          selectedLetter={latinChoice}
          onSelect={(l) => !submitted && setLatinChoice(l)}
          showResult={submitted}
          disabled={submitted}
        />
      ) : null}

      {/* Hint Box */}
      {!submitted && showHint && tab !== 'academic' && coreQuestion && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-200">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{coreQuestion.hint}</span>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5">
          {!submitted && tab !== 'academic' && (
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <Lightbulb className="h-4 w-4" />
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {!submitted ? (
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:opacity-40"
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={nextRandomQuestion}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              <RefreshCw className="h-4 w-4" />
              {tab === 'academic' ? 'Next Question' : 'Generate Next Puzzle'}
            </button>
          )}
        </div>
      </div>

      {/* Post-Submit Walkthrough */}
      {submitted && (
        <div
          className={`rounded-2xl border p-5 ${
            isCorrect
              ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
              : 'border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/30'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {isCorrect ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
            )}
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isCorrect ? 'Correct!' : 'Not quite — added to Mistake Bank'}
            </h3>
            <span className="ml-auto font-mono text-xs font-semibold text-slate-600 tabular-nums dark:text-slate-300">
              Solved in {formatSeconds(elapsedSec)}
            </span>
          </div>

          <div className="mt-3 space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
            {tab === 'academic' ? (
              <p>{currentAcadQ.explanation}</p>
            ) : (
              <ol className="list-decimal space-y-1.5 pl-5">
                {coreQuestion?.explanationSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}

      <PackImporterModal open={importerOpen} onClose={() => setImporterOpen(false)} />
    </div>
  );
}
