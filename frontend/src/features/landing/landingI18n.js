import { useCallback, useEffect, useState } from 'react';
import { translations, SUPPORTED_UI_LANGUAGES } from '../../i18n/translations';
import { CURRENCIES } from '../../utils/currencies';

const PREFS_KEY = 'pm_preferences_v1';
// Deliberate landing choices: FinanceContext adopts these as
// the app's base (and saves them to the account) at sign-in.
const CHOICES_KEY = 'pm_landing_choices_v1';

function storedLanguage() {
  try {
    const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    return SUPPORTED_UI_LANGUAGES.includes(prefs.language) ? prefs.language : 'en';
  } catch {
    return 'en';
  }
}

function storedCurrency() {
  try {
    const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    return CURRENCIES.some((c) => c.code === prefs.currency) ? prefs.currency : 'JPY';
  } catch {
    return 'JPY';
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
  const [currency, setCurrencyState] = useState(storedCurrency);
  const setLanguage = useCallback((next) => {
    if (!SUPPORTED_UI_LANGUAGES.includes(next)) return;
    setLanguageState(next);
    writePrefs({ language: next });
  }, []);
  const setCurrency = useCallback((next) => {
    if (!CURRENCIES.some((c) => c.code === next)) return;
    setCurrencyState(next);
    writePrefs({ currency: next });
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
  }, [language, currency]);
  const t = useCallback((key, vars) => {
    let text = translations[language]?.[key] ?? translations.en[key] ?? key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
    }
    return text;
  }, [language]);
  return { language, setLanguage, currency, setCurrency, t };
}
