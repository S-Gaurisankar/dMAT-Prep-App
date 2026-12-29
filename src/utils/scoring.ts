export const CORE_TARGET_SECONDS = 75;

/**
 * Unofficial linear 0–200 scaled score estimate from raw percentage.
 * Always display alongside raw score, percentage, and the explicit badge
 * "Unofficial Estimated Score".
 */
export function computeUnofficialScaledScore(correct: number, total: number): number {
  if (total <= 0) return 0;
  const pct = Math.max(0, Math.min(1, correct / total));
  // Smooth mapping inspired by standardized 0–200 scales centered near 100 at 55% accuracy
  return Math.round(pct * 200);
}

export function formatPercentage(correct: number, total: number): string {
  if (total <= 0) return '0.0%';
  return `${((correct / total) * 100).toFixed(1)}%`;
}

export function formatTimer(ms: number): string {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0.0s';
  return `${seconds.toFixed(1)}s`;
}
