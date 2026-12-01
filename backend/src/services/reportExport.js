import { createHmac, timingSafeEqual } from 'node:crypto';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

const font = fileURLToPath(new URL('../assets/NotoSansJP.ttf', import.meta.url));

export function signReport(report, userId) {
  return createHmac('sha256', process.env.JWT_SECRET)
    .update(JSON.stringify(['labo-report', userId, report]))
    .digest('hex');
}

export function verifyReport(report, signature, userId) {
  return report && typeof signature === 'string' && /^[a-f0-9]{64}$/.test(signature)
    && timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(signReport(report, userId), 'hex'));
}

function csvCell(value) {
  if (typeof value === 'number') return String(value);
  const safe = /^[\s\u0000-\u001f]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function reportCsv({ title, period, columns, rows, sections }) {
  const tables = sections
    ? sections.flatMap((table) => [[table.title], table.columns, ...table.rows, []])
    : [columns, ...rows];
  return '\uFEFF' + [[title, period], ...tables].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

function writePdfTable(doc, { columns, rows }) {
  for (const [label, ...amounts] of rows) {
    const values = amounts.map((amount, i) =>
      `${columns[i + 1]}: ${amount.toLocaleString('ja-JP')}`).join('  |  ');
    const rowHeight = doc.heightOfString(label) + doc.heightOfString(values);
    if (doc.y + rowHeight > doc.page.height - doc.page.margins.bottom) doc.addPage();
    doc.text(label);
    doc.fillColor('#516359').text(values);
    doc.moveDown(0.65).fillColor('#182820');
  }
}

export async function reportPdf(report) {
  const doc = new PDFDocument({ size: 'A4', margin: 48, font, info: { Title: report.title } });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  const finished = once(doc, 'end');
  if (report.filterLine) doc.fillColor('#516359').fontSize(11).text(report.filterLine).moveDown();
  doc.fillColor('#135844').fontSize(12).text('ProMoney');
  doc.moveDown(0.5).fillColor('#182820').fontSize(25).text(report.title);
  doc.fontSize(11).fillColor('#516359').text(report.filterLine ? 'Figures by ProMoney engine' : `${report.period}  |  Figures by ProMoney engine`);
  doc.moveDown();
  doc.fontSize(12).fillColor('#182820');
  for (const table of report.sections || [report]) {
    if (report.sections) doc.moveDown(0.5).fillColor('#135844').text(table.title).fillColor('#182820');
    writePdfTable(doc, table);
  }
  if (!report.hasData) doc.fontSize(11).text('Add records on the Transactions page to see activity here.');
  doc.end();
  await finished;
  return Buffer.concat(chunks);
}

export async function reportXlsx(report) {
  const workbook = new ExcelJS.Workbook();
  const overview = report.sections.filter(({ title }) => title !== 'Transactions');
  if (overview.length) {
    const summary = workbook.addWorksheet('Summary');
    summary.addRow([report.title, report.period]).font = { bold: true };
    for (const table of overview) {
      summary.addRow([]);
      summary.addRow([table.title]).font = { bold: true };
      summary.addRow(table.columns).font = { bold: true };
      summary.addRows(table.rows);
    }
    summary.columns.forEach((column) => { column.width = 28; });
  }
  const transactions = report.sections.find(({ title }) => title === 'Transactions');
  if (transactions) {
    const sheet = workbook.addWorksheet('Transactions', { views: [{ state: 'frozen', ySplit: 1 }] });
    sheet.addRow(transactions.columns).font = { bold: true };
    sheet.addRows(transactions.rows);
    sheet.columns.forEach((column, index) => { column.width = index === 1 ? 36 : 19; });
    sheet.getColumn(6).numFmt = '#,##0';
  }
  return Buffer.from(await workbook.xlsx.writeBuffer());
}
