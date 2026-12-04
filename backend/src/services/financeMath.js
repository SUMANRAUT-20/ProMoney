/**
 * ProMoney Layer 1 Engine — Shared Finance Core (financeMath)
 * Implements Constitution v2 Parts A–M:
 * - Whole-yen integers only (no floating-point money)
 * - Balances (B1–B6, C8), Net worth & reconciliation (D1–D3, J4)
 * - Transactions: income, expense, transfer, card_payment, refund,
 *   reimbursement, cashback, adjustment, Quick Add (C1–C9, F1–F6, M1–M3)
 * - Budgets & pace line (E1–E5)
 * - Bills & safe-to-spend + engine alerts (G1–G5)
 * - Goals & ¥0-target guard + forecast (H1–H6)
 * - Health score 30/30/20/20 (Part I)
 * - Reports & category/account breakdowns (J1–J5)
 */

export const ASSET_ACCOUNT_KINDS = ['cash', 'bank', 'digital', 'prepaid', 'savings'];
export const LIABILITY_ACCOUNT_KINDS = ['credit_card', 'card', 'bnpl', 'loan'];
export const SPENDABLE_ACCOUNT_KINDS = ['cash', 'bank', 'digital', 'prepaid'];
export const REFUND_KINDS = ['refund', 'reimbursement', 'cashback'];
export const TRANSFER_KINDS = ['transfer', 'card_payment', 'goal_contribution', 'goal_withdrawal'];

export function yen(n) {
  const value = Number(n);
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error('Expected nonnegative integer JPY');
  }
  return value;
}

export function positiveYen(n) {
  const value = Number(n);
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error('Expected positive integer JPY');
  }
  return value;
}

export function iso(d) {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) {
    throw new Error('Expected YYYY-MM-DD');
  }
  const x = new Date(d + 'T00:00:00Z');
  if (Number.isNaN(x.valueOf()) || x.toISOString().slice(0, 10) !== d) {
    throw new Error('Invalid calendar date');
  }
  return d;
}

export function tokyoTodayISO(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  const d = parts.find((p) => p.type === 'day')?.value;
  return `${y}-${m}-${d}`;
}

export function daysBetweenISO(fromISO, toISO) {
  const [y1, m1, d1] = String(fromISO).split('-').map(Number);
  const [y2, m2, d2] = String(toISO).split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86400000);
}

export function addMonthsISO(isoDate, months) {
  const [y, m, d] = String(isoDate).split('-').map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

export function monthBounds(month) {
  if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new Error('Expected YYYY-MM');
  }
  const [year, m] = month.split('-').map(Number);
  const start = `${month}-01`;
  const next = m === 12 ? `${year + 1}-01-01` : `${year}-${String(m + 1).padStart(2, '0')}-01`;
  return { start, endExclusive: next };
}

// --- Part B: Accounts (Assets vs Liabilities, Debit tag, Credit limit guard) ---

export function getParentAccountId(account) {
  return (
    account?.parent_account_id ??
    account?.parent_bank_account_id ??
    account?.ui_details?.parent_account_id ??
    null
  );
}

export function isDebitCardAccount(account) {
  const kind = String(account?.kind || '').toLowerCase();
  const group = String(account?.ui_details?.group || '').toLowerCase();
  return kind === 'debit_card' || group === 'debit' || Boolean(getParentAccountId(account));
}

export function isPrepaidAccount(account) {
  const kind = String(account?.kind || '').toLowerCase();
  const group = String(account?.ui_details?.group || '').toLowerCase();
  return kind === 'prepaid' || group === 'prepaid';
}

export function isLiabilityAccount(account) {
  if (isDebitCardAccount(account)) return false;
  const kind = String(account?.kind || '').toLowerCase();
  const group = String(account?.ui_details?.group || '').toLowerCase();
  return LIABILITY_ACCOUNT_KINDS.includes(kind) || ['credit', 'bnpl', 'loan'].includes(group);
}

export function isCardPaymentDestination(account) {
  const kind = String(account?.kind || '').toLowerCase();
  const group = String(account?.ui_details?.group || '').toLowerCase();
  return !isDebitCardAccount(account) &&
    (['credit_card', 'card', 'bnpl'].includes(kind) || ['credit', 'bnpl'].includes(group));
}

export function isCardPaymentSource(account) {
  return ASSET_ACCOUNT_KINDS.includes(account?.kind) &&
    !isLiabilityAccount(account) && !isDebitCardAccount(account);
}

export function isSpendableAccount(account) {
  if (isDebitCardAccount(account) || isLiabilityAccount(account)) return false;
  const kind = String(account?.kind || 'cash').toLowerCase();
  const group = String(account?.ui_details?.group || '').toLowerCase();
  if (kind === 'savings' || group === 'savings' || group === 'loan_asset') return false;
  return SPENDABLE_ACCOUNT_KINDS.includes(kind);
}

/**
 * Constitution B4: A debit card is NOT an account — it is a tag on its
 * parent account; debit payment = parent payment (never double-counts).
 */
export function resolvePaymentAccountId(txOrInput, accounts = []) {
  if (txOrInput?.account_id) {
    const chosen = accounts.find((a) => String(a.id) === String(txOrInput.account_id));
    if (chosen && isDebitCardAccount(chosen)) {
      return getParentAccountId(chosen) ?? txOrInput.account_id;
    }
    return txOrInput.account_id;
  }
  if (txOrInput?.payment_method === 'debit') {
    const debitAcc = accounts.find((a) => isDebitCardAccount(a) && getParentAccountId(a));
    if (debitAcc) return getParentAccountId(debitAcc);
    const bankAcc = accounts.find((a) => a.kind === 'bank');
    if (bankAcc) return bankAcc.id;
  }
  return txOrInput?.account_id ?? null;
}

