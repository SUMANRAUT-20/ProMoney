import { useMemo, useState } from 'react';
import { FileDown, FileSpreadsheet, Sheet, DatabaseBackup } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { currentMonthISO, exportTransactionsCsv, todayISO } from '../../utils/formatters';
import { downloadTransactionsPdf } from '../../utils/exportPdf';
import { downloadTransactionsXlsx } from '../../utils/exportXlsx';

// Data export (Arpan, 2026-11-30): pick a date range and download
// the transactions in it as a PDF. Runs entirely in the browser
// from the data FinanceContext already loaded — no server needed,
// so it works the same on the real backend and the demo.
// Completed 2026-11-30: CSV for the same range, plus a full JSON
// backup (accounts, categories, transactions, budgets, bills,
// goals, preferences) that the Import panel can restore.
export default function ExportSettings() {
  const finance = useFinance();
  const { transactions, categories, accounts } = finance;
  const [from, setFrom] = useState(`${currentMonthISO()}-01`);
  const [to, setTo] = useState(todayISO());

  const getCatName = (tx) =>
    categories.find((c) => c.id === tx.category_id)?.name || 'Uncategorized';
  const getAccName = (accountId) =>
    accounts.find((a) => a.id === accountId)?.name || 'Account';

  const rows = useMemo(() => {
    if (!from || !to || from > to) return [];
    return transactions
      .filter((tx) => {
        const day = String(tx.transaction_date || '').slice(0, 10);
        return day >= from && day <= to;
      })
      .sort((a, b) => String(a.transaction_date).localeCompare(String(b.transaction_date)));
  }, [transactions, from, to]);

  const download = () => {
    downloadTransactionsPdf({
      periodLabel: `${from} to ${to}`,
      rows,
      getCatName,
      getAccName,
      fileName: `promoney-transactions-${from}-to-${to}.pdf`,
    });
  };

  const [xlsxBusy, setXlsxBusy] = useState(false);
  const downloadXlsx = async () => {
    if (xlsxBusy) return;
    setXlsxBusy(true);
    try {
      await downloadTransactionsXlsx({
        rows,
        getCatName,
        getAccName,
        fileName: `promoney-transactions-${from}-to-${to}.xlsx`,
      });
    } finally {
      setXlsxBusy(false);
    }
  };

  const downloadBackup = () => {
    const backup = {
      app: 'promoney',
      version: 1,
      exported_at: new Date().toISOString(),
      accounts: finance.accounts,
      categories: finance.categories,
      transactions: finance.transactions,
      budgets: finance.budgets,
      bills: finance.bills,
      goals: finance.goals,
      preferences: finance.preferences,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `promoney-backup-${todayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="section-card card settings-card" aria-label="Export your data">
      <h2>{finance.t('set.exportTitle')}</h2>
      <p className="muted">
        Download your transactions for any period in the format you need — CSV, XLSX or
        PDF, with dates, categories, accounts and totals included. For one-off questions,
        you can also ask Nidhi for a report and download the PDF from its card.
      </p>

      <div className="setting-row">
        <span>Date Range</span>
        <div className="settings-control export-range">
          <input
            className="settings-input"
            type="date"
            aria-label="From date"
            value={from}
            max={to || undefined}
            onChange={(event) => setFrom(event.target.value)}
          />
          <span className="muted">to</span>
          <input
            className="settings-input"
            type="date"
            aria-label="To date"
            value={to}
            min={from || undefined}
            onChange={(event) => setTo(event.target.value)}
          />
        </div>
      </div>

      <div className="export-panel">
        <div className="export-panel-head">
          <span className="export-panel-title">Export</span>
          <span className="export-panel-meta">
            {from && to && from <= to
              ? `${rows.length} transaction${rows.length === 1 ? '' : 's'} in this period`
              : 'Pick a valid date range'}
          </span>
        </div>
        <div className="export-formats">
          <button
            type="button"
            className="export-format"
            onClick={() => exportTransactionsCsv(rows, getCatName, getAccName)}
            disabled={rows.length === 0}
          >
            <FileSpreadsheet size={17} />
            <strong>CSV</strong>
            <small>Spreadsheet</small>
          </button>
          <button
            type="button"
            className="export-format"
            onClick={downloadXlsx}
            disabled={rows.length === 0 || xlsxBusy}
          >
            <Sheet size={17} />
            <strong>XLSX</strong>
            <small>Excel workbook</small>
          </button>
          <button
            type="button"
            className="export-format"
            onClick={download}
            disabled={rows.length === 0}
          >
            <FileDown size={17} />
            <strong>PDF</strong>
            <small>Statement</small>
          </button>
        </div>
      </div>

      <div className="setting-row">
        <span>Full Backup (JSON)</span>
        <div className="settings-control">
          <button type="button" className="settings-button" onClick={downloadBackup}>
            <DatabaseBackup size={15} /> Download backup
          </button>
          <span className="muted small">
            Accounts, categories, transactions, budgets, bills, goals and preferences —
            restore it below with Import.
          </span>
        </div>
      </div>
    </section>
  );
}
