import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AcademicPassage } from '../data/academicSchema';
import { sanitizeSvg } from '../utils/svgSanitizer';

interface VaultStore {
  checklist: Record<string, boolean>;
  customPacks: AcademicPassage[];
  theme: 'light' | 'dark';
  toggleChecklistItem: (id: string) => void;
  addCustomPassages: (passages: AcademicPassage[]) => void;
  removeCustomPassage: (id: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  replaceAll: (data: Partial<Pick<VaultStore, 'checklist' | 'customPacks' | 'theme'>>) => void;
}

export const useVaultStore = create<VaultStore>()(
  persist(
    (set) => ({
      checklist: {},
      customPacks: [],
      theme: 'light',

      toggleChecklistItem: (id) =>
        set((state) => ({
          checklist: {
            ...state.checklist,
            [id]: !state.checklist[id],
          },
        })),

      addCustomPassages: (passages) =>
        set((state) => {
          const sanitized = passages.map((p) => ({
            ...p,
            visualSvg: p.visualSvg ? sanitizeSvg(p.visualSvg) : undefined,
          }));
          const existingIds = new Set(sanitized.map((p) => p.id));
          const kept = state.customPacks.filter((p) => !existingIds.has(p.id));
          return { customPacks: [...kept, ...sanitized] };
        }),

      removeCustomPassage: (id) =>
        set((state) => ({
          customPacks: state.customPacks.filter((p) => p.id !== id),
        })),

      setTheme: (theme) => set({ theme }),

      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),

      replaceAll: (data) =>
        set({
          checklist: data.checklist && typeof data.checklist === 'object' ? data.checklist : {},
          customPacks: Array.isArray(data.customPacks) ? data.customPacks : [],
          theme: data.theme === 'dark' ? 'dark' : 'light',
        }),
    }),
    {
      name: 'dmat-vault-v1',
      version: 1,
    }
  )
);
