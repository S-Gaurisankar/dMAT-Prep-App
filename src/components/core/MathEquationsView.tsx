import { useState } from 'react';
import { Delete, RotateCcw } from 'lucide-react';
import type { MathEquationsQuestion, MathVar } from '../../engines/types';

interface Props {
  question: MathEquationsQuestion;
  values: Partial<Record<MathVar, string>>;
  onChange: (values: Partial<Record<MathVar, string>>) => void;
  showResult?: boolean;
  disabled?: boolean;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export function MathEquationsView({
  question,
  values,
  onChange,
  showResult = false,
  disabled = false,
}: Props) {
  const [activeVar, setActiveVar] = useState<MathVar>(question.variables[0]);

  const safeActiveVar = question.variables.includes(activeVar) ? activeVar : question.variables[0];

  const updateVar = (variable: MathVar, nextRaw: string) => {
    if (disabled) return;
    const digitsOnly = nextRaw.replace(/\D/g, '').slice(0, 2);
    onChange({
      ...values,
      [variable]: digitsOnly,
    });
  };

  const handleDigit = (digit: string) => {
    if (disabled) return;
    const cur = values[safeActiveVar] ?? '';
    if (cur.length >= 2) return;
    updateVar(safeActiveVar, cur + digit);
  };

  const handleBackspace = () => {
    if (disabled) return;
    const cur = values[safeActiveVar] ?? '';
    updateVar(safeActiveVar, cur.slice(0, -1));
  };

  const handleClear = () => {
    if (disabled) return;
    updateVar(safeActiveVar, '');
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_0.9fr]">
      {/* Equations + Variable Inputs */}
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-3 text-sm font-medium text-slate-600 dark:text-slate-300">
            Each letter represents a <strong>distinct integer from 1 to 20</strong>. Solve for every
            variable mentally and enter its value below.
          </p>
          <div className="space-y-3">
            {question.equations.map((eq, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-lg font-semibold tracking-wide text-slate-900 tabular-nums dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-sans font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                  {i + 1}
                </span>
                <span>{eq.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Variable Entry Boxes */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
            Your Values (1–20)
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {question.variables.map((vName) => {
              const raw = values[vName] ?? '';
              const isSelected = safeActiveVar === vName && !disabled;
              const isCorrect = Number(raw) === question.solution[vName] && raw !== '';

              let boxStyle = 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-950';
              if (showResult) {
                boxStyle = isCorrect
                  ? 'border-emerald-600 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/30'
                  : 'border-rose-600 bg-rose-50 dark:border-rose-500 dark:bg-rose-950/30';
              } else if (isSelected) {
                boxStyle = 'border-sky-600 bg-sky-50/40 ring-2 ring-sky-500/25 dark:border-sky-400 dark:bg-sky-950/30';
              }

              return (
                <label
                  key={vName}
                  onClick={() => setActiveVar(vName)}
                  className={`flex cursor-pointer flex-col gap-1.5 rounded-xl border-2 p-3 transition ${boxStyle}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      {vName} =
                    </span>
                    {showResult && (
                      <span
                        className={`text-xs font-semibold ${isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}
                      >
                        {isCorrect ? '✓' : `Ans: ${question.solution[vName]}`}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={disabled}
                    value={raw}
                    placeholder="?"
                    aria-label={`Value for variable ${vName}`}
                    onFocus={() => setActiveVar(vName)}
                    onChange={(e) => updateVar(vName, e.target.value)}
                    className="w-full bg-transparent text-center font-mono text-2xl font-bold text-slate-900 outline-none placeholder:text-slate-300 tabular-nums dark:text-slate-100 dark:placeholder:text-slate-600"
                  />
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* On-Screen Numeric Keypad */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Numeric Keypad
          </span>
          <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-800 dark:bg-sky-900/50 dark:text-sky-200">
            Editing: {safeActiveVar}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {KEYPAD_KEYS.map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={disabled}
              onClick={() => handleDigit(digit)}
              className={`flex h-12 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 font-mono text-lg font-bold text-slate-900 transition hover:bg-slate-100 active:scale-[0.98] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 ${
                digit === '0' ? 'col-start-2' : ''
              }`}
            >
              {digit}
            </button>
          ))}
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={disabled}
            onClick={handleBackspace}
            className="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Delete className="h-4 w-4" />
            Backspace
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={handleClear}
            className="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 text-sm font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-50 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-900/50"
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </button>
        </div>

        <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
          Matches the real dMAT interface. Click any variable box to switch focus.
        </p>
      </div>
    </div>
  );
}
