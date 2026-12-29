import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileJson,
  Moon,
  Sun,
  Trash2,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { createBackupJson, resetAllLocalData, restoreBackupJson } from '../store/backup';
import { useVaultStore } from '../store/useVaultStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { PackImporterModal } from '../components/academic/PackImporterModal';

export function SettingsBackup() {
  const { theme, toggleTheme, customPacks } = useVaultStore();
  const { attempts, mistakes, bookmarks } = useHistoryStore();
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importerOpen, setImporterOpen] = useState(false);

  const handleExport = () => {
    const json = createBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dmat-prep-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ ok: true, msg: 'Backup JSON downloaded.' });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = restoreBackupJson(text);
    setFeedback({ ok: res.ok, msg: res.message });
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
          Settings &amp; Local Backup
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          All data is stored 100% locally in your browser with zero backend or account required.
        </p>
      </div>

      {/* Appearance */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Appearance</h2>
          <p className="text-xs text-slate-500">
            Light-first CBT theme with optional dark mode for evening study.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          {theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}
        </button>
      </div>

      {/* Custom Packs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Custom Academic JSON Packs
          </h2>
          <p className="text-xs text-slate-500">
            {customPacks.length} custom passage(s) installed alongside the 8 built-in original passages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setImporterOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          <FileJson className="h-4 w-4 text-sky-600" />
          Manage Packs
        </button>
      </div>

      {/* JSON Backup Export/Import */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Export / Import Full Backup
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Currently storing <strong>{attempts.length}</strong> exams,{' '}
          <strong>{mistakes.length}</strong> mistakes, <strong>{bookmarks.length}</strong> bookmarks,
          and <strong>{customPacks.length}</strong> custom passages.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500"
          >
            <Download className="h-4 w-4" />
            Export JSON Backup
          </button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
            <Upload className="h-4 w-4" />
            Import Backup JSON
            <input type="file" accept=".json,application/json" onChange={handleImport} className="hidden" />
          </label>
        </div>

        {feedback && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-lg p-3 text-xs font-semibold ${
              feedback.ok
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
            }`}
          >
            {feedback.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            {feedback.msg}
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5 dark:border-rose-900 dark:bg-rose-950/20">
        <h2 className="text-sm font-bold text-rose-900 dark:text-rose-200">Reset Local Data</h2>
        <p className="mt-1 text-xs text-rose-800/80 dark:text-rose-300/80">
          Clears all exam sessions, history, mistakes, bookmarks, checklist progress, and custom packs.
        </p>
        <div className="mt-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Erase All Browser Data
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAllLocalData();
                  setConfirmReset(false);
                  setFeedback({ ok: true, msg: 'All local data cleared.' });
                }}
                className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Permanent Erase
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <PackImporterModal open={importerOpen} onClose={() => setImporterOpen(false)} />
    </div>
  );
}