/**
 * Constitution B6 & C8:
 * - Debit card = NO own balance (0); spending draws from parent account directly.
 * - Prepaid card = own pot, filled only by TRANSFERS from an account (never income/expense).
 * - Asset balance = opening + income - expenses + refunds + transfers_in - transfers_out ± adjustments
 * - Liability balance = opening + charges - payments - refunds ± adjustments
 * - C8: Future-dated records (transaction_date > asOfDate) change no balance today.
 * - B5: Credit limits (account.credit_limit / ui_details.credit_limit) are ignored.
 */
export function getAccountBalance(account, transactions = [], asOfDate = null, accounts = []) {
  const position = getAccountPosition(account, transactions, asOfDate, accounts);
  return isCardPaymentDestination(account) ? Math.max(0, position) : position;
}

function getAccountPosition(account, transactions, asOfDate, accounts) {
  if (isDebitCardAccount(account)) return 0;

  const base = Number(account?.manual_balance ?? account?.opening_balance ?? 0);
  const accId = String(account?.id ?? '');
  const liability = isLiabilityAccount(account);
  const prepaid = isPrepaidAccount(account);

  const childDebitIds = new Set(
    Array.isArray(accounts)
      ? accounts
          .filter((a) => isDebitCardAccount(a) && String(getParentAccountId(a)) === accId)
          .map((a) => String(a.id))
      : []
  );

  let delta = 0;
  for (const tx of transactions) {
    const txDate = String(tx.transaction_date || '').slice(0, 10);
    if (asOfDate && txDate > asOfDate) continue; // C8: future-dated changes no balance today

    const amt = Number(tx.amount || 0);
    const kind = String(tx.kind || '');
    const txAccId = String(tx.account_id ?? '');
    const txToAccId = String(tx.to_account_id ?? '');
    const fromMatch = txAccId === accId || childDebitIds.has(txAccId);
    const toMatch = txToAccId === accId || childDebitIds.has(txToAccId);

    if (!fromMatch && !toMatch) continue;

    if (prepaid) {
      // Prepaid card = own pot, filled only by transfers from an account (never income/expense)
      if (TRANSFER_KINDS.includes(kind)) {
        if (fromMatch) delta -= amt;
        if (toMatch) delta += amt;
      } else if (kind === 'adjustment' && fromMatch) {
        const sign = tx.direction === 'decrease' ? -1 : 1;
        delta += sign * amt;
      }
      continue;
    }

    if (kind === 'income') {
      if (fromMatch) delta += liability ? -amt : amt;
    } else if (kind === 'expense') {
      if (fromMatch) delta += liability ? amt : -amt;
    } else if (REFUND_KINDS.includes(kind)) {
      // F1, M2, M3: Refund returns money to asset (+amt) or lowers card liability (-amt)
      if (fromMatch) delta += liability ? -amt : amt;
    } else if (TRANSFER_KINDS.includes(kind)) {
      // C3, C4, H2, H6: Transfer / card payment between accounts
      if (fromMatch) {
        delta += liability ? amt : -amt;
      }
      if (toMatch) {
        delta += liability ? -amt : amt;
      }
    } else if (kind === 'adjustment') {
      // F4: Adjustment record
      if (fromMatch) {
        const sign = tx.direction === 'decrease' ? -1 : 1;
        delta += sign * amt;
      }
    }
  }

  return base + delta;
}

/**
 * Constitution D1, D2, G2:
 * - held (totalAssets) = sum of asset balances (every pot counted once; linked debit cards add nothing)
 * - owed (totalLiabilities) = sum of liability balances
 * - spendable = Cash + Bank + prepaid Digital only (G2)
 * - net (netWorth) = held - owed (may be negative, reported honestly per D2)
 */
export function getAccountTotals(accounts = [], transactions = [], asOfDate = null) {
  let held = 0;
  let owed = 0;
  let spendable = 0;
  for (const acc of accounts) {
    if (isDebitCardAccount(acc)) continue; // B4 guard: linked debit cards add nothing
    const bal = getAccountPosition(acc, transactions, asOfDate, accounts);
    if (isLiabilityAccount(acc)) {
      // Overpayments leave credit with the card issuer and preserve net worth.
      if (bal < 0 && isCardPaymentDestination(acc)) held -= bal;
      else owed += bal;
    } else {
      held += bal;
      if (isSpendableAccount(acc)) spendable += bal;
    }
  }
  return { held, owed, spendable, net: held - owed };
}

// --- Part C, F, J, M: Transactions, Quick Add, Salary, & Monthly Summary ---

/**
 * Constitution C6: Quick Add (amount + category only -> Expense from Cash, today).
 */
export function buildQuickAddTransaction({ amount, category_id, category_name, note }, accounts = [], today = tokyoTodayISO()) {
  const val = positiveYen(amount);
  const cashAcc = accounts.find((a) => a.kind === 'cash') || accounts[0] || null;
  const cleanNote = String(note || category_name || 'Quick expense').trim();
  return {
    kind: 'expense',
    amount: val,
    category_id,
    category_name: category_name || null,
    account_id: cashAcc ? cashAcc.id : null,
    transaction_date: iso(today),
    title: cleanNote,
    note: cleanNote,
  };
}

/**
 * Constitution M1: Salary counts once — the net amount actually received.
 * If gross pay and deductions are entered, they are components of one income.
 */
