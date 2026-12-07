import assert from 'node:assert/strict';
import test from 'node:test';
import { transactionsController } from '../src/controllers/transactionsController.js';
import { CategoryModel } from '../src/models/categoryModel.js';
import { TransactionModel } from '../src/models/transactionModel.js';
import { hashPassword, UserModel } from '../src/models/userModel.js';
import { scanReceiptWithLabo } from '../src/services/laboChat.js';
import { saveConfirmedProposals, undoConfirmedProposals } from '../../frontend/src/features/labo/confirmedProposals.js';
import { aeonReceipt, receiptExtraction, receiptItems, receiptWithDifference } from './fixtures/receiptScan.js';

const categories = ['Food & Dining', 'Shopping', 'Other Expense'].map((name, i) => ({ id: i + 1, name, kind: 'expense' }));
const groceries = { id: 4, name: 'Groceries', kind: 'expense' };

const scan = (extraction, userCategories = categories) => scanReceiptWithLabo({
  imageDataUrl: 'data:image/png;base64,ZmFrZQ==', categories: userCategories, today: '2026-11-21',
  env: { AI_PROVIDER: 'meta', META_API_KEY: 'test-only' },
  fetchImpl: async (_url, { body }) => {
    assert.equal(JSON.parse(body).model, 'muse-ember-1.0');
    return Response.json({ choices: [{ message: { content: JSON.stringify(extraction) } }] });
  },
});

async function transactionRequest(action, user, request, status) {
  const res = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
  };
  await transactionsController[action]({ user, ...request }, res, (err) => { throw err; });
  assert.equal(res.statusCode, status, res.body?.error);
  return res.body.data;
}

test('A three-item receipt stages exact prices and categories; confirmed save and Undo touch only its three IDs', async () => {
  const user = await UserModel.create({ displayName: 'Receipt Test',
    email: `receipt-test+${Date.now()}@example.com`, passwordHash: hashPassword('FixtureOnly10') });
  const userCategories = await CategoryModel.findByUser(user.id);
  const addTransaction = (body) => transactionRequest('create', user, { body }, 201);
  const unrelated = await addTransaction({ kind: 'expense', title: 'Existing expense',
    transaction_date: receiptExtraction.transaction_date, amount: receiptItems[0].amount });
  const result = await scan(receiptExtraction, userCategories);
  assert.deepEqual((await TransactionModel.findByUser(user.id)).map(({ id }) => id), [unrelated.id]);
  assert.equal(result.unreadable, false);
  assert.equal(result.receipt.difference, 0);
  assert.equal(result.receipt.selectedTotal, receiptExtraction.amount);
  assert.deepEqual(result.proposals.map(({ note, amount, quantity }) => [note, amount, quantity]),
    receiptItems.map(({ name, amount, quantity }) => [name, amount, quantity]));
  assert.deepEqual(result.proposals.map(({ category_name }) => category_name), ['Food & Dining', 'Food & Dining', 'Shopping']);
  const selected = result.proposals.filter((item) => item.selected);
  assert.equal(selected.length, 3);
  const { saved, error } = await saveConfirmedProposals(selected, { addTransaction }, {
    merchant: result.receipt.totalProposal.note, date: result.receipt.totalProposal.transaction_date,
  });
  assert.equal(error, '');
  assert.equal(saved.length, 3);
  assert.deepEqual(saved.map(({ record }) => [record.title, record.note, record.transaction_date, record.amount]),
    receiptItems.map(({ name, amount }) => [name, receiptExtraction.note, receiptExtraction.transaction_date, amount]));
  const savedIds = saved.map(({ record }) => record.id);
  assert.deepEqual(new Set((await TransactionModel.findByUser(user.id)).map(({ id }) => id)), new Set([unrelated.id, ...savedIds]));
  assert.deepEqual(await undoConfirmedProposals(savedIds, (id) => transactionRequest('remove', user, { params: { id } }, 200)),
    { remaining: [], error: '' });
  assert.deepEqual((await TransactionModel.findByUser(user.id)).map(({ id }) => id), [unrelated.id]);
});

test('A mismatch preserves each amount and row; unreadable prices start unchecked', async () => {
  const items = [...receiptItems, { name: 'Bag', amount: null, uncertain: true }];
  const result = await scan({ ...receiptWithDifference, items });
  assert.deepEqual(result.proposals.map(({ amount }) => amount), items.map(({ amount }) => amount));
  assert.equal(result.receipt.totalProposal.amount, receiptWithDifference.amount);
  assert.equal(result.receipt.selectedTotal, receiptExtraction.amount);
  assert.equal(result.receipt.difference, receiptExtraction.amount - receiptWithDifference.amount);
  assert.equal(result.proposals.at(-1).uncertain, true);
  assert.equal(result.proposals.at(-1).selected, false);
});

test('Unclear items fall back to the existing total shape and an unreadable total is never inferred or rounded', async () => {
  const items = receiptItems.map((item) => ({ ...item, amount: null }));
  const result = await scan({ ...receiptExtraction, items });
  assert.equal(result.receipt, undefined);
  assert.deepEqual(result.proposals, [result.proposal]);
  assert.deepEqual(result.proposal, { kind: 'expense', amount: receiptExtraction.amount, category_id: 2,
    category_name: 'Shopping', transaction_date: receiptExtraction.transaction_date, note: receiptExtraction.note });
  const unreadable = await scan({ ...receiptExtraction, amount: receiptExtraction.amount + 0.5 });
  assert.equal(unreadable.unreadable, true);
  assert.deepEqual(unreadable.proposals, []);
});

