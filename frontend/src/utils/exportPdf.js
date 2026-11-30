// Dependency-free PDF export for transactions (Arpan, 2026-11-30).
// Designed statement: ProMoney header band + summary boxes on the
// first page, a shaded table header, zebra rows, and a footer on
// every page with the page number and the generation timestamp
// (weekday included). No PDF library — the file is assembled by
// hand below.
// shortcut: standard Helvetica with WinAnsi text — characters
// outside Latin-1 (e.g. Japanese category names) are replaced
// with '?'. Upgrade path: embed a Unicode font if that matters.
//
// The document is built as a char-per-byte string (every
// character code is <= 0xFF), then converted to bytes at the end
// so the xref offsets stay exact.

import { formatDate, money, todayISO } from './formatters';

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 48;
const RIGHT = PAGE_W - MARGIN;
const CONTENT_W = PAGE_W - MARGIN * 2;

// Brand colors (RGB 0..1) — Template blue/green identity.
const GREEN = [0.043, 0.522, 0.329];
const INK = [0.1, 0.12, 0.14];
const GRAY = [0.45, 0.48, 0.5];
const RED = [0.81, 0.29, 0.29];
const MINT_FILL = [0.878, 0.957, 0.91];
const BOX_FILL = [0.945, 0.976, 0.957];
const ZEBRA = [0.965, 0.97, 0.97];
const WHITE = [1, 1, 1];

const COLS = [
  { label: 'Date', x: MARGIN, max: 12 },
  { label: 'Description', x: MARGIN + 66, max: 30 },
  { label: 'Category', x: MARGIN + 218, max: 19 },
  { label: 'Account', x: MARGIN + 318, max: 19 },
  { label: 'Amount', x: RIGHT, right: true },
];

const clean = (value) =>
  String(value ?? '')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '?')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const fit = (text, max) => {
  const raw = String(text ?? '');
  return clean(raw.length > max ? `${raw.slice(0, max - 3)}...` : raw);
};

const rgb = ([r, g, b]) => `${r} ${g} ${b}`;
const textOp = (x, y, size, font, text, color = INK) =>
  `${rgb(color)} rg BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${clean(text)}) Tj ET\n`;
const rightTextOp = (rightX, y, size, font, text, color = INK) => {
  // Helvetica avg advance ≈ 0.5em regular, ≈ 0.57em bold.
  const width = clean(text).length * size * (font === 'F2' ? 0.57 : 0.5);
  return textOp(rightX - width, y, size, font, text, color);
};
const rectOp = (x, y, w, h, color) => `${rgb(color)} rg ${x} ${y} ${w} ${h} re f\n`;
const lineOp = (x1, y, x2, color = GRAY) => `${rgb(color)} RG 0.8 w ${x1} ${y} m ${x2} ${y} l S\n`;

// "Monday, 30 November 2026 · 03:08" — weekday included, per Arpan.
function downloadStamp(now = new Date()) {
  const day = now.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}

function headerBand(continued) {
  let ops = rectOp(0, PAGE_H - 58, PAGE_W, 58, GREEN);
  ops += textOp(MARGIN, PAGE_H - 38, continued ? 12 : 16, 'F2', '¥  ProMoney', WHITE);
  ops += rightTextOp(RIGHT, PAGE_H - 38, 9, 'F2',
    continued ? 'TRANSACTIONS · CONTINUED' : 'TRANSACTIONS STATEMENT', WHITE);
  return ops;
}

function footer(pageNo, pageCount, stamp) {
  let ops = lineOp(MARGIN, 44, RIGHT, [0.8, 0.83, 0.82]);
  ops += textOp(MARGIN, 32, 8, 'F1', `ProMoney · Generated ${stamp}`, GRAY);
  ops += rightTextOp(RIGHT, 32, 8, 'F1', `Page ${pageNo} of ${pageCount}`, GRAY);
  return ops;
}

function tableHeader(y) {
  let ops = rectOp(MARGIN, y - 4, CONTENT_W, 18, MINT_FILL);
  for (const col of COLS) {
    ops += col.right
      ? rightTextOp(col.x, y + 1, 9, 'F2', col.label, GREEN)
      : textOp(col.x, y + 1, 9, 'F2', col.label, GREEN);
  }
  return ops;
}

