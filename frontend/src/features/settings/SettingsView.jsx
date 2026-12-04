import { useEffect, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { SUPPORTED_UI_LANGUAGES, UI_LANGUAGE_NAMES } from '../../i18n/translations';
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
  { value: 'DD MMM YYYY', labelKey: 'set.monthDateExample' },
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
        // Language follows the same rule: a stale server copy (e.g. a
        // save the backend rejected) flipped the UI on every visit.
        const liveSafePrefs = { ...loadedPrefs };
        delete liveSafePrefs.language;
        setPreferences(liveSafePrefs);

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
              : 'set.loadFailed'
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
      // Same rule as the mount load: the response's language field
      // is the server's copy and must not stomp the live language.
      const savedSafe = { ...saved };
      delete savedSafe.language;
      setPreferences(savedSafe);
      targetMsgSetter({ kind: 'success', text: 'set.saved' });
    } catch (err) {
      targetMsgSetter({
        kind: 'error',
        text: err.status ? err.message : 'set.saveFailed',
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
      setEngineMessage({ kind: 'error', text: 'set.budgetInvalid' });
      return;
    }
    if (!Number.isInteger(remindDays) || remindDays < 0 || remindDays > 30) {
      setEngineMessage({ kind: 'error', text: 'set.reminderInvalid' });
      return;
    }
    if (!Number.isSafeInteger(minBuf) || minBuf < 0) {
      setEngineMessage({ kind: 'error', text: 'set.bufferInvalid' });
      return;
    }
    if (pDay !== null && (!Number.isInteger(pDay) || pDay < 1 || pDay > 31)) {
      setEngineMessage({ kind: 'error', text: 'set.paydayInvalid' });
      return;
    }
    if (expInc !== null && (!Number.isSafeInteger(expInc) || expInc < 0)) {
      setEngineMessage({ kind: 'error', text: 'set.incomeInvalid' });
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
      setAvatarMessage({ kind: 'success', text: 'set.photoSaved' });
    } catch (err) {
      setAvatarMessage({
        kind: 'error',
        text: err.status ? err.message : 'set.photoSaveFailed',
      });
    }
  };

  const removeAvatar = async () => {
    setAvatarMessage(null);
    try {
      await apiClient.updateAvatar({ avatar_data_url: null });
      setAvatarUrl(null);
      updateUser({ avatar_data_url: null });
      setAvatarMessage({ kind: 'success', text: 'set.photoRemoved' });
    } catch (err) {
      setAvatarMessage({
        kind: 'error',
        text: err.status ? err.message : 'set.photoRemoveFailed',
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
      setProfileMessage({ kind: 'success', text: 'set.profileSaved' });
    } catch (err) {
      setProfileMessage({
        kind: 'error',
        text: err.status ? err.message : 'set.profileSaveFailed',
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
          <p className="settings-message error">{t(loadError)}</p>
        </section>
      )}

      <div className="settings-tabs" role="tablist" aria-label={t('set.sections')}>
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
      <section className="section-card card settings-card" aria-label={t('set.engineTitle')}>
        <h2>{t('set.engineTitle')}</h2>
        <p className="muted">
          {t('set.engineHint')}
        </p>

        <form onSubmit={handleSaveEngineRules}>
          <div className="setting-row">
            <div>
              <strong>{t('set.budgetThreshold')}</strong>
              <div className="muted small">{t('set.budgetHint')}</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="1"
              max="100"
              step="1"
              value={budgetWarningPct}
              onChange={(e) => setBudgetWarningPct(e.target.value)}
              aria-label={t('set.budgetThreshold')}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>{t('set.billWindow')}</strong>
              <div className="muted small">{t('set.billHint')}</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="0"
              max="30"
              step="1"
              value={billReminderDays}
              onChange={(e) => setBillReminderDays(e.target.value)}
              aria-label={t('set.billWindow')}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>{t('set.buffer')}</strong>
              <div className="muted small">{t('set.bufferHint')}</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="0"
              step="1000"
              value={minimumBuffer}
              onChange={(e) => setMinimumBuffer(e.target.value)}
              aria-label={t('set.buffer')}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>{t('set.payday')}</strong>
              <div className="muted small">{t('set.paydayHint')}</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="1"
              max="31"
              step="1"
              value={paydayDay}
              placeholder={t('set.paydayExample')}
              onChange={(e) => setPaydayDay(e.target.value)}
              aria-label={t('set.payday')}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>{t('set.income')}</strong>
              <div className="muted small">{t('set.incomeHint')}</div>
            </div>
            <input
              className="settings-input"
              type="number"
              min="0"
              step="1000"
              value={expectedIncome}
              placeholder={t('set.incomeExample')}
              onChange={(e) => setExpectedIncome(e.target.value)}
              aria-label={t('set.income')}
            />
          </div>

          {creditCards.length > 0 && (
            <div className="setting-row" style={{ alignItems: 'flex-start' }}>
              <div>
                <strong>{t('set.cardDays')}</strong>
                <div className="muted small">{t('set.cardDaysHint')}</div>
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {creditCards.map((card) => {
                  const sched = cardSchedules[card.id] || { closing_day: 15, payment_day: 27 };
                  return (
                    <div key={card.id} className="settings-control" style={{ flexWrap: 'wrap' }}>
                      <span className="small" style={{ fontWeight: 600, minWidth: 110 }}>{card.name}:</span>
                      <label className="small">
                        {t('set.closeDay')}{' '}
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
                        {t('set.payDay')}{' '}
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
              <strong>{t('set.warningSwitches')}</strong>
              <div className="muted small">{t('set.warningSwitchesHint')}</div>
            </div>
            <div className="segmented" style={{ flexWrap: 'wrap' }}>
              {[
                ['budget', 'set.warningBudget'],
                ['pace', 'set.warningPace'],
                ['bills', 'set.warningBills'],
                ['goals', 'set.warningGoals'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={warningSwitches[key] ? 'selected' : ''}
                  aria-pressed={Boolean(warningSwitches[key])}
                  onClick={() => toggleWarningSwitch(key)}
                >
                  {t(label)}: {t(warningSwitches[key] ? 'common.on' : 'common.off')}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
            <button type="submit" className="settings-button">
              {t('set.saveEngine')}
            </button>
          </div>
        </form>

        {engineMessage && (
          <p className={`settings-message ${engineMessage.kind}`} role="status">
            {t(engineMessage.text)}
          </p>
        )}
      </section>
      )}

      {tab === 'profile' && (
      <section className="section-card card settings-card">
        <h2>{t('settings.appearance')}</h2>
        <p className="muted">{t('set.themeHint')}</p>

        <div className="setting-row">
          <span>{t('set.theme')}</span>
          <div className="segmented theme-picker">
            <button
              type="button"
              className={theme === 'light' ? 'selected' : ''}
              onClick={() => { setTheme('light'); savePreferences({ theme: 'light' }); }}
            >
              {t('set.light')}
            </button>
            <button
              type="button"
              className={theme === 'dark' ? 'selected' : ''}
              onClick={() => { setTheme('dark'); savePreferences({ theme: 'dark' }); }}
            >
              {t('set.dark')}
            </button>
            
          </div>
        </div>

                <div className="setting-row">
          <div>
            <span>{t('set.language')}</span>
            <div className="muted small">{t('set.languageDesc')}</div>
          </div>
          <select
            className="settings-select"
            aria-label={t('set.language')}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {SUPPORTED_UI_LANGUAGES.map((code) => (
              <option key={code} value={code}>{UI_LANGUAGE_NAMES[code]}</option>
            ))}
          </select>
        </div>

        <div className="setting-row">
          <span>{t('set.dateFormat')}</span>
          <select
            className="settings-select"
            aria-label={t('set.dateFormat')}
            value={preferences.date_format}
            onChange={(event) => {
              setPreferences({ date_format: event.target.value });
              savePreferences({ date_format: event.target.value });
            }}
          >
            {DATE_FORMATS.map((format) => (
              <option key={format.value} value={format.value}>
                {format.labelKey ? t(format.labelKey) : format.label}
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
            aria-label={t('set.weekStartsOn')}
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
          <p className={`settings-message ${prefsMessage.kind}`}>{t(prefsMessage.text)}</p>
        )}
      </section>
      )}

      {tab === 'profile' && (
      <section className="section-card card settings-card">
        <h2>{t('set.profileTitle')}</h2>
        <p className="muted">{t('set.profileHint')}</p>

        <div className="setting-row">
          <span>{t('set.photo')}</span>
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
              {t('set.uploadPhoto')}
              <input type="file" accept="image/*" hidden onChange={saveAvatarFile} />
            </label>
            {avatarUrl && (
              <button type="button" className="settings-button settings-button-secondary" onClick={removeAvatar}>
                {t('common.remove')}
              </button>
            )}
          </div>
        </div>
        <p className="muted">{t('set.photoHint')}</p>
        {avatarMessage && (
          <p className={`settings-message ${avatarMessage.kind}`}>{t(avatarMessage.text)}</p>
        )}

        <form onSubmit={saveProfile}>
          <div className="setting-row">
            <span>{t('set.displayName')}</span>
            <div className="settings-control">
              <input
                className="settings-input"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={100}
                aria-label={t('set.displayName')}
              />
              <button className="settings-button" type="submit" disabled={savingProfile || !displayName.trim()}>
                {t('common.save')}
              </button>
            </div>
          </div>
          <div className="setting-row">
            <span>{t('auth.email')}</span>
            <span className="settings-readonly">{profile?.email || user?.email || '—'}</span>
          </div>
        </form>

        {profileMessage && (
          <p className={`settings-message ${profileMessage.kind}`}>{t(profileMessage.text)}</p>
        )}
      </section>
      )}

      {tab === 'security' && <PasswordSettings isDemo={isDemo} profile={profile} />}
    </>
  );
}
