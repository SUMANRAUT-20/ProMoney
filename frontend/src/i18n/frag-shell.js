// Fragment: app shell (Sidebar / Topbar) + Dashboard (Home) strings.
// Merged into translations.js by the i18n Phase 1 integrator — keys
// use the nav. / top. / home. / common. prefixes and do not collide
// with the existing auth. / settings. / set. entries.

export const en = {
  // Sidebar navigation
  'nav.proMoneyHome': 'ProMoney home',
  'nav.mainNavigation': 'Main navigation',
  'nav.home': 'Home',
  'nav.transactions': 'Transactions',
  'nav.myAccounts': 'My Accounts',
  'nav.myPlans': 'My Plans',
  'nav.myPlansSubmenu': 'My Plans submenu',
  'nav.budgets': 'Budgets',
  'nav.bills': 'Bills & Subscriptions',
  'nav.goals': 'Savings Goals',
  'nav.loans': 'Loans',
  'nav.reports': 'Reports & Insights',
  'nav.aiFeature': 'AI feature',
  'nav.settings': 'Settings',
  'nav.account': 'Account',
  'nav.profileMenu': 'Profile menu',
  'nav.logout': 'Log out',
  'nav.signedInAs': 'Signed in as {name} — open profile menu',

  // Topbar
  'top.toggleMenu': 'Toggle menu',
  'top.financialWorkspace': 'Financial Workspace ({currency})',
  'top.sampleData': 'Sample data',
  'top.currentDateTime': 'Current date and time',
  'top.toggleTheme': 'Toggle theme mode',
  'top.sun': 'Sun',
  'top.mon': 'Mon',
  'top.tue': 'Tue',
  'top.wed': 'Wed',
  'top.thu': 'Thu',
  'top.fri': 'Fri',
  'top.sat': 'Sat',

  // Shared across the dashboard files
  'common.recordTransactions': 'Record transactions',

  // Dashboard — greeting + stat cards
  'home.greetingMorning': 'Good morning',
  'home.greetingAfternoon': 'Good afternoon',
  'home.greetingEvening': 'Good evening',
  'home.todayAtGlance': 'Today at a glance',
  'home.safeToSpendToday': 'Safe to spend today',
  'home.safeThisMonth': 'Safe this month: {amount} · Days left: {days}d',
  'home.availableBalance': 'Available balance',
  'home.realMoneyLine': 'Your real money: {amount}',
  'home.spentThisMonth': 'Spent this month',

  // Dashboard — daily spending chart
  'home.dailySpending': 'Daily spending',
  'home.dailySpendingTotal': 'Daily spending, total {total}',
  'home.chartPeriod': 'Chart period',
  'home.last7Days': 'Last 7 days',
  'home.last30Days': 'Last 30 days',
  'home.noSpendingInPeriod': 'No spending recorded in this period.',

  // Dashboard — bill spotlight
  'home.billToPay': 'Bill to pay',
  'home.overdueOne': '1 day overdue',
  'home.overdueMany': '{days} days overdue',
  'home.dueToday': 'Due today',
  'home.dueInOne': 'Due in 1 day',
  'home.dueInMany': 'Due in {days} days',
  'home.viewBill': 'View bill',

  // Dashboard — goal spotlight + recent list
  'home.goalProgress': '{saved} of {target}',
  'home.recentTransactions': 'Recent transactions',
  'home.viewAll': 'View all',
  'home.noTransactionsYet': 'No transactions yet.',

  // Dashboard — Needs Attention / bills
  'home.needsAttention': 'Needs Attention',
  'home.billsToPay': 'Bills to Pay',
  'home.manageBills': 'Manage Bills',
  'home.noUnpaidBills': 'No unpaid bills',
  'home.noUnpaidBillsDesc': 'Scheduled rent, utilities, and subscriptions appear here.',
  'home.goToBills': 'Go to Bills',
  'home.totalStillDue': 'Total still due this month',

  // Dashboard — warnings strip
  'home.warningsStrip': 'Warnings strip',
  'home.warningsTitle': 'Warnings & Pace Signals',
  'home.thresholds': 'Thresholds ({percent}% · {days}d)',
  'home.allClear': 'All clear — budgets, spending pace, and upcoming bills are on track.',

  // Dashboard — savings goals
  'home.savingsGoals': 'Savings Goals',
  'home.savingsGoalsRings': 'Savings goals progress rings',
  'home.viewGoals': 'View Goals',
  'home.noGoalsYet': 'No savings goals yet',
  'home.noGoalsDesc': 'Set a JPY target to track progress rings here.',
  'home.addGoal': 'Add Goal',

  // Dashboard — recent transactions (sections version)
  'home.recentTransactionsCaps': 'Recent Transactions',
  'home.seeAll': 'See All',
  'home.noTransactionsDesc': 'Recorded income and expenses appear here with their titles.',

  // Dashboard — Nidhi strip
  'home.nidhiAlertAria': 'Nidhi alert and quick ask',
  'home.askNidhiPlaceholder': 'Ask Nidhi… e.g. How much can I safely spend per day?',
  'home.quickAskNidhi': 'Quick ask Nidhi',
  'home.askNidhi': 'Ask Nidhi',

  // Dashboard — money / safe-to-spend cards (HomeBalances)
  'home.moneyYouHold': 'Money you hold',
  'home.moneyYouHoldSpendable': 'MONEY YOU HOLD (SPENDABLE)',
  'home.toggleMoneyBreakdown': 'Toggle Money you hold breakdown',
  'home.realMoneyLabel': 'Your real money:',
  'home.toPayBackLabel': 'To pay back:',
  'home.engineBreakdown': 'Engine Breakdown (Cash + Bank + Digital)',
  'home.safeToSpendTodayCaps': 'SAFE TO SPEND TODAY',
  'home.toggleSafeFormula': 'Toggle Safe to spend formula breakdown',
  'home.perDay': '/ day',
  'home.safeThisMonthLabel': 'Safe this month:',
  'home.daysLeftLabel': 'Days left:',
  'home.daysCount': '{days}d',
  'home.formulaLine': 'Formula: (Money + Expected Income − Bills − Goal Plan − Buffer) ÷ Days Left',
  'home.spendableBalance': 'Spendable balance',
  'home.incomeExpected': '+ Income still expected',
  'home.billsStillDue': '− Bills still due this month',
  'home.goalSavingPlanRow': '− Goal saving plan',
  'home.minimumBuffer': '− Minimum buffer',
  'home.daysLeftRow': '÷ {days} days left in month',
  'home.perDayAmount': '{amount} / day',

  // Dashboard — accounts + spending activity (HomeActivity)
  'home.noAccountsYet': 'No accounts added yet — add one on My Accounts.',
  'home.creditAmount': '{amount} credit',
  'home.accounts': 'Accounts',
  'home.viewAccounts': 'View Accounts',
  'home.spendingActivity': 'Spending Activity',
  'home.netExpensesByMonth': 'Net expenses by recorded month',
  'home.recordToSeeActivity': 'Record transactions to see spending activity here.',
};