export function normalizeSalaryAmount({ amount, gross_amount, deductions = 0 }) {
  if (gross_amount !== undefined && gross_amount !== null) {
    const gross = positiveYen(gross_amount);
    const ded = yen(deductions);
    if (ded >= gross) throw new Error('Deductions must be less than gross salary');
    return gross - ded;
  }
  return positiveYen(amount);
}

/**
 * Constitution C1–C4, F1, J1, M2, M3:
 * - Totals include Income (C1) and Expense (C2) only.
 * - Transfers, card payments, and goal contributions are NEVER income or expense.
 * - Refunds, reimbursements, and cashbacks reduce expense_amount (never income).
 */
export function calculateMonthlySummary(transactions, month) {
  const { start, endExclusive } = monthBounds(month);
  let income_amount = 0;
  let expense_amount = 0;
  for (const tx of transactions) {
    const day = iso(tx.transaction_date);
    if (day < start || day >= endExclusive) continue;
    const value = yen(tx.amount);
    if (tx.kind === 'income') {
      income_amount += value;
    } else if (tx.kind === 'expense') {
      expense_amount += value;
    } else if (REFUND_KINDS.includes(tx.kind)) {
      expense_amount -= value;
    } else if (TRANSFER_KINDS.includes(tx.kind) || tx.kind === 'adjustment') {
      continue;
    } else {
      throw new Error('Invalid transaction kind');
    }
  }
  expense_amount = Math.max(0, expense_amount);
  if (!Number.isSafeInteger(income_amount) || !Number.isSafeInteger(expense_amount)) {
    throw new Error('Unsafe total');
  }
  return {
    income_amount,
    expense_amount,
    net_amount: income_amount - expense_amount,
  };
}

export function getMonthlySummary(transactions = [], month) {
  return getTransactionSummary(transactions.filter((tx) => String(tx.transaction_date || '').slice(0, 7) === month));
}

export function periodSummary(transactions, from, to, { categoryId, type } = {}) {
  if (iso(from) > iso(to)) throw new RangeError('Period start must be on or before its end');
  if (type !== undefined && !['income', 'expense'].includes(type)) {
    throw new RangeError('Expected income or expense');
  }
  const rows = transactions.filter((tx) => {
    const date = String(tx.transaction_date || '').slice(0, 10);
    return date >= from && date <= to
      && (categoryId == null || String(tx.category_id) === String(categoryId))
      && (!type || tx.kind === type || (type === 'expense' && REFUND_KINDS.includes(tx.kind)));
  });
  const { income, expense, net, count } = getTransactionSummary(rows);
  const [startYear, startMonth] = from.split('-').map(Number);
  const [endYear, endMonth] = to.split('-').map(Number);
  const months = (endYear - startYear) * 12 + endMonth - startMonth + 1;
  return { income, expense, net, count, monthlyAvg: Math.round(expense / months) };
}

export function periodComparison(transactions, periodA, periodB, filters) {
  const { expense: expenseA } = periodSummary(transactions, periodA.from, periodA.to, filters);
  const { expense: expenseB } = periodSummary(transactions, periodB.from, periodB.to, filters);
  return { expenseA, expenseB, delta: expenseB - expenseA };
}

export function getTransactionSummary(transactions = []) {
  let income = 0;
  let expense = 0;
  let adjustment_amount = 0;
  let count = 0;
  for (const tx of transactions) {
    const amt = Number(tx.amount || 0);
    if (tx.kind === 'income') {
      income += amt;
      count += 1;
    } else if (tx.kind === 'expense') {
      expense += amt;
      count += 1;
    } else if (REFUND_KINDS.includes(tx.kind)) {
      expense -= amt;
      count += 1;
    } else if (tx.kind === 'adjustment') {
      const sign = tx.direction === 'decrease' ? -1 : 1;
      adjustment_amount += sign * amt;
      count += 1;
    }
  }
  expense = Math.max(0, expense);
  return { income, expense, net: income - expense, adjustment_amount, count };
}

/**
 * Constitution D3 & J4:
 * Period change in net worth must equal income − expenses ± adjustments
 * (transfers and card payments cancel out).
 */
export function reconcilePeriodNetWorth(accounts = [], transactions = [], month) {
  const { start, endExclusive } = monthBounds(month);
  // Day before month start:
  const startDt = new Date(start + 'T00:00:00Z');
  startDt.setUTCDate(startDt.getUTCDate() - 1);
  const beforeDate = startDt.toISOString().slice(0, 10);

  const endDt = new Date(endExclusive + 'T00:00:00Z');
  endDt.setUTCDate(endDt.getUTCDate() - 1);
  const afterDate = endDt.toISOString().slice(0, 10);

  const beforeTotals = getAccountTotals(accounts, transactions, beforeDate);
  const afterTotals = getAccountTotals(accounts, transactions, afterDate);
  const summary = getMonthlySummary(transactions, month);

  const netWorthChange = afterTotals.net - beforeTotals.net;
  const expectedFlow = summary.income - summary.expense + summary.adjustment_amount;

  return {
    income_amount: summary.income,
    expense_amount: summary.expense,
    adjustment_amount: summary.adjustment_amount,
    expected_flow: expectedFlow,
    net_worth_before: beforeTotals.net,
    net_worth_after: afterTotals.net,
    net_worth_change: netWorthChange,
    reconciled: netWorthChange === expectedFlow,
  };
}

// --- Part E: Budgets & Pace Line (E1–E5) ---

