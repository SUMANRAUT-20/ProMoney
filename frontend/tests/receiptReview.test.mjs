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
  const { default: TransactionProposals } = await vite.ssrLoadModule('/src/features/labo/TransactionProposals.jsx');
  return { vite, TransactionProposals };
}

test('A mismatched receipt shows the printed difference and never adjusts or inserts an item', async (t) => {
  const { TransactionProposals } = await loadProposalCard(t);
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

test('The receipt displays tax-included item prices and rescales the split for selected, unedited items', async (t) => {
  const { vite, TransactionProposals } = await loadProposalCard(t);
  const { redistributeReceiptTax } = await vite.ssrLoadModule('/src/features/labo/laboService.js');
  const categories = [{ id: 7, name: 'Groceries', kind: 'expense' }];
  const render = (extraction) => {
    const { proposals, receipt } = extractPhotoScanResult(JSON.stringify(extraction), categories, '2026-11-20');
    const items = proposals.map((item, i) => ({ ...item, itemId: i + 1 }));
    const view = (pendingProposals = items) => renderToStaticMarkup(createElement(TransactionProposals, { pendingProposals, receipt, categories }));
    return { items, view };
  };
  const { items, view } = render(aeonReceipt);
  const preview = view();
  assert.match(preview, /Items ¥690 \+ Tax ¥55 = Receipt total ¥745/);
  assert.match(preview, /value="423"[^>]*>[^<]*<span[^>]*>¥392 \+ tax ¥31/);
  assert.match(preview, /value="322"[^>]*>[^<]*<span[^>]*>¥298 \+ tax ¥24/);
  assert.doesNotMatch(preview, /class="form-error"|aria-label="Select Tax/);
  assert.match(preview, /Add selected \(2\)/);

  const onlyYogurt = redistributeReceiptTax([items[0], { ...items[1], selected: false }]);
  assert.equal(onlyYogurt[0].amount, 423);
  assert.match(view(onlyYogurt), /Items ¥392 \+ Tax ¥31 = Selected total ¥423/);

  const edited = redistributeReceiptTax([{ ...items[0], amount: '430', taxEdited: true }, items[1]]);
  assert.deepEqual(edited.map(({ amount }) => amount), ['430', 322]);
  assert.match(view(edited), /Selected total: ¥752 · Receipt total: ¥745 · Difference: ¥7/);
  assert.doesNotMatch(view(edited), /¥392 \+ tax ¥31/);

  const { subtotal, tax_lines: _taxLines, ...receipt } = aeonReceipt;
  const inclusive = render({ ...receipt, amount: subtotal }).view();
  assert.match(inclusive, /Items: ¥690 · Receipt total: ¥690 · Difference: ¥0/);
  assert.doesNotMatch(inclusive, /class="form-error"|aria-label="Select Tax/);
});

test('A selection recalculates remainder priority instead of reusing the original share', async (t) => {
  const { vite } = await loadProposalCard(t);
  const { redistributeReceiptTax } = await vite.ssrLoadModule('/src/features/labo/laboService.js');
  const extraction = { ...aeonReceipt, amount: 201, subtotal: 200, tax_lines: [{ amount: 1 }],
    items: aeonReceipt.items.map((item) => ({ ...item, amount: 100 })) };
  const { proposals } = extractPhotoScanResult(JSON.stringify(extraction), [
    { id: 1, name: 'Groceries', kind: 'expense' },
  ], '2026-11-20');
  assert.deepEqual(proposals.map(({ amount }) => amount), [101, 100]);
  const changed = redistributeReceiptTax([{ ...proposals[0], selected: false }, proposals[1]]);
  assert.equal(changed[1].amount, 101);
  const restored = redistributeReceiptTax([{ ...changed[0], selected: true }, changed[1]]);
  assert.deepEqual(restored.map(({ amount }) => amount), [101, 100]);
});
