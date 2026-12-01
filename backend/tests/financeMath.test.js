import test from 'node:test';
import assert from 'node:assert/strict';
import {
  monthBounds,
  calculateMonthlySummary,
  calculateBudgetProgress,
  calculateBudgetPace,
  calculateGoalProgress,
  getAccountBalance,
  getAccountTotals,
  getAccountTransactions,
  getBudgetStatus,
  getCategoryBreakdown,
  getDailySpendingSeries,
  getEngineAlerts,
  getGoalForecast,
  getHealthScore,
  getMonthlySavingPace,
  getMonthlySummary,
  getSafeToSpend,
  buildQuickAddTransaction,
  buildHomeSummary,
  normalizeSalaryAmount,
  reconcilePeriodNetWorth,
  resolvePaymentAccountId,
} from '../src/services/financeMath.js';

const tx = [
  { kind: 'income', amount: 300000, category_id: '1', transaction_date: '2026-10-01' },
  { kind: 'expense', amount: 25000, category_id: '2', transaction_date: '2026-10-19' },
  { kind: 'expense', amount: 5000, category_id: '3', transaction_date: '2026-10-20' },
  { kind: 'expense', amount: 9999, category_id: '2', transaction_date: '2026-09-30' },
];

// --- Baseline tests ---

test('October month boundaries including December rollover', () => {
  assert.deepEqual(monthBounds('2026-10'), { start: '2026-10-01', endExclusive: '2026-11-01' });
  assert.equal(monthBounds('2026-12').endExclusive, '2027-01-01');
});

test('Income, expenses, and net use selected period only', () =>
  assert.deepEqual(calculateMonthlySummary(tx, '2026-10'), {
    income_amount: 300000,
    expense_amount: 30000,
    net_amount: 270000,
  }));

test('Budget includes expense rows only in same category and month', () =>
  assert.deepEqual(
    calculateBudgetProgress({ category_id: '2', budget_month: '2026-10-01', amount_limit: 40000 }, tx),
    { spent_amount: 25000, remaining_amount: 15000, progress_percent: 63, bar_percent: 63, over_budget: false }
  ));

test('A new food expense changes budget and summary but not other categories', () => {
  const more = [...tx, { kind: 'expense', amount: 2000, category_id: '2', transaction_date: '2026-10-21' }];
  assert.equal(calculateMonthlySummary(more, '2026-10').net_amount, 268000);
  assert.equal(
    calculateBudgetProgress({ category_id: '2', budget_month: '2026-10-01', amount_limit: 40000 }, more)
      .remaining_amount,
    13000
  );
});

test('Goal contribution progress is independent of transactions', () =>
  assert.deepEqual(
    calculateGoalProgress({ target_amount: 100000, saved_amount: 65000, monthly_plan: 5000 }),
    {
      saved_amount: 65000,
      remaining_amount: 35000,
      progress_percent: 65,
      bar_percent: 65,
      monthly_plan: 5000,
      completed: false,
    }
  ));

test('Overspent budget remains negative and bar caps at 100', () => {
  const result = calculateBudgetProgress(
    { category_id: '2', budget_month: '2026-10-01', amount_limit: 20000 },
    tx
  );
  assert.equal(result.remaining_amount, -5000);
  assert.equal(result.bar_percent, 100);
  assert.equal(result.over_budget, true);
});

test('Invalid financial inputs fail instead of silently rounding', () => {
  assert.throws(() =>
    calculateMonthlySummary([{ kind: 'expense', amount: 9.5, transaction_date: '2026-10-01' }], '2026-10')
  );
  assert.throws(() => monthBounds('2026-13'));
});

// --- Constitution Parts B–J & M tests ---

