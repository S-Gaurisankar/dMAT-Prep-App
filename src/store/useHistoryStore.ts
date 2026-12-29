import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CoreSubtestType, Difficulty } from '../engines/types';
import type { ExamPreset } from './useExamStore';

export interface AttemptItemRecord {
  id: string;
  module: 'core' | 'academic';
  subtestOrDomain: string;
  coreSubtest?: CoreSubtestType;
  passageId?: string;
  seed?: number;
  difficulty: Difficulty;
  skillTag?: string;
  correct: boolean;
  answered: boolean;
  timeSpentMs: number;
  userAnswerSummary: string;
  correctAnswerSummary: string;
}

export interface ExamAttemptRecord {
  id: string;
  completedAt: number;
  preset: ExamPreset;
  coreCorrect: number;
  coreTotal: number;
  academicCorrect: number;
  academicTotal: number;
  totalCorrect: number;
  totalQuestions: number;
  coreAvgSeconds: number;
  academicAvgSeconds: number;
  items: AttemptItemRecord[];
}

export interface MistakeItem {
  key: string; // stable dedupe key
  module: 'core' | 'academic';
  coreSubtest?: CoreSubtestType;
  seed?: number;
  passageId?: string;
  questionId?: string;
  difficulty: Difficulty;
  label: string;
  reason: 'wrong' | 'skipped';
  addedAt: number;
  attempts: number;
}

export interface BookmarkItem {
  key: string;
  module: 'core' | 'academic';
  coreSubtest?: CoreSubtestType;
  seed?: number;
  passageId?: string;
  questionId?: string;
  difficulty: Difficulty;
  label: string;
  addedAt: number;
}

export interface PracticeLogItem {
  id: string;
  timestamp: number;
  module: 'core' | 'academic';
  subtestOrDomain: string;
  difficulty: Difficulty;
  correct: boolean;
  timeSpentMs: number;
}

interface HistoryStore {
  attempts: ExamAttemptRecord[];
  mistakes: MistakeItem[];
  bookmarks: BookmarkItem[];
  practiceLogs: PracticeLogItem[];
  recordExamAttempt: (attempt: ExamAttemptRecord) => void;
  recordPracticeItem: (item: PracticeLogItem) => void;
  addMistake: (mistake: Omit<MistakeItem, 'addedAt' | 'attempts'>) => void;
  removeMistake: (key: string) => void;
  toggleBookmark: (bookmark: Omit<BookmarkItem, 'addedAt'>) => void;
  isBookmarked: (key: string) => boolean;
  clearHistory: () => void;
  replaceAll: (data: Partial<Pick<HistoryStore, 'attempts' | 'mistakes' | 'bookmarks' | 'practiceLogs'>>) => void;
}

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set, get) => ({
      attempts: [],
      mistakes: [],
      bookmarks: [],
      practiceLogs: [],

      recordExamAttempt: (attempt) => {
        set((state) => {
          if (state.attempts.some((a) => a.id === attempt.id)) return state;
          const newMistakes = state.mistakes.slice();
          for (const item of attempt.items) {
            if (item.correct) continue;
            const key =
              item.module === 'core'
                ? `core:${item.coreSubtest}:${item.difficulty}:${item.seed}`
                : `acad:${item.passageId}:${item.id}`;
            const existing = newMistakes.findIndex((m) => m.key === key);
            if (existing >= 0) {
              newMistakes[existing] = {
                ...newMistakes[existing],
                attempts: newMistakes[existing].attempts + 1,
                addedAt: attempt.completedAt,
                reason: item.answered ? 'wrong' : 'skipped',
              };
            } else {
              newMistakes.unshift({
                key,
                module: item.module,
                coreSubtest: item.coreSubtest,
                seed: item.seed,
                passageId: item.passageId,
                questionId: item.id,
                difficulty: item.difficulty,
                label:
                  item.module === 'core'
                    ? `${item.subtestOrDomain} (${item.difficulty})`
                    : `${item.subtestOrDomain} · ${item.id}`,
                reason: item.answered ? 'wrong' : 'skipped',
                addedAt: attempt.completedAt,
                attempts: 1,
              });
            }
          }
          return {
            attempts: [attempt, ...state.attempts],
            mistakes: newMistakes.slice(0, 300),
          };
        });
      },

      recordPracticeItem: (item) => {
        set((state) => ({
          practiceLogs: [item, ...state.practiceLogs].slice(0, 500),
        }));
      },

      addMistake: (mistake) => {
        set((state) => {
          const idx = state.mistakes.findIndex((m) => m.key === mistake.key);
          if (idx >= 0) {
            const copy = state.mistakes.slice();
            copy[idx] = {
              ...copy[idx],
              attempts: copy[idx].attempts + 1,
              addedAt: Date.now(),
              reason: mistake.reason,
            };
            return { mistakes: copy };
          }
          return {
            mistakes: [{ ...mistake, addedAt: Date.now(), attempts: 1 }, ...state.mistakes].slice(0, 300),
          };
        });
      },

      removeMistake: (key) => {
        set((state) => ({
          mistakes: state.mistakes.filter((m) => m.key !== key),
        }));
      },

      toggleBookmark: (bookmark) => {
        set((state) => {
          const exists = state.bookmarks.some((b) => b.key === bookmark.key);
          if (exists) {
            return { bookmarks: state.bookmarks.filter((b) => b.key !== bookmark.key) };
          }
          return {
            bookmarks: [{ ...bookmark, addedAt: Date.now() }, ...state.bookmarks].slice(0, 300),
          };
        });
      },

      isBookmarked: (key) => get().bookmarks.some((b) => b.key === key),

      clearHistory: () => set({ attempts: [], mistakes: [], bookmarks: [], practiceLogs: [] }),

      replaceAll: (data) =>
        set({
          attempts: Array.isArray(data.attempts) ? data.attempts : [],
          mistakes: Array.isArray(data.mistakes) ? data.mistakes : [],
          bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : [],
          practiceLogs: Array.isArray(data.practiceLogs) ? data.practiceLogs : [],
        }),
    }),
    {
      name: 'dmat-history-v1',
      version: 1,
    }
  )
);