export function calculateBudgetProgress(budget, transactions) {
  const limit = yen(budget.amount_limit);
  if (limit === 0) throw new Error('Budget must be positive');
  const month = String(budget.budget_month).slice(0, 7);
  const { start, endExclusive } = monthBounds(month);
  let spent_amount = 0;
  for (const tx of transactions) {
    const day = iso(tx.transaction_date);
    if (day < start || day >= endExclusive) continue;
    const sameCat =
      String(tx.category_id) === String(budget.category_id) ||
      (budget.category_name && tx.category_name && tx.category_name === budget.category_name);
    if (!sameCat) continue;
    if (tx.kind === 'expense') {
      spent_amount += yen(tx.amount);
    } else if (REFUND_KINDS.includes(tx.kind)) {
      spent_amount -= yen(tx.amount);
    }
  }
  spent_amount = Math.max(0, spent_amount);
  if (!Number.isSafeInteger(spent_amount)) throw new Error('Unsafe total');
  const remaining_amount = limit - spent_amount;
  const progress_percent = Math.round((spent_amount / limit) * 100);
  return {
    spent_amount,
    remaining_amount,
    progress_percent,
    bar_percent: Math.min(progress_percent, 100),
    over_budget: spent_amount > limit,
  };
}

/**
 * Constitution E4:
 * Expected spend by today = budget × days passed ÷ days in month.
 * Above pace = correction signal ("A bit fast this month" vs "On track", P1).
 */
export function calculateBudgetPace(budget, transactions = [], today = tokyoTodayISO()) {
  const limit = Number(budget?.amount_limit || 0);
  const month = String(budget?.budget_month || '').slice(0, 7);
  const todayMonth = String(today).slice(0, 7);
  const [y, m] = month.split('-').map(Number);
  const daysInMonth = y && m ? new Date(y, m, 0).getDate() : 30;

  let daysPassed = daysInMonth;
  if (todayMonth === month) {
    daysPassed = Math.min(daysInMonth, Math.max(1, Number(String(today).slice(8, 10))));
  } else if (todayMonth < month) {
    daysPassed = 0;
  }

  const expected_spend = limit > 0 ? Math.round((limit * daysPassed) / daysInMonth) : 0;
  let spent = 0;
  for (const tx of transactions) {
    if (String(tx.transaction_date || '').slice(0, 7) !== month) continue;
    const sameId = String(tx.category_id) === String(budget.category_id);
    const sameName = budget.category_name && tx.category_name === budget.category_name;
    if (!sameId && !sameName) continue;
    if (tx.kind === 'expense') spent += Number(tx.amount || 0);
    else if (REFUND_KINDS.includes(tx.kind)) spent -= Number(tx.amount || 0);
  }
  spent = Math.max(0, spent);
  const over_pace = limit > 0 && daysPassed > 0 && spent > expected_spend;
  return {
    expected_spend,
    spent_amount: spent,
    days_passed: daysPassed,
    days_in_month: daysInMonth,
    over_pace,
    pace_label: over_pace ? 'A bit fast this month' : 'On track',
  };
}

export function getBudgetStatus(budget, transactions = [], today = tokyoTodayISO()) {
  const limit = Number(budget.amount_limit || 0);
  const month = String(budget.budget_month || '').slice(0, 7);
  let spent = 0;
  for (const tx of transactions) {
    if (String(tx.transaction_date || '').slice(0, 7) !== month) continue;
    const sameId = String(tx.category_id) === String(budget.category_id);
    const sameName = budget.category_name && tx.category_name === budget.category_name;
    if (!sameId && !sameName) continue;
    if (tx.kind === 'expense') spent += Number(tx.amount || 0);
    else if (REFUND_KINDS.includes(tx.kind)) spent -= Number(tx.amount || 0);
  }
  spent = Math.max(0, spent);
  const remaining = limit - spent;
  const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const remainingPct = limit > 0 ? Math.round((remaining / limit) * 100) : 0;
  const pace = calculateBudgetPace(budget, transactions, today);

  return {
    ...budget,
    spent_amount: spent,
    remaining_amount: remaining,
    remaining_percent: remainingPct,
    progress_percent: pct,
    bar_percent: Math.min(100, Math.max(0, pct)),
    over_budget: spent > limit,
    expected_spend: pace.expected_spend,
    over_pace: pace.over_pace,
    pace_label: pace.pace_label,
  };
}

// --- Part H: Goals, ¥0-Target Guard (H3), and Forecast (H5) ---

/**
 * Constitution H3:
 * Progress = saved ÷ target × 100.
 * If the target is ¥0, progress is NOT a percentage at all — the face
 * shows "Set a target" — never an invented number like 43% or 100%.
 */
export function calculateGoalProgress(goal) {
  const target = yen(goal?.target_amount ?? 0);
  const saved = yen(goal?.saved_amount ?? 0);
  const plan = yen(goal?.monthly_plan ?? 0);
  if (target === 0) {
    return {
      saved_amount: saved,
      remaining_amount: 0,
      progress_percent: null,
      bar_percent: 0,
      monthly_plan: plan,
      completed: false,
      label: 'Set a target',
    };
  }
  const progress_percent = Math.round((saved / target) * 100);
  return {
    saved_amount: saved,
    remaining_amount: Math.max(0, target - saved),
    progress_percent,
    bar_percent: Math.min(progress_percent, 100),
    monthly_plan: plan,
    completed: saved >= target,
  };
}

export function getMonthlySavingPace(transactions = []) {
  const byMonth = new Map();
  for (const tx of transactions) {
    const m = String(tx.transaction_date || '').slice(0, 7);
    if (!m) continue;
    const prev = byMonth.get(m) || 0;
    let delta = 0;
    if (tx.kind === 'income') delta = Number(tx.amount || 0);
    else if (tx.kind === 'expense') delta = -Number(tx.amount || 0);
    else if (REFUND_KINDS.includes(tx.kind)) delta = Number(tx.amount || 0);
    else continue;
    byMonth.set(m, prev + delta);
  }
  if (byMonth.size === 0) return 0;
  const sortedMonths = [...byMonth.keys()].sort().slice(-3);
  let total = 0;
  for (const m of sortedMonths) total += byMonth.get(m);
  return Math.round(total / sortedMonths.length);
}

