'use client';
import { useSettingsStore } from '@/store/settingsStore';
import { t, TranslationKey } from './translations';

export function useT() {
  const lang = useSettingsStore((s) => s.lang);
  return (key: TranslationKey): string => t[lang][key] ?? t.en[key] ?? key;
}

export function useDir() {
  const lang = useSettingsStore((s) => s.lang);
  return lang === 'ar' ? 'rtl' : 'ltr';
}
