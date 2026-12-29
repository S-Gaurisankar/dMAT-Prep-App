import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import type { FigureSequenceQuestion } from '../../engines/types';
import { FigureMatrixSvg } from './FigureMatrixSvg';

interface Props {
  question: FigureSequenceQuestion;
  selectedM5: number | null;
  selectedM6: number | null;
  onSelectM5: (idx: 0 | 1 | 2) => void;
  onSelectM6: (idx: 0 | 1 | 2) => void;
  /** Only true in Practice Mode after submitting — never true in Strict Exam Mode. */
  showResult?: boolean;
  disabled?: boolean;
}

export function FigureSequenceView({
  question,
  selectedM5,
  selectedM6,
  onSelectM5,
  onSelectM6,
  showResult = false,
  disabled = false,
}: Props) {
  const renderOptionRow = (
    title: string,
    options: FigureSequenceQuestion['optionsM5'],
    selected: number | null,
    correctIdx: number,
    onSelect: (idx: 0 | 1 | 2) => void
  ) => (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {selected !== null ? `Selected: Option ${selected + 1}` : 'Select 1 option'}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {options.map((matrix, idx) => {
          const i = idx as 0 | 1 | 2;
          const isSelected = selected === i;
          const isCorrect = correctIdx === i;

          let ringClass =
            'border-slate-200 bg-slate-50/70 hover:border-sky-400 hover:bg-sky-50/40 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-sky-500';
          if (showResult) {
            if (isCorrect) {
              ringClass =
                'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/30 dark:border-emerald-500 dark:bg-emerald-950/30';
            } else if (isSelected && !isCorrect) {
              ringClass =
                'border-rose-600 bg-rose-50/70 ring-2 ring-rose-500/30 dark:border-rose-500 dark:bg-rose-950/30';
            }
          } else if (isSelected) {
            ringClass =
              'border-sky-600 bg-sky-50 ring-2 ring-sky-500/30 dark:border-sky-400 dark:bg-sky-950/40';
          }

          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(i)}
              aria-pressed={isSelected}
              className={`group flex flex-col items-center gap-2 rounded-xl border-2 p-2.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-default sm:p-3 ${ringClass}`}
            >
              <div className="flex w-full items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Option {i + 1}</span>
                {showResult && isCorrect && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                )}
                {showResult && isSelected && !isCorrect && (
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                )}
              </div>
              <FigureMatrixSvg
                matrix={matrix}
                size={128}
                label={`${title} option ${i + 1}`}
                className="h-auto w-full max-w-[140px]"
              />
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Horizontal sequence M1 -> M4 */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Identify the rules governing each symbol across Matrices 1–4, then pick both{' '}
            <strong>Matrix 5</strong> and <strong>Matrix 6</strong>.
          </p>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            Both must match to score
          </span>
        </div>

        <div className="grid grid-cols-2 items-center gap-3 md:flex md:flex-nowrap md:justify-between md:gap-2">
          {question.promptMatrices.map((matrix, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div className="flex w-full flex-col items-center gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Matrix {idx + 1}
                </span>
                <FigureMatrixSvg
                  matrix={matrix}
                  size={150}
                  label={`Prompt Matrix ${idx + 1}`}
                  className="h-auto w-full max-w-[155px]"
                />
              </div>
              {idx < 3 && (
                <ArrowRight className="mt-5 hidden h-5 w-5 shrink-0 text-slate-400 md:block" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Choice Rows: M5 and M6 */}
      <div className="grid gap-4 lg:grid-cols-2">
        {renderOptionRow(
          'Next Matrix (Matrix 5)',
          question.optionsM5,
          selectedM5,
          question.correctM5Index,
          onSelectM5
        )}
        {renderOptionRow(
          'Matrix After That (Matrix 6)',
          question.optionsM6,
          selectedM6,
          question.correctM6Index,
          onSelectM6
        )}
      </div>
    </div>
  );
}