/**
 * Constitution H5:
 * Forecast finish = (target − saved) ÷ average monthly contribution
 * (last 3 months, or the user's planned amount).
 * Zero contributions -> "no date yet", never an invented date.
 */
export function getGoalForecast(goal, monthlyPace = 0, today = tokyoTodayISO()) {
  const target = Number(goal?.target_amount || 0);
  const saved = Number(goal?.saved_amount || 0);
  if (target <= 0) {
    return {
      completed: false,
      monthsNeeded: null,
      expectedDate: null,
      onTrack: false,
      label: 'Set a target',
    };
  }
  const remaining = Math.max(0, target - saved);
  if (remaining === 0) {
    return { completed: true, monthsNeeded: 0, expectedDate: today, onTrack: true, label: 'Completed' };
  }
  const effectivePace = Number(goal?.monthly_plan || 0) > 0 && monthlyPace <= 0
    ? Number(goal.monthly_plan)
    : monthlyPace;
  if (effectivePace <= 0) {
    return {
      completed: false,
      monthsNeeded: null,
      expectedDate: null,
      onTrack: false,
      label: 'no date yet',
    };
  }
  const monthsNeeded = Math.ceil(remaining / effectivePace);
  const expectedDate = addMonthsISO(today, monthsNeeded);
  const onTrack = goal.target_date ? expectedDate <= goal.target_date : true;
  return { completed: false, monthsNeeded, expectedDate, onTrack, label: expectedDate };
}

// --- Part G: Bills, Safe-to-Spend (G1–G4), & Engine Alerts (G5) ---

export function getBillStatus(bill, today = tokyoTodayISO(), dueSoonDays = 7) {
  if (bill.is_paid) return 'paid';
  if (bill.due_date < today) return 'overdue';
  if (daysBetweenISO(today, bill.due_date) <= dueSoonDays) return 'due_soon';
  return 'upcoming';
}

/**
 * Constitution G2, G3, G4, C8:
 * - Spendable = Cash + Bank + prepaid Digital only (G2).
 * - Safe-to-spend (month) = spendable + income still expected
 *   − bills still due − goal contributions not yet made − buffer (G3).
 *   Negative stays negative ("over plan").
 * - Per day = G3 ÷ days left including today (G4).
 */
export function getSafeToSpend({
  accounts = null,
  transactions = [],
  spendable: explicitSpendable = undefined,
  monthIncome = 0,
  expectedMonthlyIncome = null,
  bills = [],
  goals = [],
  buffer = 0,
  today = tokyoTodayISO(),
}) {
  const [y, m, d] = String(today).split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - d + 1);
  const monthStr = `${y}-${String(m).padStart(2, '0')}`;
  const monthEnd = `${monthStr}-${String(daysInMonth).padStart(2, '0')}`;

  const computedSpendable =
    explicitSpendable !== undefined
      ? Number(explicitSpendable)
      : Array.isArray(accounts) && accounts.length > 0
        ? getAccountTotals(accounts, transactions, today).spendable
        : Number(monthIncome || 0);

  const incomeStillExpected =
    expectedMonthlyIncome !== null && expectedMonthlyIncome !== undefined
      ? Math.max(0, Number(expectedMonthlyIncome) - Number(monthIncome || 0))
      : 0;

  // C8: Future-dated expenses in this month sit in their own month and reduce safe-to-spend now
  const futureExpensesThisMonth = transactions
    .filter((tx) => {
      const txDate = String(tx.transaction_date || '').slice(0, 10);
      return tx.kind === 'expense' && txDate > today && txDate <= monthEnd;
    })
    .reduce((acc, tx) => acc + Number(tx.amount || 0), 0);

  const billsStillDue = bills
    .filter((b) => !b.is_paid && b.due_date <= monthEnd)
    .reduce((acc, b) => acc + Number(b.amount || 0), 0);

  const goalSavingPlan = goals
    .filter((g) => Number(g.target_amount || 0) > 0 && Number(g.saved_amount || 0) < Number(g.target_amount || 0))
    .reduce((acc, g) => acc + Number(g.monthly_plan || 0), 0);

  const safeBuffer = Math.max(0, Number(buffer || 0));
  const availablePool =
    computedSpendable +
    incomeStillExpected -
    futureExpensesThisMonth -
    billsStillDue -
    goalSavingPlan -
    safeBuffer;

  const dailySafe = Math.floor(availablePool / daysLeft);

  return {
    dailySafe,
    availablePool,
    safeToSpendMonth: availablePool,
    spendable: computedSpendable,
    incomeStillExpected,
    futureExpensesThisMonth,
    billsStillDue,
    goalSavingPlan,
    buffer: safeBuffer,
    daysLeft,
    overPlan: availablePool < 0,
  };
}

/**
 * Constitution G5 & Feature Spec:
 * Ranked engine alerts:
 * 1. Overdue bill
 * 2. Safe-to-spend negative
 * 3. Category remaining budget <= user warning threshold (default 20%)
 * 4. Category over pace (E4)
 * 5. Bill due inside reminder window (default 3 days)
 * 6. Goal slipping
 */
