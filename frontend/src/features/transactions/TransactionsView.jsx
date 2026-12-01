import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, ChevronDown, Download, Plus, Scale, Search } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { EmptyState, Metric, Modal, PageHeading } from '../../components/ui';
import { exportTransactionsCsv, money, todayISO } from '../../utils/formatters';
import { downloadTransactionsPdf } from '../../utils/exportPdf';
import { downloadTransactionsXlsx } from '../../utils/exportXlsx';
import { REFUND_KINDS } from '../../utils/financeMath';
import TransactionFormModal from './TransactionFormModal';
import TransactionList from './TransactionList';
import './transactions.css';

export default function TransactionsView() {
  const {
    transactions,
    removeTransaction,
    accounts,
    categories,
  } = useFinance();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [monthFilter, setMonthFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [kindFilter, setKindFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef(null);

  useEffect(() => setSearch(searchParams.get('search') || ''), [searchParams]);

  useEffect(() => {
    if (!exportOpen) return undefined;
    const onDown = (e) => {
      if (exportRef.current && !exportRef.current.contains(e.target)) setExportOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setExportOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [exportOpen]);

  const runExport = (kind) => {
    setExportOpen(false);
    if (kind === 'csv') exportTransactionsCsv(filtered, getCatName, getAccName);
    else if (kind === 'xlsx') void downloadTransactionsXlsx({ rows: filtered, getCatName, getAccName });
    else if (kind === 'pdf') {
      downloadTransactionsPdf({
        periodLabel: monthFilter || 'All dates',
        rows: filtered,
        getCatName,
        getAccName,
        fileName: `promoney-transactions-${todayISO()}.pdf`,
      });
    }
  };

  const getCatName = (tx) =>
    categories.find((c) => String(c.id) === String(tx.category_id))?.name ||
    tx.category_name ||
    'Uncategorized';
  const getAccName = (accountId) =>
    accounts.find((a) => String(a.id) === String(accountId))?.name || 'Unassigned';
  const getTxAccount = (tx) => tx.kind === 'card_payment'
    ? `${getAccName(tx.account_id)} → ${getAccName(tx.to_account_id)}`
    : getAccName(tx.account_id);

  const query = search.trim().toLowerCase();
  const filtered = transactions
    .filter((tx) => {
      if (kindFilter !== 'all' && tx.kind !== kindFilter) return false;
      if (monthFilter && String(tx.transaction_date || '').slice(0, 7) !== monthFilter) return false;
      if (categoryFilter !== 'all' && String(tx.category_id) !== categoryFilter) return false;
      if (!query) return true;
      const text = `${tx.title || ''} ${tx.note || ''} ${getCatName(tx)} ${getTxAccount(tx)}`.toLowerCase();
      return text.includes(query);
    })
    .sort((a, b) => String(b.transaction_date).localeCompare(String(a.transaction_date)));

  let periodIncome = 0;
  let periodExpense = 0;
  for (const tx of filtered) {
    const amt = Number(tx.amount || 0);
    if (tx.kind === 'income') periodIncome += amt;
    else if (tx.kind === 'expense') periodExpense += amt;
    else if (REFUND_KINDS.includes(tx.kind)) periodExpense -= amt;
  }
  periodExpense = Math.max(0, periodExpense);

  const openAdd = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const openEdit = (tx) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  const resetFilters = () => {
    setSearch('');
    setMonthFilter('');
    setCategoryFilter('all');
    setKindFilter('all');
    if (searchParams.has('search')) setSearchParams({});
  };

  return (
    <div className="transactions-view">
      <PageHeading
        title="Transactions"
        subtitle="Record and review your JPY income, expenses, and card payments."
        action={
          <div className="tx-heading-actions">
            <div className="tx-export" ref={exportRef}>
              <button
                className="btn secondary"
                type="button"
                title="Export"
                aria-label="Export"
                aria-haspopup="menu"
                aria-expanded={exportOpen}
                disabled={filtered.length === 0}
                onClick={() => setExportOpen((v) => !v)}
              >
                <Download size={15} /> Export <ChevronDown size={15} />
              </button>
              {exportOpen && (
                <div className="tx-export-menu" role="menu" aria-label="Export format">
                  <button type="button" role="menuitem" onClick={() => runExport('csv')}>
                    CSV
                  </button>
                  <button type="button" role="menuitem" onClick={() => runExport('xlsx')}>
                    Excel (.xlsx)
                  </button>
                  <button type="button" role="menuitem" onClick={() => runExport('pdf')}>
                    PDF
                  </button>
                </div>
              )}
            </div>
            <button className="btn primary" type="button" title="Record transactions" aria-label="Record transactions" onClick={openAdd}>
              <Plus size={16} /> Record transactions
            </button>
          </div>
        }
      />

      <section className="metrics-grid tx-summary" aria-label="Period summary">
        <Metric icon={ArrowDownLeft} label="Period income" value={money(periodIncome)} small={`${filtered.filter((t) => t.kind === 'income').length} entries`} />
        <Metric icon={ArrowUpRight} label="Period expenses" value={money(periodExpense)} small={`${filtered.filter((t) => t.kind === 'expense').length} entries`} />
        <Metric accent icon={Scale} label="Period balance" value={money(periodIncome - periodExpense)} small="Income minus expenses" />
      </section>

      <section className="section-card card tx-ledger" aria-label="Transaction list">
        <div className="tx-toolbar">
          <div className="tx-search">
            <Search size={16} aria-hidden="true" />
            <input className="filter-input" type="search" value={search} placeholder="Search by note, category, or account..." aria-label="Search transactions" onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="tx-filters">
            <div className="tx-month-filter">
              <input className="filter-select" type="month" value={monthFilter} aria-label="Filter by month" onChange={(e) => setMonthFilter(e.target.value)} />
              {monthFilter && <button className="btn secondary compact" type="button" onClick={() => setMonthFilter('')}>All Months</button>}
            </div>
            <select className="filter-select" value={categoryFilter} aria-label="Filter by category" onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className="filter-select" value={kindFilter} aria-label="Filter by type" onChange={(e) => setKindFilter(e.target.value)}>
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
              <option value="card_payment">Card payment</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="💳"
            title={transactions.length === 0 ? 'No transactions recorded yet' : 'No matching transactions'}
            description={transactions.length === 0 ? 'Add your income and expenses to keep balances, budgets, and reports updated.' : 'Adjust your search or clear active filters to view entries.'}
            action={
              transactions.length === 0
                ? (
                  <div className="inline-editor" style={{ justifyContent: 'center' }}>
                    <button className="btn primary" type="button" onClick={openAdd}><Plus size={15} /> Add First Transaction</button>
                    <Link className="btn secondary" to="/labo">Ask Nidhi</Link>
                  </div>
                )
                : <button className="btn secondary" type="button" onClick={resetFilters}>Reset Filters</button>
            }
          />
        ) : (
          <TransactionList transactions={filtered} getCategory={getCatName} getAccount={getTxAccount} onEdit={openEdit} onDelete={setDeleteTarget} />
        )}
      </section>

      {modalOpen && <TransactionFormModal transaction={editingTx} onClose={() => setModalOpen(false)} />}

      {deleteTarget && (
        <Modal title="Delete Transaction" onClose={() => setDeleteTarget(null)}>
          <p>Delete <strong>{deleteTarget.note || deleteTarget.title}</strong> ({money(deleteTarget.amount)})?</p>
          <div className="form-actions">
            <button className="btn secondary" type="button" onClick={() => setDeleteTarget(null)}>Cancel</button>
            <button
              className="btn primary"
              type="button"
              onClick={async () => {
                await removeTransaction(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
