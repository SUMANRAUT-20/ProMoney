import { useState } from 'react';
import { Landmark, Plus, ReceiptText, Wallet } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { currentMonthISO, money, todayISO } from '../../utils/formatters';
import { buildHomeSummary, getMonthlySavingsSeries } from '../../utils/financeMath';
import { calendarLabel } from '../../i18n/calendarLabel';
import TransactionFormModal from '../transactions/TransactionFormModal';
import { AccountsCard, SpendingActivity } from './HomeActivity';
import { BillToPayCard, DailySpendingCard, GoalFundCard, RecentList } from './DailySpending';
import { NeedsAttention, NidhiAlert, SavingsGoals } from './HomeSections';
import { warningLabel } from './warningLabel';
import './home.css';

// Home in the daily-spending design (dashboard redesign spec,
// 2026-12-01): greeting header, three stat cards, the daily
// spending chart with the bill/goal spotlights, recent
// transactions, the Nidhi one-line alert as a slim strip, and the
// remaining Home sections below. Every figure comes from
// buildHomeSummary / financeMath — identical to the previous Home.
export default function DashboardView() {
  const { user } = useAuth();
  const { accounts, transactions, budgets, bills, goals, categories, preferences, t, language } = useFinance();
  const [recordOpen, setRecordOpen] = useState(false);
  const today = todayISO();
  const month = currentMonthISO();
  const home = buildHomeSummary({
    accounts,
    transactions,
    budgets,
    bills,
    goals,
    categories,
    preferences,
    today,
    month,
  });

  const hour = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Tokyo', hour: '2-digit', hour12: false }));
  const greeting = t(hour < 12 ? 'home.greetingMorning' : hour < 18 ? 'home.greetingAfternoon' : 'home.greetingEvening');
  const firstName = String(user?.display_name || '').trim().split(/\s+/)[0];
  const [ty, tm, td] = today.split('-').map(Number);
  const dateLabel = calendarLabel(
    {
      en: 'en-GB', ja: 'ja-JP', my: 'my-MM', ru: 'ru-RU', ne: 'ne-NP',
      hi: 'hi-IN', ko: 'ko-KR', 'zh-cn': 'zh-CN', 'zh-tw': 'zh-TW',
      th: 'th-TH', vi: 'vi-VN', fil: 'fil-PH', id: 'id-ID', ms: 'ms-MY',
      ar: 'ar-EG', pt: 'pt-BR', es: 'es-ES', tr: 'tr-TR', sv: 'sv-SE',
      nb: 'nb-NO', da: 'da-DK', pl: 'pl-PL', de: 'de-DE', fr: 'fr-FR',
      it: 'it-IT', nl: 'nl-NL', uk: 'uk-UA', bn: 'bn-BD', ur: 'ur-PK', ta: 'ta-IN',
    }[language] || 'en-GB',
    { month: 'long', day: 'numeric', year: 'numeric' },
    t,
  )(new Date(ty, tm - 1, td));

  const safe = home.safeToSpend;
  // The engine already ranks unpaid bills (overdue first, then
  // nearest due) — the spotlight is simply its first entry.
  const bill = home.billsToPay.items[0] || null;
  const goal = home.goalRings.find((g) => !g.completed) || home.goalRings[0] || null;

  return (
    <div className="home-stack ds">
      <header className="ds-head ds-reveal" style={{ '--d': '0ms' }}>
        <div>
          <h1 className="ds-greeting">
            {greeting}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="ds-date">{dateLabel}</p>
        </div>
        <button className="btn ds-add" type="button" onClick={() => setRecordOpen(true)}>
          <Plus size={17} /> {t('common.recordTransactions')}
        </button>
      </header>

      <section className="ds-kpis" aria-label={t('home.todayAtGlance')}>
        <div className="ds-kpi ds-kpi-safe ds-reveal" style={{ '--d': '50ms' }}>
          <span className="ds-kpi-label">
            <Wallet size={17} /> {t('home.safeToSpendToday')}
          </span>
          <span className="ds-kpi-value">{money(Math.max(0, safe.dailySafe))}</span>
          <span className="ds-kpi-sub">
            {t('home.safeThisMonth', { amount: money(Math.max(0, safe.availablePool)), days: safe.daysLeft })}
          </span>
        </div>
        <div className="ds-kpi ds-kpi-balance ds-reveal" style={{ '--d': '110ms' }}>
          <span className="ds-kpi-label">
            <Landmark size={17} /> {t('home.availableBalance')}
          </span>
          <span className="ds-kpi-value">{money(home.moneyYouHold.spendable)}</span>
          <span className="ds-kpi-sub">{t('home.realMoneyLine', { amount: money(home.moneyYouHold.realMoney) })}</span>
        </div>
        <div className="ds-kpi ds-kpi-spent ds-reveal" style={{ '--d': '170ms' }}>
          <span className="ds-kpi-label">
            <ReceiptText size={17} /> {t('home.spentThisMonth')}
          </span>
          <span className="ds-kpi-value">{money(home.monthlySummary.expense)}</span>
        </div>
      </section>

      <div className="ds-grid">
        <div className="ds-main">
          <DailySpendingCard transactions={transactions} today={today} />
          <RecentList transactions={home.recentTransactions} />
        </div>
        <div className="ds-side">
          {bill && <BillToPayCard bill={bill} />}
          {goal && <GoalFundCard goal={goal} />}
        </div>
      </div>

      <div className="ds-nidhi ds-reveal" style={{ '--d': '230ms' }}>
        <NidhiAlert alertText={home.warnings.length ? warningLabel(home.warnings[0], t) : t('home.nidhiOnTrack', { amount: money(safe.dailySafe) })} />
      </div>

      <div className="home-grid ds-rest">
        <NeedsAttention bills={home.billsToPay} warnings={home.warnings} preferences={preferences} />
        <SavingsGoals goals={home.goalRings} />
        <AccountsCard accounts={home.moneyYouHold.accountBreakdown} />
        <SpendingActivity series={getMonthlySavingsSeries(transactions).slice(-6)} />
      </div>

      {recordOpen && <TransactionFormModal transaction={null} onClose={() => setRecordOpen(false)} />}
    </div>
  );
}
