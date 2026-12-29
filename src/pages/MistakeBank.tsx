import { useState } from 'react';
import { Bookmark, Play, RotateCcw, Trash2 } from 'lucide-react';
import { useHistoryStore } from '../store/useHistoryStore';
import type { ReplayTarget } from './PracticeLab';

interface Props {
  onReplay: (target: ReplayTarget) => void;
}

export function MistakeBank({ onReplay }: Props) {
  const { mistakes, bookmarks, removeMistake, toggleBookmark } = useHistoryStore();
  const [tab, setTab] = useState<'mistakes' | 'bookmarks'>('mistakes');
  const [moduleFilter, setModuleFilter] = useState<'all' | 'core' | 'academic'>('all');

  const filteredMistakes = mistakes.filter(
    (m) => moduleFilter === 'all' || m.module === moduleFilter
  );
  const filteredBookmarks = bookmarks.filter(
    (b) => moduleFilter === 'all' || b.module === moduleFilter
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
          Mistake Bank &amp; Replay Queue
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Re-solve missed, skipped, or bookmarked items deterministically. Solving a replayed mistake correctly removes it automatically.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setTab('mistakes')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold sm:text-sm ${
                tab === 'mistakes'
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              Mistakes ({mistakes.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('bookmarks')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold sm:text-sm ${
                tab === 'bookmarks'
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Bookmark className="h-4 w-4" />
              Bookmarks ({bookmarks.length})
            </button>
          </div>

          <div className="flex gap-1.5">
            {(['all', 'core', 'academic'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModuleFilter(m)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${
                  moduleFilter === m
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {tab === 'mistakes' ? (
        filteredMistakes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
            No mistakes queued. Complete practice drills or a timed mock to populate your replay queue.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredMistakes.map((item) => (
              <div
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {item.label}
                    </span>
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                      {item.reason}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.module}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Missed {item.attempts}× · Added {new Date(item.addedAt).toLocaleDateString()}
                    {item.seed !== undefined ? ` · seed ${item.seed}` : ''}
                  </p>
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
                        questionId: item.questionId,
                        mistakeKey: item.key,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Replay
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMistake(item.key)}
                    aria-label="Remove mistake"
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredBookmarks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          No bookmarked questions yet. Use the bookmark icon in Practice Lab to save favorite puzzles.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredBookmarks.map((b) => (
            <div
              key={b.key}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{b.label}</p>
                <p className="text-xs text-slate-500">
                  Saved {new Date(b.addedAt).toLocaleDateString()}
                  {b.seed !== undefined ? ` · seed ${b.seed}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onReplay({
                      module: b.module,
                      coreSubtest: b.coreSubtest,
                      seed: b.seed,
                      difficulty: b.difficulty,
                      passageId: b.passageId,
                      questionId: b.questionId,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  <Play className="h-3.5 w-3.5" />
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(b)}
                  aria-label="Remove bookmark"
                  className="rounded-lg border border-slate-200 p-2 text-amber-600 hover:bg-amber-50 dark:border-slate-700 dark:hover:bg-amber-950/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