test('B1–B3 & B6: Asset and liability balances compute from opening + records', () => {
  const accounts = [
    { id: 'bank', kind: 'bank', manual_balance: 100000 },
    { id: 'cash', kind: 'cash', manual_balance: 10000 },
    { id: 'digital', kind: 'digital', manual_balance: 5000 },
    { id: 'card', kind: 'credit_card', manual_balance: 20000 },
    { id: 'paidy', kind: 'bnpl', manual_balance: 0 },
  ];
  const records = [
    { kind: 'income', amount: 150000, account_id: 'bank', transaction_date: '2026-11-01' },
    { kind: 'expense', amount: 3000, account_id: 'cash', transaction_date: '2026-11-02' },
    { kind: 'expense', amount: 12000, account_id: 'card', transaction_date: '2026-11-03' },
    { kind: 'expense', amount: 4000, account_id: 'paidy', transaction_date: '2026-11-04' },
  ];
  assert.equal(getAccountBalance(accounts[0], records), 250000);
  assert.equal(getAccountBalance(accounts[1], records), 7000);
  assert.equal(getAccountBalance(accounts[2], records), 5000);
  assert.equal(getAccountBalance(accounts[3], records), 32000);
  assert.equal(getAccountBalance(accounts[4], records), 4000);
});

test('B4: Debit card is a tag on its bank account and never double-counts', () => {
  const accounts = [
    { id: 'bank-1', kind: 'bank', manual_balance: 80000, ui_details: { has_debit_card: true } },
    { id: 'debit-tag', kind: 'debit_card', parent_bank_account_id: 'bank-1', manual_balance: 80000 },
  ];
  const debitAccId = resolvePaymentAccountId({ payment_method: 'debit' }, accounts);
  assert.equal(debitAccId, 'bank-1');
  const records = [
    { kind: 'expense', amount: 5000, account_id: debitAccId, transaction_date: '2026-11-05' },
  ];
  const totals = getAccountTotals(accounts, records);
  assert.equal(totals.held, 75000);
  assert.equal(totals.net, 75000);
});

test('B5: Credit limit is never counted as an asset or spendable money', () => {
  const accounts = [
    { id: 'cash', kind: 'cash', manual_balance: 20000 },
    {
      id: 'card',
      kind: 'credit_card',
      manual_balance: 5000,
      credit_limit: 500000,
      ui_details: { credit_limit: 500000 },
    },
  ];
  const totals = getAccountTotals(accounts, []);
  assert.equal(totals.held, 20000);
  assert.equal(totals.spendable, 20000);
  assert.equal(totals.owed, 5000);
  assert.equal(totals.net, 15000);
});

test('C3: Transfer between own accounts (e.g. ATM withdrawal) is never income or expense', () => {
  const accounts = [
    { id: 'bank', kind: 'bank', manual_balance: 100000 },
    { id: 'cash', kind: 'cash', manual_balance: 5000 },
  ];
  const records = [
    {
      kind: 'transfer',
      amount: 30000,
      account_id: 'bank',
      to_account_id: 'cash',
      transaction_date: '2026-11-05',
    },
  ];
  const summary = calculateMonthlySummary(records, '2026-11');
  assert.equal(summary.income_amount, 0);
  assert.equal(summary.expense_amount, 0);
  assert.equal(summary.net_amount, 0);
  assert.equal(getAccountBalance(accounts[0], records), 70000);
  assert.equal(getAccountBalance(accounts[1], records), 35000);
  assert.equal(getAccountTotals(accounts, records).net, 105000);
});

test('C4: Card/BNPL payment is a transfer (asset -> liability), never a second expense', () => {
  const accounts = [
    { id: 'bank', kind: 'bank', manual_balance: 100000 },
    { id: 'card', kind: 'credit_card', manual_balance: 0 },
  ];
  const records = [
    // Purchase on card counts as expense on purchase day (C2)
    { kind: 'expense', amount: 15000, account_id: 'card', category_id: 'food', transaction_date: '2026-11-02' },
    // Paying the card bill later is a transfer, NOT a second expense (C4)
    {
      kind: 'card_payment',
      amount: 15000,
      account_id: 'bank',
      to_account_id: 'card',
      transaction_date: '2026-11-27',
    },
  ];
  const summary = calculateMonthlySummary(records, '2026-11');
  assert.equal(summary.expense_amount, 15000);
  assert.equal(summary.income_amount, 0);
  assert.equal(getAccountBalance(accounts[0], records), 85000);
  assert.equal(getAccountBalance(accounts[1], records), 0);
  assert.equal(getAccountTotals(accounts, records).net, 85000);
});

