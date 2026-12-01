import { useCallback, useState } from 'react';
import { translations, SUPPORTED_UI_LANGUAGES } from '../../i18n/translations';

const PREFS_KEY = 'pm_preferences_v1';

function storedLanguage() {
  try {
    const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    return SUPPORTED_UI_LANGUAGES.includes(prefs.language) ? prefs.language : 'en';
  } catch {
    return 'en';
  }
}

export function useLandingLanguage() {
  const [language, setLanguageState] = useState(storedLanguage);
  const setLanguage = useCallback((next) => {
    if (!SUPPORTED_UI_LANGUAGES.includes(next)) return;
    setLanguageState(next);
    try {
      const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      localStorage.setItem(PREFS_KEY, JSON.stringify({ ...prefs, language: next }));
    } catch {
      // private mode — the in-memory choice still applies
    }
  }, []);
  const t = useCallback((key, vars) => {
    let text = translations[language]?.[key] ?? translations.en[key] ?? key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
    }
    return text;
  }, [language]);
  return { language, setLanguage, t };
}
