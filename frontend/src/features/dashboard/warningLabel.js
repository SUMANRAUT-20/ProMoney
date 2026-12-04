const LABELS = {
  overdue_bill: [[/^(?<name>.+) is overdue by (?<days>\d+) days?$/, 'home.warningLate']],
  safe_to_spend_negative: [[/^Safe-to-spend is over plan \((?<amount>[^)]+) JPY\)$/, 'home.warningOverPlan']],
  budget_threshold: [
    [/^(?<name>.+): over budget by (?<amount>.+)$/, 'home.warningBudgetOver'],
    [/^(?<name>.+): only (?<percent>[^%]+)% of the budget is left$/, 'home.warningBudgetLeft'],
  ],
  over_pace: [[/^(?<name>.+) is a bit fast this month$/, 'home.warningPace']],
  bill_due_soon: [
    [/^(?<name>.+) is due today$/, 'home.warningDue'],
    [/^(?<name>.+) is due in (?<days>\d+) days?$/, 'home.warningDueIn'],
  ],
  goal_slipping: [[/^(?<name>.+) is behind schedule for its deadline$/, 'home.warningGoal']],
};

export function warningLabel(warning, t) {
  // FinanceMath supplies the warning and its figures. Reuse its text arguments for display.
  for (const [pattern, key] of LABELS[warning.kind] ?? []) {
    const args = warning.title.match(pattern)?.groups;
    if (args) return t(args.days === '1' ? key + 'One' : key, args);
  }
  return warning.title;
}