test('C6: Quick Add defaults to Expense from Cash on today and counts in category reports', () => {
  const accounts = [
    { id: 'bank', kind: 'bank', manual_balance: 50000 },
    { id: 'cash', kind: 'cash', manual_balance: 10000 },
  ];
  const quickTx = buildQuickAddTransaction(
    { amount: 850, category_id: 'food', category_name: 'Food & Dining' },
    accounts,
    '2026-11-13'
  );
  assert.equal(quickTx.kind, 'expense');
  assert.equal(quickTx.account_id, 'cash');
  assert.equal(quickTx.transaction_date, '2026-11-13');
  assert.equal(getAccountBalance(accounts[1], [quickTx]), 9150);
  assert.equal(getAccountBalance(accounts[0], [quickTx]), 50000);
  const breakdown = getCategoryBreakdown([quickTx], '2026-11', [{ id: 'food', name: 'Food & Dining' }]);
  assert.equal(breakdown.totalExpense, 850);
});

test('C8: Future-dated records change no balance today but reduce safe-to-spend in current month', () => {
  const accounts = [{ id: 'cash', kind: 'cash', manual_balance: 50000 }];
  const records = [
    { kind: 'expense', amount: 10000, account_id: 'cash', transaction_date: '2026-11-25' },
  ];
  assert.equal(getAccountBalance(accounts[0], records, '2026-11-13'), 50000);
  assert.equal(getAccountBalance(accounts[0], records, '2026-11-25'), 40000);

  const safe = getSafeToSpend({
    accounts,
    transactions: records,
    bills: [],
    goals: [],
    today: '2026-11-13',
  });
  assert.equal(safe.spendable, 50000);
  assert.equal(safe.futureExpensesThisMonth, 10000);
  assert.equal(safe.availablePool, 40000);
});

test('D1–D3 & J4: Net worth can be negative and period change reconciles with income - expenses ± adjustments', () => {
  const negAccounts = [
    { id: 'cash', kind: 'cash', manual_balance: 10000 },
    { id: 'loan', kind: 'loan', manual_balance: 45000 },
  ];
  assert.equal(getAccountTotals(negAccounts, []).net, -35000);

  const accounts = [
    { id: 'bank', kind: 'bank', manual_balance: 100000 },
    { id: 'cash', kind: 'cash', manual_balance: 10000 },
    { id: 'card', kind: 'credit_card', manual_balance: 20000 },
  ];
  const records = [
    { kind: 'income', amount: 200000, account_id: 'bank', transaction_date: '2026-11-05' },
    { kind: 'expense', amount: 40000, account_id: 'card', category_id: 'shop', transaction_date: '2026-11-10' },
    { kind: 'transfer', amount: 25000, account_id: 'bank', to_account_id: 'cash', transaction_date: '2026-11-12' },
    { kind: 'card_payment', amount: 30000, account_id: 'bank', to_account_id: 'card', transaction_date: '2026-11-20' },
    { kind: 'adjustment', amount: 1500, account_id: 'cash', direction: 'decrease', transaction_date: '2026-11-25' },
  ];
  const rec = reconcilePeriodNetWorth(accounts, records, '2026-11');
  assert.equal(rec.reconciled, true);
  assert.equal(rec.expected_flow, 200000 - 40000 - 1500);
  assert.equal(rec.net_worth_change, 158500);
});

test('E4: Budget pace line calculates expected spend by today and flags over-pace categories', () => {
  const budget = { category_id: 'food', category_name: 'Food', budget_month: '2026-11', amount_limit: 30000 };
  // On 2026-11-10 (10 of 30 days passed), expected spend = 10,000
  const fastTx = [{ kind: 'expense', amount: 14000, category_id: 'food', transaction_date: '2026-11-08' }];
  const fastStatus = getBudgetStatus(budget, fastTx, '2026-11-10');
  assert.equal(fastStatus.expected_spend, 10000);
  assert.equal(fastStatus.over_pace, true);
  assert.equal(fastStatus.pace_label, 'A bit fast this month');

  const okTx = [{ kind: 'expense', amount: 8000, category_id: 'food', transaction_date: '2026-11-08' }];
  const okPace = calculateBudgetPace(budget, okTx, '2026-11-10');
  assert.equal(okPace.over_pace, false);
  assert.equal(okPace.pace_label, 'On track');
});

