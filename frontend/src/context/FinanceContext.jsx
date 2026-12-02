import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { categories as defaultCategories } from '../data/initialData';
import { apiClient } from '../services/api';
import { useAuth } from './AuthContext';
import { translations, SUPPORTED_UI_LANGUAGES, RTL_UI_LANGUAGES } from '../i18n/translations';
import { CURRENCIES } from '../utils/currencies';
import { loadFxRates } from '../utils/fx';
import { setFxDisplay } from '../utils/formatters';

/**
 * FinanceProvider — Unified Backend API Data Layer (including Real Demo Account)
 *
 * - Every authenticated user (including the seeded Demo Account `demo@promoney.local`)
 *   reads and writes exclusively through the backend API (`/api/categories`,
 *   `/api/accounts`, `/api/transactions`, `/api/budgets`, `/api/bills`,
 *   `/api/goals`, `/api/settings`).
 * - The local-only demo data path is retired; `isDemo` remains true for the
 *   Demo Account so the "Sample data" banner and server-backed "Reset sample data"
 *   action (`POST /api/auth/demo-reset`) stay visible on every screen.
 */

const FinanceContext = createContext(null);

const LEGACY_KEYS = [
  'pm_transactions_v1',
  'pm_accounts_v1',
  'pm_budgets_v1',
  'pm_bills_v1',
  'pm_goals_v1',
  'pm_categories_v1',
  'pm_demo_accounts_v2',
  'pm_demo_transactions_v2',
  'pm_demo_budgets_v2',
  'pm_demo_bills_v2',
  'pm_demo_goals_v2',
];

function clearLegacyLocalStorage() {
  try {
    for (const k of LEGACY_KEYS) localStorage.removeItem(k);
  } catch {
    // Ignore storage errors
  }
}

const THEME_NAMES = ['light', 'dark'];

function loadTheme() {
  try {
    const stored = localStorage.getItem('pm_theme_v2');
    const parsed = stored ? JSON.parse(stored) : 'light';
    return THEME_NAMES.includes(parsed) ? parsed : 'light';
  } catch {
    return 'light';
  }
}

const DEFAULT_PREFERENCES = {
  currency: 'JPY',
  language: 'en',
  date_format: 'YYYY-MM-DD',
  week_starts_on: 'monday',
  budget_warning_percent: 20,
  minimum_buffer: 0,
  bill_reminder_days: 3,
  payday_day: 25,
  expected_monthly_income: null,
  card_schedules: {},
  warning_switches: { budget: true, pace: true, bills: true, goals: true },
};

