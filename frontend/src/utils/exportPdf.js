// Dependency-free PDF export for transactions (Arpan, 2026-11-30;
// layout redesigned 2026-12-01 to match the app's daily-spending
// design language: a clean white statement — green wordmark and
// accent rule instead of the old green band, soft summary cards,
// hairline row dividers instead of zebra rows, colored amounts).
// No PDF library — the file is assembled by hand below.
// shortcut: standard Helvetica with WinAnsi text — characters
// outside Latin-1 (e.g. Japanese category names) are replaced
// with '?'. Upgrade path: embed a Unicode font if that matters.
//
// The document is built as a char-per-byte string (every
// character code is <= 0xFF), then converted to bytes at the end
// so the xref offsets stay exact.

import { formatDate, moneyJpy, todayISO } from './formatters';

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 48;
const RIGHT = PAGE_W - MARGIN;
const CONTENT_W = PAGE_W - MARGIN * 2;

// App design tokens as RGB 0..1 (tokens.css greens/ink).
const GREEN = [0.027, 0.525, 0.325]; // #078653
const GREEN_DARK = [0, 0.42, 0.255]; // #006b41
const INK = [0.1, 0.12, 0.14];
const GRAY = [0.45, 0.48, 0.5];
const RED = [0.72, 0.29, 0.29]; // #b84a4a
const BOX_FILL = [0.955, 0.985, 0.965];
const HAIRLINE = [0.87, 0.9, 0.88];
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
const lineOp = (x1, y, x2, color = GRAY, w = 0.8) => `${rgb(color)} RG ${w} w ${x1} ${y} m ${x2} ${y} l S\n`;

// "Monday, 30 November 2026 · 03:08:45" — weekday and seconds
// included, per Arpan.
function downloadStamp(now = new Date()) {
  const day = now.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  return `${day} · ${time}`;
}

// The brand symbol (public/promoney-symbol.webp, 256x208) is
// drawn on white and re-encoded as JPEG so it can ride inside
// the hand-built PDF as an image XObject. Any failure (offline,
// old browser) returns null and the header falls back to the
// text-only wordmark.
const LOGO_RATIO = 256 / 208;
async function loadLogoJpeg() {
  try {
    const res = await fetch('/promoney-symbol.webp');
    if (!res.ok) return null;
    const bitmap = await createImageBitmap(await res.blob());
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);
    const jpeg = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (!jpeg) return null;
    const bytes = new Uint8Array(await jpeg.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return { binary, width: bitmap.width, height: bitmap.height };
  } catch {
    return null;
  }
}

// Clean white header: the ProMoney logo + wordmark, statement
// label on the right, and the green accent rule under both.
// Continued pages get the same header, smaller and marked as
// continued. Without the logo image, the wordmark keeps its ¥.
function headerBlock(continued, hasLogo) {
  const top = PAGE_H - 52;
  let ops = '';
  let textX = MARGIN;
  if (hasLogo) {
    const h = continued ? 15 : 24;
    const w = Math.round(h * LOGO_RATIO);
    ops += `q ${w} 0 0 ${h} ${MARGIN} ${top - 5} cm /Im1 Do Q\n`;
    textX = MARGIN + w + 7;
    ops += textOp(textX, top, continued ? 12 : 17, 'F2', 'ProMoney', GREEN_DARK);
  } else {
    ops += textOp(MARGIN, top, continued ? 12 : 17, 'F2', '¥ ProMoney', GREEN_DARK);
  }
  ops += rightTextOp(RIGHT, top, 8.5, 'F2',
    continued ? 'TRANSACTIONS · CONTINUED' : 'TRANSACTIONS STATEMENT', GRAY);
  ops += lineOp(MARGIN, top - 12, RIGHT, GREEN, 2.2);
  return ops;
}

function footer(pageNo, pageCount, stamp) {
  let ops = lineOp(MARGIN, 44, RIGHT, HAIRLINE);
  ops += rectOp(MARGIN, 29, 5, 5, GREEN);
  ops += textOp(MARGIN + 9, 28.5, 8, 'F1', `ProMoney · Generated ${stamp}`, GRAY);
  ops += rightTextOp(RIGHT, 28.5, 8, 'F1', `Page ${pageNo} of ${pageCount}`, GRAY);
  return ops;
}

function tableHeader(y) {
  let ops = '';
  for (const col of COLS) {
    ops += col.right
      ? rightTextOp(col.x, y, 8.5, 'F2', col.label.toUpperCase(), GRAY)
      : textOp(col.x, y, 8.5, 'F2', col.label.toUpperCase(), GRAY);
  }
  ops += lineOp(MARGIN, y - 6, RIGHT, GREEN, 1.4);
  return ops;
}