export function getEngineAlerts({
  budgets = [],
  transactions = [],
  bills = [],
  goals = [],
  safeToSpend = null,
  settings = {},
  today = tokyoTodayISO(),
}) {
  const warningPct = Number(settings?.budget_warning_percent ?? 20);
  const billWindow = Number(settings?.bill_reminder_days ?? 3);
  const switches = {
    budget: true,
    pace: true,
    bills: true,
    goals: true,
    ...(settings?.warning_switches || {}),
  };

  const alerts = [];
  const month = String(today).slice(0, 7);

  // 1. Overdue bills (pinned first)
  if (switches.bills) {
    for (const bill of bills) {
      if (!bill.is_paid && bill.due_date < today) {
        const daysLate = Math.abs(daysBetweenISO(today, bill.due_date));
        alerts.push({
          rank: 1,
          kind: 'overdue_bill',
          severity: 'danger',
          title: `${bill.name} is overdue by ${daysLate} ${daysLate === 1 ? 'day' : 'days'}`,
          amount: Number(bill.amount || 0),
        });
      }
    }
  }

  // 2. Safe-to-spend negative
  if (safeToSpend && safeToSpend.availablePool < 0) {
    alerts.push({
      rank: 2,
      kind: 'safe_to_spend_negative',
      severity: 'danger',
      title: `Safe-to-spend is over plan (${safeToSpend.availablePool} JPY)`,
      amount: safeToSpend.availablePool,
    });
  }

  // 3 & 4. Budget threshold & Over pace
  const monthlyBudgets = budgets
    .filter((b) => String(b.budget_month || '').slice(0, 7) === month)
    .map((b) => getBudgetStatus(b, transactions, today));

  for (const b of monthlyBudgets) {
    const catName = b.category_name || 'Category';
    if (switches.budget && b.amount_limit > 0 && b.remaining_percent <= warningPct) {
      alerts.push({
        rank: 3,
        kind: 'budget_threshold',
        severity: b.over_budget ? 'danger' : 'warning',
        title: b.over_budget
          ? `${catName}: over budget by ¥${Math.abs(b.remaining_amount).toLocaleString('ja-JP')}`
          : `${catName}: only ${Math.max(0, b.remaining_percent)}% of the budget is left`,
        category_id: b.category_id,
      });
    } else if (switches.pace && b.over_pace) {
      alerts.push({
        rank: 4,
        kind: 'over_pace',
        severity: 'warning',
        title: `${catName} is a bit fast this month`,
        category_id: b.category_id,
      });
    }
  }

  // 5. Bills due within reminder window (default 3 days)
  if (switches.bills) {
    for (const bill of bills) {
      if (bill.is_paid) continue;
      const diff = daysBetweenISO(today, bill.due_date);
      if (diff >= 0 && diff <= billWindow) {
        alerts.push({
          rank: 5,
          kind: 'bill_due_soon',
          severity: 'warning',
          title: diff === 0 ? `${bill.name} is due today` : `${bill.name} is due in ${diff} ${diff === 1 ? 'day' : 'days'}`,
          amount: Number(bill.amount || 0),
        });
      }
    }
  }

  // 6. Goal slipping
  if (switches.goals) {
    const pace = getMonthlySavingPace(transactions);
    for (const goal of goals) {
      if (Number(goal.target_amount || 0) <= 0) continue;
      const forecast = getGoalForecast(goal, pace, today);
      if (!forecast.completed && goal.target_date && !forecast.onTrack) {
        alerts.push({
          rank: 6,
          kind: 'goal_slipping',
          severity: 'warning',
          title: `${goal.title} is behind schedule for its deadline`,
          goal_id: goal.id,
        });
      }
    }
  }

  return alerts.sort((a, b) => a.rank - b.rank);
}

// --- Part I: Health Score (0–100, Engine Only) ---

export function getBalanceProjection({ netBalance, monthExpense, today = tokyoTodayISO() }) {
  const [y, m, d] = String(today).split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const dailyPace = monthExpense / Math.max(1, d);
  const projectedRemaining = Math.round(dailyPace * Math.max(0, daysInMonth - d));
  const projectedEndBalance = netBalance - projectedRemaining;
  return {
    dailyPace: Math.round(dailyPace),
    projectedRemaining,
    projectedEndBalance,
    goesNegative: projectedEndBalance < 0,
  };
}

/**
 * Constitution Part I:
 * - Savings behaviour: 30 (savings rate >= 20% -> full 30)
 * - Budget control: 30 (over-budget categories lose proportionally; no budgets set -> 15)
 * - Debt pressure: 20 (liabilities ÷ assets; no debt -> 20)
 * - Bills safety: 20 (spendable covers next 30 days of bills)
 * - Names the weak part.
 */
