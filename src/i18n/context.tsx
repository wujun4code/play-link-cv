import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Locale, Localized } from './types';

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: <T>(value: Localized<T>) => T;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('play-link-cv-locale');
      if (saved === 'zh' || saved === 'en') return saved;
    }
    return 'zh';
  });

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title =
      locale === 'zh'
        ? '吴骏 Jun Wu — 可交互工程简历 | play.link-cv.com'
        : 'Jun Wu (吴骏) — Playable Interactive CV | play.link-cv.com';
    try {
      window.localStorage.setItem('play-link-cv-locale', locale);
    } catch {
      // ignore storage quota errors
    }
  }, [locale]);

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleLocale = () => setLocaleState((prev) => (prev === 'zh' ? 'en' : 'zh'));
  const t = <T,>(value: Localized<T>): T => value[locale];

  return (
    <I18nContext.Provider value={{ locale, setLocale, toggleLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within LanguageProvider');
  }
  return ctx;
}
