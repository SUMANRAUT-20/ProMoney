import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Scale } from 'lucide-react';
import { Metric } from '../../components/ui';
import { useFinance } from '../../context/FinanceContext';
import { apiClient } from '../../services/api';
import { downloadTransactionsPdf } from '../../utils/exportPdf';
import { downloadTransactionsXlsx } from '../../utils/exportXlsx';
import { exportTransactionsCsv, money } from '../../utils/formatters';
import { TRANSFER_KINDS } from '../../utils/financeMath';
import { categoryLabel } from '../../i18n/categoryLabel';
import { calendarLabel } from '../../i18n/calendarLabel';
import './detailedReport.css';

const EMPTY_FILTERS = { month: '', accountId: '', categoryId: '', note: '' };
const SUMMARY_ICONS = [ArrowDownLeft, ArrowUpRight, Scale];
const REPORT_KEYS = {
  Date: 'tx.date', Item: 'rep.detailItem', Note: 'tx.note', 'Amount (JPY)': 'tx.amountJpy',
  'Total in': 'rep.detailIn', 'Total out': 'rep.detailOut', Net: 'rep.detailNet',
  'Spent on card': 'rep.detailCardSpent', Paid: 'bills.paid', 'Still owed (now)': 'rep.detailCardOwed',
};

