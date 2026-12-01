import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, PiggyBank, Plus, TrendingUp, Wallet } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { EmptyState, Metric, PageHeading, ProgressBar } from '../../components/ui';
import { currentMonthISO, formatMonth, money, prevMonthISO } from '../../utils/formatters';
import { getCategoryBreakdown, getMonthlySavingsSeries, getMonthlySummary } from '../../utils/financeMath';
import DetailedReport from './DetailedReport';

function SavingsGrowthSvg({ series }) {
  const values = series.map((item) => item.cumulative);
  const minVal = Math.min(0, ...values);
  const maxVal = Math.max(1, ...values);
  const span = Math.max(1, maxVal - minVal);
  const left = 64;
  const right = Math.max(576, left + (series.length - 1) * 116);
  const top = 30;
  const bottom = 166;

  const toPoint = (item, index) => {
    const x = series.length === 1 ? (left + right) / 2 : left + (index / (series.length - 1)) * (right - left);
    const y = bottom - ((item.cumulative - minVal) / span) * (bottom - top);
    return { ...item, x: Math.round(x), y: Math.round(y) };
  };

  const points = series.map(toPoint);
  const latest = points.at(-1);
  const zeroY = Math.round(bottom - ((0 - minVal) / span) * (bottom - top));
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <svg className="report-savings-plot" viewBox={`0 0 ${right + 64} 205`} width="100%" role="img" aria-label="Cumulative savings growth across months">
      <line x1={left} y1={top} x2={right} y2={top} stroke="var(--border)" strokeDasharray="4 4" />
      <line x1={left} y1={zeroY} x2={right} y2={zeroY} stroke="var(--border)" />
      {latest && <line x1={latest.x} y1={top} x2={latest.x} y2={bottom} stroke="var(--border-accent)" strokeDasharray="4 4" />}
      {points.length > 1 && (
        <polyline fill="none" stroke="var(--green)" strokeWidth="3" strokeLinejoin="round" points={polylinePoints} />
      )}
      {points.map((p) => (
        <g key={p.month}>
          <circle cx={p.x} cy={p.y} r={p === latest ? 6 : 4} fill="var(--green)" stroke="var(--surface)" strokeWidth="2" />
          <text x={p.x} y={Math.max(16, p.y - 10)} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">
            {money(p.cumulative)}
          </text>
          <text x={p.x} y="190" textAnchor="middle" fontSize="11" fill="var(--muted)">
            {formatMonth(p.month)}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function ReportsView() {
  const navigate = useNavigate();
  const { transactions, categories } = useFinance();
  const [selectedMonth, setSelectedMonth] = useState(currentMonthISO);

  const prevMonth = prevMonthISO(selectedMonth, -1);
  const currentSummary = getMonthlySummary(transactions, selectedMonth);
  const lastSummary = getMonthlySummary(transactions, prevMonth);
  const breakdown = getCategoryBreakdown(transactions, selectedMonth, categories);
  const series = getMonthlySavingsSeries(transactions);

  const totalSaved = series.length > 0 ? series[series.length - 1].cumulative : 0;
  const growthDelta = currentSummary.net - lastSummary.net;
  const growthPct = lastSummary.net !== 0 ? Math.round((growthDelta / Math.abs(lastSummary.net)) * 100) : null;
  const growthLabel = `${growthDelta >= 0 ? '+' : ''}${money(growthDelta)}${
    growthPct !== null ? ` (${growthPct >= 0 ? '+' : ''}${growthPct}%)` : ''
  }`;

  return (
    <>
      <PageHeading
        title="Reports & Insights"
        subtitle="Monthly category spending breakdown and cumulative JPY savings growth."
        action={
          <label className="inline-editor" style={{ marginTop: 0, alignItems: 'center' }}>
            <CalendarDays size={18} />
            <input
              type="month"
              value={selectedMonth}
              aria-label="Report month"
              onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
            />
          </label>
        }
      />
      <p className="muted small">Want this explained? <Link className="text-action" to="/labo">Ask Nidhi</Link></p>

      <section className="dashboard-metrics">
        <Metric
          accent
          icon={PiggyBank}
          label="Total saved (all months)"
          value={money(totalSaved)}
          small={`Across ${series.length} recorded ${series.length === 1 ? 'month' : 'months'}`}
        />
        <Metric
          icon={TrendingUp}
          label="Growth vs last month"
          value={growthLabel}
          small={`${formatMonth(selectedMonth)} net ${money(currentSummary.net)} vs ${formatMonth(prevMonth)} ${money(lastSummary.net)}`}
        />
        <Metric
          icon={Wallet}
          label={`Income (${formatMonth(selectedMonth)})`}
          value={money(currentSummary.income)}
          small="Selected month inflows"
        />
        <Metric
          icon={ArrowUpRight}
          label={`Expenses (${formatMonth(selectedMonth)})`}
          value={money(currentSummary.expense)}
          small={`${breakdown.items.length} active categories`}
        />
      </section>

      <div className="two-col-chart" style={{ marginTop: 0, marginBottom: 16 }}>
        <section className="section-card card" style={{ marginBottom: 0 }}>
          <div className="section-title">
            <h2>Savings Growth Across Months</h2>
            <span className="muted small">Cumulative net saved (income − expenses)</span>
          </div>
          {series.length === 0 ? (
            <EmptyState
              icon="📈"
              title="No monthly history yet"
              description="Record income and expenses to plot your cumulative JPY savings growth line."
              action={
                <button className="btn primary" type="button" onClick={() => navigate('/transactions')}>
                  <Plus size={15} /> Record transactions
                </button>
              }
            />
          ) : (
            <>
              <SavingsGrowthSvg series={series} />
              <div className="report-series">
                <table className="finance-table stack-table" role="table">
                  <thead>
                    <tr role="row">
                      <th>Month</th>
                      <th className="align-right">Income</th>
                      <th className="align-right">Expenses</th>
                      <th className="align-right">Monthly Saved</th>
                      <th className="align-right">Cumulative</th>
                    </tr>
                  </thead>
                  <tbody>
                    {series.map((row) => (
                      <tr role="row" key={row.month}>
                        <td role="cell" data-label="Month" className="table-strong">{formatMonth(row.month)}</td>
                        <td role="cell" data-label="Income" className="align-right positive">{money(row.income)}</td>
                        <td role="cell" data-label="Expenses" className="align-right negative">{money(row.expense)}</td>
                        <td role="cell" data-label="Monthly Saved" className={`align-right ${row.net >= 0 ? 'positive' : 'negative'}`}>{money(row.net)}</td>
                        <td role="cell" data-label="Cumulative" className="align-right table-strong">{money(row.cumulative)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        <section className="section-card card" style={{ marginBottom: 0 }}>
          <div className="section-title">
            <h2>Category Breakdown ({formatMonth(selectedMonth)})</h2>
            <span className="muted small">Total: {money(breakdown.totalExpense)}</span>
          </div>
          {breakdown.items.length === 0 ? (
            <EmptyState
              icon="🥧"
              title={`No expenses in ${formatMonth(selectedMonth)}`}
              description="Record transactions in this month to see spending by category."
              action={
                <button className="btn primary" type="button" onClick={() => navigate('/transactions')}>
                  <Plus size={15} /> Record Expense
                </button>
              }
            />
          ) : (
            <div className="report-category-list">
              {breakdown.items.map((cat) => (
                <div key={cat.id}>
                  <div className="report-category-row">
                    <strong>{cat.name}</strong>
                    <span>
                      {money(cat.amount)} <span className="muted">({cat.percent}%)</span>
                    </span>
                  </div>
                  <ProgressBar current={cat.amount} target={breakdown.totalExpense} color="green" />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <DetailedReport />
    </>
  );
}