test('F1, M2, M3: Refund, reimbursement, and cashback offset their expense category and are never income', () => {
  const accounts = [
    { id: 'bank', kind: 'bank', manual_balance: 50000 },
    { id: 'card', kind: 'credit_card', manual_balance: 0 },
  ];
  const records = [
    { kind: 'expense', amount: 12000, category_id: 'dining', account_id: 'bank', transaction_date: '2026-11-05' },
    { kind: 'reimbursement', amount: 6000, category_id: 'dining', account_id: 'bank', transaction_date: '2026-11-06' },
    { kind: 'expense', amount: 10000, category_id: 'shop', account_id: 'card', transaction_date: '2026-11-07' },
    { kind: 'refund', amount: 3000, category_id: 'shop', account_id: 'card', transaction_date: '2026-11-08' },
    { kind: 'cashback', amount: 500, category_id: 'shop', account_id: 'card', transaction_date: '2026-11-09' },
  ];

  const summary = calculateMonthlySummary(records, '2026-11');
  assert.equal(summary.income_amount, 0);
  assert.equal(summary.expense_amount, (12000 - 6000) + (10000 - 3000 - 500));

  const diningBudget = calculateBudgetProgress(
    { category_id: 'dining', budget_month: '2026-11-01', amount_limit: 20000 },
    records
  );
  assert.equal(diningBudget.spent_amount, 6000);

  assert.equal(getAccountBalance(accounts[0], records), 50000 - 12000 + 6000);
  assert.equal(getAccountBalance(accounts[1], records), 10000 - 3000 - 500);
});

test('F2, F3, F5, F6: Interest/fees, friend loan asset, and record deletion recalculation', () => {
  const accounts = [
    { id: 'bank', kind: 'bank', manual_balance: 100000 },
    { id: 'card', kind: 'credit_card', manual_balance: 20000 },
    { id: 'friend', kind: 'cash', manual_balance: 10000, ui_details: { group: 'loan_asset' } },
  ];
  const records = [
    // F2: Card interest/fee is an expense that raises card liability
    { id: 1, kind: 'expense', amount: 800, account_id: 'card', category_id: 'fees', transaction_date: '2026-11-10' },
    // F3: Bank interest earned is income
    { id: 2, kind: 'income', amount: 120, account_id: 'bank', category_id: 'interest', transaction_date: '2026-11-11' },
    // F5: Friend repays half via transfer, half forgiven via adjustment
    { id: 3, kind: 'transfer', amount: 5000, account_id: 'friend', to_account_id: 'bank', transaction_date: '2026-11-12' },
    { id: 4, kind: 'adjustment', amount: 5000, account_id: 'friend', direction: 'decrease', transaction_date: '2026-11-13' },
  ];
  assert.equal(getAccountBalance(accounts[1], records), 20800);
  assert.equal(getAccountBalance(accounts[0], records), 105120);
  assert.equal(getAccountBalance(accounts[2], records), 0);

  // F6: Deleting record #1 removes its effect everywhere at once
  const afterDelete = records.filter((r) => r.id !== 1);
  assert.equal(getAccountBalance(accounts[1], afterDelete), 20000);
  assert.equal(getMonthlySummary(afterDelete, '2026-11').expense, 0);
});

