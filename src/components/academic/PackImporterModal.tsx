import { useState } from 'react';
import { AlertCircle, CheckCircle2, FileJson, Trash2, Upload, X } from 'lucide-react';
import { validateAcademicPack, type AcademicPassage } from '../../data/academicSchema';
import { useVaultStore } from '../../store/useVaultStore';

interface Props {
  open: boolean;
  onClose: () => void;
}

const SAMPLE_SNIPPET = `{
  "id": "custom-sample-1",
  "domain": "Engineering",
  "title": "Sample Custom Passage",
  "estimatedMinutes": 5,
  "bodyMarkdown": "A resistor obeys Ohm's law: $V = I R$.",
  "questions": [
    {
      "id": "custom-sample-q1",
      "prompt": "If I = 2 A and R = 6 Ω, what is V?",
      "options": ["3 V", "8 V", "12 V", "24 V"],
      "correctIndex": 2,
      "difficulty": "low",
      "explanation": "V = I × R = 2 × 6 = 12 V.",
      "skillTag": "quantitative-model"
    }
  ]
}`;

export function PackImporterModal({ open, onClose }: Props) {
  const { customPacks, addCustomPassages, removeCustomPassage } = useVaultStore();
  const [rawText, setRawText] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [preview, setPreview] = useState<AcademicPassage[] | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!open) return null;

  const validateText = (text: string) => {
    setStatusMsg(null);
    if (!text.trim()) {
      setErrors(['Paste JSON or upload a .json file first.']);
      setPreview(null);
      return;
    }
    try {
      const parsed = JSON.parse(text);
      const res = validateAcademicPack(parsed);
      if (!res.valid) {
        setErrors(res.errors);
        setPreview(null);
      } else {
        setErrors([]);
        setPreview(res.passages);
      }
    } catch {
      setErrors(['Invalid JSON syntax. Please check commas, quotes, and brackets.']);
      setPreview(null);
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawText(text);
    validateText(text);
  };

  const handleImport = () => {
    if (!preview || preview.length === 0) return;
    addCustomPassages(preview);
    setStatusMsg(`Imported ${preview.length} passage(s) locally. Inline SVGs were sanitized.`);
    setPreview(null);
    setRawText('');
    setErrors([]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <FileJson className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Custom Academic JSON Pack Importer
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close importer"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-5">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Upload className="h-4 w-4" />
              Upload .json file
              <input type="file" accept=".json,application/json" onChange={handleFile} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => {
                setRawText(SAMPLE_SNIPPET);
                validateText(SAMPLE_SNIPPET);
              }}
              className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              Load valid example schema
            </button>
          </div>

          <textarea
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              setPreview(null);
            }}
            rows={7}
            placeholder="Paste an AcademicPassage JSON object or array..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => validateText(rawText)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
            >
              Validate JSON
            </button>
            {preview && (
              <button
                type="button"
                onClick={handleImport}
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
              >
                Import {preview.length} Passage(s)
              </button>
            )}
          </div>

          {errors.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
              <div className="mb-1 flex items-center gap-1.5 font-semibold">
                <AlertCircle className="h-4 w-4" />
                Validation errors
              </div>
              <ul className="list-disc space-y-0.5 pl-5">
                {errors.slice(0, 8).map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {preview && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
              <div className="mb-1 flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Valid pack ready ({preview.length} passage(s),{' '}
                {preview.reduce((s, p) => s + p.questions.length, 0)} questions)
              </div>
              <ul className="list-disc pl-5">
                {preview.map((p) => (
                  <li key={p.id}>
                    <strong>{p.title}</strong> ({p.domain}, {p.questions.length} Qs)
                  </li>
                ))}
              </ul>
            </div>
          )}

          {statusMsg && (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{statusMsg}</p>
          )}

          {customPacks.length > 0 && (
            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Installed Custom Passages ({customPacks.length})
              </h3>
              <div className="space-y-2">
                {customPacks.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800/50"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{p.title}</p>
                      <p className="text-slate-500">
                        {p.domain} · {p.questions.length} Qs · id: {p.id}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCustomPassage(p.id)}
                      aria-label={`Remove ${p.title}`}
                      className="rounded-md p-1.5 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
