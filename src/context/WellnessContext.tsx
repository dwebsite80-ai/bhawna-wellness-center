import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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

declare global {
  interface Window {
    __BWC_INITIAL_DATA__?: SiteData;
  }
}

function readHydratedSiteData(): { data: SiteData; hydrated: boolean } {
  try {
    if (typeof window !== 'undefined' && window.__BWC_INITIAL_DATA__?.settings) {
      const payload = window.__BWC_INITIAL_DATA__;
      // Consume once so memory isn't retained unnecessarily
      delete window.__BWC_INITIAL_DATA__;
      return { data: payload, hydrated: true };
    }
  } catch {
    // ignore malformed global payload
  }
  return { data: INITIAL_SITE_DATA, hydrated: false };
}

export function WellnessProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const initialHydration = useMemo(() => readHydratedSiteData(), []);
  const [siteData, setSiteData] = useState<SiteData>(initialHydration.data);
  const [isLoading, setIsLoading] = useState<boolean>(!initialHydration.hydrated);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage failure
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'en' ? 'hi' : 'en';
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {
        // ignore storage failure
      }
      return next;
    });
  }, []);

  const refreshSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/site-data', { cache: 'default' });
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
    if (!initialHydration.hydrated) {
      void refreshSiteData();
    }
  }, [initialHydration.hydrated, refreshSiteData]);

  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  }, [lang]);

  const contextValue = useMemo<WellnessContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: TRANSLATIONS[lang],
      siteData,
      isLoading,
      refreshSiteData,
      setSiteDataLocal: setSiteData,
    }),
    [lang, setLang, toggleLang, siteData, isLoading, refreshSiteData],
  );

  return (
    <WellnessContext.Provider value={contextValue}>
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