test('G1–G5: Spendable, safe-to-spend (negative stays negative), and ranked engine alerts', () => {
  const accounts = [
    { id: 'cash', kind: 'cash', manual_balance: 10000 },
    { id: 'bank', kind: 'bank', manual_balance: 20000 },
    { id: 'savings', kind: 'savings', manual_balance: 500000 }, // excluded from spendable (G2)
    { id: 'card', kind: 'credit_card', manual_balance: 15000 },
  ];
  const bills = [
    { id: 'b1', name: 'Rent', amount: 45000, due_date: '2026-11-10', is_paid: false }, // overdue
  ];
  const goals = [
    { id: 'g1', title: 'Trip', target_amount: 100000, saved_amount: 20000, monthly_plan: 10000 },
  ];
  const safe = getSafeToSpend({
    accounts,
    transactions: [],
    bills,
    goals,
    buffer: 5000,
    today: '2026-11-13',
  });
  // G2: spendable = 10,000 + 20,000 = 30,000 (savings & card excluded)
  assert.equal(safe.spendable, 30000);
  // G3: 30,000 - 45,000 (bills) - 10,000 (goals) - 5,000 (buffer) = -30,000 (stays negative!)
  assert.equal(safe.availablePool, -30000);
  assert.equal(safe.overPlan, true);
  assert.ok(safe.dailySafe < 0);

  const budgets = [
    { id: 'bud1', category_id: 'food', category_name: 'Groceries', budget_month: '2026-11', amount_limit: 10000 },
  ];
  const txs = [
    { kind: 'expense', amount: 8500, category_id: 'food', transaction_date: '2026-11-05' }, // 15% left <= 20% threshold
  ];
  const alerts = getEngineAlerts({
    budgets,
    transactions: txs,
    bills,
    goals,
    safeToSpend: safe,
    settings: { budget_warning_percent: 20, bill_reminder_days: 3 },
    today: '2026-11-13',
  });
  assert.equal(alerts[0].kind, 'overdue_bill');
  assert.equal(alerts[1].kind, 'safe_to_spend_negative');
  assert.equal(alerts[2].kind, 'budget_threshold');
  assert.match(alerts[2].title, /Groceries: only 15% of the budget is left/);
});

test('H3 & H5: Goal ¥0-target guard returns null percentage ("Set a target"), zero pace returns "no date yet"', () => {
  const zeroGoal = calculateGoalProgress({ target_amount: 0, saved_amount: 0, monthly_plan: 0 });
  assert.equal(zeroGoal.progress_percent, null);
  assert.equal(zeroGoal.label, 'Set a target');
  assert.equal(zeroGoal.completed, false);

  const zeroForecast = getGoalForecast({ target_amount: 0, saved_amount: 0 }, 10000, '2026-11-13');
  assert.equal(zeroForecast.expectedDate, null);
  assert.equal(zeroForecast.label, 'Set a target');

  const noPaceForecast = getGoalForecast(
    { target_amount: 100000, saved_amount: 20000, monthly_plan: 0 },
    0,
    '2026-11-13'
  );
  assert.equal(noPaceForecast.expectedDate, null);
  assert.equal(noPaceForecast.label, 'no date yet');
});

test('Part I: Health score uses 30/30/20/20 weights (15 for no budgets, 20 for no debt) and names weakestPart', () => {
  const scoreNoBudgetsNoDebt = getHealthScore({
    monthIncome: 200000,
    monthExpense: 150000, // 25% savings rate -> 30 pts
    monthlyBudgets: [], // no budgets set -> 15 pts
    bills: [], // no bills due -> 20 pts
    totalAssets: 100000,
    totalLiabilities: 0, // no debt -> 20 pts
    today: '2026-11-13',
  });
  assert.equal(scoreNoBudgetsNoDebt.savingsPts, 30);
  assert.equal(scoreNoBudgetsNoDebt.budgetPts, 15);
  assert.equal(scoreNoBudgetsNoDebt.debtPts, 20);
  assert.equal(scoreNoBudgetsNoDebt.billPts, 20);
  assert.equal(scoreNoBudgetsNoDebt.score, 85);
  assert.equal(scoreNoBudgetsNoDebt.weakestPart, 'budgets');
});

test('J2 & M1: Account view filters linked records only, and salary gross/deductions count once as net', () => {
  const netSalary = normalizeSalaryAmount({ gross_amount: 280000, deductions: 45000 });
  assert.equal(netSalary, 235000);

  const records = [
    { id: 1, kind: 'income', amount: netSalary, account_id: 'bank', transaction_date: '2026-11-25' },
    { id: 2, kind: 'expense', amount: 1200, account_id: 'cash', transaction_date: '2026-11-26' },
    { id: 3, kind: 'transfer', amount: 10000, account_id: 'bank', to_account_id: 'cash', transaction_date: '2026-11-27' },
  ];
  const bankOnly = getAccountTransactions('bank', records);
  assert.deepEqual(bankOnly.map((r) => r.id), [1, 3]);
  assert.equal(getMonthlySavingPace(records), 235000 - 1200);
});

