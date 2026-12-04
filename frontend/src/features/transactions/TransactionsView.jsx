import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, ChevronDown, Download, Plus, Scale, Search } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { EmptyState, Metric, Modal, PageHeading } from '../../components/ui';
import { exportTransactionsCsv, money, todayISO } from '../../utils/formatters';
import { downloadTransactionsPdf } from '../../utils/exportPdf';
import { downloadTransactionsXlsx } from '../../utils/exportXlsx';
import { REFUND_KINDS } from '../../utils/financeMath';
import { categoryLabel } from '../../i18n/categoryLabel';
import TransactionFormModal from './TransactionFormModal';
import TransactionList from './TransactionList';
import './transactions.css';

export default function TransactionsView() {
  const {
    transactions,
    removeTransaction,
    accounts,
    categories,
    t,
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
        periodLabel: monthFilter || t('tx.allDates'),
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
    t('tx.uncategorized');
  const getAccName = (accountId) =>
    accounts.find((a) => String(a.id) === String(accountId))?.name || t('tx.unassigned');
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
        title={t('tx.title')}
        subtitle={t('tx.subtitle')}
        action={
          <div className="tx-heading-actions">
            <div className="tx-export" ref={exportRef}>
              <button
                className="btn secondary"
                type="button"
                title={t('tx.export')}
                aria-label={t('tx.export')}
                aria-haspopup="menu"
                aria-expanded={exportOpen}
                disabled={filtered.length === 0}
                onClick={() => setExportOpen((v) => !v)}
              >
                <Download size={15} /> {t('tx.export')} <ChevronDown size={15} />
              </button>
              {exportOpen && (
                <div className="tx-export-menu" role="menu" aria-label={t('tx.exportFormat')}>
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
            <button className="btn primary" type="button" title={t('tx.record')} aria-label={t('tx.record')} onClick={openAdd}>
              <Plus size={16} /> {t('tx.record')}
            </button>
          </div>
        }
      />

      <section className="metrics-grid tx-summary" aria-label={t('tx.periodSummary')}>
        <Metric icon={ArrowDownLeft} label={t('tx.periodIncome')} value={money(periodIncome)} small={t('tx.entries', { count: filtered.filter((tx) => tx.kind === 'income').length })} />
        <Metric icon={ArrowUpRight} label={t('tx.periodExpenses')} value={money(periodExpense)} small={t('tx.entries', { count: filtered.filter((tx) => tx.kind === 'expense').length })} />
        <Metric accent icon={Scale} label={t('tx.periodBalance')} value={money(periodIncome - periodExpense)} small={t('tx.incomeMinusExpenses')} />
      </section>

      <section className="section-card card tx-ledger" aria-label={t('tx.listLabel')}>
        <div className="tx-toolbar">
          <div className="tx-search">
            <Search size={16} aria-hidden="true" />
            <input className="filter-input" type="search" value={search} placeholder={t('tx.searchPlaceholder')} aria-label={t('tx.searchLabel')} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="tx-filters">
            <div className="tx-month-filter">
              <input className="filter-select" type="month" value={monthFilter} aria-label={t('tx.filterMonth')} onChange={(e) => setMonthFilter(e.target.value)} />
              {monthFilter && <button className="btn secondary compact" type="button" onClick={() => setMonthFilter('')}>{t('tx.allMonths')}</button>}
            </div>
            <select className="filter-select" value={categoryFilter} aria-label={t('tx.filterCategory')} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">{t('tx.allCategories')}</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{categoryLabel(c.name, categories, t)}</option>)}
            </select>
            <select className="filter-select" value={kindFilter} aria-label={t('tx.filterType')} onChange={(e) => setKindFilter(e.target.value)}>
              <option value="all">{t('tx.allTypes')}</option>
              <option value="income">{t('tx.income')}</option>
              <option value="expense">{t('tx.expense')}</option>
              <option value="card_payment">{t('tx.cardPayment')}</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="💳"
            title={transactions.length === 0 ? t('tx.emptyTitle') : t('tx.noMatchTitle')}
            description={transactions.length === 0 ? t('tx.emptyDesc') : t('tx.noMatchDesc')}
            action={
              transactions.length === 0
                ? (
                  <div className="inline-editor" style={{ justifyContent: 'center' }}>
                    <button className="btn primary" type="button" onClick={openAdd}><Plus size={15} /> {t('tx.addFirst')}</button>
                    <Link className="btn secondary" to="/labo">{t('tx.askNidhi')}</Link>
                  </div>
                )
                : <button className="btn secondary" type="button" onClick={resetFilters}>{t('tx.resetFilters')}</button>
            }
          />
        ) : (
          <TransactionList transactions={filtered} getCategory={(tx) => categoryLabel(getCatName(tx), categories, t)} getAccount={getTxAccount} onEdit={openEdit} onDelete={setDeleteTarget} />
        )}
      </section>

      {modalOpen && <TransactionFormModal transaction={editingTx} onClose={() => setModalOpen(false)} />}

      {deleteTarget && (
        <Modal title={t('tx.deleteTitle')} onClose={() => setDeleteTarget(null)}>
          <p>{t('tx.deleteBody', { name: deleteTarget.note || deleteTarget.title, amount: money(deleteTarget.amount) })}</p>
          <div className="form-actions">
            <button className="btn secondary" type="button" onClick={() => setDeleteTarget(null)}>{t('common.cancel')}</button>
            <button
              className="btn primary"
              type="button"
              onClick={async () => {
                await removeTransaction(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              {t('common.delete')}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