export function getHealthScore({
  monthIncome = 0,
  monthExpense = 0,
  monthlyBudgets = [],
  bills = [],
  accounts = [],
  transactions = [],
  spendable: explicitSpendable = undefined,
  totalAssets: explicitAssets = undefined,
  totalLiabilities: explicitLiabilities = undefined,
  today = tokyoTodayISO(),
}) {
  // 1. Savings behaviour (0–30)
  const rate = monthIncome > 0 ? Math.max(0, (monthIncome - monthExpense) / monthIncome) : 0;
  const savingsPts = Math.min(30, Math.round((rate / 0.2) * 30));

  // 2. Budget control (0–30; no budgets set -> 15)
  let budgetPts = 15;
  if (monthlyBudgets.length > 0) {
    const withinCount = monthlyBudgets.filter((b) => !b.over_budget).length;
    budgetPts = Math.round((withinCount / monthlyBudgets.length) * 30);
  }

  // 3. Debt pressure (0–20; no debt -> 20)
  const totals =
    explicitAssets !== undefined && explicitLiabilities !== undefined
      ? {
          held: Number(explicitAssets),
          owed: Number(explicitLiabilities),
          spendable: explicitSpendable !== undefined ? Number(explicitSpendable) : Number(explicitAssets),
        }
      : getAccountTotals(accounts, transactions, today);

  const assets = totals.held;
  const liabilities = totals.owed;
  const spendable = explicitSpendable !== undefined ? Number(explicitSpendable) : totals.spendable;

  let debtPts = 20;
  if (liabilities > 0) {
    if (assets <= 0) {
      debtPts = 0;
    } else {
      const debtRatio = liabilities / assets;
      debtPts = Math.max(0, Math.min(20, Math.round((1 - debtRatio) * 20)));
    }
  }

  // 4. Bills safety (0–20: spendable covers next 30 days of unpaid bills + overdue check)
  const unpaidNext30d = bills.filter((b) => {
    if (b.is_paid) return false;
    const diff = daysBetweenISO(today, b.due_date);
    return diff <= 30;
  });
  const billsNext30dAmount = unpaidNext30d.reduce((sum, b) => sum + Number(b.amount || 0), 0);
  const overdueCount = bills.filter((b) => getBillStatus(b, today) === 'overdue').length;

  let billPts = 20;
  if (billsNext30dAmount > 0) {
    const hasAccountContext =
      explicitSpendable !== undefined || (Array.isArray(accounts) && accounts.length > 0);
    if (hasAccountContext) {
      const coverage = Math.min(1, Math.max(0, spendable) / billsNext30dAmount);
      billPts = Math.round(coverage * 20);
      if (overdueCount > 0) billPts = Math.max(0, billPts - overdueCount * 5);
    } else if (bills.length > 0) {
      billPts = Math.round(((bills.length - overdueCount) / bills.length) * 20);
    }
  }

  const score = savingsPts + budgetPts + debtPts + billPts;

  const ratios = [
    { part: 'savings', ratio: savingsPts / 30 },
    { part: 'budgets', ratio: budgetPts / 30 },
    { part: 'debt', ratio: debtPts / 20 },
    { part: 'bills', ratio: billPts / 20 },
  ].sort((a, b) => a.ratio - b.ratio);

  return {
    score,
    savingsPts,
    budgetPts,
    debtPts,
    billPts,
    weakestPart: ratios[0].part,
  };
}

// --- Part J: Reports, Category Breakdown, & Account Filtering ---