export const ja = {
  // Sidebar navigation
  'nav.proMoneyHome': 'ProMoney ホーム',
  'nav.mainNavigation': 'メインナビゲーション',
  'nav.home': 'ホーム',
  'nav.transactions': '取引',
  'nav.myAccounts': '口座',
  'nav.myPlans': 'プラン',
  'nav.myPlansSubmenu': 'プランのサブメニュー',
  'nav.budgets': '予算',
  'nav.bills': '請求とサブスクリプション',
  'nav.goals': '貯蓄目標',
  'nav.loans': 'ローン',
  'nav.reports': 'レポートと分析',
  'nav.aiFeature': 'AI機能',
  'nav.settings': '設定',
  'nav.account': 'アカウント',
  'nav.profileMenu': 'プロフィールメニュー',
  'nav.logout': 'ログアウト',
  'nav.signedInAs': '{name}としてログイン中 — プロフィールメニューを開く',

  // Topbar
  'top.toggleMenu': 'メニューを切り替え',
  'top.financialWorkspace': '財務ワークスペース（{currency}）',
  'top.sampleData': 'サンプルデータ',
  'top.currentDateTime': '現在の日時',
  'top.toggleTheme': 'テーマを切り替え',
  'top.sun': '日',
  'top.mon': '月',
  'top.tue': '火',
  'top.wed': '水',
  'top.thu': '木',
  'top.fri': '金',
  'top.sat': '土',

  // Shared across the dashboard files
  'common.recordTransactions': '取引を記録',

  // Dashboard — greeting + stat cards
  'home.greetingMorning': 'おはようございます',
  'home.greetingAfternoon': 'こんにちは',
  'home.greetingEvening': 'こんばんは',
  'home.todayAtGlance': '今日の概要',
  'home.safeToSpendToday': '今日使える金額',
  'home.safeThisMonth': '今月の安全額: {amount} · 残り{days}日',
  'home.availableBalance': '利用可能残高',
  'home.realMoneyLine': '実際の所持金: {amount}',
  'home.spentThisMonth': '今月の支出',

  // Dashboard — daily spending chart
  'home.dailySpending': '日別の支出',
  'home.dailySpendingTotal': '日別の支出、合計 {total}',
  'home.chartPeriod': 'グラフ期間',
  'home.last7Days': '過去7日間',
  'home.last30Days': '過去30日間',
  'home.noSpendingInPeriod': 'この期間の支出記録はありません。',

  // Dashboard — bill spotlight
  'home.billToPay': '支払う請求',
  'home.overdueOne': '1日遅延',
  'home.overdueMany': '{days}日遅延',
  'home.dueToday': '今日が期限',
  'home.dueInOne': '期限まで1日',
  'home.dueInMany': '期限まで{days}日',
  'home.viewBill': '請求を見る',

  // Dashboard — goal spotlight + recent list
  'home.goalProgress': '{target} 中 {saved}',
  'home.recentTransactions': '最近の取引',
  'home.viewAll': 'すべて見る',
  'home.noTransactionsYet': '取引はまだありません。',

  // Dashboard — Needs Attention / bills
  'home.needsAttention': '要注意',
  'home.billsToPay': '支払う請求',
  'home.manageBills': '請求を管理',
  'home.noUnpaidBills': '未払いの請求はありません',
  'home.noUnpaidBillsDesc': '家賃・光熱費・サブスクリプションの予定がここに表示されます。',
  'home.goToBills': '請求ページへ',
  'home.totalStillDue': '今月の未払い合計',

  // Dashboard — warnings strip
  'home.warningsStrip': '警告',
  'home.warningsTitle': '警告とペース信号',
  'home.thresholds': 'しきい値（{percent}% · {days}日）',
  'home.allClear': '問題ありません — 予算、支出ペース、今後の請求はすべて順調です。',
  'home.savingsGoals': '貯蓄目標',
  'home.savingsGoalsRings': '貯蓄目標の進捗リング',
  'home.viewGoals': '目標を見る',
  'home.noGoalsYet': '貯蓄目標はまだありません',
  'home.noGoalsDesc': '目標を設定すると、ここで進捗リングを確認できます。',
  'home.addGoal': '目標を追加',

  // Dashboard — recent transactions (sections version)
  'home.recentTransactionsCaps': '最近の取引',
  'home.seeAll': 'すべて見る',
  'home.noTransactionsDesc': '記録した収入と支出がタイトル付きでここに表示されます。',

  // Dashboard — Nidhi strip
  'home.nidhiAlertAria': 'Nidhiのアラートとクイック質問',
  'home.askNidhiPlaceholder': 'Nidhiに質問… 例：1日に安全に使える金額は？',
  'home.quickAskNidhi': 'Nidhiへのクイック質問',
  'home.askNidhi': 'Nidhiに聞く',

  // Dashboard — money / safe-to-spend cards (HomeBalances)
  'home.moneyYouHold': '手持ちのお金',
  'home.moneyYouHoldSpendable': '手持ちのお金（使える分）',
  'home.toggleMoneyBreakdown': '手持ちのお金の内訳を切り替え',
  'home.realMoneyLabel': '実際の所持金:',
  'home.toPayBackLabel': '返済予定:',
  'home.engineBreakdown': 'エンジン内訳（現金＋銀行＋デジタル）',
  'home.safeToSpendTodayCaps': '今日使える金額',
  'home.toggleSafeFormula': '安全額の計算式の内訳を切り替え',
  'home.perDay': '／日',
  'home.safeThisMonthLabel': '今月の安全額:',
  'home.daysLeftLabel': '残り日数:',
  'home.daysCount': '{days}日',
  'home.formulaLine': '計算式:（所持金＋見込み収入 − 請求 − 目標プラン − バッファー）÷ 残り日数',
  'home.spendableBalance': '使える残高',
  'home.incomeExpected': '+ 見込み収入',
  'home.billsStillDue': '− 今月まだ支払う請求',
  'home.goalSavingPlanRow': '− 目標の貯蓄プラン',
  'home.minimumBuffer': '− 最低バッファー',
  'home.daysLeftRow': '÷ 今月の残り{days}日',
  'home.perDayAmount': '{amount}／日',

  // Dashboard — accounts + spending activity (HomeActivity)
  'home.noAccountsYet': '口座はまだ追加されていません — 「口座」ページで追加してください。',
  'home.creditAmount': '{amount} クレジット',
  'home.accounts': '口座',
  'home.viewAccounts': '口座を見る',
  'home.spendingActivity': '支出アクティビティ',
  'home.netExpensesByMonth': '月別の純支出',
  'home.recordToSeeActivity': '取引を記録すると、ここに支出アクティビティが表示されます。',
};

