import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Scale } from 'lucide-react';
import { Metric } from '../../components/ui';
import { useFinance } from '../../context/FinanceContext';
import { apiClient } from '../../services/api';
import { downloadTransactionsPdf } from '../../utils/exportPdf';
import { downloadTransactionsXlsx } from '../../utils/exportXlsx';
import { exportTransactionsCsv, money } from '../../utils/formatters';
import './detailedReport.css';

const EMPTY_FILTERS = { month: '', accountId: '', categoryId: '', note: '' };
const SUMMARY_ICONS = [ArrowDownLeft, ArrowUpRight, Scale];
const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function ReportResults({ report }) {
  return (
    <>
      <div className="metrics-grid">
        {report.summary.map(([label, amount], index) => (
          <Metric key={label} icon={SUMMARY_ICONS[index]} label={label} value={money(amount)} accent={index === 2} />
        ))}
      </div>
      <p className="detail-filter-line" aria-live="polite">{report.filterLine}</p>
      {report.rows.length ? (
        <table className="finance-table stack-table detail-report-table" role="table">
          <thead>
            <tr role="row">{report.columns.map((label, index) => (
              <th key={label} scope="col" className={index === 3 ? 'align-right' : undefined}>{label}</th>
            ))}</tr>
          </thead>
          <tbody>
            {report.rows.map(({ id, date, item, note, kind, amount, showPlus }) => (
              <tr key={id} role="row" className={kind === 'card_payment' ? 'detail-card-payment' : undefined}>
                <td role="cell" data-label={report.columns[0]}>{date}</td>
                <td role="cell" data-label={report.columns[1]}>{item}</td>
                <td role="cell" data-label={report.columns[2]} className="detail-note">{note}</td>
                <td role="cell" data-label={report.columns[3]} className="align-right">
                  <strong className={amount < 0 ? 'negative' : showPlus ? 'positive' : undefined}>
                    {showPlus ? '+' : ''}{money(amount)}
                  </strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p role="status" className="muted">No transactions match these filters</p>}
      <dl className="detail-totals" aria-label="Report totals">
        {report.summary.map(([label, amount]) => (
          <div key={label}><dt>{label}</dt><dd>{money(amount)}</dd></div>
        ))}
      </dl>
    </>
  );
}

export default function DetailedReport() {
  const { accounts, categories, transactions } = useFinance();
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
        <h2 id="detailed-report-heading">Detailed report</h2>
        <div className="detail-export-actions">
          {['pdf', 'xlsx', 'csv'].map((format) => (
            <button key={format} className="btn secondary compact" type="button"
              disabled={!report?.rows.length || exporting} onClick={() => exportReport(format)}>
              Export {format.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <div className="form detail-filters">
        <label>
          Month
          <select aria-label="Month" value={filters.month} onChange={(event) => updateFilters({ ...filters, month: event.target.value })}>
            <option value="">All months</option>
            {months.map((month) => <option key={month} value={month}>{monthLabel.format(new Date(month + '-01T00:00:00Z'))}</option>)}
          </select>
        </label>
        <label>
          Account
          <select aria-label="Account" value={filters.accountId} onChange={(event) => updateFilters({ ...filters, accountId: event.target.value })}>
            <option value="">All accounts</option>
            {accounts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          Category (Item)
          <select aria-label="Category (Item)" value={filters.categoryId} onChange={(event) => updateFilters({ ...filters, categoryId: event.target.value })}>
            <option value="">All categories</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          Note search
          <input type="search" maxLength={255} value={filters.note} placeholder="Search notes"
            onChange={(event) => updateFilters({ ...filters, note: event.target.value })} />
        </label>
      </div>
      {query && <button type="button" className="text-action detail-clear" onClick={() => updateFilters(EMPTY_FILTERS)}>Clear all filters</button>}
      {exportError && <p className="form-error" role="alert">{exportError}</p>}
      {!current && <p className="loading-state" role="status">Loading detailed report…</p>}
      {current?.error && <p className="form-error" role="alert">{current.error}</p>}
      {report && <ReportResults report={report} />}
    </section>
  );
}