function ReportResults({ report, filterLine, categories }) {
  const { t } = useFinance();
  const columns = report.columns.map((label) => t(REPORT_KEYS[label] ?? label));
  const itemLabel = (item, kind) => {
    if (kind === 'card_payment') return t('tx.cardPayment');
    if (TRANSFER_KINDS.includes(kind)) return t('tx.transfer');
    if (item === 'Uncategorized' && !categories.some(({ name }) => name === item)) return t('tx.uncategorized');
    return categoryLabel(item, categories, t);
  };
  return (
    <>
      <div className="metrics-grid">
        {report.summary.map(([label, amount], index) => (
          <Metric key={label} icon={SUMMARY_ICONS[index]} label={t(REPORT_KEYS[label] ?? label)} value={money(amount)} accent={index === 2} />
        ))}
      </div>
      <p className="detail-filter-line" aria-live="polite">{filterLine}</p>
      {report.rows.length ? (
        <table className="finance-table stack-table detail-report-table" role="table">
          <thead>
            <tr role="row">{columns.map((label, index) => (
              <th key={label} scope="col" className={index === 3 ? 'align-right' : undefined}>{label}</th>
            ))}</tr>
          </thead>
          <tbody>
            {report.rows.map(({ id, date, item, note, kind, amount, showPlus }) => (
              <tr key={id} role="row" className={kind === 'card_payment' ? 'detail-card-payment' : undefined}>
                <td role="cell" data-label={columns[0]}>{date}</td>
                <td role="cell" data-label={columns[1]}>{itemLabel(item, kind)}</td>
                <td role="cell" data-label={columns[2]} className="detail-note">{note}</td>
                <td role="cell" data-label={columns[3]} className="align-right">
                  <strong className={amount < 0 ? 'negative' : showPlus ? 'positive' : undefined}>
                    {showPlus ? '+' : ''}{money(amount)}
                  </strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p role="status" className="muted">{t('rep.detailEmpty')}</p>}
      <dl className="detail-totals" aria-label={t('rep.detailTotals')}>
        {report.summary.map(([label, amount]) => (
          <div key={label}><dt>{t(REPORT_KEYS[label] ?? label)}</dt><dd>{money(amount)}</dd></div>
        ))}
      </dl>
    </>
  );
}

export function ReportExportActions({ report, exporting, onExport }) {
  const { t } = useFinance();
  return (
    <div className="detail-export-actions">
      {['pdf', 'xlsx', 'csv'].map((format) => (
        <button key={format} className="btn secondary compact" type="button"
          disabled={!report || exporting} onClick={() => onExport(format)}>
          {t('rep.detailExport', { format: format.toUpperCase() })}
        </button>
      ))}
    </div>
  );
}

export default function DetailedReport() {
  const { accounts, categories, transactions, language, t } = useFinance();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const months = [...new Set(transactions.map((tx) => tx.transaction_date.slice(0, 7)))].sort().reverse();
  const activeFilters = Object.entries({ ...filters, note: filters.note.trim() }).filter(([, value]) => value);
  const query = new URLSearchParams(activeFilters).toString();
  const requestKey = query + ':' + revision;
  const current = result?.key === requestKey ? result : null;
  const report = current?.data;
  const monthLabel = calendarLabel(language, { month: 'long', year: 'numeric', timeZone: 'UTC' }, t);
  const monthName = (month) => monthLabel(new Date(month + '-01T00:00:00Z'));
  const filtersShown = [
    filters.month && monthName(filters.month),
    accounts.find(({ id }) => String(id) === filters.accountId)?.name,
    categoryLabel(categories.find(({ id }) => String(id) === filters.categoryId)?.name, categories, t),
    filters.note.trim() && t('rep.detailNote', { note: filters.note.trim() }),
  ].filter(Boolean);
  const filterLine = t('rep.detailShowing', { filters: filtersShown.join(' · ') || t('rep.detailAllData') });

  useEffect(() => {
    const controller = new AbortController();
    apiClient.getDetailedReport(query, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, error: error.message });
      });
    return () => controller.abort();
  }, [query, requestKey]);

  function updateFilters(next) {
    setExportError('');
    setFilters(next);
  }

  async function exportReport(format) {
    setExporting(true);
    setExportError('');
    const fileName = 'promoney-detailed-report.' + format;
    try {
      if (format === 'csv') exportTransactionsCsv(report);
      if (format === 'xlsx') await downloadTransactionsXlsx({ detail: report, fileName });
      if (format === 'pdf') {
        const file = await apiClient.getDetailedReport(query, { version: report.version });
        await downloadTransactionsPdf({ file, fileName });
      }
    } catch (error) {
      setExportError(error.message);
      if (error.status === 412) setRevision((value) => value + 1);
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className="section-card card detail-report" aria-labelledby="detailed-report-heading">
      <div className="section-title">
        <h2 id="detailed-report-heading">{t('rep.detailTitle')}</h2>
        <ReportExportActions report={report} exporting={exporting} onExport={exportReport} />
      </div>
      <div className="form detail-filters">
        <label>
          {t('rep.month')}
          <select aria-label={t('rep.month')} value={filters.month} onChange={(event) => updateFilters({ ...filters, month: event.target.value })}>
            <option value="">{t('tx.allMonths')}</option>
            {months.map((month) => <option key={month} value={month}>{monthName(month)}</option>)}
          </select>
        </label>
        <label>
          {t('tx.account')}
          <select aria-label={t('tx.account')} value={filters.accountId} onChange={(event) => updateFilters({ ...filters, accountId: event.target.value })}>
            <option value="">{t('rep.detailAllAccounts')}</option>
            {accounts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          {t('rep.detailCategory')}
          <select aria-label={t('rep.detailCategory')} value={filters.categoryId} onChange={(event) => updateFilters({ ...filters, categoryId: event.target.value })}>
            <option value="">{t('tx.allCategories')}</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{categoryLabel(name, categories, t)}</option>)}
          </select>
        </label>
        <label>
          {t('rep.detailNoteSearch')}
          <input type="search" maxLength={255} value={filters.note} placeholder={t('rep.detailSearchNotes')}
            onChange={(event) => updateFilters({ ...filters, note: event.target.value })} />
        </label>
      </div>
      {query && <button type="button" className="text-action detail-clear" onClick={() => updateFilters(EMPTY_FILTERS)}>{t('rep.detailClear')}</button>}
      {exportError && <p className="form-error" role="alert">{exportError}</p>}
      {!current && <p className="loading-state" role="status">{t('rep.detailLoading')}</p>}
      {current?.error && <p className="form-error" role="alert">{current.error}</p>}
      {report && <ReportResults report={report} filterLine={filterLine} categories={categories} />}
    </section>
  );
}