export const my = {
  // Sidebar navigation
  'nav.proMoneyHome': 'ProMoney ပင်မ',
  'nav.mainNavigation': 'ပင်မ မီနူး',
  'nav.home': 'ပင်မ',
  'nav.transactions': 'ငွေလွှဲမှုများ',
  'nav.myAccounts': 'အကောင့်များ',
  'nav.myPlans': 'အစီအစဉ်များ',
  'nav.myPlansSubmenu': 'အစီအစဉ် ဆပ်မီနူး',
  'nav.budgets': 'ဘတ်ဂျက်များ',
  'nav.bills': 'ဘေလ်နှင့် စာရင်းသွင်းမှုများ',
  'nav.goals': 'စုဆောင်းမှု ပန်းတိုင်များ',
  'nav.loans': 'ချေးငွေများ',
  'nav.reports': 'အစီရင်ခံစာနှင့် သုံးသပ်ချက်',
  'nav.aiFeature': 'AI အင်္ဂါရပ်',
  'nav.settings': 'ဆက်တင်များ',
  'nav.account': 'အကောင့်',
  'nav.profileMenu': 'ပရိုဖိုင် မီနူး',
  'nav.logout': 'ထွက်ရန်',
  'nav.signedInAs': '{name} အဖြစ် ဝင်ရောက်ထားသည် — ပရိုဖိုင် မီနူးကို ဖွင့်ရန်',

  // Topbar
  'top.toggleMenu': 'မီနူးကို ပြောင်းရန်',
  'top.financialWorkspace': 'ဘဏ္ဍာရေး အလုပ်ခွင် ({currency})',
  'top.sampleData': 'နမူနာဒေတာ',
  'top.currentDateTime': 'လက်ရှိ ရက်စွဲနှင့် အချိန်',
  'top.toggleTheme': 'အသွင်အပြင် ပြောင်းရန်',
  'top.sun': 'တနင်္ဂနွေ',
  'top.mon': 'တနင်္လာ',
  'top.tue': 'အင်္ဂါ',
  'top.wed': 'ဗုဒ္ဓဟူး',
  'top.thu': 'ကြာသပတေး',
  'top.fri': 'သောကြာ',
  'top.sat': 'စနေ',

  // Shared across the dashboard files
  'common.recordTransactions': 'ငွေလွှဲမှု မှတ်တင်ရန်',

  // Dashboard — greeting + stat cards
  'home.greetingMorning': 'မင်္ဂလာနံနက်ခင်းပါ',
  'home.greetingAfternoon': 'မင်္ဂလာနေ့လည်ခင်းပါ',
  'home.greetingEvening': 'မင်္ဂလာညနေခင်းပါ',
  'home.todayAtGlance': 'ယနေ့ အကျဉ်းချုပ်',
  'home.safeToSpendToday': 'ယနေ့ သုံးနိုင်သောငွေ',
  'home.safeThisMonth': 'ယခုလ၏ လုံခြုံသောငွေ: {amount} · ကျန်ရက်: {days} ရက်',
  'home.availableBalance': 'သုံးနိုင်သော လက်ကျန်ငွေ',
  'home.realMoneyLine': 'သင်၏ အမှန်တကယ်ငွေ: {amount}',
  'home.spentThisMonth': 'ယခုလ သုံးစွဲငွေ',

  // Dashboard — daily spending chart
  'home.dailySpending': 'နေ့စဉ် သုံးစွဲမှု',
  'home.dailySpendingTotal': 'နေ့စဉ် သုံးစွဲမှု၊ စုစုပေါင်း {total}',
  'home.chartPeriod': 'ဇယားကာလ',
  'home.last7Days': 'နောက်ဆုံး 7 ရက်',
  'home.last30Days': 'နောက်ဆုံး 30 ရက်',
  'home.noSpendingInPeriod': 'ဤကာလအတွင်း သုံးစွဲမှု မှတ်တမ်း မရှိပါ။',

  // Dashboard — bill spotlight
  'home.billToPay': 'ပေးရန်ဘေလ်',
  'home.overdueOne': '1 ရက် နောက်ကျ',
  'home.overdueMany': '{days} ရက် နောက်ကျ',
  'home.dueToday': 'ယနေ့ ပေးရမည်',
  'home.dueInOne': 'ပေးရန် 1 ရက် လိုသေး',
  'home.dueInMany': 'ပေးရန် {days} ရက် လိုသေး',
  'home.viewBill': 'ဘေလ်ကို ကြည့်ရန်',

  // Dashboard — goal spotlight + recent list
  'home.goalProgress': '{target} ထဲမှ {saved}',
  'home.recentTransactions': 'လတ်တလော ငွေလွှဲမှုများ',
  'home.viewAll': 'အားလုံးကြည့်ရန်',
  'home.noTransactionsYet': 'ငွေလွှဲမှု မရှိသေးပါ။',

  // Dashboard — Needs Attention / bills
  'home.needsAttention': 'သတိပြုရန် လိုအပ်သည်',
  'home.billsToPay': 'ပေးရန်ဘေလ်များ',
  'home.manageBills': 'ဘေလ်များ စီမံရန်',
  'home.noUnpaidBills': 'မပေးရသေးသော ဘေလ် မရှိပါ',
  'home.noUnpaidBillsDesc': 'စီစဉ်ထားသော အိမ်လခ၊ မီတာခနှင့် လစဉ်ဝန်ဆောင်မှုများ ဤနေရာတွင် ပေါ်လာမည်။',
  'home.goToBills': 'ဘေလ်များသို့ သွားရန်',
  'home.totalStillDue': 'ယခုလ ပေးရန် ကျန်ငွေစုစုပေါင်း',

  // Dashboard — warnings strip
  'home.warningsStrip': 'သတိပေးချက်များ',
  'home.warningsTitle': 'သတိပေးချက်နှင့် အချက်ပြများ',
  'home.thresholds': 'ကန့်သတ်ချက်များ ({percent}% · {days} ရက်)',
  'home.allClear': 'အားလုံး အဆင်ပြေသည် — ဘတ်ဂျက်၊ သုံးစွဲမှုအရှိန်နှင့် လာမည့်ဘေလ်များ ပုံမှန်အတိုင်း ရှိသည်။',

  // Dashboard — savings goals
  'home.savingsGoals': 'စုဆောင်းမှု ပန်းတိုင်များ',
  'home.savingsGoalsRings': 'ပန်းတိုင် တိုးတက်မှု',
  'home.viewGoals': 'ပန်းတိုင်များ ကြည့်ရန်',
  'home.noGoalsYet': 'စုဆောင်းမှု ပန်းတိုင် မရှိသေးပါ',
  'home.noGoalsDesc': 'JPY ပန်းတိုင် သတ်မှတ်ထားလျှင် တိုးတက်မှုကို ဤနေရာတွင် ကြည့်နိုင်သည်။',
  'home.addGoal': 'ပန်းတိုင် ထည့်ရန်',

  // Dashboard — recent transactions (sections version)
  'home.recentTransactionsCaps': 'လတ်တလော ငွေလွှဲမှုများ',
  'home.seeAll': 'အားလုံး ကြည့်ရန်',
  'home.noTransactionsDesc': 'မှတ်တမ်းတင်ထားသော ဝင်ငွေနှင့် သုံးစွဲငွေများ ခေါင်းစဉ်နှင့်အတူ ဤနေရာတွင် ပေါ်လာမည်။',

  // Dashboard — Nidhi strip
  'home.nidhiAlertAria': 'Nidhi သတိပေးချက်နှင့် အမြန်မေးခွန်း',
  'home.askNidhiPlaceholder': 'Nidhi ကို မေးပါ… ဥပမာ- တစ်ရက်လျှင် လုံခြုံစွာ မည်မျှ သုံးနိုင်သနည်း။',
  'home.quickAskNidhi': 'Nidhi ကို အမြန်မေးရန်',
  'home.askNidhi': 'Nidhi ကို မေးရန်',

  // Dashboard — money / safe-to-spend cards (HomeBalances)
  'home.moneyYouHold': 'လက်ဝယ်ရှိငွေ',
  'home.moneyYouHoldSpendable': 'လက်ဝယ်ရှိငွေ (သုံးနိုင်သော)',
  'home.toggleMoneyBreakdown': 'လက်ဝယ်ရှိငွေ အသေးစိတ်ကို ပြောင်းရန်',
  'home.realMoneyLabel': 'သင်၏ အမှန်တကယ်ငွေ:',
  'home.toPayBackLabel': 'ပြန်ဆပ်ရန်:',
  'home.engineBreakdown': 'အင်ဂျင် အသေးစိတ် (ငွေသား + ဘဏ် + ဒစ်ဂျစ်တယ်)',
  'home.safeToSpendTodayCaps': 'ယနေ့ သုံးနိုင်သောငွေ',
  'home.toggleSafeFormula': 'သုံးနိုင်သောငွေ တွက်ချက်ပုံ အသေးစိတ်ကို ပြောင်းရန်',
  'home.perDay': '/ရက်',
  'home.safeThisMonthLabel': 'ယခုလ၏ လုံခြုံသောငွေ:',
  'home.daysLeftLabel': 'ကျန်ရက်:',
  'home.daysCount': '{days} ရက်',
  'home.formulaLine': 'ဖော်မြူလာ: (ငွေ + မျှော်မှန်းဝင်ငွေ − ဘေလ် − ပန်းတိုင်အစီအစဉ် − အရံငွေ) ÷ ကျန်ရက်',
  'home.spendableBalance': 'သုံးနိုင်သော လက်ကျန်ငွေ',
  'home.incomeExpected': '+ မျှော်မှန်းထားဆဲ ဝင်ငွေ',
  'home.billsStillDue': '− ယခုလ ပေးရန် ကျန်ဘေလ်များ',
  'home.goalSavingPlanRow': '− ပန်းတိုင် စုဆောင်းမှု အစီအစဉ်',
  'home.minimumBuffer': '− အနည်းဆုံး အရံငွေ',
  'home.daysLeftRow': '÷ ယခုလ ကျန် {days} ရက်',
  'home.perDayAmount': '{amount} /ရက်',

  // Dashboard — accounts + spending activity (HomeActivity)
  'home.noAccountsYet': 'အကောင့် မထည့်ရသေးပါ — အကောင့်များ စာမျက်နှာတွင် ထည့်ပါ။',
  'home.creditAmount': '{amount} ခရက်ဒစ်',
  'home.accounts': 'အကောင့်များ',
  'home.viewAccounts': 'အကောင့်များ ကြည့်ရန်',
  'home.spendingActivity': 'သုံးစွဲမှု လှုပ်ရှားမှု',
  'home.netExpensesByMonth': 'မှတ်တမ်းတင်ထားသော လအလိုက် အသားတင် သုံးစွဲငွေ',
  'home.recordToSeeActivity': 'သုံးစွဲမှု လှုပ်ရှားမှုကို ဤနေရာတွင် ကြည့်ရန် ငွေလွှဲမှုများ မှတ်တမ်းတင်ပါ။',
};

