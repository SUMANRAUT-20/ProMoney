import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import express from 'express';
import apiRouter from '../src/routes/index.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { signToken } from '../src/middleware/authMiddleware.js';
import { UserModel } from '../src/models/userModel.js';
import { AccountModel } from '../src/models/accountModel.js';
import { CategoryModel } from '../src/models/categoryModel.js';
import { TransactionModel } from '../src/models/transactionModel.js';
import { getTransactionSummary } from '../src/services/financeMath.js';
import { detailedAmount, detailedTotals } from '../src/services/financeMathDetail.js';

const month = '2026-07';
let server, url, token, bank, card, cash, food, otherAccount, otherCategory;

const createUser = () => UserModel.create({
  displayName: 'Detail report fixture', email: randomUUID() + '@example.test', passwordHash: null,
});

before(async () => {
  const [owner, other] = await Promise.all([createUser(), createUser()]);
  token = signToken(owner);
  const accounts = (userId, name, kind, manualBalance, uiDetails) =>
    AccountModel.create({ userId, name, kind, manualBalance, uiDetails });
  const categories = await CategoryModel.findByUser(owner.id);
  [food, otherCategory] = categories.filter(({ kind }) => kind === 'expense');
  [bank, card, cash, otherAccount] = await Promise.all([
    accounts(owner.id, 'Main bank', 'bank'),
    accounts(owner.id, 'EPOS Card', 'credit_card', 9000, { credit_limit: 999999 }),
    accounts(owner.id, 'Cash', 'cash'),
    accounts(other.id, 'Private bank', 'bank'),
  ]);

  for (const [day, kind, account, destination, category, amount, note, title] of [
    ['2026-07-21', 'expense', card, null, food, 1200, 'Donki groceries'],
    ['2026-07-20', 'expense', card, null, otherCategory, 350, 'Train'],
    ['2026-07-19', 'income', bank, null, null, 9000, 'Payday'],
    ['2026-07-18', 'card_payment', bank, card, null, 600, 'Statement payment'],
    ['2026-07-17', 'transfer', bank, cash, null, 700, 'ATM withdrawal'],
    ['2026-07-16', 'expense', bank, null, food, 300, 'donKI refill'],
    ['2026-07-15', 'expense', cash, null, otherCategory, 50, 'Tea', 'Donki in title only'],
    ['2026-06-20', 'expense', card, null, food, 250, 'Donki toiletries'],
    ['2099-01-10', 'expense', card, null, otherCategory, 500, 'Future charge'],
  ]) {
    await TransactionModel.create({
      userId: owner.id, transactionDate: day, kind, accountId: account.id,
      toAccountId: destination?.id, categoryId: category?.id, amount, note, title,
    });
  }
  await TransactionModel.create({
    userId: other.id, transactionDate: '2026-07-20', kind: 'expense', accountId: otherAccount.id,
    amount: 400, note: 'Donki private', title: 'Private transaction',
  });

  const app = express();
  app.use('/api', apiRouter);
  app.use(errorHandler);
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  url = 'http://127.0.0.1:' + server.address().port + '/api/reports/detail';
});

after(() => server && new Promise((resolve) => server.close(resolve)));

async function get(filters = {}, headers = {}, auth = token) {
  return fetch(url + '?' + new URLSearchParams(filters), {
    headers: { ...(auth && { Authorization: 'Bearer ' + auth }), ...headers },
  });
}

async function detail(filters) {
  const response = await get(filters);
  assert.equal(response.status, 200);
  return (await response.json()).data;
}

test('Detailed report supports a month-only filter and keeps newest-first order', async () => {
  const report = await detail({ month });
  assert.equal(report.filterLine, 'Showing: July 2026');
  assert.equal(report.rows.length, 7);
  assert.deepEqual(report.rows.map(({ date }) => date), report.rows.map(({ date }) => date).sort().reverse());
  assert.deepEqual(report.cashFlow, { totalIn: 9000, totalOut: 1900, net: 7100 });
});

test('Detailed report supports just a card account and separates filtered spend and paid from current owed', async () => {
  const report = await detail({ accountId: card.id });
  assert.equal(report.rows.length, 5);
  assert.equal(report.filterLine, 'Showing: EPOS Card');
  assert.deepEqual(report.summary, [['Spent on card', 2300], ['Paid', 600], ['Still owed (now)', 10200]]);
  const payment = report.rows.find(({ kind }) => kind === 'card_payment');
  assert.equal(payment.item, 'Card payment');
  assert.equal(payment.amount, 600);
  assert.equal(payment.showPlus, true);
  assert.deepEqual(report.cashFlow, { totalIn: 0, totalOut: 2300, net: -2300 });
});

