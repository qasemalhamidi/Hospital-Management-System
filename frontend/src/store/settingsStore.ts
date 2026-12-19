import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Lang, Theme } from '@/types';

interface SettingsState {
  theme: Theme;
  lang: Lang;
  toggleTheme: () => void;
  toggleLang: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      lang: 'ar',
      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: next });
        applyTheme(next);
      },
      toggleLang: () => {
        const next = get().lang === 'ar' ? 'en' : 'ar';
        set({ lang: next });
        applyLang(next);
      },
    }),
    { name: 'hospital-settings' },
  ),
);

export function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export function applyLang(lang: Lang) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}