export const ru = {
  // Sidebar navigation
  'nav.proMoneyHome': 'ProMoney — главная',
  'nav.mainNavigation': 'Основная навигация',
  'nav.home': 'Главная',
  'nav.transactions': 'Операции',
  'nav.myAccounts': 'Мои счета',
  'nav.myPlans': 'Мои планы',
  'nav.myPlansSubmenu': 'Подменю «Мои планы»',
  'nav.budgets': 'Бюджеты',
  'nav.bills': 'Счета и подписки',
  'nav.goals': 'Цели накоплений',
  'nav.loans': 'Кредиты',
  'nav.reports': 'Отчёты и аналитика',
  'nav.aiFeature': 'Функция ИИ',
  'nav.settings': 'Настройки',
  'nav.account': 'Аккаунт',
  'nav.profileMenu': 'Меню профиля',
  'nav.logout': 'Выйти',
  'nav.signedInAs': 'Вы вошли как {name} — открыть меню профиля',

  // Topbar
  'top.toggleMenu': 'Переключить меню',
  'top.financialWorkspace': 'Финансовое пространство ({currency})',
  'top.sampleData': 'Демо-данные',
  'top.currentDateTime': 'Текущие дата и время',
  'top.toggleTheme': 'Переключить тему',
  'top.sun': 'Вс',
  'top.mon': 'Пн',
  'top.tue': 'Вт',
  'top.wed': 'Ср',
  'top.thu': 'Чт',
  'top.fri': 'Пт',
  'top.sat': 'Сб',

  // Shared across the dashboard files
  'common.recordTransactions': 'Записать операции',

  // Dashboard — greeting + stat cards
  'home.greetingMorning': 'Доброе утро',
  'home.greetingAfternoon': 'Добрый день',
  'home.greetingEvening': 'Добрый вечер',
  'home.todayAtGlance': 'Сегодня вкратце',
  'home.safeToSpendToday': 'Можно потратить сегодня',
  'home.safeThisMonth': 'Безопасно в этом месяце: {amount} · Осталось дней: {days}',
  'home.availableBalance': 'Доступный баланс',
  'home.realMoneyLine': 'Ваши реальные деньги: {amount}',
  'home.spentThisMonth': 'Потрачено в этом месяце',

  // Dashboard — daily spending chart
  'home.dailySpending': 'Расходы по дням',
  'home.dailySpendingTotal': 'Расходы по дням, итого {total}',
  'home.chartPeriod': 'Период графика',
  'home.last7Days': 'Последние 7 дней',
  'home.last30Days': 'Последние 30 дней',
  'home.noSpendingInPeriod': 'За этот период расходов не записано.',

  // Dashboard — bill spotlight
  'home.billToPay': 'Счёт к оплате',
  'home.overdueOne': 'Просрочено на 1 день',
  'home.overdueMany': 'Просрочено на {days} дн.',
  'home.dueToday': 'Срок — сегодня',
  'home.dueInOne': 'Срок через 1 день',
  'home.dueInMany': 'Срок через {days} дн.',
  'home.viewBill': 'Открыть счёт',

  // Dashboard — goal spotlight + recent list
  'home.goalProgress': '{saved} из {target}',
  'home.recentTransactions': 'Последние операции',
  'home.viewAll': 'Показать все',
  'home.noTransactionsYet': 'Операций пока нет.',

  // Dashboard — Needs Attention / bills
  'home.needsAttention': 'Требует внимания',
  'home.billsToPay': 'Счета к оплате',
  'home.manageBills': 'Управление счетами',
  'home.noUnpaidBills': 'Неоплаченных счетов нет',
  'home.noUnpaidBillsDesc': 'Здесь появятся запланированные аренда, коммунальные услуги и подписки.',
  'home.goToBills': 'К счетам',
  'home.totalStillDue': 'Итого к оплате в этом месяце',

  // Dashboard — warnings strip
  'home.warningsStrip': 'Предупреждения',
  'home.warningsTitle': 'Предупреждения и темп расходов',
  'home.thresholds': 'Пороги ({percent}% · {days} дн.)',
  'home.allClear': 'Всё в порядке — бюджеты, темп расходов и предстоящие счета в норме.',

  // Dashboard — savings goals
  'home.savingsGoals': 'Цели накоплений',
  'home.savingsGoalsRings': 'Прогресс целей накоплений',
  'home.viewGoals': 'Все цели',
  'home.noGoalsYet': 'Целей накоплений пока нет',
  'home.noGoalsDesc': 'Задайте цель в JPY, чтобы отслеживать прогресс здесь.',
  'home.addGoal': 'Добавить цель',

  // Dashboard — recent transactions (sections version)
  'home.recentTransactionsCaps': 'Последние операции',
  'home.seeAll': 'Показать все',
  'home.noTransactionsDesc': 'Здесь появятся записанные доходы и расходы с их названиями.',

  // Dashboard — Nidhi strip
  'home.nidhiAlertAria': 'Уведомление Nidhi и быстрый вопрос',
  'home.askNidhiPlaceholder': 'Спросите Nidhi… например: сколько можно безопасно тратить в день?',
  'home.quickAskNidhi': 'Быстрый вопрос Nidhi',
  'home.askNidhi': 'Спросить Nidhi',

  // Dashboard — money / safe-to-spend cards (HomeBalances)
  'home.moneyYouHold': 'Ваши деньги',
  'home.moneyYouHoldSpendable': 'ВАШИ ДЕНЬГИ (ДОСТУПНО)',
  'home.toggleMoneyBreakdown': 'Показать или скрыть детализацию ваших денег',
  'home.realMoneyLabel': 'Ваши реальные деньги:',
  'home.toPayBackLabel': 'К возврату:',
  'home.engineBreakdown': 'Детализация (наличные + банк + цифровые)',
  'home.safeToSpendTodayCaps': 'МОЖНО ПОТРАТИТЬ СЕГОДНЯ',
  'home.toggleSafeFormula': 'Показать или скрыть детализацию формулы',
  'home.perDay': '/ день',
  'home.safeThisMonthLabel': 'Безопасно в этом месяце:',
  'home.daysLeftLabel': 'Осталось дней:',
  'home.daysCount': '{days} дн.',
  'home.formulaLine': 'Формула: (деньги + ожидаемый доход − счета − план целей − резерв) ÷ оставшиеся дни',
  'home.spendableBalance': 'Доступный баланс',
  'home.incomeExpected': '+ Ожидаемый доход',
  'home.billsStillDue': '− Счета к оплате в этом месяце',
  'home.goalSavingPlanRow': '− План накоплений по целям',
  'home.minimumBuffer': '− Минимальный резерв',
  'home.daysLeftRow': '÷ {days} дн. осталось в месяце',
  'home.perDayAmount': '{amount} / день',

  // Dashboard — accounts + spending activity (HomeActivity)
  'home.noAccountsYet': 'Счета ещё не добавлены — добавьте на странице «Мои счета».',
  'home.creditAmount': '{amount} кредит',
  'home.accounts': 'Счета',
  'home.viewAccounts': 'Все счета',
  'home.spendingActivity': 'Активность расходов',
  'home.netExpensesByMonth': 'Чистые расходы по месяцам',
  'home.recordToSeeActivity': 'Записывайте операции, чтобы видеть активность расходов здесь.',
};

