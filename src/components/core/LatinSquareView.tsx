import { CheckCircle2, XCircle } from 'lucide-react';
import type { LatinLetter, LatinSquareQuestion } from '../../engines/types';

interface Props {
  question: LatinSquareQuestion;
  selectedLetter: string | null;
  onSelect: (letter: LatinLetter) => void;
  showResult?: boolean;
  disabled?: boolean;
}

export function LatinSquareView({
  question,
  selectedLetter,
  onSelect,
  showResult = false,
  disabled = false,
}: Props) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[auto_1fr]">
      {/* 5x5 Grid */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>5×5 Latin Square</span>
          <span>Each letter A–E once per row &amp; column</span>
        </div>

        <div className="inline-block">
          {/* Column headers */}
          <div className="mb-1 grid grid-cols-[24px_repeat(5,56px)] gap-1 text-center text-[11px] font-semibold text-slate-400 sm:grid-cols-[24px_repeat(5,64px)]">
            <span />
            {[1, 2, 3, 4, 5].map((c) => (
              <span key={c}>C{c}</span>
            ))}
          </div>

          <div className="space-y-1">
            {question.puzzle.map((row, r) => (
              <div
                key={r}
                className="grid grid-cols-[24px_repeat(5,56px)] items-center gap-1 sm:grid-cols-[24px_repeat(5,64px)]"
              >
                <span className="text-center text-[11px] font-semibold text-slate-400">
                  R{r + 1}
                </span>
                {row.map((cell, c) => {
                  const isTarget = r === question.targetRow && c === question.targetCol;
                  return (
                    <div
                      key={c}
                      className={`flex h-14 w-14 items-center justify-center rounded-lg border-2 font-mono text-2xl font-bold transition sm:h-16 sm:w-16 ${
                        isTarget
                          ? 'border-red-600 bg-red-50 text-red-600 shadow-inner dark:border-red-500 dark:bg-red-950/40 dark:text-red-400'
                          : cell
                            ? 'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                            : 'border-dashed border-slate-300 bg-white text-slate-300 dark:border-slate-700 dark:bg-slate-950'
                      }`}
                      aria-label={
                        isTarget
                          ? `Target cell row ${r + 1} column ${c + 1}`
                          : `Row ${r + 1} column ${c + 1}: ${cell ?? 'empty'}`
                      }
                    >
                      {isTarget ? (showResult ? question.correctLetter : '?') : cell ?? ''}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Single Choice A–E */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Which letter MUST replace the red <span className="font-bold text-red-600 dark:text-red-400">?</span>?
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Target cell: <strong>Row {question.targetRow + 1}, Column {question.targetCol + 1}</strong>.
          Every puzzle has a unique logically forced letter with no guessing required.
        </p>

        <div className="mt-5 grid grid-cols-5 gap-2.5 sm:gap-3">
          {question.letters.map((letter) => {
            const isSelected = selectedLetter === letter;
            const isCorrect = question.correctLetter === letter;

            let cls =
              'border-slate-300 bg-slate-50 text-slate-900 hover:border-sky-500 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-400';
            if (showResult) {
              if (isCorrect) {
                cls =
                  'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/30 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300';
              } else if (isSelected && !isCorrect) {
                cls =
                  'border-rose-600 bg-rose-50 text-rose-800 ring-2 ring-rose-500/30 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-300';
              }
            } else if (isSelected) {
              cls =
                'border-sky-600 bg-sky-600 text-white shadow-sm dark:border-sky-500 dark:bg-sky-500';
            }

            return (
              <button
                key={letter}
                type="button"
                disabled={disabled}
                onClick={() => onSelect(letter)}
                aria-pressed={isSelected}
                className={`relative flex h-16 flex-col items-center justify-center rounded-xl border-2 font-mono text-2xl font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-default ${cls}`}
              >
                {letter}
                {showResult && isCorrect && (
                  <CheckCircle2 className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                )}
                {showResult && isSelected && !isCorrect && (
                  <XCircle className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
