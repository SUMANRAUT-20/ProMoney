import { useEffect, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { CURRENCIES } from '../../utils/currencies';
import { useAuth } from '../../context/AuthContext';
import { PageHeading } from '../../components/ui';
import { apiClient } from '../../services/api';
import { isLiabilityAccount } from '../../utils/financeMath';
import { User, Tags, Download, ShieldCheck } from 'lucide-react';
import CategoriesSettings from './CategoriesSettings';
import NidhiMemorySettings from './NidhiMemorySettings';
import ExportSettings from './ExportSettings';
import ImportSettings from './ImportSettings';
import { SessionsCard, DangerZoneCard } from './SecurityExtras';
import PasswordSettings from './PasswordSettings';
import './settings.css';

const DATE_FORMATS = [
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD — 2026-11-06' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY — 06/11/2026' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY — 11/06/2026' },
  { value: 'DD MMM YYYY', label: 'DD MMM YYYY — 06 Nov 2026' },
];

export default function SettingsView() {
  const { isDemo, accounts, theme, setTheme, preferences, setPreferences, language, setLanguage, t } = useFinance();
  const { user, updateUser } = useAuth();

  const [loadError, setLoadError] = useState('');
  const [profile, setProfile] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarMessage, setAvatarMessage] = useState(null);
  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [profileMessage, setProfileMessage] = useState(null);
  const [prefsMessage, setPrefsMessage] = useState(null);
  const [engineMessage, setEngineMessage] = useState(null);

  // Set-once engine form state (populated from preferences defaults + DB)
  const [budgetWarningPct, setBudgetWarningPct] = useState(
    String(preferences.budget_warning_percent ?? 20)
  );
  const [billReminderDays, setBillReminderDays] = useState(
    String(preferences.bill_reminder_days ?? 3)
  );
  const [minimumBuffer, setMinimumBuffer] = useState(
    String(preferences.minimum_buffer ?? 0)
  );
  const [paydayDay, setPaydayDay] = useState(
    preferences.payday_day != null ? String(preferences.payday_day) : '25'
  );
  const [expectedIncome, setExpectedIncome] = useState(
    preferences.expected_monthly_income != null ? String(preferences.expected_monthly_income) : ''
  );
  const [cardSchedules, setCardSchedules] = useState(preferences.card_schedules || {});
  const [warningSwitches, setWarningSwitches] = useState({
    budget: true,
    pace: true,
    bills: true,
    goals: true,
    ...(preferences.warning_switches || {}),
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [tab, setTab] = useState('profile');

  const creditCards = accounts.filter(isLiabilityAccount);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .getSettings()
      .then((payload) => {
        if (cancelled) return;
        const { profile: loadedProfile, preferences: loadedPrefs } = payload.data;
        setProfile(loadedProfile);
        setAvatarUrl(loadedProfile.avatar_data_url || null);
        setDisplayName(loadedProfile.display_name || '');
        // Theme is NOT re-applied here: the live theme (FinanceContext)
        // is the single source of truth, restored once at sign-in.
        // Re-applying the server copy on every Settings visit made the
        // theme flip whenever the saved copy disagreed with the live one.
        setPreferences(loadedPrefs);

        setBudgetWarningPct(String(loadedPrefs.budget_warning_percent ?? 20));
        setBillReminderDays(String(loadedPrefs.bill_reminder_days ?? 3));
        setMinimumBuffer(String(loadedPrefs.minimum_buffer ?? 0));
        setPaydayDay(loadedPrefs.payday_day != null ? String(loadedPrefs.payday_day) : '');
        setExpectedIncome(
          loadedPrefs.expected_monthly_income != null ? String(loadedPrefs.expected_monthly_income) : ''
        );
        setCardSchedules(loadedPrefs.card_schedules || {});
        setWarningSwitches({
          budget: true,
          pace: true,
          bills: true,
          goals: true,
          ...(loadedPrefs.warning_switches || {}),
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err.status
              ? err.message
              : 'Could not reach the ProMoney server. Start the backend and reload this page.'
          );
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const savePreferences = async (partial, targetMsgSetter = setPrefsMessage) => {
    targetMsgSetter(null);
    try {
      const payload = await apiClient.updatePreferences(partial);
      const saved = payload.data.preferences;
      if (saved.theme) setTheme(saved.theme);
      setPreferences(saved);
      targetMsgSetter({ kind: 'success', text: 'Settings saved to your account.' });
    } catch (err) {
      targetMsgSetter({
        kind: 'error',
        text: err.status ? err.message : 'Could not reach the ProMoney server. Settings not saved.',
      });
    }
  };

  const handleSaveEngineRules = async (event) => {
    event.preventDefault();
    const warnPct = Number(budgetWarningPct);
    const remindDays = Number(billReminderDays);
    const minBuf = Number(minimumBuffer || 0);
    const pDay = paydayDay.trim() === '' ? null : Number(paydayDay);
    const expInc = expectedIncome.trim() === '' ? null : Number(expectedIncome);

    if (!Number.isInteger(warnPct) || warnPct < 1 || warnPct > 100) {
      setEngineMessage({ kind: 'error', text: 'Budget warning threshold must be 1–100%.' });
      return;
    }
    if (!Number.isInteger(remindDays) || remindDays < 0 || remindDays > 30) {
      setEngineMessage({ kind: 'error', text: 'Bill reminder window must be 0–30 days.' });
      return;
    }
    if (!Number.isSafeInteger(minBuf) || minBuf < 0) {
      setEngineMessage({ kind: 'error', text: 'Minimum buffer must be ¥0 or a positive whole-yen amount.' });
      return;
    }
    if (pDay !== null && (!Number.isInteger(pDay) || pDay < 1 || pDay > 31)) {
      setEngineMessage({ kind: 'error', text: 'Payday must be a day of the month between 1 and 31.' });
      return;
    }
    if (expInc !== null && (!Number.isSafeInteger(expInc) || expInc < 0)) {
      setEngineMessage({ kind: 'error', text: 'Expected monthly income must be a non-negative whole-yen amount.' });
      return;
    }

    await savePreferences(
      {
        budget_warning_percent: warnPct,
        bill_reminder_days: remindDays,
        minimum_buffer: minBuf,
        payday_day: pDay,
        expected_monthly_income: expInc,
        card_schedules: cardSchedules,
        warning_switches: warningSwitches,
      },
      setEngineMessage
    );
  };

  const toggleWarningSwitch = (key) => {
    const nextSwitches = { ...warningSwitches, [key]: !warningSwitches[key] };
    setWarningSwitches(nextSwitches);
    savePreferences({ warning_switches: nextSwitches }, setEngineMessage);
  };

  const updateCardSchedule = (cardId, field, value) => {
    const num = Math.min(31, Math.max(1, Number(value) || 1));
    setCardSchedules((prev) => ({
      ...prev,
      [cardId]: {
        closing_day: prev[cardId]?.closing_day ?? 15,
        payment_day: prev[cardId]?.payment_day ?? 27,
        [field]: num,
      },
    }));
  };

  const saveAvatarFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setAvatarMessage(null);
    try {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = objectUrl;
      });
      const size = 128;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const side = Math.min(image.width, image.height);
      canvas
        .getContext('2d')
        .drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(objectUrl);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const payload = await apiClient.updateAvatar({ avatar_data_url: dataUrl });
      setAvatarUrl(payload.data.avatar_data_url);
      updateUser({ avatar_data_url: payload.data.avatar_data_url });
      setAvatarMessage({ kind: 'success', text: 'Profile photo saved.' });
    } catch (err) {
      setAvatarMessage({
        kind: 'error',
        text: err.status ? err.message : 'Could not save the photo. Is the backend running?',
      });
    }
  };

  const removeAvatar = async () => {
    setAvatarMessage(null);
    try {
      await apiClient.updateAvatar({ avatar_data_url: null });
      setAvatarUrl(null);
      updateUser({ avatar_data_url: null });
      setAvatarMessage({ kind: 'success', text: 'Profile photo removed — initials are shown instead.' });
    } catch (err) {
      setAvatarMessage({
        kind: 'error',
        text: err.status ? err.message : 'Could not reach the ProMoney server. Photo not removed.',
      });
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileMessage(null);
    setSavingProfile(true);
    try {
      const payload = await apiClient.updateProfile({ display_name: displayName.trim() });
      updateUser({ display_name: payload.data.user.display_name });
      setProfile((prev) => (prev ? { ...prev, display_name: payload.data.user.display_name } : prev));
      setProfileMessage({ kind: 'success', text: 'Profile saved.' });
    } catch (err) {
      setProfileMessage({
        kind: 'error',
        text: err.status ? err.message : 'Could not reach the ProMoney server. Profile not saved.',
      });
    } finally {
      setSavingProfile(false);
    }
  };


  return (
    <>
      <PageHeading
        title={t('set.title')}
        subtitle={t('set.subtitle')}
      />

      {loadError && (
        <section className="section-card card settings-card">
          <p className="settings-message error">{loadError}</p>
        </section>
      )}

      <div className="settings-tabs" role="tablist" aria-label="Settings sections">
        {[
          ['profile', 'set.tabProfile', User],
          ['categories', 'set.tabCategories', Tags],
          ['data', 'set.tabData', Download],
          ['security', 'set.tabSecurity', ShieldCheck],
        ].map(([key, labelKey, Icon]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={`settings-tab${tab === key ? ' active' : ''}`}
            onClick={() => setTab(key)}
          >
            <Icon size={15} /> {t(labelKey)}
          </button>
        ))}
      </div>

      {tab === 'data' && (
        <>
          <ExportSettings />
          <ImportSettings />
          <NidhiMemorySettings />
        </>
      )}

      {tab === 'categories' && <CategoriesSettings />}

      {/* Set-once Home & Engine Settings (Phase 5 Feature Spec) */}
      {tab === 'profile' && (
      <section className="section-card card settings-card" aria-label="Home and engine set-once rules">
        <h2>{t('set.engineTitle')}</h2>
        <p className="muted">
          Set these once — the ProMoney engine remembers them in the database and sharpens your Home safe-to-spend and warning strip automatically.
        </p>

        <form onSubmit={handleSaveEngineRules}>
          <div className="setting-row">
            <div>
              <strong>Budget Warning Threshold (%)</strong>
              <div className="muted small">Warn when a category&apos;s remaining budget falls to or below this % (default 20%).</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="1"
              max="100"
              step="1"
              value={budgetWarningPct}
              onChange={(e) => setBudgetWarningPct(e.target.value)}
              aria-label="Budget warning threshold percent"
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>Bill Reminder Window (Days)</strong>
              <div className="muted small">Warn on Home when a bill is due within N days (default 3 days).</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="0"
              max="30"
              step="1"
              value={billReminderDays}
              onChange={(e) => setBillReminderDays(e.target.value)}
              aria-label="Bill reminder window days"
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>Minimum Safety Buffer (JPY)</strong>
              <div className="muted small">Untouchable JPY kept out of safe-to-spend (default ¥0).</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="0"
              step="1000"
              value={minimumBuffer}
              onChange={(e) => setMinimumBuffer(e.target.value)}
              aria-label="Minimum buffer JPY"
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>Payday (Day of Month)</strong>
              <div className="muted small">Day income usually arrives (1–31, e.g. 25th).</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="1"
              max="31"
              step="1"
              value={paydayDay}
              placeholder="e.g. 25"
              onChange={(e) => setPaydayDay(e.target.value)}
              aria-label="Payday day of month"
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>Expected Monthly Income (JPY, Optional)</strong>
              <div className="muted small">If blank, the engine uses recorded income only and says so.</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="0"
              step="1000"
              value={expectedIncome}
              placeholder="Optional — e.g. 130000"
              onChange={(e) => setExpectedIncome(e.target.value)}
              aria-label="Expected monthly income JPY"
            />
          </div>

          {creditCards.length > 0 && (
            <div className="setting-row" style={{ alignItems: 'flex-start' }}>
              <div>
                <strong>Credit Card Closing &amp; Payment Days</strong>
                <div className="muted small">Powers card-bill due warnings per card.</div>
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {creditCards.map((card) => {
                  const sched = cardSchedules[card.id] || { closing_day: 15, payment_day: 27 };
                  return (
                    <div key={card.id} className="settings-control" style={{ flexWrap: 'wrap' }}>
                      <span className="small" style={{ fontWeight: 600, minWidth: 110 }}>{card.name}:</span>
                      <label className="small">
                        Close day{' '}
                        <input
                          className="settings-input"
                          style={{ minWidth: 64, width: 64 }}
                          type="number"
                          min="1"
                          max="31"
                          value={sched.closing_day}
                          onChange={(e) => updateCardSchedule(card.id, 'closing_day', e.target.value)}
                        />
                      </label>
                      <label className="small">
                        Pay day{' '}
                        <input
                          className="settings-input"
                          style={{ minWidth: 64, width: 64 }}
                          type="number"
                          min="1"
                          max="31"
                          value={sched.payment_day}
                          onChange={(e) => updateCardSchedule(card.id, 'payment_day', e.target.value)}
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="setting-row">
            <div>
              <strong>Home Warning Switches</strong>
              <div className="muted small">Choose which alerts appear on the Home warnings strip (all on by default).</div>
            </div>
            <div className="segmented" style={{ flexWrap: 'wrap' }}>
              {[
                ['budget', 'Budget %'],
                ['pace', 'Pace'],
                ['bills', 'Bills'],
                ['goals', 'Goals'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={warningSwitches[key] ? 'selected' : ''}
                  aria-pressed={Boolean(warningSwitches[key])}
                  onClick={() => toggleWarningSwitch(key)}
                >
                  {label}: {warningSwitches[key] ? 'On' : 'Off'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
            <button type="submit" className="settings-button">
              Save Engine Rules
            </button>
          </div>
        </form>

        {engineMessage && (
          <p className={`settings-message ${engineMessage.kind}`} role="status">
            {engineMessage.text}
          </p>
        )}
      </section>
      )}

      {tab === 'profile' && (
      <section className="section-card card settings-card">
        <h2>{t('settings.appearance')}</h2>
        <p className="muted">Pick a look — light or dark. Your choice is saved to your account.</p>

        <div className="setting-row">
          <span>Theme Mode</span>
          <div className="segmented theme-picker">
            <button
              type="button"
              className={theme === 'light' ? 'selected' : ''}
              onClick={() => { setTheme('light'); savePreferences({ theme: 'light' }); }}
            >
              Light
            </button>
            <button
              type="button"
              className={theme === 'dark' ? 'selected' : ''}
              onClick={() => { setTheme('dark'); savePreferences({ theme: 'dark' }); }}
            >
              Dark
            </button>
            
          </div>
        </div>

        <div className="setting-row">
          <span>{t('settings.baseCurrency')}</span>
          <select
            className="settings-select"
            aria-label="Base currency"
            value={preferences.currency}
            onChange={(event) => {
              setPreferences({ currency: event.target.value });
              savePreferences({ currency: event.target.value });
            }}
          >
            {CURRENCIES.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.label}
              </option>
            ))}
          </select>
        </div>

        <div className="setting-row">
          <div>
            <span>{t('set.language')}</span>
            <div className="muted small">{t('set.languageDesc')}</div>
          </div>
          <div className="segmented theme-picker">
            <button
              type="button"
              className={language === 'en' ? 'selected' : ''}
              onClick={() => setLanguage('en')}
            >
              English
            </button>
            <button
              type="button"
              className={language === 'ja' ? 'selected' : ''}
              onClick={() => setLanguage('ja')}
            >
              日本語
            </button>
            <button
              type="button"
              className={language === 'my' ? 'selected' : ''}
              onClick={() => setLanguage('my')}
            >
              မြန်မာ
            </button>
            <button
              type="button"
              className={language === 'ru' ? 'selected' : ''}
              onClick={() => setLanguage('ru')}
            >
              Русский
            </button>
            <button
              type="button"
              className={language === 'ne' ? 'selected' : ''}
              onClick={() => setLanguage('ne')}
            >
              नेपाली
            </button>
          </div>
        </div>

        <div className="setting-row">
          <span>Calendar &amp; Date Format</span>
          <select
            className="settings-select"
            aria-label="Date format"
            value={preferences.date_format}
            onChange={(event) => {
              setPreferences({ date_format: event.target.value });
              savePreferences({ date_format: event.target.value });
            }}
          >
            {DATE_FORMATS.map((format) => (
              <option key={format.value} value={format.value}>
                {format.label}
              </option>
            ))}
          </select>
        </div>

        <div className="setting-row">
          <div>
            <span>{t('set.weekStartsOn')}</span>
            <div className="muted small">{t('set.weekStartsNote')}</div>
          </div>
          <select
            className="settings-select"
            aria-label="Week starts on"
            value={preferences.week_starts_on || 'monday'}
            onChange={(event) => {
              setPreferences({ week_starts_on: event.target.value });
              savePreferences({ week_starts_on: event.target.value });
            }}
          >
            <option value="monday">{t('set.monday')}</option>
            <option value="sunday">{t('set.sunday')}</option>
          </select>
        </div>

        {prefsMessage && (
          <p className={`settings-message ${prefsMessage.kind}`}>{prefsMessage.text}</p>
        )}
      </section>
      )}

      {tab === 'profile' && (
      <section className="section-card card settings-card">
        <h2>{t('set.profileTitle')}</h2>
        <p className="muted">Your display name is shown in the header and menus.</p>

        <div className="setting-row">
          <span>Profile Photo</span>
          <div className="settings-control">
            <span className="avatar settings-avatar-preview" aria-hidden="true">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" />
              ) : (
                (displayName || user?.display_name || 'PM')
                  .split(' ')
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()
              )}
            </span>
            <label className="settings-button settings-upload-button">
              Upload photo
              <input type="file" accept="image/*" hidden onChange={saveAvatarFile} />
            </label>
            {avatarUrl && (
              <button type="button" className="settings-button settings-button-secondary" onClick={removeAvatar}>
                Remove
              </button>
            )}
          </div>
        </div>
        <p className="muted">With no photo, the header shows the initials from your display name.</p>
        {avatarMessage && (
          <p className={`settings-message ${avatarMessage.kind}`}>{avatarMessage.text}</p>
        )}

        <form onSubmit={saveProfile}>
          <div className="setting-row">
            <span>Display Name</span>
            <div className="settings-control">
              <input
                className="settings-input"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={100}
                aria-label="Display name"
              />
              <button className="settings-button" type="submit" disabled={savingProfile || !displayName.trim()}>
                Save
              </button>
            </div>
          </div>
          <div className="setting-row">
            <span>Email</span>
            <span className="settings-readonly">{profile?.email || user?.email || '—'}</span>
          </div>
        </form>

        {profileMessage && (
          <p className={`settings-message ${profileMessage.kind}`}>{profileMessage.text}</p>
        )}
      </section>
      )}

      {tab === 'security' && <PasswordSettings isDemo={isDemo} profile={profile} />}
    </>
  );
}
