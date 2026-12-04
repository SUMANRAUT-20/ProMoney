import { useCallback, useEffect, useState } from 'react';
import { translations, SUPPORTED_UI_LANGUAGES } from '../../i18n/translations';

const PREFS_KEY = 'pm_preferences_v1';
// Deliberate landing choices: FinanceContext adopts these as
// the app's base (and saves them to the account) at sign-in.
const CHOICES_KEY = 'pm_landing_choices_v1';

export function storedLanguage() {
  try {
    const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    return SUPPORTED_UI_LANGUAGES.includes(prefs.language) ? prefs.language : 'en';
  } catch {
    return 'en';
  }
}

function writePrefs(partial) {
  try {
    const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...prefs, ...partial }));
  } catch {
    // private mode — the in-memory choice still applies
  }
}

export function useLandingLanguage() {
  const [language, setLanguageState] = useState(storedLanguage);
  // Japan-only for now: the currency is fixed to JPY (no picker,
  // no conversion). The value stays in the returned shape because
  // the auth screens print it in their subtitle.
  const currency = 'JPY';
  const setLanguage = useCallback((next) => {
    if (!SUPPORTED_UI_LANGUAGES.includes(next)) return;
    setLanguageState(next);
    writePrefs({ language: next });
  }, []);
  // The landing's SHOWN choices are the base for the whole app:
  // publish them as the landing choices on mount and on every
  // change, so entering the app adopts what the landing shows
  // even if the pickers were not touched this visit.
  useEffect(() => {
    try {
      localStorage.setItem(CHOICES_KEY, JSON.stringify({ language, currency }));
    } catch {
      // private mode — nothing to publish
    }
  }, [language]);
  const t = useCallback((key, vars) => {
    let text = translations[language]?.[key] ?? translations.en[key] ?? key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
    }
    return text;
  }, [language]);
  return { language, setLanguage, currency, t };
}
