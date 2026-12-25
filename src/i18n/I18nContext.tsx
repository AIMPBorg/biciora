import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Locale } from '../types/domain';
import es from './es.json';
import pt from './pt.json';
import en from './en.json';

type Messages = typeof es;
const DICTIONARIES: Record<Locale, Messages> = { es, pt, en };

interface I18nContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: Messages;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'es',
  setLocale: () => {},
  t: es,
});

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'es';
  const params = new URLSearchParams(window.location.search);
  const qLang = params.get('lang');
  if (qLang === 'es' || qLang === 'pt' || qLang === 'en') return qLang;
  const saved = window.localStorage.getItem('biciora_locale');
  if (saved === 'es' || saved === 'pt' || saved === 'en') return saved;
  const nav = (navigator.language || 'es').toLowerCase();
  if (nav.startsWith('pt')) return 'pt';
  if (nav.startsWith('en')) return 'en';
  return 'es';
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem('biciora_locale', next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: DICTIONARIES[locale],
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