test('Phase 5 Home summary: pins overdue bills, enforces ¥0-target goal guard, and includes recent tx titles', () => {
  const home = buildHomeSummary({
    accounts: [
      { id: 'bank', name: 'Main Bank', kind: 'bank', manual_balance: 180000 },
      { id: 'card', name: 'Credit Card', kind: 'credit_card', manual_balance: 10000 },
    ],
    transactions: [
      { id: 't1', kind: 'income', amount: 120000, account_id: 'bank', category_name: 'Salary', transaction_date: '2026-11-05', note: 'Monthly salary' },
      { id: 't2', kind: 'expense', amount: 45000, account_id: 'bank', category_name: 'Housing', transaction_date: '2026-11-06', title: 'November rent' },
    ],
    budgets: [],
    bills: [
      { id: 'b-upcoming', name: 'Fiber Internet', amount: 4200, due_date: '2026-11-25', category: 'Utilities', is_paid: false },
      { id: 'b-overdue', name: 'Gas Bill', amount: 3500, due_date: '2026-11-10', category: 'Utilities', is_paid: false },
    ],
    goals: [
      { id: 'g-zero', title: 'Unset Target Goal', target_amount: 0, saved_amount: 0, monthly_plan: 0 },
      { id: 'g-laptop', title: 'Laptop', target_amount: 100000, saved_amount: 40000, monthly_plan: 10000 },
    ],
    categories: [],
    preferences: {},
    today: '2026-11-16',
    month: '2026-11',
  });

  // 1. Money you hold: spendable = 180000 + 120000 - 45000 = 255000; owed = 10000; realMoney = 245000
  assert.equal(home.moneyYouHold.spendable, 255000);
  assert.equal(home.moneyYouHold.toPayBack, 10000);
  assert.equal(home.moneyYouHold.realMoney, 245000);

  // 2. Bills to pay: overdue pinned first, month total = 3500 + 4200 = 7700
  assert.equal(home.billsToPay.items[0].id, 'b-overdue');
  assert.equal(home.billsToPay.items[0].isOverdue, true);
  assert.equal(home.billsToPay.totalStillDueThisMonth, 7700);

  // 3. Goal rings: ¥0 target shows "Set a target", never a %
  assert.equal(home.goalRings[0].isZeroTarget, true);
  assert.equal(home.goalRings[0].ringLabel, 'Set a target');
  assert.equal(home.goalRings[1].ringLabel, '40%');

  // 4. Recent transactions include displayTitle
  assert.equal(home.recentTransactions[0].displayTitle, 'November rent');
  assert.equal(home.recentTransactions[1].displayTitle, 'Monthly salary');
});

test('Account Linking (a): a linked debit card does not change money-you-hold, spending draws from parent, and prepaid fills via transfer only', () => {
  const baseAccounts = [
    { id: 'acc-bank', name: 'Main Bank', kind: 'bank', manual_balance: 100000 },
    { id: 'acc-app', name: 'WISE', kind: 'digital', manual_balance: 63, ui_details: { group: 'app', provider: 'WISE' } },
    { id: 'acc-prepaid', name: 'Suica', kind: 'prepaid', manual_balance: 2000, ui_details: { group: 'prepaid', provider: 'Suica' } },
  ];

  const beforeDebit = getAccountTotals(baseAccounts, []);
  assert.equal(beforeDebit.held, 102063);
  assert.equal(beforeDebit.spendable, 102063);

  // Add a linked debit card (even if someone passes a non-zero manual_balance on it, it has NO own balance)
  const withLinkedDebit = [
    ...baseAccounts,
    {
      id: 'acc-wise-debit',
      name: 'WISE Master Card',
      kind: 'debit_card',
      parent_account_id: 'acc-app',
      manual_balance: 63,
      ui_details: { group: 'debit', parent_account_id: 'acc-app' },
    },
  ];

  const afterDebit = getAccountTotals(withLinkedDebit, []);
  assert.equal(afterDebit.held, 102063);
  assert.equal(afterDebit.spendable, 102063);
  assert.equal(getAccountBalance(withLinkedDebit[3], [], null, withLinkedDebit), 0);

  // Spending on the linked debit card draws directly from its parent WISE account
  const records = [
    { id: 'tx-debit-spend', kind: 'expense', amount: 23, account_id: 'acc-wise-debit', transaction_date: '2026-11-17' },
    // Transfer from bank to prepaid fills the prepaid pot
    { id: 'tx-suica-topup', kind: 'transfer', amount: 3000, account_id: 'acc-bank', to_account_id: 'acc-prepaid', transaction_date: '2026-11-17' },
    // Direct income on prepaid is ignored (prepaid is filled only by transfers)
    { id: 'tx-prepaid-inc', kind: 'income', amount: 9999, account_id: 'acc-prepaid', transaction_date: '2026-11-17' },
  ];

  assert.equal(getAccountBalance(withLinkedDebit[1], records, null, withLinkedDebit), 40); // 63 - 23
  assert.equal(getAccountBalance(withLinkedDebit[2], records, null, withLinkedDebit), 5000); // 2000 + 3000 transfer
  assert.equal(getAccountBalance(withLinkedDebit[0], records, null, withLinkedDebit), 97000); // 100000 - 3000 transfer
  assert.equal(getAccountTotals(withLinkedDebit, records).held, 97000 + 40 + 5000);
});