function loadPreferences() {
  try {
    const stored = localStorage.getItem('pm_preferences_v1');
    const parsed = stored ? JSON.parse(stored) : {};
    return { ...DEFAULT_PREFERENCES, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function FinanceProvider({ children }) {
  const { user } = useAuth();
  const demoEmail = String(import.meta.env.DEMO_EMAIL || 'demo@promoney.local')
    .trim()
    .toLowerCase();
  const isDemo = Boolean(
    user?.is_demo || (user?.email && String(user.email).trim().toLowerCase() === demoEmail)
  );

  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [bills, setBills] = useState([]);
  const [goals, setGoals] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const [theme, setTheme] = useState(loadTheme);
  const [preferences, setPreferencesState] = useState(loadPreferences);

  // Live FX (display-only): rates load once, refresh on demand;
  // the shared money() formatter converts when the base
  // currency is not JPY. Records and exports always stay JPY.
  const [fx, setFx] = useState(null);
  const refreshFx = useCallback(async (force = false) => {
    const entry = await loadFxRates({ force });
    setFx(entry);
    return entry;
  }, []);
  useEffect(() => {
    refreshFx();
  }, [refreshFx]);
  useEffect(() => {
    setFxDisplay({ currency: preferences.currency || 'JPY', rates: fx?.rates || null });
  }, [preferences.currency, fx]);

  const setPreferences = useCallback((partial) => {
    setPreferencesState((prev) => {
      const next = { ...prev, ...partial };
      try {
        localStorage.setItem('pm_preferences_v1', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  // UI language (2026-11-30 port of PR #14): a preference like the
  // others — cached in pm_preferences_v1 so even the login page
  // renders in the last-used language, and saved per account.
  const language = SUPPORTED_UI_LANGUAGES.includes(preferences.language)
    ? preferences.language
    : 'en';

  const setLanguage = useCallback(
    (next) => {
      if (!SUPPORTED_UI_LANGUAGES.includes(next)) return;
      // An in-app choice ends landing-base mode: the landing
      // marker no longer overrides anything.
      try {
        localStorage.removeItem('pm_landing_choices_v1');
      } catch {
        // Ignore storage errors
      }
      setPreferences({ language: next });
      if (user) {
        apiClient.updatePreferences({ language: next }).catch(() => {
          // Local switch already applied; the account save retries
          // next time Settings saves preferences.
        });
      }
    },
    [setPreferences, user],
  );

  // Translator: active language, English fallback, {var} inserts.
  const t = useCallback(
    (key, vars) => {
      let text = translations[language]?.[key] ?? translations.en[key] ?? key;
      if (vars) {
        for (const [name, value] of Object.entries(vars)) {
          text = text.replaceAll(`{${name}}`, String(value));
        }
      }
      return text;
    },
    [language],
  );

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = RTL_UI_LANGUAGES.includes(language) ? 'rtl' : 'ltr';
  }, [language]);

  const refreshFinanceData = useCallback(async () => {
    if (!user) {
      setAccounts([]);
      setTransactions([]);
      setBudgets([]);
      setBills([]);
      setGoals([]);
      setCategories(defaultCategories);
      return;
    }

    clearLegacyLocalStorage();
    setIsLoadingData(true);
    try {
      const [catsRes, accRes, txRes, budRes, billRes, goalRes] = await Promise.all([
        apiClient.getCategories(),
        apiClient.getAccounts(),
        apiClient.getTransactions(),
        apiClient.getBudgets(),
        apiClient.getBills(),
        apiClient.getGoals(),
      ]);
      setCategories(catsRes?.data?.length ? catsRes.data : defaultCategories);
      setAccounts(accRes?.data || []);
      setTransactions(txRes?.data || []);
      setBudgets(budRes?.data || []);
      setBills(billRes?.data || []);
      setGoals(goalRes?.data || []);
    } catch {
      // Keep current state if offline; views surface errors on write actions
    } finally {
      setIsLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    refreshFinanceData();
  }, [refreshFinanceData]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('pm_theme_v2', JSON.stringify(theme));
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  // Landing choices are the base for the whole app. The landing
  // publishes its shown language/currency as a marker; adopting
  // means: apply them here and save them to the account, instead
  // of letting the account's older saved values win. The marker
  // is NOT cleared on adoption — the topbar applies its own
  // settings snapshot a moment later and re-reads the marker to
  // stay consistent. An in-app language or currency change
  // (setLanguage / Settings) clears it.
  const adoptLandingChoices = useCallback(() => {
    let landing = null;
    try {
      landing = JSON.parse(localStorage.getItem('pm_landing_choices_v1') || 'null');
    } catch {
      landing = null;
    }
    const adopted = {};
    if (landing) {
      if (SUPPORTED_UI_LANGUAGES.includes(landing.language)) adopted.language = landing.language;
      if (CURRENCIES.some((c) => c.code === landing.currency)) adopted.currency = landing.currency;
    }
    if (Object.keys(adopted).length) {
      setPreferences(adopted);
      let pushed = false;
      try {
        pushed = Boolean(sessionStorage.getItem('pm_landing_live_v1'));
        if (!pushed) sessionStorage.setItem('pm_landing_live_v1', '1');
      } catch {
        // Ignore storage errors
      }
      if (!pushed && user && !isDemo) apiClient.updatePreferences(adopted).catch(() => {});
    }
    return adopted;
  }, [setPreferences, user, isDemo]);

  // Restore the account-saved theme on sign-in: Settings saves it to
  // the server per account, but until now nothing read it back, so a
  // fresh browser or device always fell back to the local default.
  // Run ONCE per user id: the user object gets a new identity when
  // the topbar fills in the avatar, and re-running on that change
  // re-applied the server's language over newer local/landing
  // choices — the actual cause of "it flips back to English".
  const restoredForRef = useRef(null);
  useEffect(() => {
    if (!user) return;
    if (restoredForRef.current === user.id) return;
    restoredForRef.current = user.id;
    let cancelled = false;
    const adopted = adoptLandingChoices();
    apiClient
      .getSettings()
      .then((res) => {
        const saved = res?.data?.preferences?.theme;
        if (!cancelled && THEME_NAMES.includes(saved)) setTheme(saved);
        const savedLanguage = res?.data?.preferences?.language;
        if (!cancelled && !adopted.language && SUPPORTED_UI_LANGUAGES.includes(savedLanguage)) {
          setPreferences({ language: savedLanguage });
        }
      })
      .catch(() => {
        // Keep the local theme if settings cannot be read
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Live sync: if the landing (or another app tab) changes the
  // stored language/currency while this tab is already open and
  // signed in, follow it — no reload, no re-login. Adoption also
  // re-runs when the tab regains focus, in case the change was
  // made in the same tab before entering the app.
  useEffect(() => {
    if (!user) return;
    const onStorage = (event) => {
      if (event.key !== 'pm_preferences_v1' && event.key !== 'pm_landing_choices_v1') return;
      adoptLandingChoices();
      try {
        const prefs = JSON.parse(localStorage.getItem('pm_preferences_v1') || '{}');
        const next = {};
        if (SUPPORTED_UI_LANGUAGES.includes(prefs.language)) next.language = prefs.language;
        if (CURRENCIES.some((c) => c.code === prefs.currency)) next.currency = prefs.currency;
        if (Object.keys(next).length) setPreferences(next);
      } catch {
        // Ignore storage errors
      }
    };
    const onFocus = () => adoptLandingChoices();
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
    };
  }, [user, adoptLandingChoices, setPreferences]);

  /** Constitution O2: Resets ONLY the Demo Account's data in TiDB back to canonical sample records. */
  const resetDemoData = useCallback(async () => {
    if (!isDemo) return;
    await apiClient.resetDemoData();
    await refreshFinanceData();
  }, [isDemo, refreshFinanceData]);

  // --- Accounts actions ---
  const addAccount = useCallback(async (values, uiDetails) => {
    const parentAccountId = values?.parent_account_id ?? uiDetails?.parent_account_id ?? null;
    const res = await apiClient.createAccount({
      ...values,
      parent_account_id: parentAccountId,
      ui_details: uiDetails,
    });
    setAccounts((cur) => [...cur, res.data]);
    return res.data;
  }, []);

  const editAccount = useCallback(async (id, values, uiDetails) => {
    const parentAccountId = values?.parent_account_id ?? uiDetails?.parent_account_id ?? null;
    const res = await apiClient.updateAccount(id, {
      ...values,
      parent_account_id: parentAccountId,
      ui_details: uiDetails,
    });
    setAccounts((cur) => cur.map((acc) => (String(acc.id) === String(id) ? res.data : acc)));
    return res.data;
  }, []);

  const removeAccount = useCallback(async (id) => {
    await apiClient.deleteAccount(id);
    setAccounts((cur) => cur.filter((a) => String(a.id) !== String(id)));
    return true;
  }, []);

  const saveCategory = useCallback(async ({ name, kind }, id = null) => {
    if (id === null) {
      const { data } = await apiClient.createCategory({ name, kind });
      setCategories((rows) => rows.some((row) => row.id === data.id) ? rows : [...rows, data]);
      return data;
    }

    const { data } = await apiClient.renameCategory(id, name);
    const hasCategory = (row) => String(row.category_id) === String(id);
    setCategories((rows) => rows.map((row) => row.id === data.id ? data : row));
    setTransactions((rows) => rows.map((row) => hasCategory(row) ? { ...row, category_name: data.name } : row));
    setBudgets((rows) => rows.map((row) => hasCategory(row) ? { ...row, category_name: data.name } : row));
    return data;
  }, []);

  const removeCategory = useCallback(async (id) => {
    await apiClient.deleteCategory(id);
    const hasCategory = (row) => String(row.category_id) === String(id);
    setCategories((rows) => rows.filter((row) => String(row.id) !== String(id)));
    setTransactions((rows) => rows.map((row) => hasCategory(row) ? { ...row, category_id: null, category_name: null } : row));
    setBudgets((rows) => rows.filter((row) => !hasCategory(row)));
  }, []);

  // --- Transactions actions ---
  const addTransaction = useCallback(async (payload) => {
    const res = await apiClient.createTransaction(payload);
    setTransactions((cur) => [res.data, ...cur]);
    return res.data;
  }, []);

  const editTransaction = useCallback(async (id, payload) => {
    const res = await apiClient.updateTransaction(id, payload);
    setTransactions((cur) => cur.map((t) => (String(t.id) === String(id) ? res.data : t)));
    return res.data;
  }, []);

  const removeTransaction = useCallback(async (id) => {
    await apiClient.deleteTransaction(id);
    setTransactions((cur) => cur.filter((t) => String(t.id) !== String(id)));
    return true;
  }, []);

  // --- Budgets actions ---
  const saveBudget = useCallback(async (payload, editingId = null) => {
    const res = editingId
      ? await apiClient.updateBudget(editingId, payload)
      : await apiClient.upsertBudget(payload);
    const saved = res.data;
    setBudgets((cur) => {
      const exists = cur.some((b) => String(b.id) === String(saved.id));
      return exists
        ? cur.map((b) => (String(b.id) === String(saved.id) ? saved : b))
        : [...cur, saved];
    });
    return saved;
  }, []);

  const removeBudget = useCallback(async (id) => {
    await apiClient.deleteBudget(id);
    setBudgets((cur) => cur.filter((b) => String(b.id) !== String(id)));
    return true;
  }, []);

  // --- Bills actions ---
  const addBill = useCallback(async (payload) => {
    const res = await apiClient.createBill(payload);
    setBills((cur) => [...cur, res.data]);
    return res.data;
  }, []);

  const editBill = useCallback(async (id, payload) => {
    const res = await apiClient.updateBill(id, payload);
    setBills((cur) => cur.map((b) => (String(b.id) === String(id) ? res.data : b)));
    return res.data;
  }, []);

  const toggleBillPaid = useCallback(async (id) => {
    const res = await apiClient.toggleBillPaid(id);
    setBills((cur) => cur.map((b) => (String(b.id) === String(id) ? res.data : b)));
  }, []);

  const advanceBillCycle = useCallback(async (bill) => {
    const res = await apiClient.advanceBillCycle(bill.id);
    setBills((cur) => cur.map((b) => (String(b.id) === String(bill.id) ? res.data : b)));
  }, []);

  const removeBill = useCallback(async (id) => {
    await apiClient.deleteBill(id);
    setBills((cur) => cur.filter((b) => String(b.id) !== String(id)));
    return true;
  }, []);

  // --- Goals actions ---
  const addGoal = useCallback(async (payload) => {
    const res = await apiClient.createGoal(payload);
    setGoals((cur) => [res.data, ...cur]);
    return res.data;
  }, []);

  const editGoal = useCallback(async (id, payload) => {
    const res = await apiClient.updateGoal(id, payload);
    setGoals((cur) => cur.map((g) => (String(g.id) === String(id) ? res.data : g)));
    return res.data;
  }, []);

  const contributeGoal = useCallback(async (id, amount) => {
    const res = await apiClient.contributeToGoal(id, { amount });
    setGoals((cur) => cur.map((g) => (String(g.id) === String(id) ? res.data : g)));
  }, []);

  const removeGoal = useCallback(async (id) => {
    await apiClient.deleteGoal(id);
    setGoals((cur) => cur.filter((g) => String(g.id) !== String(id)));
    return true;
  }, []);

  const value = useMemo(
    () => ({
      isDemo,
      isLoadingData,
      refreshFinanceData,
      resetDemoData,
      goals,
      setGoals,
      addGoal,
      editGoal,
      contributeGoal,
      removeGoal,
      transactions,
      setTransactions,
      addTransaction,
      editTransaction,
      removeTransaction,
      budgets,
      setBudgets,
      saveBudget,
      removeBudget,
      accounts,
      setAccounts,
      addAccount,
      editAccount,
      removeAccount,
      bills,
      setBills,
      addBill,
      editBill,
      toggleBillPaid,
      advanceBillCycle,
      removeBill,
      categories,
      saveCategory,
      removeCategory,
      theme,
      setTheme,
      preferences,
      setPreferences,
      language,
      setLanguage,
      t,
      fx,
      refreshFx,
    }),
    [
      isDemo,
      isLoadingData,
      refreshFinanceData,
      resetDemoData,
      goals,
      addGoal,
      editGoal,
      contributeGoal,
      removeGoal,
      transactions,
      addTransaction,
      editTransaction,
      removeTransaction,
      budgets,
      saveBudget,
      removeBudget,
      accounts,
      addAccount,
      editAccount,
      removeAccount,
      bills,
      addBill,
      editBill,
      toggleBillPaid,
      advanceBillCycle,
      removeBill,
      categories,
      saveCategory,
      removeCategory,
      theme,
      preferences,
      setPreferences,
      language,
      setLanguage,
      t,
      fx,
      refreshFx,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const value = useContext(FinanceContext);
  if (!value) throw new Error('useFinance must be used inside FinanceProvider');
  return value;
}
