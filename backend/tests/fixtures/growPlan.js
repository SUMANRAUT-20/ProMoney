export const today = '2026-11-20';

function finances(spendable, bills, bufferTarget = 0) {
  return {
    accounts: [{ id: 1, name: 'Everyday bank', kind: 'bank', manual_balance: spendable }],
    transactions: [], bills: [{ name: 'Housing bill', amount: bills, due_date: '2026-12-01', is_paid: false }],
    preferences: { minimum_buffer: bufferTarget }, goals: [],
  };
}

export const fixtureA = finances(300000, 40000, 100000);
fixtureA.accounts.push({ id: 2, name: 'Everyday card', kind: 'credit_card', manual_balance: 50000 });
fixtureA.goals.push({ title: 'Moving fund', target_date: '2027-03-01', target_amount: 150000,
  saved_amount: 20000, monthly_plan: 30000 });

export const fixtureB = finances(60000, 20000, 100000);
export const fixtureC = finances(50000, 60000);

export const expectedA = [
  { kind: 'DEBT', amount: 50000, targetName: 'Everyday card' },
  { kind: 'GOAL', amount: 30000, targetName: 'Moving fund' },
  { kind: 'INVEST', amount: 180000 },
];
