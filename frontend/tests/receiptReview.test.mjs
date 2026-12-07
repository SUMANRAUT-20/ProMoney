import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { extractPhotoScanResult } from '../../backend/src/services/laboChat.js';
import { aeonReceipt, receiptExtraction, receiptWithDifference } from '../../backend/tests/fixtures/receiptScan.js';

async function loadProposalCard(t) {
  const vite = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)), configFile: false, plugins: [react()],
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  });
  t.after(() => vite.close());
  return (await vite.ssrLoadModule('/src/features/labo/TransactionProposals.jsx')).default;
}

test('A mismatched receipt shows the printed difference and never adjusts or inserts an item', async (t) => {
  const TransactionProposals = await loadProposalCard(t);
  const items = receiptExtraction.items.map(({ name, amount }, i) => ({
    note: name, amount, itemId: i + 1, kind: 'expense', selected: true,
  }));
  const receipt = {
    merchant: receiptWithDifference.note, date: receiptWithDifference.transaction_date,
    totalProposal: { amount: receiptWithDifference.amount },
  };
  const render = () => renderToStaticMarkup(createElement(TransactionProposals, { pendingProposals: items, receipt, categories: [] }));
  const html = render();
  assert.match(html, /Items: ¥800 · Receipt total: ¥850 · Difference: -¥50/);
  assert.match(html, /Total only/);
  assert.equal((html.match(/type="checkbox"/g) ?? []).length, items.length);
  for (const { amount } of receiptExtraction.items) assert.match(html, new RegExp(`type="number"[^>]*value="${amount}"`));
  items[0].selected = false;
  assert.match(render(), /Items: ¥560 · Receipt total: ¥850 · Difference: -¥290/);
  assert.deepEqual(items.map(({ amount }) => amount), receiptExtraction.items.map(({ amount }) => amount));
});

test('The receipt banner reconciles the printed tax and updates if that tax is unchecked', async (t) => {
  const TransactionProposals = await loadProposalCard(t);
  const categories = [{ id: 7, name: 'Groceries', kind: 'expense' }];
  const render = (extraction) => {
    const { proposals, receipt } = extractPhotoScanResult(JSON.stringify(extraction), categories, '2026-11-20');
    const items = proposals.map((item, i) => ({ ...item, itemId: i + 1 }));
    const view = () => renderToStaticMarkup(createElement(TransactionProposals, { pendingProposals: items, receipt, categories }));
    return { items, view };
  };
  const { items, view } = render(aeonReceipt);
  const preview = view();
  assert.match(preview, /Items ¥690 \+ Tax ¥55 = Receipt total ¥745/);
  assert.match(preview, /aria-label="Select Tax \(8%\)" checked/);
  assert.doesNotMatch(preview, /class="form-error"/);
  items.at(-1).selected = false;
  assert.match(view(), /class="form-error">Items: ¥690 · Receipt total: ¥745 · Difference: -¥55/);
  assert.deepEqual(items.map(({ amount }) => amount), [392, 298, 55]);

  const { subtotal, tax_lines: _taxLines, ...receipt } = aeonReceipt;
  const inclusive = render({ ...receipt, amount: subtotal }).view();
  assert.match(inclusive, /Items: ¥690 · Receipt total: ¥690 · Difference: ¥0/);
  assert.doesNotMatch(inclusive, /class="form-error"|aria-label="Select Tax/);
});