test('Account Linking (b): demo WISE money counts once — WISE (¥63) + linked WISE Master Card gives money-you-hold = ¥343,813', async () => {
  const { createDemoData } = await import('../../frontend/src/data/initialData.js');
  const demo = createDemoData(new Date('2026-11-17T00:00:00Z'));

  const wiseAccount = demo.accounts.find((a) => a.name === 'WISE');
  const wiseDebit = demo.accounts.find((a) => a.name === 'WISE Master Card');
  assert.ok(wiseAccount, 'Demo seed includes WISE account');
  assert.ok(wiseDebit, 'Demo seed includes WISE Master Card');
  assert.equal(wiseDebit.kind, 'debit_card');
  assert.equal(wiseDebit.parent_account_id, wiseAccount.id);

  // Linked debit card has 0 own balance; WISE ¥63 is counted once -> total money-you-hold = ¥343,813
  assert.equal(getAccountBalance(wiseAccount, demo.transactions, null, demo.accounts), 63);
  assert.equal(getAccountBalance(wiseDebit, demo.transactions, null, demo.accounts), 0);

  const totals = getAccountTotals(demo.accounts, demo.transactions);
  assert.equal(totals.held, 343813);
  assert.equal(totals.spendable, 343813);
  assert.equal(totals.net, 343813);
});

test('getDailySpendingSeries: per-day expenses net of refunds, window ending today', () => {
  const txs = [
    { kind: 'expense', amount: 2000, transaction_date: '2026-11-25' },
    { kind: 'expense', amount: 1500, transaction_date: '2026-11-25' },
    { kind: 'refund', amount: 500, transaction_date: '2026-11-25' },
    { kind: 'expense', amount: 5000, transaction_date: '2026-12-01' },
    { kind: 'transfer', amount: 9999, transaction_date: '2026-12-01' },
    { kind: 'card_payment', amount: 8888, transaction_date: '2026-11-30' },
    { kind: 'income', amount: 7777, transaction_date: '2026-11-30' },
    { kind: 'expense', amount: 1234, transaction_date: '2026-11-24' },
  ];
  const s = getDailySpendingSeries(txs, '2026-12-01', 7);
  assert.equal(s.length, 7);
  assert.equal(s[0].date, '2026-11-25');
  assert.equal(s[0].expense, 3000);
  assert.equal(s[5].date, '2026-11-30');
  assert.equal(s[5].expense, 0);
  assert.equal(s[6].date, '2026-12-01');
  assert.equal(s[6].expense, 5000);
});

test('getDailySpendingSeries: 30-day span, refund-heavy day clamps to 0', () => {
  const txs = [
    { kind: 'expense', amount: 300, transaction_date: '2026-11-20' },
    { kind: 'refund', amount: 900, transaction_date: '2026-11-20' },
  ];
  const s = getDailySpendingSeries(txs, '2026-12-01', 30);
  assert.equal(s.length, 30);
  assert.equal(s[0].date, '2026-11-02');
  assert.equal(s.find((d) => d.date === '2026-11-20').expense, 0);
  assert.equal(s[29].date, '2026-12-01');
});
