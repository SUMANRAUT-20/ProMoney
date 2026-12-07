export const receiptItems = [
  { name: 'Coffee', amount: 240, quantity: '1', category_name: null },
  { name: 'Tea', amount: 180, quantity: '2', category_name: 'Food & Dining' },
  { name: 'Stationery set', amount: 380, quantity: null, category_name: 'Shopping' },
];

export const receiptExtraction = {
  action: 'add', kind: 'expense', amount: 800, category_name: 'Shopping',
  transaction_date: '2026-11-20', note: 'Maple Market', line_items_clear: true, items: receiptItems,
};

export const receiptWithDifference = { ...receiptExtraction, amount: 850 };

export const aeonReceipt = {
  ...receiptExtraction, note: 'AEON', amount: 745, subtotal: 690, category_name: 'Groceries',
  tax_lines: [{ amount: 55, rate: '8%' }],
  items: [
    { name: 'Yogurt', amount: 392, quantity: '4', category_name: 'Groceries' },
    { name: 'Bread', amount: 298, category_name: 'Groceries' },
  ],
};
