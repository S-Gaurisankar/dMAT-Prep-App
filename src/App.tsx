import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  LayoutDashboard,
  Layers,
  Moon,
  PlayCircle,
  RotateCcw,
  Settings,
  Sun,
  WifiOff,
} from 'lucide-react';
import { useExamStore } from './store/useExamStore';
import { useVaultStore } from './store/useVaultStore';
import { Dashboard, type AppRoute } from './pages/Dashboard';
import { ExamSimulator } from './pages/ExamSimulator';
import { PracticeLab, type ReplayTarget } from './pages/PracticeLab';
import { Diagnostics } from './pages/Diagnostics';
import { MistakeBank } from './pages/MistakeBank';
import { ResourceVault } from './pages/ResourceVault';
import { SettingsBackup } from './pages/SettingsBackup';

const NAV_ITEMS: Array<{ id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'exam', label: 'Exam Sim', icon: PlayCircle },
  { id: 'practice', label: 'Practice Lab', icon: Layers },
  { id: 'diagnostics', label: 'Analytics', icon: BarChart3 },
  { id: 'mistakes', label: 'Mistakes', icon: RotateCcw },
  { id: 'vault', label: 'Vault', icon: BookOpen },
  { id: 'settings', label: 'Backup', icon: Settings },
];

export function App() {
  const [route, setRoute] = useState<AppRoute>('dashboard');
  const [replayTarget, setReplayTarget] = useState<ReplayTarget | null>(null);
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  const theme = useVaultStore((s) => s.theme);
  const toggleTheme = useVaultStore((s) => s.toggleTheme);
  const reconcileClock = useExamStore((s) => s.reconcileClock);
  const examActive = useExamStore((s) => s.session?.status === 'active');

  // Apply dark class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Reconcile any in-progress exam deadline immediately on mount (crash/refresh resilience)
  useEffect(() => {
    reconcileClock(Date.now());
  }, [reconcileClock]);

  // Track online/offline status badge
  useEffect(() => {
    const on = () => setIsOffline(false);
    const off = () => setIsOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const handleNavigate = (next: AppRoute, payload?: { attemptId?: string }) => {
    if (payload?.attemptId) setSelectedAttemptId(payload.attemptId);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleReplay = (target: ReplayTarget) => {
    setReplayTarget(target);
    setRoute('practice');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const inStrictExamView = route === 'exam' && examActive;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Hide global nav clutter during active Strict Exam Mode for exam realism */}
      {!inStrictExamView && (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="flex items-center gap-2.5 text-left"
            >
              <img src="/favicon.svg" alt="" className="h-8 w-8 rounded-lg" />
              <span className="hidden text-base font-extrabold tracking-tight text-slate-900 sm:inline dark:text-slate-100">
                dMAT Prep Lab
              </span>
            </button>

            <nav className="thin-scroll flex items-center gap-1 overflow-x-auto">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = route === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleNavigate(id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                      active
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden md:inline">{label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              {isOffline && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                  <WifiOff className="h-3 w-3" />
                  Offline
                </span>
              )}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6">
        {route === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
        {route === 'exam' && (
          <ExamSimulator
            onComplete={(attemptId) => {
              setSelectedAttemptId(attemptId);
              setRoute('diagnostics');
            }}
            onExit={() => handleNavigate('dashboard')}
          />
        )}
        {route === 'practice' && (
          <PracticeLab
            initialReplay={replayTarget}
            onClearReplay={() => setReplayTarget(null)}
          />
        )}
        {route === 'diagnostics' && (
          <Diagnostics initialAttemptId={selectedAttemptId} onReplay={handleReplay} />
        )}
        {route === 'mistakes' && <MistakeBank onReplay={handleReplay} />}
        {route === 'vault' && <ResourceVault />}
        {route === 'settings' && <SettingsBackup />}
      </main>

      {!inStrictExamView && (
        <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
          dMAT Prep Lab · 100% original procedural puzzles &amp; academic passages · No affiliation with g.a.s.t., TestAS, or APS India · Scaled scores are explicitly unofficial estimates.
        </footer>
      )}
    </div>
  );
}
export default App;
