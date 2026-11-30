import { useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

// Import / restore (2026-11-30, completing Data & Backup): reads a
// ProMoney backup JSON (from Export above) and adds what is missing.
// Nothing is overwritten or deleted: accounts and categories match
// by name, transactions/budgets/bills/goals skip ones that already
// exist, so importing the same file twice does not duplicate data.
// Preferences inside the backup are NOT applied automatically.
// Card accounts linked to a parent are imported as standalone.
export default function ImportSettings() {
  const finance = useFinance();
  const fileRef = useRef(null);
  const [backup, setBackup] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const counts = backup
    ? {
        accounts: backup.accounts?.length || 0,
        categories: backup.categories?.length || 0,
        transactions: backup.transactions?.length || 0,
        budgets: backup.budgets?.length || 0,
        bills: backup.bills?.length || 0,
        goals: backup.goals?.length || 0,
      }
    : null;

  const pickFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setResult(null);
    setBackup(null);
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || parsed.app !== 'promoney' || !Array.isArray(parsed.transactions)) {
        setError('That file is not a ProMoney backup JSON.');
        return;
      }
      setError('');
      setBackup(parsed);
    } catch {
      setError('Could not read that file — it is not valid JSON.');
    }
  };

  const runImport = async () => {
    if (!backup) return;
    setBusy(true);
    setError('');
    const added = { accounts: 0, categories: 0, transactions: 0, budgets: 0, bills: 0, goals: 0 };
    const skipped = { ...added };
    let failed = 0;

    // Categories first — transactions and budgets reference them.
    const catIdByKey = new Map();
    const catKey = (name, kind) => `${kind}:${String(name || '').trim().toLowerCase()}`;
    for (const c of finance.categories) catIdByKey.set(catKey(c.name, c.kind), c.id);
    const backupCatById = new Map();
    for (const c of backup.categories || []) {
      backupCatById.set(String(c.id), c);
      const key = catKey(c.name, c.kind);
      if (catIdByKey.has(key)) { skipped.categories += 1; continue; }
      try {
        const created = await finance.saveCategory({ name: c.name, kind: c.kind });
        catIdByKey.set(key, created.id);
        added.categories += 1;
      } catch { failed += 1; }
    }
    const resolveCategoryId = (oldId, kind) => {
      const old = backupCatById.get(String(oldId));
      if (!old) return null;
      return catIdByKey.get(catKey(old.name, old.kind || kind)) ?? null;
    };

    // Accounts by name.
    const accIdByName = new Map(finance.accounts.map((a) => [String(a.name).trim().toLowerCase(), a.id]));
    const backupAccById = new Map();
    for (const a of backup.accounts || []) {
      backupAccById.set(String(a.id), a);
      const key = String(a.name || '').trim().toLowerCase();
      if (!key || accIdByName.has(key)) { skipped.accounts += 1; continue; }
      try {
        const created = await finance.addAccount(
          {
            name: a.name,
            kind: a.kind || 'bank',
            manual_balance: a.manual_balance ?? a.balance ?? 0,
            parent_account_id: null,
          },
          { ...(a.ui_details || {}), group: a.ui_details?.group || 'bank', parent_account_id: null },
        );
        accIdByName.set(key, created.id);
        added.accounts += 1;
      } catch { failed += 1; }
    }
    const resolveAccountId = (oldId) => {
      const old = backupAccById.get(String(oldId));
      if (!old) return finance.accounts[0]?.id ?? null;
      return accIdByName.get(String(old.name).trim().toLowerCase()) ?? finance.accounts[0]?.id ?? null;
    };

    // Transactions, skipping exact duplicates.
    const txKey = (accountId, tx) =>
      `${accountId}|${String(tx.transaction_date).slice(0, 10)}|${tx.amount}|${tx.kind}|${String(tx.note || tx.title || '').trim().toLowerCase()}`;
    const seen = new Set(finance.transactions.map((tx) => txKey(tx.account_id, tx)));
    for (const tx of backup.transactions || []) {
      const accountId = resolveAccountId(tx.account_id);
      if (accountId === null || accountId === undefined) { failed += 1; continue; }
      const key = txKey(accountId, tx);
      if (seen.has(key)) { skipped.transactions += 1; continue; }
      try {
        await finance.addTransaction({
          account_id: accountId,
          category_id: resolveCategoryId(tx.category_id, tx.kind),
          kind: tx.kind,
          amount: tx.amount,
          transaction_date: String(tx.transaction_date).slice(0, 10),
          note: tx.note || tx.title || '',
        });
        seen.add(key);
        added.transactions += 1;
      } catch { failed += 1; }
    }

    // Budgets (same category + month = already there).
    const budgetSeen = new Set(
      finance.budgets.map((b) => `${b.category_id}|${String(b.budget_month).slice(0, 7)}`),
    );
    for (const b of backup.budgets || []) {
      const categoryId = resolveCategoryId(b.category_id, 'expense');
      const month = String(b.budget_month || b.month || '').slice(0, 7);
      if (!categoryId || !month) { failed += 1; continue; }
      const key = `${categoryId}|${month}`;
      if (budgetSeen.has(key)) { skipped.budgets += 1; continue; }
      try {
        await finance.saveBudget({
          category_id: categoryId,
          category_name: backupCatById.get(String(b.category_id))?.name || '',
          budget_month: month,
          amount_limit: b.amount_limit ?? b.limit_amount ?? b.amount,
        });
        budgetSeen.add(key);
        added.budgets += 1;
      } catch { failed += 1; }
    }

    // Bills (same name + due date = already there).
    const billSeen = new Set(
      finance.bills.map((b) => `${String(b.name).trim().toLowerCase()}|${String(b.due_date).slice(0, 10)}`),
    );
    for (const b of backup.bills || []) {
      const key = `${String(b.name).trim().toLowerCase()}|${String(b.due_date).slice(0, 10)}`;
      if (billSeen.has(key)) { skipped.bills += 1; continue; }
      try {
        await finance.addBill({
          name: b.name,
          amount: b.amount,
          due_date: String(b.due_date).slice(0, 10),
          category: b.category || 'Other',
          frequency: b.frequency || 'monthly',
          is_paid: Boolean(b.is_paid),
          notes: b.notes || '',
        });
        billSeen.add(key);
        added.bills += 1;
      } catch { failed += 1; }
    }

    // Goals (same title = already there).
    const goalSeen = new Set(finance.goals.map((g) => String(g.title).trim().toLowerCase()));
    for (const g of backup.goals || []) {
      const key = String(g.title).trim().toLowerCase();
      if (goalSeen.has(key)) { skipped.goals += 1; continue; }
      try {
        await finance.addGoal({
          title: g.title,
          target_amount: g.target_amount,
          saved_amount: g.saved_amount ?? 0,
          target_date: g.target_date ? String(g.target_date).slice(0, 10) : null,
          monthly_plan: g.monthly_plan ?? 0,
        });
        goalSeen.add(key);
        added.goals += 1;
      } catch { failed += 1; }
    }

    setResult({ added, skipped, failed });
    setBusy(false);
  };

  return (
    <section className="section-card card settings-card" aria-label="Import and restore">
      <h2>{finance.t('set.importTitle')}</h2>
      <p className="muted">
        Restore a ProMoney backup JSON. Import only <strong>adds</strong> what is missing —
        nothing is overwritten or deleted, and importing the same file twice will not
        duplicate your data. Preferences in the backup are not applied automatically.
      </p>

      <div className="setting-row">
        <span>Backup File</span>
        <div className="settings-control">
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            aria-label="Choose a ProMoney backup file"
            hidden
            onChange={pickFile}
          />
          <button
            type="button"
            className="settings-button"
            onClick={() => fileRef.current?.click()}
          >
            <FileUp size={15} /> Choose backup file
          </button>
          {counts && (
            <span className="muted small">
              {counts.accounts} accounts · {counts.categories} categories ·{' '}
              {counts.transactions} transactions · {counts.budgets} budgets ·{' '}
              {counts.bills} bills · {counts.goals} goals
            </span>
          )}
        </div>
      </div>

      {error && <p className="settings-message error">{error}</p>}

      {backup && !result && (
        <div className="setting-row">
          <span>Ready</span>
          <button
            type="button"
            className="settings-button export-pdf-button"
            onClick={runImport}
            disabled={busy}
          >
            {busy ? 'Importing…' : 'Import this backup'}
          </button>
        </div>
      )}

      {result && (
        <p className="settings-message success" role="status">
          Import finished — added {result.added.transactions} transactions,{' '}
          {result.added.accounts} accounts, {result.added.categories} categories,{' '}
          {result.added.budgets} budgets, {result.added.bills} bills, {result.added.goals}{' '}
          goals; skipped {result.skipped.transactions + result.skipped.accounts +
            result.skipped.categories + result.skipped.budgets + result.skipped.bills +
            result.skipped.goals} that already exist
          {result.failed > 0 ? `; ${result.failed} could not be imported` : ''}.
        </p>
      )}
    </section>
  );
}