function buildPageStreams({ periodLabel, rows, getCatName, getAccName, totals, stamp }) {
  const streams = [];
  let ops = headerBand(false);
  let y = PAGE_H - 58 - 28;

  ops += textOp(MARGIN, y, 11, 'F2', `Period: ${periodLabel}`);
  y -= 15;
  ops += textOp(MARGIN, y, 9, 'F1', `Generated ${stamp} · ${rows.length} transactions`, GRAY);
  y -= 24;

  // Summary boxes: Income / Expenses / Net
  const boxW = (CONTENT_W - 16) / 3;
  const boxes = [
    ['TOTAL INCOME', money(totals.income), GREEN],
    ['TOTAL EXPENSES', money(totals.expense), RED],
    ['NET', money(totals.income - totals.expense), INK],
  ];
  boxes.forEach(([label, value, color], i) => {
    const bx = MARGIN + i * (boxW + 8);
    ops += rectOp(bx, y - 26, boxW, 38, BOX_FILL);
    ops += textOp(bx + 10, y + 2, 7.5, 'F2', label, GRAY);
    ops += textOp(bx + 10, y - 16, 12.5, 'F2', value, color);
  });
  y -= 48;
  ops += tableHeader(y);
  y -= 20;

  let rowIndex = 0;
  for (const tx of rows) {
    if (y < MARGIN + 26) {
      streams.push(ops);
      ops = headerBand(true);
      y = PAGE_H - 58 - 24;
      ops += tableHeader(y);
      y -= 20;
      rowIndex = 0;
    }
    if (rowIndex % 2 === 1) ops += rectOp(MARGIN, y - 3.5, CONTENT_W, 14.5, ZEBRA);
    const amountColor = tx.kind === 'income' ? GREEN : tx.kind === 'expense' ? RED : INK;
    const sign = tx.kind === 'income' ? '+' : tx.kind === 'expense' ? '-' : '';
    ops += textOp(COLS[0].x, y, 9, 'F1', formatDate(tx.transaction_date));
    ops += textOp(COLS[1].x, y, 9, 'F1', fit(tx.note || tx.title || getCatName(tx), COLS[1].max));
    ops += textOp(COLS[2].x, y, 9, 'F1', fit(getCatName(tx), COLS[2].max));
    ops += textOp(COLS[3].x, y, 9, 'F1', fit(getAccName(tx.account_id), COLS[3].max));
    ops += rightTextOp(COLS[4].x, y, 9, 'F1', `${sign}${money(tx.amount)}`, amountColor);
    y -= 14.5;
    rowIndex += 1;
  }
  if (rows.length === 0) {
    ops += textOp(MARGIN, y, 9.5, 'F1', 'No transactions in this period.', GRAY);
  }
  streams.push(ops);
  return streams;
}

function assemblePdf(pageStreams, stamp) {
  const objects = [];
  const pageCount = pageStreams.length;
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageStreams.map((_, i) => `${6 + i * 2} 0 R`).join(' ')}] /Count ${pageCount} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  pageStreams.forEach((body, i) => {
    const stream = body + footer(i + 1, pageCount, stamp);
    const contentId = 5 + i * 2;
    objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}endstream`;
    objects[contentId + 1] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
  });

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefAt = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i += 1) bytes[i] = pdf.charCodeAt(i) & 0xff;
  return bytes;
}

export function downloadTransactionsPdf({ periodLabel, rows, getCatName, getAccName, fileName }) {
  const stamp = downloadStamp();
  const totals = rows.reduce(
    (acc, tx) => {
      if (tx.kind === 'income') acc.income += tx.amount;
      if (tx.kind === 'expense') acc.expense += tx.amount;
      return acc;
    },
    { income: 0, expense: 0 },
  );
  const streams = buildPageStreams({ periodLabel, rows, getCatName, getAccName, totals, stamp });
  const bytes = assemblePdf(streams, stamp);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName || `promoney-transactions-${todayISO()}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
