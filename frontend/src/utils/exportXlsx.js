// XLSX export for transactions (Arpan, 2026-11-30) — the same
// rows and columns as the CSV export, as a real Excel workbook.
// SheetJS is imported lazily so it stays out of the main bundle
// until someone actually exports.
import { detailedReportCells, todayISO, transactionExportRow } from './formatters';

export async function downloadTransactionsXlsx({ detail, rows, getCatName, getAccName, fileName = `promoney-transactions-${todayISO()}.xlsx` }) {
  const XLSX = await import('xlsx');
  if (detail) {
    const sheet = XLSX.utils.aoa_to_sheet(detailedReportCells(detail));
    sheet['!cols'] = [{ wch: 18 }, { wch: 24 }, { wch: 42 }, { wch: 17 }];
    detail.rows.forEach(({ showPlus }, index) => {
      sheet['D' + (index + 3)].z = showPlus ? '+#,##0;-#,##0;0' : '#,##0;-#,##0;0';
    });
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, 'Detailed report');
    XLSX.writeFile(book, fileName);
    return;
  }
  const header = ['Date', 'Type', 'Category', 'Account', 'Amount (JPY)', 'Note'];
  const data = rows.map((tx) => {
    const [date, kind, category, account, amount, note] = transactionExportRow(tx, getCatName, getAccName);
    return {
      Date: String(date || '').slice(0, 10),
      Type: kind,
      Category: category,
      Account: account,
      'Amount (JPY)': Number(amount) || 0,
      Note: note,
    };
  });
  const sheet = XLSX.utils.json_to_sheet(data, { header });
  sheet['!cols'] = [{ wch: 12 }, { wch: 9 }, { wch: 18 }, { wch: 18 }, { wch: 13 }, { wch: 36 }];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'Transactions');
  XLSX.writeFile(book, fileName);
}
