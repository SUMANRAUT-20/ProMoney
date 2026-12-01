import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  GraduationCap,
  HeartPulse,
  Home,
  Receipt,
  ReceiptText,
  ShoppingBag,
  ShoppingCart,
  Target,
  TrainFront,
  UtensilsCrossed,
  Wifi,
  Zap,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { money } from '../../utils/formatters';
import { getDailySpendingSeries, REFUND_KINDS } from '../../utils/financeMath';

// Daily-spending design blocks (dashboard redesign, 2026-12-01):
// the spending chart, the bill-to-pay card, the top-goal card and
// the recent transactions list. All totals come from financeMath —
// the chart is fed by getDailySpendingSeries, never by totals
// computed in the frontend.

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dayLabel(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${MONTHS_SHORT[m - 1]} ${d}`;
}

function niceCeil(value) {
  if (value <= 0) return 1000;
  for (const step of [1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 100000, 200000]) {
    if (value * 1.15 <= step) return step;
  }
  return Math.ceil((value * 1.15) / 100000) * 100000;
}

// Catmull-Rom to cubic Bezier smoothing for the line path.
function smoothPath(pts) {
  if (pts.length < 2) return pts.length ? `M ${pts[0].x} ${pts[0].y}` : '';
  let path = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    path += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return path;
}

export function DailySpendingCard({ transactions, today }) {
  const { t } = useFinance();
  const [days, setDays] = useState(7);
  const series = useMemo(
    () =>
      getDailySpendingSeries(transactions, today, days).map((p) => ({
        iso: p.date,
        label: dayLabel(p.date),
        spent: p.expense,
      })),
    [transactions, today, days],
  );

  const W = 720;
  const H = 232;
  const padL = 48;
  const padR = 12;
  const padT = 30;
  const padB = 26;
  const yMax = niceCeil(Math.max(...series.map((p) => p.spent)));
  const x = (i) => padL + (i * (W - padL - padR)) / Math.max(1, series.length - 1);
  const y = (v) => padT + (1 - v / yMax) * (H - padT - padB);
  const pts = series.map((p, i) => ({ ...p, x: x(i), y: y(p.spent) }));
  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1].x} ${H - padB} L ${pts[0].x} ${H - padB} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(yMax * f));
  const last = pts[pts.length - 1];
  const chipText = money(last.spent);
  const chipW = chipText.length * 7.4 + 18;
  const chipX = Math.min(Math.max(last.x - chipW / 2, padL), W - padR - chipW);
  const total = series.reduce((sum, p) => sum + p.spent, 0);

  return (
    <section className="ds-card ds-chart-card ds-reveal" style={{ '--d': '200ms' }} aria-label={t('home.dailySpending')}>
      <div className="ds-card-head">
        <h3>{t('home.dailySpending')}</h3>
        <select className="ds-select" value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label={t('home.chartPeriod')}>
          <option value={7}>{t('home.last7Days')}</option>
          <option value={30}>{t('home.last30Days')}</option>
        </select>
      </div>
      <svg className="ds-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('home.dailySpendingTotal', { total: money(total) })}>
        <defs>
          <linearGradient id="ds-area" x1="0" y1="0" x2="0" y2="1">
            <stop className="ds-stop-top" offset="0%" />
            <stop className="ds-stop-bottom" offset="100%" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line className="ds-grid-line" x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} />
            <text className="ds-axis" x={padL - 8} y={y(t) + 4} textAnchor="end">
              {t === 0 ? '¥0' : money(t)}
            </text>
          </g>
        ))}
        <path d={area} fill="url(#ds-area)" />
        <path className="ds-line" d={line} />
        {pts.map((p, i) =>
          days === 7 || i === pts.length - 1 ? (
            <text key={p.iso} className="ds-axis" x={p.x} y={H - 6} textAnchor="middle">
              {p.label}
            </text>
          ) : null,
        )}
        {pts.map((p, i) => (
          <circle
            key={p.iso}
            className={i === pts.length - 1 ? 'ds-dot-last' : 'ds-dot'}
            cx={p.x}
            cy={p.y}
            r={i === pts.length - 1 ? 5 : 3}
          />
        ))}
        <g>
          <rect className="ds-chip" x={chipX} y={Math.max(0, last.y - 36)} width={chipW} height={24} rx={8} />
          <text className="ds-chip-text" x={chipX + chipW / 2} y={Math.max(0, last.y - 36) + 16.5} textAnchor="middle">
            {chipText}
          </text>
        </g>
      </svg>
      {total === 0 && <p className="ds-empty">{t('home.noSpendingInPeriod')}</p>}
    </section>
  );
}

export function BillToPayCard({ bill }) {
  const { t } = useFinance();
  const overdue = bill.isOverdue;
  const n = Math.abs(bill.daysDiff);
  const pill = overdue
    ? t(n === 1 ? 'home.overdueOne' : 'home.overdueMany', { days: n })
    : bill.daysDiff === 0
      ? t('home.dueToday')
      : t(bill.daysDiff === 1 ? 'home.dueInOne' : 'home.dueInMany', { days: bill.daysDiff });
  return (
    <section className="ds-card ds-bill ds-reveal" style={{ '--d': '240ms' }} aria-label={t('home.billToPay')}>
      <Wifi className="ds-bill-wifi" size={96} aria-hidden="true" />
      <div className="ds-bill-head">
        <ReceiptText size={19} /> {t('home.billToPay')}
      </div>
      <p className="ds-bill-name">{bill.name}</p>
      <p className="ds-bill-amount">{money(bill.amount)}</p>
      <div className="ds-bill-foot">
        <span className={`ds-bill-pill${overdue ? ' overdue' : ''}`}>{pill}</span>
        <Link className="ds-bill-link" to="/bills">
          {t('home.viewBill')} <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}

export function GoalFundCard({ goal }) {
  const { t } = useFinance();
  return (
    <Link className="ds-card ds-goal ds-reveal" style={{ '--d': '280ms' }} to="/goals" aria-label={goal.title}>
      <div className="ds-goal-head">
        <span className="ds-icon-chip">
          <Target size={18} />
        </span>
        <h3>{goal.title}</h3>
      </div>
      <div className="ds-goal-row">
        <span>
          {t('home.goalProgress', { saved: money(goal.saved_amount), target: money(goal.target_amount) })}
        </span>
        <strong>{goal.isZeroTarget ? '—' : `${goal.progress_percent}%`}</strong>
      </div>
      <div className="ds-progress">
        <span style={{ width: `${goal.bar_percent}%` }} />
      </div>
    </Link>
  );
}

const ICON_RULES = [
  [/train|transit|rail|bus|transport/i, TrainFront],
  [/food|lunch|dining|restaurant|cafe|coffee/i, UtensilsCrossed],
  [/grocer|supermarket/i, ShoppingCart],
  [/shop|store|cloth/i, ShoppingBag],
  [/utilit|electric|gas|water/i, Zap],
  [/mobile|internet|fiber|phone/i, Wifi],
  [/health|medical|pharmacy|drug/i, HeartPulse],
  [/educat|school|book/i, GraduationCap],
  [/rent|house|home/i, Home],
];

function iconFor(categoryName) {
  for (const [rule, Icon] of ICON_RULES) if (rule.test(categoryName || '')) return Icon;
  return Receipt;
}

export function RecentList({ transactions }) {
  const { t } = useFinance();
  const rows = transactions.slice(0, 5);
  return (
    <section className="ds-card ds-recent ds-reveal" style={{ '--d': '300ms' }} aria-label={t('home.recentTransactions')}>
      <div className="ds-card-head">
        <h3>{t('home.recentTransactions')}</h3>
        <Link className="ds-view-all" to="/transactions">
          {t('home.viewAll')}
        </Link>
      </div>
      {rows.length === 0 && <p className="ds-empty">{t('home.noTransactionsYet')}</p>}
      <ul className="ds-recent-list">
        {rows.map((tx) => {
          const Icon = iconFor(tx.categoryName);
          const positive = tx.kind === 'income' || REFUND_KINDS.includes(tx.kind);
          return (
            <li key={tx.id}>
              <span className="ds-icon-chip">
                <Icon size={18} />
              </span>
              <span className="ds-recent-title">{tx.displayTitle}</span>
              <span className={`ds-recent-amount${positive ? ' positive' : ''}`}>
                {positive ? '+' : '−'}
                {money(tx.amount)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
