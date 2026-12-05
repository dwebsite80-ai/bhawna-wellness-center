import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { INITIAL_SITE_DATA } from '../data/seedContent';
import { TRANSLATIONS, type TranslationDict } from '../data/translations';
import type { Language, SiteData } from '../types/wellness';

interface WellnessContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: TranslationDict;
  siteData: SiteData;
  isLoading: boolean;
  refreshSiteData: () => Promise<void>;
  setSiteDataLocal: (data: SiteData) => void;
}

const WellnessContext = createContext<WellnessContextValue | null>(null);

const LANG_STORAGE_KEY = 'bwc_preferred_lang';

export function WellnessProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const [siteData, setSiteData] = useState<SiteData>(INITIAL_SITE_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage failure
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'hi' : 'en');
  }, [lang, setLang]);

  const refreshSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/site-data');
      if (res.ok) {
        const data = (await res.json()) as SiteData;
        if (data?.settings) {
          setSiteData(data);
        }
      }
    } catch {
      // Fall back gracefully to initial seed data if server unreachable
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSiteData();
  }, [refreshSiteData]);

  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  }, [lang]);

  return (
    <WellnessContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: TRANSLATIONS[lang],
        siteData,
        isLoading,
        refreshSiteData,
        setSiteDataLocal: setSiteData,
      }}
    >
      {children}
    </WellnessContext.Provider>
  );
}

export function useWellness() {
  const ctx = useContext(WellnessContext);
  if (!ctx) {
    throw new Error('useWellness must be used within WellnessProvider');
  }
  return ctx;
}