test('A partial confirmation retains only completed IDs for Undo and leaves unsaved rows unmodified', async () => {
  const items = receiptItems.map(({ name, amount }, i) => ({ itemId: i + 1, note: name, amount, kind: 'expense' }));
  const attempt = await saveConfirmedProposals(items, { addTransaction: async ({ title }) => {
    if (title === receiptItems[1].name) throw new Error('Save failed');
    return { id: 1 };
  } }, { date: receiptExtraction.transaction_date, merchant: receiptExtraction.note });
  assert.deepEqual(attempt, { saved: [{ itemId: 1, record: { id: 1 } }], error: 'Save failed' });
  assert.deepEqual(items.map(({ amount }) => amount), receiptItems.map(({ amount }) => amount));
  const undo = await undoConfirmedProposals([1, 2, 3], async (id) => { if (id === 2) throw new Error('Undo failed'); });
  assert.deepEqual(undo, { remaining: [2, 3], error: 'Undo failed' });
});

test('The AEON receipt splits printed tax and confirms exactly two tax-included records', async () => {
  const user = await UserModel.create({ displayName: 'Tax Receipt Test',
    email: `tax-receipt-test+${Date.now()}@example.com`, passwordHash: hashPassword('FixtureOnly10') });
  const category = await CategoryModel.create({ userId: user.id, name: groceries.name, kind: groceries.kind });
  const result = await scan(aeonReceipt, [category]);
  assert.deepEqual(await TransactionModel.findByUser(user.id), []);
  assert.equal(result.receipt.subtotal, 690);
  assert.equal(result.receipt.selectedTotal, 745);
  assert.equal(result.receipt.difference, 0);
  assert.equal(result.receipt.taxDistributed, true);
  assert.deepEqual(result.proposals.map(({ amount, note, quantity, taxShare, taxSplit }) =>
    [amount, note, quantity, taxShare, taxSplit.printedAmount]),
  [[423, 'Yogurt', '4', 31, 392], [322, 'Bread', null, 24, 298]]);
  assert.ok(result.proposals.every((item) => item.selected && item.category_id === category.id && item.category_name === groceries.name));

  const selected = result.proposals.filter((item) => item.selected);
  const addTransaction = (body) => transactionRequest('create', user, { body }, 201);
  const { saved, error } = await saveConfirmedProposals(selected, { addTransaction }, {
    merchant: result.receipt.totalProposal.note, date: result.receipt.totalProposal.transaction_date,
  });
  assert.equal(error, '');
  assert.equal(saved.length, 2);
  const records = await TransactionModel.findByUser(user.id);
  assert.equal(records.length, 2);
  assert.deepEqual(new Map(records.map(({ title, amount }) => [title, amount])), new Map([['Yogurt', 423], ['Bread', 322]]));
  assert.equal(records.reduce((sum, { amount }) => sum + amount, 0), 745);
});

test('A tax-inclusive receipt keeps the existing item-only review', async () => {
  const { subtotal, tax_lines: _taxLines, ...receipt } = aeonReceipt;
  const result = await scan({ ...receipt, amount: subtotal }, [groceries]);
  assert.deepEqual(result.proposals.map(({ amount }) => amount), [392, 298]);
  assert.ok(result.proposals.every((item) => !item.taxSplit));
  assert.equal(result.receipt.difference, 0);
});

test('A wrong or unreadable subtotal or tax leaves the honest difference and adds no row', async () => {
  for (const patch of [{ subtotal: 695 }, { subtotal: null }, { tax_lines: [{ amount: 54, rate: '8%' }] },
    { tax_lines: [...aeonReceipt.tax_lines, { amount: null, rate: '10%' }] }]) {
    const result = await scan({ ...aeonReceipt, ...patch }, [groceries]);
    assert.deepEqual(result.proposals.map(({ amount }) => amount), [392, 298]);
    assert.ok(result.proposals.every((item) => !item.taxSplit));
    assert.equal(result.receipt.difference, -55);
  }
});

test('Unmarked items pool printed taxes across rates without a printed subtotal', async () => {
  const { subtotal: _subtotal, ...receipt } = aeonReceipt;
  const result = await scan({ ...receipt, tax_lines: [{ amount: 35, rate: '8%' }, { amount: 20, rate: '10%' }] }, [groceries]);
  assert.deepEqual(result.proposals.map(({ amount, taxShare }) => [amount, taxShare]), [[423, 31], [322, 24]]);
  assert.equal(result.receipt.difference, 0);
});

test('Each printed tax rate is allocated only to its marked items', async () => {
  const items = [...aeonReceipt.items.map((item) => ({ ...item, tax_rate: '8%' })),
    { name: 'Bag', amount: 200, tax_rate: '10%' }];
  const result = await scan({ ...aeonReceipt, subtotal: 890, amount: 965, items,
    tax_lines: [...aeonReceipt.tax_lines, { amount: 20, rate: 10 }] }, [groceries]);
  assert.deepEqual(result.proposals.map(({ amount, taxShare }) => [amount, taxShare]), [[423, 31], [322, 24], [220, 20]]);
  assert.equal(result.receipt.selectedTotal, 965);
});

test('Equal remainders assign the spare yen in printed item order', async () => {
  const result = await scan({ ...aeonReceipt, amount: 201, subtotal: 200, tax_lines: [{ amount: 1 }],
    items: aeonReceipt.items.map((item) => ({ ...item, amount: 100 })) }, [groceries]);
  assert.deepEqual(result.proposals.map(({ amount }) => amount), [101, 100]);
  assert.equal(result.receipt.difference, 0);
});
