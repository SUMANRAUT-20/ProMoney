import assert from 'node:assert/strict';
import test from 'node:test';
import { periodComparison, periodSummary } from '../src/services/financeMath.js';
import { periodSummaryReply, requestsPeriodSummary } from '../src/services/nidhiPeriodTool.js';
import { periodTransactions } from './fixtures/periodSummary.js';

const from = '2026-01-01';
const to = '2026-03-31';
const february = { from: '2026-02-01', to: '2026-02-28' };
const march = { from: '2026-03-01', to };

test('P1: Jan–Mar cash flow and Housing spending average use the full range', () => {
  assert.deepEqual(periodSummary(periodTransactions, from, to), {
    income: 200000, expense: 182000, net: 18000, count: 5, monthlyAvg: 60667,
  });
  assert.deepEqual(periodSummary(periodTransactions, from, to, { categoryId: 1 }), {
    income: 0, expense: 152000, net: -152000, count: 3, monthlyAvg: 50667,
  });
});

test('P2: A period with no records returns zero totals and count', () => {
  assert.deepEqual(periodSummary(periodTransactions, '2025-01-01', '2025-12-31'), {
    income: 0, expense: 0, net: 0, count: 0, monthlyAvg: 0,
  });
});

test('P3: February and March comparisons return both totals and the signed change', () => {
  assert.deepEqual(periodComparison(periodTransactions, february, march), {
    expenseA: 50000, expenseB: 82000, delta: 32000,
  });
  assert.deepEqual(periodComparison(periodTransactions, march, february), {
    expenseA: 82000, expenseB: 50000, delta: -32000,
  });
});

test('Period filters retain refunds in the matching expense category and count empty months', () => {
  const rows = [...periodTransactions,
    { transaction_date: '2026-02-04', kind: 'refund', amount: 2000, category_id: 1 },
    { transaction_date: '2026-02-04', kind: 'refund', amount: 3000, category_id: 2 }];
  assert.deepEqual(periodSummary(rows, '2025-12-31', to, { type: 'expense', categoryId: '1' }), {
    income: 0, expense: 150000, net: -150000, count: 4, monthlyAvg: 37500,
  });
  assert.deepEqual(periodSummary(rows, from, to, { type: 'income' }), {
    income: 200000, expense: 0, net: 200000, count: 1, monthlyAvg: 0,
  });
  assert.throws(() => periodSummary(rows, to, from), /start must be/);
  assert.throws(() => periodSummary(rows, from, '2026-02-29'), /Invalid calendar date/);
});

test('The period tool resolves relative periods, partial dates, and requested category on the server', () => {
  const context = {
    today: '2026-04-04',
    finance: { transactions: periodTransactions, categories: [{ id: 1, name: 'Housing' }] },
  };
  const reply = (periodA, filters) => periodSummaryReply({ periodA, ...filters }, context).answer;
  assert.match(reply({ from: 'last 3 months' }, { category: 'housing', type: 'expense' }),
    /2026-01-01 through 2026-03-31 for Housing, spending was ¥152,000, averaging ¥50,667/);
  assert.match(reply({ from: '2026-02-01', to: '2026-03-12' }), /spending was ¥102,000/);
  assert.match(reply({ from: '01', to: 'today' }), /2026-01-01 through 2026-04-04/);
  assert.match(reply({ from: 'Q1 2026' }), /2026-01-01 through 2026-03-31, spending was ¥182,000/);
  assert.match(reply({ from: '2025' }), /no matching records.*Transactions page/);
  assert.match(reply({ from: '2026-02-30' }), /Which dates/);
  assert.match(reply({ from: 'this year' }, { category: 'Unknown' }), /couldn’t find that category/);
  assert.ok(requestsPeriodSummary('Income and expenses for January to March'));
  assert.ok(requestsPeriodSummary('How much did I spend in the whole year?'));
  assert.ok(requestsPeriodSummary('Spending in the last three months'));
  assert.ok(!requestsPeriodSummary('How much did I spend this month?'));
  assert.ok(!requestsPeriodSummary('How much did I spend in December 2026?'));
  assert.ok(!requestsPeriodSummary('Create a goal for this year'));
  assert.ok(!requestsPeriodSummary('Can you add transactions for February and March?'));
});