function buildPageStreams({ periodLabel, rows, getCatName, getAccName, totals, stamp, hasLogo }) {
  const streams = [];
  let ops = headerBlock(false, hasLogo);
  let y = PAGE_H - 52 - 44;

  ops += textOp(MARGIN, y, 11, 'F2', `Period: ${periodLabel}`);
  y -= 15;
  ops += textOp(MARGIN, y, 9, 'F1', `Generated ${stamp} · ${rows.length} transactions`, GRAY);
  y -= 26;

  // Summary cards: Income / Expenses / Net — soft fill, small
  // gray label, bold colored value, green tick on the Net card.
  const boxW = (CONTENT_W - 16) / 3;
  const boxes = [
    ['TOTAL INCOME', moneyJpy(totals.income), GREEN_DARK],
    ['TOTAL EXPENSES', moneyJpy(totals.expense), RED],
    ['NET', moneyJpy(totals.income - totals.expense), INK],
  ];
  boxes.forEach(([label, value, color], i) => {
    const bx = MARGIN + i * (boxW + 8);
    ops += rectOp(bx, y - 32, boxW, 44, BOX_FILL);
    if (i === 2) ops += rectOp(bx, y - 32, 3, 44, GREEN);
    ops += textOp(bx + 11, y + 3, 7.5, 'F2', label, GRAY);
    ops += textOp(bx + 11, y - 20, 13, 'F2', value, color);
  });
  y -= 58;
  ops += tableHeader(y);
  y -= 22;

  for (const tx of rows) {
    if (y < MARGIN + 26) {
      streams.push(ops);
      ops = headerBlock(true, hasLogo);
      y = PAGE_H - 52 - 30;
      ops += tableHeader(y);
      y -= 22;
    }
    const amountColor = tx.kind === 'income' ? GREEN_DARK : tx.kind === 'expense' ? RED : INK;
    const sign = tx.kind === 'income' ? '+' : tx.kind === 'expense' ? '-' : '';
    ops += textOp(COLS[0].x, y, 9, 'F1', formatDate(tx.transaction_date), GRAY);
    ops += textOp(COLS[1].x, y, 9, 'F1', fit(tx.note || tx.title || getCatName(tx), COLS[1].max));
    ops += textOp(COLS[2].x, y, 9, 'F1', fit(getCatName(tx), COLS[2].max));
    ops += textOp(COLS[3].x, y, 9, 'F1', fit(getAccName(tx.account_id), COLS[3].max));
    ops += rightTextOp(COLS[4].x, y, 9, 'F2', `${sign}${moneyJpy(tx.amount)}`, amountColor);
    ops += lineOp(MARGIN, y - 6.5, RIGHT, HAIRLINE, 0.6);
    y -= 17;
  }
  if (rows.length === 0) {
    ops += textOp(MARGIN, y, 9.5, 'F1', 'No transactions in this period.', GRAY);
  }
  streams.push(ops);
  return streams;
}

function assemblePdf(pageStreams, stamp, logo) {
  const objects = [];
  const pageCount = pageStreams.length;
  const imageId = logo ? 5 + pageCount * 2 : 0;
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
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >>${logo ? ` /XObject << /Im1 ${imageId} 0 R >>` : ''} >> /Contents ${contentId} 0 R >>`;
  });
  if (logo) {
    objects[imageId] =
      `<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.binary.length} >>\n` +
      `stream\n${logo.binary}\nendstream`;
  }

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

async function buildTransactionPdf({ periodLabel, rows, getCatName, getAccName }) {
  const stamp = downloadStamp();
  const totals = rows.reduce(
    (acc, tx) => {
      if (tx.kind === 'income') acc.income += tx.amount;
      if (tx.kind === 'expense') acc.expense += tx.amount;
      return acc;
    },
    { income: 0, expense: 0 },
  );
  const logo = await loadLogoJpeg();
  const streams = buildPageStreams({ periodLabel, rows, getCatName, getAccName, totals, stamp, hasLogo: Boolean(logo) });
  const bytes = assemblePdf(streams, stamp, logo);
  return new Blob([bytes], { type: 'application/pdf' });
}

export async function downloadTransactionsPdf({ file, fileName, ...options }) {
  const blob = file ?? await buildTransactionPdf(options);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName || `promoney-transactions-${todayISO()}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
