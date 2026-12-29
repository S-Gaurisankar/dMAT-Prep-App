import { CheckCircle2, XCircle } from 'lucide-react';
import type { AcademicPassage, AcademicQuestion } from '../../data/academicSchema';
import { MarkdownPassage } from './MarkdownPassage';

interface Props {
  passage: AcademicPassage;
  question: AcademicQuestion;
  selectedOption: number | null;
  onSelect: (optionIndex: 0 | 1 | 2 | 3) => void;
  showResult?: boolean;
  disabled?: boolean;
  questionLabel?: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function SplitPaneReader({
  passage,
  question,
  selectedOption,
  onSelect,
  showResult = false,
  disabled = false,
  questionLabel,
}: Props) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.95fr]">
      {/* Left Pane: Academic Passage + Inline SVG */}
      <article className="thin-scroll max-h-[70vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 dark:bg-sky-900/40 dark:text-sky-200">
              {passage.domain}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ~{passage.estimatedMinutes} min read
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{passage.title}</h2>
        </div>

        <MarkdownPassage markdown={passage.bodyMarkdown} visualSvg={passage.visualSvg} />
      </article>

      {/* Right Pane: Single MCQ */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {questionLabel ?? 'Question'}
          </span>
          {showResult && (
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {question.skillTag}
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {question.difficulty}
              </span>
            </div>
          )}
        </div>

        <p className="mb-5 text-base font-medium leading-snug text-slate-900 dark:text-slate-100">
          {question.prompt}
        </p>

        <div className="space-y-2.5">
          {question.options.map((opt, idx) => {
            const i = idx as 0 | 1 | 2 | 3;
            const isSelected = selectedOption === i;
            const isCorrect = question.correctIndex === i;

            let cls =
              'border-slate-200 bg-slate-50/70 hover:border-sky-400 hover:bg-sky-50/40 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-sky-500';
            if (showResult) {
              if (isCorrect) {
                cls =
                  'border-emerald-600 bg-emerald-50/80 ring-1 ring-emerald-500/30 dark:border-emerald-500 dark:bg-emerald-950/30';
              } else if (isSelected && !isCorrect) {
                cls =
                  'border-rose-600 bg-rose-50/80 ring-1 ring-rose-500/30 dark:border-rose-500 dark:bg-rose-950/30';
              }
            } else if (isSelected) {
              cls =
                'border-sky-600 bg-sky-50 ring-1 ring-sky-500/30 dark:border-sky-400 dark:bg-sky-950/40';
            }

            return (
              <button
                key={i}
                type="button"
                disabled={disabled}
                onClick={() => onSelect(i)}
                aria-pressed={isSelected}
                className={`flex w-full items-start gap-3 rounded-xl border-2 p-3.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-default ${cls}`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isSelected && !showResult
                      ? 'bg-sky-600 text-white'
                      : 'bg-white text-slate-700 ring-1 ring-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-600'
                  }`}
                >
                  {OPTION_LETTERS[i]}
                </span>
                <span className="flex-1 pt-0.5 text-sm leading-snug text-slate-800 dark:text-slate-200">
                  {opt}
                </span>
                {showResult && isCorrect && (
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
                {showResult && isSelected && !isCorrect && (
                  <XCircle className="mt-1 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