export function getCategoryBreakdown(transactions = [], month, categories = []) {
  const totals = new Map();
  for (const tx of transactions) {
    if (String(tx.transaction_date || '').slice(0, 7) !== month) continue;
    if (tx.kind !== 'expense' && !REFUND_KINDS.includes(tx.kind)) continue;
    const cat = categories.find((c) => String(c.id) === String(tx.category_id));
    const key = cat?.id || tx.category_id || tx.category_name || 'uncategorized';
    const name = cat?.name || tx.category_name || 'Uncategorized';
    const amt = Number(tx.amount || 0);
    const delta = tx.kind === 'expense' ? amt : -amt;
    const prev = totals.get(key)?.amount || 0;
    totals.set(key, { id: key, name, amount: prev + delta });
  }

  const positiveItems = [...totals.values()]
    .map((item) => ({ ...item, amount: Math.max(0, item.amount) }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const totalExpense = positiveItems.reduce((sum, item) => sum + item.amount, 0);

  return {
    totalExpense,
    items: positiveItems.map((item) => ({
      ...item,
      percent: totalExpense > 0 ? Math.round((item.amount / totalExpense) * 100) : 0,
    })),
  };
}

/**
 * Constitution J2: Account views include only records linked to that account.
 */
export function getAccountTransactions(accountId, transactions = []) {
  const idStr = String(accountId);
  return transactions.filter(
    (tx) => String(tx.account_id) === idStr || String(tx.to_account_id) === idStr
  );
}

export function getMonthlySavingsSeries(transactions = []) {
  const map = new Map();
  for (const tx of transactions) {
    const month = String(tx.transaction_date || '').slice(0, 7);
    if (!month) continue;
    const entry = map.get(month) || { month, income: 0, expense: 0 };
    if (tx.kind === 'income') entry.income += Number(tx.amount || 0);
    else if (tx.kind === 'expense') entry.expense += Number(tx.amount || 0);
    else if (REFUND_KINDS.includes(tx.kind)) entry.expense -= Number(tx.amount || 0);
    else continue;
    map.set(month, entry);
  }
  const months = [...map.keys()].sort();
  let cumulative = 0;
  return months.map((m) => {
    const raw = map.get(m);
    const income = raw.income;
    const expense = Math.max(0, raw.expense);
    const net = income - expense;
    cumulative += net;
    return { month: m, income, expense, net, cumulative };
  });
}

// Daily expense totals for the `days` days ending at `today`
// (inclusive), oldest first, missing days as 0. Same spending
// definition as getMonthlySavingsSeries: expenses add, refunds net
// back off, every other kind is ignored; a day never goes below 0.
// Feeds the Home daily-spending chart (dashboard redesign,
// 2026-12-01) so the frontend never totals transactions itself.
export function getDailySpendingSeries(transactions = [], today = tokyoTodayISO(), days = 7) {
  const span = Math.max(1, Math.round(Number(days) || 7));
  const byDate = new Map();
  for (const tx of transactions) {
    const date = String(tx.transaction_date || '');
    if (!date) continue;
    const amt = Number(tx.amount || 0);
    if (tx.kind === 'expense') byDate.set(date, (byDate.get(date) || 0) + amt);
    else if (REFUND_KINDS.includes(tx.kind)) byDate.set(date, (byDate.get(date) || 0) - amt);
  }
  const [y, m, d] = String(today).split('-').map(Number);
  const out = [];
  for (let i = span - 1; i >= 0; i--) {
    const iso = new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10);
    out.push({ date: iso, expense: Math.max(0, byDate.get(iso) || 0) });
  }
  return out;
}

/**
 * Home Screen Engine Aggregator (Phase 5 — Feature Spec "Home Screen Specification")
 * Computes every figure, breakdown, bill countdown, warning, goal ring,
 * and recent transaction title for the Home view so the view performs
 * zero arithmetic of its own (Constitution A3, P1–P4, H3).
 */
export function buildHomeSummary({
  accounts = [],
  transactions = [],
  budgets = [],
  bills = [],
  goals = [],
  categories = [],
  preferences = {},
  today = tokyoTodayISO(),
  month = String(today).slice(0, 7),
}) {
  const accountTotals = getAccountTotals(accounts, transactions, today);
  const accountBreakdown = accounts
    .filter((acc) => !isDebitCardAccount(acc))
    .map((acc) => {
      const position = getAccountPosition(acc, transactions, today, accounts);
      const cardCredit = isCardPaymentDestination(acc) ? Math.max(0, -position) : 0;
      const liveBalance = cardCredit ? 0 : position;
      const openingBalance = Number(acc?.manual_balance ?? 0);
      return {
        id: acc.id,
        name: acc.name,
        kind: acc.kind,
        openingBalance,
        liveBalance,
        cardCredit,
        deltaFromTx: liveBalance - openingBalance,
        isLiability: isLiabilityAccount(acc),
        isSpendable: isSpendableAccount(acc),
      };
    });

  const monthlySummary = getMonthlySummary(transactions, month);
  const monthlyBudgets = budgets
    .filter((b) => String(b.budget_month || '').slice(0, 7) === month)
    .map((b) => getBudgetStatus(b, transactions, today));

  const safeToSpend = getSafeToSpend({
    accounts,
    transactions,
    monthIncome: monthlySummary.income,
    expectedMonthlyIncome: preferences?.expected_monthly_income ?? null,
    bills,
    goals,
    buffer: preferences?.minimum_buffer ?? 0,
    today,
  });

  const billReminderDays = Number(preferences?.bill_reminder_days ?? 3);
  const unpaidBills = bills
    .filter((b) => !b.is_paid)
    .map((b) => {
      const daysDiff = daysBetweenISO(today, b.due_date);
      const isOverdue = b.due_date < today;
      return {
        ...b,
        status: getBillStatus(b, today, billReminderDays),
        daysDiff,
        isOverdue,
        dueLabel: isOverdue
          ? `${Math.abs(daysDiff)}d overdue`
          : daysDiff === 0
            ? 'Due today'
            : `Due in ${daysDiff}d`,
      };
    })
    .sort((a, b) => {
      if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
      return String(a.due_date).localeCompare(String(b.due_date));
    });

  const warnings = getEngineAlerts({
    budgets,
    transactions,
    bills,
    goals,
    safeToSpend,
    settings: preferences,
    today,
  });

  const monthlyPace = getMonthlySavingPace(transactions);
  const goalRings = goals.map((g) => {
    const prog = calculateGoalProgress({
      target_amount: Math.max(0, Math.round(Number(g.target_amount || 0))),
      saved_amount: Math.max(0, Math.round(Number(g.saved_amount || 0))),
      monthly_plan: Math.max(0, Math.round(Number(g.monthly_plan || 0))),
    });
    const forecast = getGoalForecast(g, monthlyPace, today);
    const isZeroTarget = prog.progress_percent === null;
    return {
      ...g,
      progress_percent: prog.progress_percent,
      bar_percent: prog.bar_percent,
      remaining_amount: prog.remaining_amount,
      completed: prog.completed,
      isZeroTarget,
      ringLabel: isZeroTarget ? 'Set a target' : `${prog.progress_percent}%`,
      forecast,
    };
  });

  const recentTransactions = [...transactions]
    .sort((a, b) => {
      const cmp = String(b.transaction_date || '').localeCompare(String(a.transaction_date || ''));
      if (cmp !== 0) return cmp;
      return String(b.id || '').localeCompare(String(a.id || ''));
    })
    .slice(0, 5)
    .map((tx) => {
      const cat = categories.find((c) => String(c.id) === String(tx.category_id));
      const categoryName = cat?.name || tx.category_name || 'Category';
      const displayTitle = String(tx.title || tx.note || categoryName || 'Transaction').trim();
      return {
        ...tx,
        displayTitle,
        categoryName,
      };
    });

  const health = getHealthScore({
    monthIncome: monthlySummary.income,
    monthExpense: monthlySummary.expense,
    monthlyBudgets,
    bills,
    accounts,
    transactions,
    today,
  });

  const topWarning = warnings[0] || null;
  const laboAlertText = topWarning
    ? topWarning.title
    : `You are on track this month — safe to spend ¥${safeToSpend.dailySafe.toLocaleString('ja-JP')}/day.`;

  return {
    today,
    month,
    moneyYouHold: {
      spendable: accountTotals.spendable,
      realMoney: accountTotals.net,
      toPayBack: accountTotals.owed,
      totalAssets: accountTotals.held,
      accountBreakdown,
    },
    safeToSpend,
    billsToPay: {
      items: unpaidBills,
      totalStillDueThisMonth: safeToSpend.billsStillDue,
      overdueCount: unpaidBills.filter((b) => b.isOverdue).length,
    },
    warnings,
    goalRings,
    recentTransactions,
    monthlySummary,
    monthlyBudgets,
    health,
    laboAlertText,
  };
}
