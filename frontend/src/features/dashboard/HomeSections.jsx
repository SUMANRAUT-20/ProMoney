import { useState } from 'react';
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Bot, CheckCircle2, ReceiptText, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Amount, EmptyState } from '../../components/ui';
import { useFinance } from '../../context/FinanceContext';
import { formatDate, money } from '../../utils/formatters';
import { categoryLabel } from '../../i18n/categoryLabel';
import { warningLabel } from './warningLabel';

function Bills({ bills }) {
  const navigate = useNavigate();
  const { categories, t } = useFinance();

  return (
    <section className="home-attention-section" aria-label={t('home.billsToPay')}>
      <div className="section-title">
        <h3>{t('home.billsToPay')}</h3>
        <button className="text-action" type="button" onClick={() => navigate('/bills')}>
          {t('home.manageBills')}
        </button>
      </div>

      {bills.items.length === 0 ? (
        <EmptyState
          icon="🧾"
          title={t('home.noUnpaidBills')}
          description={t('home.noUnpaidBillsDesc')}
          action={
            <button className="btn secondary compact" type="button" onClick={() => navigate('/bills')}>
              {t('home.goToBills')}
            </button>
          }
        />
      ) : (
        <div className="home-bill-list">
          {bills.items.slice(0, 5).map((bill) => (
            <div key={bill.id} className={`home-bill-item ${bill.isOverdue ? 'overdue' : ''}`}>
              <div className="home-bill-description">
                <ReceiptText size={17} color={bill.isOverdue ? 'var(--red)' : 'var(--green)'} />
                <div>
                  <strong>{bill.name}</strong>
                  <div className="muted small">
                    {categoryLabel(bill.category, categories, t)} · {formatDate(bill.due_date)}
                  </div>
                </div>
              </div>
              <div className="home-bill-amount">
                <strong>{money(bill.amount)}</strong>
                <span className="home-bill-due-tag">{bill.isOverdue
                  ? t(bill.daysDiff === -1 ? 'home.overdueOne' : 'home.overdueMany', { days: -bill.daysDiff })
                  : t(bill.daysDiff === 0 ? 'home.dueToday' : bill.daysDiff === 1 ? 'home.dueInOne' : 'home.dueInMany', { days: bill.daysDiff })}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="home-bills-footer">
        <span className="muted">{t('home.totalStillDue')}</span>
        <strong>{money(bills.totalStillDueThisMonth)}</strong>
      </div>
    </section>
  );
}

function Warnings({ warnings, preferences }) {
  const navigate = useNavigate();
  const { t } = useFinance();

  return (
    <section className="home-attention-section home-warning-section" aria-label={t('home.warningsStrip')}>
      <div className="section-title">
        <h3>{t('home.warningsTitle')}</h3>
        <button className="text-action" type="button" onClick={() => navigate('/settings')}>
          {t('home.thresholds', { percent: preferences.budget_warning_percent ?? 20, days: preferences.bill_reminder_days ?? 3 })}
        </button>
      </div>

      <div className="home-warnings-strip">
        {warnings.length === 0 ? (
          <div className="home-warning-item">
            <CheckCircle2 size={17} color="var(--green)" />
            <span>{t('home.allClear')}</span>
          </div>
        ) : (
          warnings.map((w, idx) => (
            <div key={`${w.kind}-${idx}`} className={`home-warning-item ${w.severity || 'warning'}`} role="alert">
              <AlertTriangle size={17} />
              <span>{warningLabel(w, t)}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export function NeedsAttention({ bills, warnings, preferences }) {
  const { t } = useFinance();
  return (
    <section className="section-card card home-attention" aria-labelledby="home-attention-title">
      <h2 id="home-attention-title">{t('home.needsAttention')}</h2>
      <Bills bills={bills} />
      <Warnings warnings={warnings} preferences={preferences} />
    </section>
  );
}

function GoalProgressRing({ goal }) {
  const { t } = useFinance();
  const label = goal.isZeroTarget ? t('goals.setTarget') : goal.ringLabel;
  const size = 84;
  const strokeWidth = 7;
  const radius = 34;
  const circumference = 213.6;
  const dashOffset = goal.isZeroTarget
    ? circumference
    : circumference - (goal.bar_percent / 100) * circumference;

  return (
    <div className="home-goal-ring-card">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${goal.title}: ${label}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        {!goal.isZeroTarget && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--green)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
        <text
          x="50%"
          y="50%"
          dominantBaseline="central"
          textAnchor="middle"
          fontSize={goal.isZeroTarget ? '9.5' : '13'}
          fontWeight="700"
          fill="var(--text)"
        >
          {label}
        </text>
      </svg>
      <strong style={{ fontSize: 13 }}>{goal.title}</strong>
      <span className="muted small">
        {money(goal.saved_amount)} / {money(goal.target_amount)}
      </span>
    </div>
  );
}

export function SavingsGoals({ goals }) {
  const navigate = useNavigate();
  const { t } = useFinance();

  return (
    <section className="section-card card home-goals" aria-label={t('home.savingsGoalsRings')}>
      <div className="section-title">
        <h2>{t('home.savingsGoals')}</h2>
        <button className="text-action" type="button" onClick={() => navigate('/goals')}>
          {t('home.viewGoals')}
        </button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon="🎯"
          title={t('home.noGoalsYet')}
          description={t('home.noGoalsDesc')}
          action={
            <button className="btn secondary compact" type="button" onClick={() => navigate('/goals')}>
              {t('home.addGoal')}
            </button>
          }
        />
      ) : (
        <div className="home-goals-rings-grid">
          {goals.slice(0, 4).map((goal) => (
            <GoalProgressRing key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </section>
  );
}

export function RecentTransactions({ transactions }) {
  const navigate = useNavigate();
  const { t } = useFinance();

  return (
    <section className="section-card card home-recent" aria-label={t('home.recentTransactions')}>
      <div className="section-title">
        <h2>{t('home.recentTransactionsCaps')}</h2>
        <button className="text-action" type="button" onClick={() => navigate('/transactions')}>
          {t('home.seeAll')}
        </button>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          icon="💳"
          title={t('home.noTransactionsYet')}
          description={t('home.noTransactionsDesc')}
          action={
            <button className="btn primary compact" type="button" onClick={() => navigate('/transactions')}>
              {t('common.recordTransactions')}
            </button>
          }
        />
      ) : (
        <div className="recent-list">
          {transactions.map((tx) => (
            <div key={tx.id} className="recent-row">
              <div className={`transaction-dot ${tx.kind}`}>
                {tx.kind === 'income' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
              </div>
              <div>
                <strong>{tx.displayTitle}</strong>
                <small>
                  {tx.categoryName} · {formatDate(tx.transaction_date)}
                </small>
              </div>
              <div className="recent-amount">
                <Amount amount={tx.amount} type={tx.kind} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function NidhiAlert({ alertText }) {
  const navigate = useNavigate();
  const { t } = useFinance();
  const [quickQuestion, setQuickQuestion] = useState('');

  const handleQuickAsk = (event) => {
    event.preventDefault();
    const q = quickQuestion.trim();
    if (!q) {
      navigate('/labo');
      return;
    }
    navigate(`/labo?q=${encodeURIComponent(q)}`);
  };

  return (
    <section className="section-card card home-nidhi" aria-label={t('home.nidhiAlertAria')}>
      <div className="home-labo-bar">
        <div className="home-labo-alert-line">
          <Bot size={20} color="var(--green)" style={{ flexShrink: 0 }} />
          <div>
            <strong>Nidhi:</strong> <span>{alertText}</span>
          </div>
        </div>

        <form className="labo-input-row" onSubmit={handleQuickAsk}>
          <input
            type="text"
            value={quickQuestion}
            onChange={(e) => setQuickQuestion(e.target.value)}
            placeholder={t('home.askNidhiPlaceholder')}
            maxLength={500}
            aria-label={t('home.quickAskNidhi')}
          />
          <button type="submit" className="btn primary compact">
            <Send size={14} /> {t('home.askNidhi')}
          </button>
        </form>
      </div>
    </section>
  );
}
