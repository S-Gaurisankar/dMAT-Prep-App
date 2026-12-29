import { validateAcademicPack } from '../data/academicSchema';
import { useHistoryStore } from './useHistoryStore';
import { useVaultStore } from './useVaultStore';
import { useExamStore } from './useExamStore';

export const BACKUP_SCHEMA_VERSION = 1;

export interface BackupPayload {
  schemaVersion: number;
  exportedAt: string;
  history: {
    attempts: ReturnType<typeof useHistoryStore.getState>['attempts'];
    mistakes: ReturnType<typeof useHistoryStore.getState>['mistakes'];
    bookmarks: ReturnType<typeof useHistoryStore.getState>['bookmarks'];
    practiceLogs: ReturnType<typeof useHistoryStore.getState>['practiceLogs'];
  };
  vault: {
    checklist: ReturnType<typeof useVaultStore.getState>['checklist'];
    customPacks: ReturnType<typeof useVaultStore.getState>['customPacks'];
    theme: ReturnType<typeof useVaultStore.getState>['theme'];
  };
}

export function createBackupJson(): string {
  const h = useHistoryStore.getState();
  const v = useVaultStore.getState();
  const payload: BackupPayload = {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    history: {
      attempts: h.attempts,
      mistakes: h.mistakes,
      bookmarks: h.bookmarks,
      practiceLogs: h.practiceLogs,
    },
    vault: {
      checklist: v.checklist,
      customPacks: v.customPacks,
      theme: v.theme,
    },
  };
  return JSON.stringify(payload, null, 2);
}

export function restoreBackupJson(rawJson: string): { ok: boolean; message: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, message: 'Invalid JSON syntax.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, message: 'Backup file must contain a JSON object.' };
  }
  const obj = parsed as Partial<BackupPayload>;
  if (obj.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      message: `Unsupported backup schema version (expected ${BACKUP_SCHEMA_VERSION}).`,
    };
  }

  if (obj.vault?.customPacks && obj.vault.customPacks.length > 0) {
    const check = validateAcademicPack(obj.vault.customPacks);
    if (!check.valid) {
      return {
        ok: false,
        message: `Backup contains invalid custom passages: ${check.errors[0]}`,
      };
    }
  }

  if (obj.history) {
    useHistoryStore.getState().replaceAll(obj.history);
  }
  if (obj.vault) {
    useVaultStore.getState().replaceAll(obj.vault);
  }
  return { ok: true, message: 'Backup restored successfully.' };
}

export function resetAllLocalData(): void {
  useExamStore.getState().abandonExam();
  useHistoryStore.getState().clearHistory();
  useVaultStore.getState().replaceAll({ checklist: {}, customPacks: [], theme: 'light' });
}
