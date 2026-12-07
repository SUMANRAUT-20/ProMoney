import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { receiptExtraction, receiptWithDifference } from '../../backend/tests/fixtures/receiptScan.js';

test('A mismatched receipt shows the printed difference and never adjusts or inserts an item', async (t) => {
  const vite = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)), configFile: false, plugins: [react()],
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  });
  t.after(() => vite.close());
  const { default: TransactionProposals } = await vite.ssrLoadModule('/src/features/labo/TransactionProposals.jsx');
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
