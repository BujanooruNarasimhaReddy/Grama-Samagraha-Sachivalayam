import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from './useLanguage';
import { translateContainerDOM } from '../services/bodyTranslator';

export function useAutoTranslateRef(explicitLang) {
  const ref = useRef(null);
  const ctx = useLanguage();
  const lang = explicitLang || ctx?.lang || 'en';
  const location = useLocation();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let cancelled = false;
    let isRunning = false;
    let rerunNeeded = false;
    let debounceTimer = null;

    const runTranslate = async () => {
      if (cancelled) return;
      if (isRunning) {
        rerunNeeded = true;
        return;
      }
      isRunning = true;
      try {
        await translateContainerDOM(el, lang);
      } finally {
        isRunning = false;
        if (rerunNeeded && !cancelled) {
          rerunNeeded = false;
          setTimeout(runTranslate, 80);
        }
      }
    };

    const scheduleTranslate = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(runTranslate, 100);
    };

    // Translate immediately + re-check after async page API data renders
    runTranslate();
    const t1 = setTimeout(runTranslate, 300);
    const t2 = setTimeout(runTranslate, 900);

    const observer = new MutationObserver(() => {
      if (lang === 'en') return;
      if (isRunning) {
        rerunNeeded = true;
      } else {
        scheduleTranslate();
      }
    });

    observer.observe(el, {
      childList: true,
      subtree: true
    });

    return () => {
      cancelled = true;
      clearTimeout(debounceTimer);
      clearTimeout(t1);
      clearTimeout(t2);
      observer.disconnect();
    };
  }, [lang, location.pathname]);

  return ref;
}