export const ne = {
  // Sidebar navigation
  'nav.proMoneyHome': 'ProMoney होम',
  'nav.mainNavigation': 'मुख्य नेभिगेसन',
  'nav.home': 'होम',
  'nav.transactions': 'कारोबारहरू',
  'nav.myAccounts': 'मेरा खाताहरू',
  'nav.myPlans': 'मेरा योजनाहरू',
  'nav.myPlansSubmenu': 'मेरा योजनाहरूको सबमेनु',
  'nav.budgets': 'बजेटहरू',
  'nav.bills': 'बिल र सदस्यताहरू',
  'nav.goals': 'बचत लक्ष्यहरू',
  'nav.loans': 'ऋणहरू',
  'nav.reports': 'रिपोर्ट र अन्तर्दृष्टि',
  'nav.aiFeature': 'AI सुविधा',
  'nav.settings': 'सेटिङहरू',
  'nav.account': 'खाता',
  'nav.profileMenu': 'प्रोफाइल मेनु',
  'nav.logout': 'लग आउट',
  'nav.signedInAs': '{name} को रूपमा साइन इन — प्रोफाइल मेनु खोल्नुहोस्',

  // Topbar
  'top.toggleMenu': 'मेनु टगल गर्नुहोस्',
  'top.financialWorkspace': 'वित्तीय कार्यक्षेत्र ({currency})',
  'top.sampleData': 'नमुना डेटा',
  'top.currentDateTime': 'हालको मिति र समय',
  'top.toggleTheme': 'थिम मोड टगल गर्नुहोस्',
  'top.sun': 'आइत',
  'top.mon': 'सोम',
  'top.tue': 'मङ्गल',
  'top.wed': 'बुध',
  'top.thu': 'बिही',
  'top.fri': 'शुक्र',
  'top.sat': 'शनि',

  // Shared across the dashboard files
  'common.recordTransactions': 'कारोबार रेकर्ड गर्नुहोस्',

  // Dashboard — greeting + stat cards
  'home.greetingMorning': 'शुभ प्रभात',
  'home.greetingAfternoon': 'शुभ दिउँसो',
  'home.greetingEvening': 'शुभ सन्ध्या',
  'home.todayAtGlance': 'आजको झलक',
  'home.safeToSpendToday': 'आज खर्च गर्न सुरक्षित',
  'home.safeThisMonth': 'यो महिना सुरक्षित: {amount} · बाँकी दिन: {days} दिन',
  'home.availableBalance': 'उपलब्ध ब्यालेन्स',
  'home.realMoneyLine': 'तपाईंको वास्तविक पैसा: {amount}',
  'home.spentThisMonth': 'यो महिना खर्च भयो',

  // Dashboard — daily spending chart
  'home.dailySpending': 'दैनिक खर्च',
  'home.dailySpendingTotal': 'दैनिक खर्च, जम्मा {total}',
  'home.chartPeriod': 'चार्ट अवधि',
  'home.last7Days': 'पछिल्लो 7 दिन',
  'home.last30Days': 'पछिल्लो 30 दिन',
  'home.noSpendingInPeriod': 'यो अवधिमा कुनै खर्च रेकर्ड गरिएको छैन।',

  // Dashboard — bill spotlight
  'home.billToPay': 'तिर्नुपर्ने बिल',
  'home.overdueOne': '1 दिन ढिलो',
  'home.overdueMany': '{days} दिन ढिलो',
  'home.dueToday': 'आज तिर्नुपर्ने',
  'home.dueInOne': '1 दिनमा तिर्नुपर्ने',
  'home.dueInMany': '{days} दिनमा तिर्नुपर्ने',
  'home.viewBill': 'बिल हेर्नुहोस्',

  // Dashboard — goal spotlight + recent list
  'home.goalProgress': '{target} मध्ये {saved}',
  'home.recentTransactions': 'हालका कारोबारहरू',
  'home.viewAll': 'सबै हेर्नुहोस्',
  'home.noTransactionsYet': 'अझै कुनै कारोबार छैन।',

  // Dashboard — Needs Attention / bills
  'home.needsAttention': 'ध्यान दिनुपर्ने',
  'home.billsToPay': 'तिर्नुपर्ने बिलहरू',
  'home.manageBills': 'बिलहरू व्यवस्थापन गर्नुहोस्',
  'home.noUnpaidBills': 'नतिरेका बिलहरू छैनन्',
  'home.noUnpaidBillsDesc': 'तालिकाबद्ध भाडा, उपयोगिता र सदस्यताहरू यहाँ देखिन्छन्।',
  'home.goToBills': 'बिलहरूमा जानुहोस्',
  'home.totalStillDue': 'यो महिना तिर्न बाँकी जम्मा',

  // Dashboard — warnings strip
  'home.warningsStrip': 'चेतावनी पट्टी',
  'home.warningsTitle': 'चेतावनी र गतिका सङ्केतहरू',
  'home.thresholds': 'थ्रेसहोल्ड ({percent}% · {days} दिन)',
  'home.allClear': 'सबै ठीक छ — बजेट, खर्चको गति र आउँदो बिलहरू सही बाटोमा छन्।',

  // Dashboard — savings goals
  'home.savingsGoals': 'बचत लक्ष्यहरू',
  'home.savingsGoalsRings': 'बचत लक्ष्यहरूको प्रगति रिङहरू',
  'home.viewGoals': 'लक्ष्यहरू हेर्नुहोस्',
  'home.noGoalsYet': 'अझै बचत लक्ष्य छैन',
  'home.noGoalsDesc': 'यहाँ प्रगति रिङहरू ट्र्याक गर्न JPY लक्ष्य सेट गर्नुहोस्।',
  'home.addGoal': 'लक्ष्य थप्नुहोस्',

  // Dashboard — recent transactions (sections version)
  'home.recentTransactionsCaps': 'हालका कारोबारहरू',
  'home.seeAll': 'सबै हेर्नुहोस्',
  'home.noTransactionsDesc': 'रेकर्ड गरिएका आम्दानी र खर्चहरू तिनका शीर्षकसहित यहाँ देखिन्छन्।',

  // Dashboard — Nidhi strip
  'home.nidhiAlertAria': 'Nidhi अलर्ट र छिटो प्रश्न',
  'home.askNidhiPlaceholder': 'Nidhi लाई सोध्नुहोस्… जस्तै म प्रति दिन कति सुरक्षित रूपमा खर्च गर्न सक्छु?',
  'home.quickAskNidhi': 'Nidhi लाई छिटो सोध्नुहोस्',
  'home.askNidhi': 'Nidhi लाई सोध्नुहोस्',

  // Dashboard — money / safe-to-spend cards (HomeBalances)
  'home.moneyYouHold': 'तपाईंसँग भएको पैसा',
  'home.moneyYouHoldSpendable': 'तपाईंसँग भएको पैसा (खर्च गर्न मिल्ने)',
  'home.toggleMoneyBreakdown': 'तपाईंसँग भएको पैसाको विवरण टगल गर्नुहोस्',
  'home.realMoneyLabel': 'तपाईंको वास्तविक पैसा:',
  'home.toPayBackLabel': 'फिर्ता तिर्नुपर्ने:',
  'home.engineBreakdown': 'इन्जिन विवरण (नगद + बैंक + डिजिटल)',
  'home.safeToSpendTodayCaps': 'आज खर्च गर्न सुरक्षित',
  'home.toggleSafeFormula': 'खर्च गर्न सुरक्षित सूत्रको विवरण टगल गर्नुहोस्',
  'home.perDay': '/ दिन',
  'home.safeThisMonthLabel': 'यो महिना सुरक्षित:',
  'home.daysLeftLabel': 'बाँकी दिन:',
  'home.daysCount': '{days} दिन',
  'home.formulaLine': 'सूत्र: (पैसा + अपेक्षित आम्दानी − बिलहरू − लक्ष्य योजना − बफर) ÷ बाँकी दिन',
  'home.spendableBalance': 'खर्च गर्न मिल्ने ब्यालेन्स',
  'home.incomeExpected': '+ अझै अपेक्षित आम्दानी',
  'home.billsStillDue': '− यो महिना तिर्न बाँकी बिलहरू',
  'home.goalSavingPlanRow': '− लक्ष्य बचत योजना',
  'home.minimumBuffer': '− न्यूनतम बफर',
  'home.daysLeftRow': '÷ महिनामा बाँकी {days} दिन',
  'home.perDayAmount': '{amount} / दिन',

  // Dashboard — accounts + spending activity (HomeActivity)
  'home.noAccountsYet': 'अझै खाता थपिएको छैन — मेरा खाताहरूमा एउटा थप्नुहोस्।',
  'home.creditAmount': '{amount} क्रेडिट',
  'home.accounts': 'खाताहरू',
  'home.viewAccounts': 'खाताहरू हेर्नुहोस्',
  'home.spendingActivity': 'खर्च गतिविधि',
  'home.netExpensesByMonth': 'रेकर्ड गरिएको महिना अनुसार खुद खर्च',
  'home.recordToSeeActivity': 'यहाँ खर्च गतिविधि हेर्न कारोबारहरू रेकर्ड गर्नुहोस्।',
};