test('Detailed report supports a category-only filter', async () => {
  const report = await detail({ categoryId: food.id });
  assert.deepEqual(report.rows.map(({ note }) => note), ['Donki groceries', 'donKI refill', 'Donki toiletries']);
  assert.equal(report.cashFlow.totalOut, 1750);
});

test('Detailed report supports a case-insensitive note substring without matching the title', async () => {
  const report = await detail({ note: 'OnKi' });
  assert.equal(report.filterLine, "Showing: Note 'OnKi'");
  assert.deepEqual(report.rows.map(({ note }) => note), ['Donki groceries', 'donKI refill', 'Donki toiletries']);
  assert.ok(report.rows.every(({ amount }) => amount < 0));
});

test('Detailed report combines all four filters with AND', async () => {
  const report = await detail({ month, accountId: card.id, categoryId: food.id, note: 'Donki' });
  assert.equal(report.filterLine, "Showing: July 2026 · EPOS Card · " + food.name + " · Note 'Donki'");
  assert.deepEqual(report.rows.map(({ note }) => note), ['Donki groceries']);
  assert.deepEqual(report.summary, [['Spent on card', 1200], ['Paid', 0], ['Still owed (now)', 10200]]);
});

test('Transfers display direction for each account without changing income or expenses', async () => {
  const [all, out, incoming] = await Promise.all([
    detail(), detail({ accountId: bank.id }), detail({ accountId: cash.id }),
  ]);
  const transfer = (report) => report.rows.find(({ item }) => item === 'Transfer');
  assert.equal(all.filterLine, 'Showing: All data');
  assert.equal(all.rows.filter(({ kind }) => kind === 'transfer').length, 1);
  assert.equal(transfer(all).showPlus, false);
  assert.equal(transfer(out).amount, -700);
  assert.equal(transfer(incoming).amount, 700);
  assert.equal(transfer(incoming).showPlus, true);
  assert.deepEqual(out.cashFlow, { totalIn: 9000, totalOut: 300, net: 8700 });
  assert.deepEqual(incoming.cashFlow, { totalIn: 0, totalOut: 50, net: -50 });
});

test('Detailed report only reads the authenticated user’s data and rejects a foreign account', async () => {
  assert.equal((await get({}, {}, null)).status, 401);
  const all = await detail();
  assert.equal(all.rows.length, 9);
  assert.ok(all.rows.every(({ note }) => note !== 'Donki private'));
  assert.equal((await get({ accountId: otherAccount.id })).status, 404);
});

test('Detailed report validates filters and provides zero filtered totals for empty results', async () => {
  const response = await get({ month: '2026-13' });
  assert.equal(response.status, 400);
  const empty = await detail({ note: 'No matching fixture' });
  assert.deepEqual(empty.rows, []);
  assert.deepEqual(empty.summary, [['Total in', 0], ['Total out', 0], ['Net', 0]]);
  const emptyCard = await detail({ accountId: card.id, note: 'No matching fixture' });
  assert.deepEqual(emptyCard.summary, [['Spent on card', 0], ['Paid', 0], ['Still owed (now)', 10200]]);
});

test('Detailed PDF requires the version of the matching report snapshot', async () => {
  const report = await detail({ month });
  const headers = { Accept: 'application/pdf', 'If-Match': report.version };
  assert.equal((await get({ month: '2026-06' }, headers)).status, 412);
  const download = await get({ month }, headers);
  assert.equal(download.status, 200);
  assert.match(download.headers.get('content-type'), /^application\/pdf/);
  assert.equal(Buffer.from(await download.arrayBuffer()).subarray(0, 4).toString(), '%PDF');
});

test('Engine detail helpers retain the cash-flow rules across dates and distinguish gross purchases from refunds', () => {
  const account = { id: 1, kind: 'credit_card', manual_balance: 0 };
  const rows = [
    { kind: 'expense', account_id: 1, amount: 450, transaction_date: '2026-06-01' },
    { kind: 'refund', account_id: 1, amount: 50, transaction_date: '2026-07-01' },
    { kind: 'card_payment', account_id: 2, to_account_id: 1, amount: 500, transaction_date: '2026-07-02' },
  ];
  assert.deepEqual(getTransactionSummary(rows), { income: 0, expense: 400, net: -400, adjustment_amount: 0, count: 2 });
  assert.deepEqual(detailedTotals(rows, account, rows, [account], '2026-07-31').summary,
    [['Spent on card', 450], ['Paid', 500], ['Still owed (now)', 0]]);
  assert.deepEqual(detailedAmount(rows[1], 1), { amount: 50, showPlus: true });
});
