// Fragment: landing page strings (header, hero, sections, FAQ).
// Merged into translations.js by the i18n integrator — keys use
// the land. prefix. The landing renders outside FinanceProvider
// and reads these through features/landing/landingI18n.js.
// Format lists (CSV, XLSX, PDF), the brand, 'Nidhi' and
// 'Yamaha R1' / '¥2,530,000' stay untranslated by design.

export const en = {
  // Header
  'land.docTitle': 'ProMoney · Personal finance in yen',
  'land.skip': 'Skip to content',
  'land.navAria': 'Landing navigation',
  'land.login': 'Log in',
  'land.signup': 'Sign up',
  'land.languageAria': 'Language',

  // Hero
  'land.heroTitle': 'Know where your yen goes.',
  'land.heroLead': 'Track spending, plan for bills, and save toward what matters in one workspace for life in Japan.',
  'land.demoTry': 'Try the demo',
  'land.demoOpening': 'Opening demo…',
  'land.heroCaption': 'Explore with sample data.',

  // Stat band (details stay as format lists: CSV, XLSX, PDF)
  'land.statsAria': 'ProMoney capabilities',
  'land.stat1Label': 'statement formats',
  'land.stat2Label': 'report formats',
  'land.stat3Label': 'confirmations before a Nidhi deletion',

  // Statement / benefits
  'land.statementTitle': 'Give every yen a place.',
  'land.ben1Title': 'See what you have',
  'land.ben1Desc': 'Review cash, bank and credit accounts together. Card payments reduce what you owe.',
  'land.ben2Title': 'Know what’s due',
  'land.ben2Desc': 'Set spending limits and keep regular bills in view as you plan the month.',
  'land.ben3Title': 'Make progress visible',
  'land.ben3Desc': 'Set a savings goal and track what you’ve put toward it.',

  // Use cases
  'land.useTitle': 'Make a plan for your month.',
  'land.use1Phase': 'See',
  'land.use1Title': 'Daily spending',
  'land.use1Desc': 'Record a purchase or review the rows from a statement. See where your money went by category.',
  'land.use2Phase': 'Balance',
  'land.use2Title': 'Bills and subscriptions',
  'land.use2Desc': 'Keep regular payments together and check what’s coming up before you spend.',
  'land.use3Phase': 'Grow',
  'land.use3Title': 'Savings goals',
  'land.use3Desc': 'Give a goal a name and target amount. Follow your progress as you set money aside.',

  // Tagline
  'land.tag1': 'See your money',
  'land.tag2': 'Balance your month',
  'land.tag3': 'Grow what matters',

  // Nidhi teaser (sample chat)
  'land.nidhiTitle': 'Ask Nidhi. Review the next step.',
  'land.nidhiLead': 'Use plain language to start a savings goal. Nidhi puts the proposed details on a card for you to confirm.',
  'land.chatSample': 'Sample conversation',
  'land.chatUser': 'save for a Yamaha R1',
  'land.chatReply': 'Review the proposed change on the card before confirming.',
  'land.chatProposal': 'Create a savings goal',
  'land.chatGoal': 'Goal',
  'land.chatTarget': 'Target',
  'land.chatConfirm': 'Confirm',

  // Proof strip
  'land.proofAria': 'How ProMoney handles your records',
  'land.proof1': 'Demo data stays separate',
  'land.proof2': 'Review statement rows before adding',
  'land.proof3': 'Confirm proposed changes from Nidhi',

  // FAQ
  'land.faqTitle': 'Good to know.',
  'land.q1': 'Who is ProMoney for?',
  'land.a1': 'ProMoney is a personal finance workspace for people who manage their money in Japanese yen.',
  'land.q2': 'What’s in the demo?',
  'land.a2': 'The demo uses labeled sample data so you can explore before entering your own records.',
  'land.q3': 'Can I import a statement?',
  'land.a3': 'Attach a CSV, XLSX or PDF statement in Nidhi and review the rows before choosing what to save. For an older XLS file, convert it to XLSX first.',
  'land.q4': 'What can I plan with ProMoney?',
  'land.a4': 'Use Budgets for spending limits, Bills & Subscriptions for regular payments, and Savings Goals for what you want to set aside.',
  'land.q5': 'What can Nidhi do?',
  'land.a5': 'Nidhi can explain your recorded figures and prepare changes for your review. Saving a proposed change requires your confirmation.',
  'land.q6': 'Can I download a report?',
  'land.a6': 'Ask Nidhi for a report in PDF, XLSX or CSV and download it from the report card.',

  // Final call
  'land.finalTitle': 'Take a look around.',
  'land.finalLead': 'See how a month of sample spending, bills, and savings fits together.',
  'land.qrAria': 'QR image placeholder',
};

export const ja = {
  // Header
  'land.docTitle': 'ProMoney · 円の家計管理',
  'land.skip': 'コンテンツへスキップ',
  'land.navAria': 'ランディングページのナビゲーション',
  'land.login': 'ログイン',
  'land.signup': '新規登録',
  'land.languageAria': '言語',

  // Hero
  'land.heroTitle': 'お金がどこへ行ったか、一目で分かる。',
  'land.heroLead': '支出の記録、請求の予定、目標への貯金を、ひとつのワークスペースで。日本での暮らしのお金をまとめて管理できます。',
  'land.demoTry': 'デモを試す',
  'land.demoOpening': 'デモを開いています…',
  'land.heroCaption': 'サンプルデータでお試しいただけます。',

  // Stat band
  'land.statsAria': 'ProMoneyの機能',
  'land.stat1Label': '対応する明細フォーマット',
  'land.stat2Label': 'レポート形式',
  'land.stat3Label': 'Nidhiの削除前に必要な確認',

  // Statement / benefits
  'land.statementTitle': 'すべての円に、居場所を。',
  'land.ben1Title': '手元のお金が分かる',
  'land.ben1Desc': '現金・銀行・クレジットカードの口座をまとめて確認できます。カード払いは、支払うべき金額から差し引かれます。',
  'land.ben2Title': '支払い予定が分かる',
  'land.ben2Desc': '支出の上限を決め、毎月の請求を目に入れながら、月を計画できます。',
  'land.ben3Title': '進み具合が見える',
  'land.ben3Desc': '貯金の目標を立てて、どれだけ貯まったかを確認できます。',

  // Use cases
  'land.useTitle': 'ひと月の計画を立てよう。',
  'land.use1Phase': '見る',
  'land.use1Title': '日々の支出',
  'land.use1Desc': '買い物を記録したり、明細の行を確認したり。お金がカテゴリごとにどこへ行ったか分かります。',
  'land.use2Phase': '整える',
  'land.use2Title': '請求とサブスクリプション',
  'land.use2Desc': '定期的な支払いをまとめて管理し、使う前にこれからの支払いをチェックできます。',
  'land.use3Phase': '育てる',
  'land.use3Title': '貯金の目標',
  'land.use3Desc': '目標に名前と金額を設定。少しずつ貯める進み具合を追えます。',

  // Tagline
  'land.tag1': 'お金を見る',
  'land.tag2': 'ひと月を整える',
  'land.tag3': '大切なものを育てる',

  // Nidhi teaser
  'land.nidhiTitle': 'Nidhiに聞く。次のステップを確認する。',
  'land.nidhiLead': 'ふだんの言葉で貯金の目標を作れます。Nidhiが提案内容をカードにまとめ、あなたが確認します。',
  'land.chatSample': 'サンプル会話',
  'land.chatUser': 'Yamaha R1のために貯金したい',
  'land.chatReply': '確認する前に、カードで提案内容を確認してください。',
  'land.chatProposal': '貯金目標を作成',
  'land.chatGoal': '目標',
  'land.chatTarget': '目標額',
  'land.chatConfirm': '確認する',

  // Proof strip
  'land.proofAria': 'ProMoneyの記録の扱い方',
  'land.proof1': 'デモデータは分けて管理',
  'land.proof2': '追加前に明細の行を確認',
  'land.proof3': 'Nidhiの提案変更は確認してから',

  // FAQ
  'land.faqTitle': '知っておくと安心。',
  'land.q1': 'ProMoneyは誰のため？',
  'land.a1': 'ProMoneyは、日本円でお金を管理する人のための家計管理ワークスペースです。',
  'land.q2': 'デモには何が入っていますか？',
  'land.a2': 'デモではラベル付きのサンプルデータを使い、自分の記録を入力する前に操作を試せます。',
  'land.q3': '明細を取り込めますか？',
  'land.a3': 'NidhiにCSV、XLSX、PDFの明細を添付し、行を確認してから保存するものを選べます。古いXLSファイルは、先にXLSXへ変換してください。',
  'land.q4': 'ProMoneyで何を計画できますか？',
  'land.a4': '支出の上限には「予算」、定期的な支払いには「請求とサブスクリプション」、貯めておきたいものには「貯金の目標」を使えます。',
  'land.q5': 'Nidhiにできることは？',
  'land.a5': 'Nidhiは記録した数字を説明し、変更案を用意します。提案された変更の保存には、あなたの確認が必要です。',
  'land.q6': 'レポートをダウンロードできますか？',
  'land.a6': 'NidhiにPDF、XLSX、CSVのレポートを頼むと、レポートカードからダウンロードできます。',

  // Final call
  'land.finalTitle': 'ちょっと見ていきませんか。',
  'land.finalLead': 'サンプルのひと月分の支出・請求・貯金が、どう組み合わさるか見てみましょう。',
  'land.qrAria': 'QR画像のプレースホルダー',
};

export const my = {
  // Header
  'land.docTitle': 'ProMoney · ယန်းငွေဖြင့် ကိုယ်ပိုင်ငွေကြေးစီမံခန့်ခွဲမှု',
  'land.skip': 'အကြောင်းအရာသို့ ကျော်သွားရန်',
  'land.navAria': 'လန်ဒင်းစာမျက်နှာ လမ်းညွှန်',
  'land.login': 'ဝင်ရောက်ရန်',
  'land.signup': 'အကောင့်ဖွင့်ရန်',
  'land.languageAria': 'ဘာသာစကား',

  // Hero
  'land.heroTitle': 'သင့်ယန်းငွေ ဘယ်ရောက်သွားလဲ သိပါ။',
  'land.heroLead': 'အသုံးစရိတ်ကို မှတ်တမ်းတင်ခြင်း၊ ဘေလ်များအတွက် စီစဉ်ခြင်းနှင့် အရေးကြီးသောအရာများအတွက် စုဆောင်းခြင်းကို ဂျပန်နိုင်ငံရှိ ဘဝအတွက် အလုပ်နေရာတစ်ခုတည်းတွင် လုပ်ဆောင်ပါ။',
  'land.demoTry': 'ဒီမိုကို စမ်းကြည့်ရန်',
  'land.demoOpening': 'ဒီမို ဖွင့်နေသည်…',
  'land.heroCaption': 'နမူနာဒေတာဖြင့် စူးစမ်းလေ့လာပါ။',

  // Stat band
  'land.statsAria': 'ProMoney ၏ စွမ်းဆောင်ရည်များ',
  'land.stat1Label': 'ထုတ်ပြန်ချက် ဖော်မတ်များ',
  'land.stat2Label': 'အစီရင်ခံစာ ဖော်မတ်များ',
  'land.stat3Label': 'Nidhi မဖျက်မီ အတည်ပြုချက်များ',

  // Statement / benefits
  'land.statementTitle': 'ယန်းတိုင်းအတွက် နေရာတစ်ခု ပေးပါ။',
  'land.ben1Title': 'သင့်မှာ ဘာရှိလဲ ကြည့်ပါ',
  'land.ben1Desc': 'ငွေသား၊ ဘဏ်နှင့် ခရက်ဒစ် အကောင့်များကို အတူတကွ ပြန်လည်သုံးသပ်ပါ။ ကတ်ငွေပေးချေမှုများက သင်ပေးဆောင်ရမည့်ပမာဏကို လျှော့ချပေးသည်။',
  'land.ben2Title': 'ဘာပေးဆောင်ရမလဲ သိပါ',
  'land.ben2Desc': 'အသုံးစရိတ် ကန့်သတ်ချက်များ သတ်မှတ်ပြီး လစဉ်စီစဉ်စဉ် ပုံမှန်ဘေလ်များကို မြင်ကွင်းထဲတွင် ထားပါ။',
  'land.ben3Title': 'တိုးတက်မှုကို မြင်သာအောင်လုပ်ပါ',
  'land.ben3Desc': 'စုဆောင်းရန် ရည်မှန်းချက်တစ်ခု သတ်မှတ်ပြီး သင်ထည့်ဝင်ထားသောပမာဏကို ခြေရာခံပါ။',

  // Use cases
  'land.useTitle': 'သင့်လအတွက် အစီအစဉ် ချပါ။',
  'land.use1Phase': 'ကြည့်ရန်',
  'land.use1Title': 'နေ့စဉ် အသုံးစရိတ်',
  'land.use1Desc': 'ဝယ်ယူမှုတစ်ခုကို မှတ်တမ်းတင်ပါ သို့မဟုတ် ထုတ်ပြန်ချက်မှ အတန်းများကို ပြန်ကြည့်ပါ။ သင့်ငွေ အမျိုးအစားအလိုက် ဘယ်ရောက်သွားလဲ ကြည့်ပါ။',
  'land.use2Phase': 'ချိန်ညှိရန်',
  'land.use2Title': 'ဘေလ်များနှင့် စာရင်းသွင်းမှုများ',
  'land.use2Desc': 'ပုံမှန်ငွေပေးချေမှုများကို အတူတကွ ထားပြီး မသုံးမီ ဘာတွေ လာမလဲ စစ်ဆေးပါ။',
  'land.use3Phase': 'တိုးပွားရန်',
  'land.use3Title': 'စုဆောင်းရန် ရည်မှန်းချက်များ',
  'land.use3Desc': 'ရည်မှန်းချက်တစ်ခုကို အမည်နှင့် ပစ်မှတ်ပမာဏ ပေးပါ။ ငွေဖယ်ထားစဉ် သင့်တိုးတက်မှုကို လိုက်ကြည့်ပါ။',

  // Tagline
  'land.tag1': 'သင့်ငွေကို ကြည့်ပါ',
  'land.tag2': 'သင့်လကို ချိန်ညှိပါ',
  'land.tag3': 'အရေးကြီးသောအရာကို တိုးပွားပါ',

  // Nidhi teaser
  'land.nidhiTitle': 'Nidhi ကို မေးပါ။ နောက်တစ်ဆင့်ကို ပြန်သုံးသပ်ပါ။',
  'land.nidhiLead': 'စုဆောင်းရန် ရည်မှန်းချက်တစ်ခု စတင်ရန် ရိုးရှင်းသော စကားလုံးများကို သုံးပါ။ Nidhi က အဆိုပြုထားသော အသေးစိတ်များကို သင် အတည်ပြုရန် ကတ်တစ်ခုပေါ်တွင် ထားပေးသည်။',
  'land.chatSample': 'နမူနာ စကားဝိုင်းပြောဆိုမှု',
  'land.chatUser': 'Yamaha R1 အတွက် စုဆောင်းချင်တယ်',
  'land.chatReply': 'မအတည်ပြုမီ ကတ်ပေါ်ရှိ အဆိုပြုထားသော ပြောင်းလဲမှုကို ပြန်သုံးသပ်ပါ။',
  'land.chatProposal': 'စုဆောင်းရန် ရည်မှန်းချက် ဖန်တီးရန်',
  'land.chatGoal': 'ရည်မှန်းချက်',
  'land.chatTarget': 'ပစ်မှတ်',
  'land.chatConfirm': 'အတည်ပြုရန်',

  // Proof strip
  'land.proofAria': 'ProMoney က သင့်မှတ်တမ်းများကို မည်သို့ ကိုင်တွယ်သည်',
  'land.proof1': 'ဒီမိုဒေတာကို သီးခြား ထားသည်',
  'land.proof2': 'မထည့်မီ ထုတ်ပြန်ချက် အတန်းများကို ပြန်သုံးသပ်ပါ',
  'land.proof3': 'Nidhi မှ အဆိုပြုသော ပြောင်းလဲမှုများကို အတည်ပြုပါ',

  // FAQ
  'land.faqTitle': 'သိထားသင့်သော အချက်များ။',
  'land.q1': 'ProMoney က ဘယ်သူတွေအတွက်လဲ။',
  'land.a1': 'ProMoney သည် ဂျပန်ယန်းငွေဖြင့် ငွေကြေးစီမံခန့်ခွဲသူများအတွက် ကိုယ်ပိုင်ငွေကြေး အလုပ်နေရာတစ်ခု ဖြစ်သည်။',
  'land.q2': 'ဒီမိုထဲမှာ ဘာပါလဲ။',
  'land.a2': 'ဒီမိုသည် သင့်ကိုယ်ပိုင် မှတ်တမ်းများ မထည့်မီ စူးစမ်းနိုင်ရန် အညွှန်းတပ်ထားသော နမူနာဒေတာကို သုံးသည်။',
  'land.q3': 'ထုတ်ပြန်ချက်တစ်ခုကို တင်သွင်းနိုင်ပါသလား။',
  'land.a3': 'Nidhi တွင် CSV, XLSX သို့မဟုတ် PDF ထုတ်ပြန်ချက်တစ်ခုကို ပူးတွဲပြီး သိမ်းမည့်အရာကို မရွေးမီ အတန်းများကို ပြန်သုံးသပ်ပါ။ XLS ဖိုင် အဟောင်းအတွက် ဦးစွာ XLSX သို့ ပြောင်းပါ။',
  'land.q4': 'ProMoney ဖြင့် ဘာတွေ စီစဉ်နိုင်ပါသလဲ။',
  'land.a4': 'အသုံးစရိတ် ကန့်သတ်ချက်များအတွက် ဘတ်ဂျက်များ၊ ပုံမှန်ငွေပေးချေမှုများအတွက် ဘေလ်များနှင့် စာရင်းသွင်းမှုများ၊ ဖယ်ထားလိုသောအရာအတွက် စုဆောင်းရန် ရည်မှန်းချက်များကို သုံးပါ။',
  'land.q5': 'Nidhi က ဘာလုပ်နိုင်လဲ။',
  'land.a5': 'Nidhi က သင် မှတ်တမ်းတင်ထားသော ကိန်းဂဏန်းများကို ရှင်းပြပြီး သင် ပြန်သုံးသပ်ရန် ပြောင်းလဲမှုများကို ပြင်ဆင်ပေးနိုင်သည်။ အဆိုပြုထားသော ပြောင်းလဲမှုကို သိမ်းရန် သင့် အတည်ပြုချက် လိုအပ်သည်။',
  'land.q6': 'အစီရင်ခံစာတစ်ခုကို ဒေါင်းလုဒ်လုပ်နိုင်ပါသလား။',
  'land.a6': 'Nidhi ကို PDF, XLSX သို့မဟုတ် CSV အစီရင်ခံစာတစ်ခု တောင်းပြီး အစီရင်ခံစာကတ်မှ ဒေါင်းလုဒ်လုပ်ပါ။',

  // Final call
  'land.finalTitle': 'ပတ်ဝန်းကျင်ကို လေ့လာကြည့်ပါ။',
  'land.finalLead': 'နမူနာ အသုံးစရိတ်၊ ဘေလ်များနှင့် စုဆောင်းမှုများ တစ်လ အတူတကွ မည်သို့ ကိုက်ညီသည်ကို ကြည့်ပါ။',
  'land.qrAria': 'QR ပုံ နေရာယူထားသည်',
};

export const ru = {
  // Header
  'land.docTitle': 'ProMoney · Личные финансы в иенах',
  'land.skip': 'Перейти к содержимому',
  'land.navAria': 'Навигация по главной странице',
  'land.login': 'Войти',
  'land.signup': 'Регистрация',
  'land.languageAria': 'Язык',

  // Hero
  'land.heroTitle': 'Знайте, куда уходят ваши иены.',
  'land.heroLead': 'Отслеживайте расходы, планируйте счета и копите на важное — в одном рабочем пространстве для жизни в Японии.',
  'land.demoTry': 'Попробовать демо',
  'land.demoOpening': 'Открываем демо…',
  'land.heroCaption': 'Исследуйте на примере демонстрационных данных.',

  // Stat band
  'land.statsAria': 'Возможности ProMoney',
  'land.stat1Label': 'формата выписок',
  'land.stat2Label': 'формата отчётов',
  'land.stat3Label': 'подтверждения перед удалением от Nidhi',

  // Statement / benefits
  'land.statementTitle': 'Каждой иене — своё место.',
  'land.ben1Title': 'Видеть, что у вас есть',
  'land.ben1Desc': 'Смотрите наличные, банковские и кредитные счета вместе. Платежи по картам уменьшают сумму вашей задолженности.',
  'land.ben2Title': 'Знать, что предстоит оплатить',
  'land.ben2Desc': 'Устанавливайте лимиты расходов и держите регулярные счета на виду, планируя месяц.',
  'land.ben3Title': 'Видеть прогресс',
  'land.ben3Desc': 'Поставьте цель накоплений и отслеживайте, сколько вы уже отложили.',

  // Use cases
  'land.useTitle': 'Составьте план на месяц.',
  'land.use1Phase': 'Смотреть',
  'land.use1Title': 'Ежедневные расходы',
  'land.use1Desc': 'Запишите покупку или просмотрите строки из выписки. Смотрите, куда ушли деньги, по категориям.',
  'land.use2Phase': 'Баланс',
  'land.use2Title': 'Счета и подписки',
  'land.use2Desc': 'Держите регулярные платежи вместе и проверяйте, что предстоит, прежде чем тратить.',
  'land.use3Phase': 'Расти',
  'land.use3Title': 'Цели накоплений',
  'land.use3Desc': 'Дайте цели имя и сумму. Следите за прогрессом, откладывая деньги.',

  // Tagline
  'land.tag1': 'Смотрите на свои деньги',
  'land.tag2': 'Сбалансируйте месяц',
  'land.tag3': 'Растите то, что важно',

  // Nidhi teaser
  'land.nidhiTitle': 'Спросите Nidhi. Проверьте следующий шаг.',
  'land.nidhiLead': 'Используйте обычные слова, чтобы создать цель накоплений. Nidhi покажет предлагаемые детали на карточке для вашего подтверждения.',
  'land.chatSample': 'Пример разговора',
  'land.chatUser': 'копить на Yamaha R1',
  'land.chatReply': 'Проверьте предлагаемое изменение на карточке перед подтверждением.',
  'land.chatProposal': 'Создать цель накоплений',
  'land.chatGoal': 'Цель',
  'land.chatTarget': 'Сумма цели',
  'land.chatConfirm': 'Подтвердить',

  // Proof strip
  'land.proofAria': 'Как ProMoney обращается с вашими записями',
  'land.proof1': 'Демо-данные хранятся отдельно',
  'land.proof2': 'Проверяйте строки выписки перед добавлением',
  'land.proof3': 'Подтверждайте изменения, предложенные Nidhi',

  // FAQ
  'land.faqTitle': 'Полезно знать.',
  'land.q1': 'Для кого ProMoney?',
  'land.a1': 'ProMoney — это рабочее пространство личных финансов для тех, кто управляет деньгами в японских иенах.',
  'land.q2': 'Что входит в демо?',
  'land.a2': 'В демо используются помеченные демонстрационные данные, чтобы вы могли всё изучить до ввода собственных записей.',
  'land.q3': 'Можно ли импортировать выписку?',
  'land.a3': 'Прикрепите выписку в формате CSV, XLSX или PDF в Nidhi и просмотрите строки, прежде чем выбрать, что сохранить. Старый файл XLS сначала преобразуйте в XLSX.',
  'land.q4': 'Что можно планировать в ProMoney?',
  'land.a4': 'Используйте бюджеты для лимитов расходов, «Счета и подписки» для регулярных платежей и «Цели накоплений» для того, что хотите отложить.',
  'land.q5': 'Что умеет Nidhi?',
  'land.a5': 'Nidhi может объяснить ваши записанные цифры и подготовить изменения для вашей проверки. Сохранение предложенного изменения требует вашего подтверждения.',
  'land.q6': 'Можно ли скачать отчёт?',
  'land.a6': 'Попросите Nidhi подготовить отчёт в формате PDF, XLSX или CSV и скачайте его с карточки отчёта.',

  // Final call
  'land.finalTitle': 'Загляните внутрь.',
  'land.finalLead': 'Посмотрите, как месяц примерных расходов, счетов и накоплений складывается в единую картину.',
  'land.qrAria': 'Заглушка QR-изображения',
};

export const ne = {
  // Header
  'land.docTitle': 'ProMoney · येनमा व्यक्तिगत वित्त',
  'land.skip': 'सामग्रीमा जानुहोस्',
  'land.navAria': 'ल्यान्डिङ नेभिगेसन',
  'land.login': 'लग इन',
  'land.signup': 'साइन अप',
  'land.languageAria': 'भाषा',

  // Hero
  'land.heroTitle': 'तपाईंको येन कहाँ जान्छ, थाहा पाउनुहोस्।',
  'land.heroLead': 'खर्च ट्र्याक गर्नुहोस्, बिलहरूको योजना बनाउनुहोस्, र महत्त्वपूर्ण कुराका लागि बचत गर्नुहोस् — जापानमा जीवनका लागि एउटै कार्यक्षेत्रमा।',
  'land.demoTry': 'डेमो प्रयास गर्नुहोस्',
  'land.demoOpening': 'डेमो खोलिँदैछ…',
  'land.heroCaption': 'नमुना डेटासँग अन्वेषण गर्नुहोस्।',

  // Stat band
  'land.statsAria': 'ProMoney का क्षमताहरू',
  'land.stat1Label': 'स्टेटमेन्ट ढाँचाहरू',
  'land.stat2Label': 'रिपोर्ट ढाँचाहरू',
  'land.stat3Label': 'Nidhi ले मेटाउनुअघि पुष्टिहरू',

  // Statement / benefits
  'land.statementTitle': 'हरेक येनलाई ठाउँ दिनुहोस्।',
  'land.ben1Title': 'आफूसँग के छ हेर्नुहोस्',
  'land.ben1Desc': 'नगद, बैंक र क्रेडिट खाताहरू सँगै समीक्षा गर्नुहोस्। कार्ड भुक्तानीले तपाईंले तिर्नुपर्ने रकम घटाउँछ।',
  'land.ben2Title': 'के तिर्नुपर्छ थाहा पाउनुहोस्',
  'land.ben2Desc': 'खर्च सीमा तोक्नुहोस् र महिनाको योजना बनाउँदा नियमित बिलहरू नजरमा राख्नुहोस्।',
  'land.ben3Title': 'प्रगति देखिने बनाउनुहोस्',
  'land.ben3Desc': 'बचत लक्ष्य तोक्नुहोस् र तपाईंले त्यसका लागि कति राख्नुभयो ट्र्याक गर्नुहोस्।',

  // Use cases
  'land.useTitle': 'तपाईंको महिनाको योजना बनाउनुहोस्।',
  'land.use1Phase': 'हेर्नुहोस्',
  'land.use1Title': 'दैनिक खर्च',
  'land.use1Desc': 'किनमेल रेकर्ड गर्नुहोस् वा स्टेटमेन्टका पङ्क्तिहरू समीक्षा गर्नुहोस्। तपाईंको पैसा श्रेणीअनुसार कहाँ गयो हेर्नुहोस्।',
  'land.use2Phase': 'सन्तुलन',
  'land.use2Title': 'बिल र सदस्यताहरू',
  'land.use2Desc': 'नियमित भुक्तानीहरू सँगै राख्नुहोस् र खर्च गर्नुअघि के आउँदैछ जाँच गर्नुहोस्।',
  'land.use3Phase': 'बढाउनुहोस्',
  'land.use3Title': 'बचत लक्ष्यहरू',
  'land.use3Desc': 'लक्ष्यलाई नाम र लक्षित रकम दिनुहोस्। पैसा छुट्याउँदै गर्दा आफ्नो प्रगति पछ्याउनुहोस्।',

  // Tagline
  'land.tag1': 'आफ्नो पैसा हेर्नुहोस्',
  'land.tag2': 'आफ्नो महिना सन्तुलित गर्नुहोस्',
  'land.tag3': 'महत्त्वपूर्ण कुरा बढाउनुहोस्',

  // Nidhi teaser
  'land.nidhiTitle': 'Nidhi लाई सोध्नुहोस्। अर्को चरण समीक्षा गर्नुहोस्।',
  'land.nidhiLead': 'बचत लक्ष्य सुरु गर्न सरल भाषा प्रयोग गर्नुहोस्। Nidhi ले प्रस्तावित विवरणहरू तपाईंले पुष्टि गर्न कार्डमा राखिदिन्छ।',
  'land.chatSample': 'नमुना कुराकानी',
  'land.chatUser': 'Yamaha R1 का लागि बचत गर',
  'land.chatReply': 'पुष्टि गर्नुअघि कार्डमा प्रस्तावित परिवर्तन समीक्षा गर्नुहोस्।',
  'land.chatProposal': 'बचत लक्ष्य सिर्जना गर्नुहोस्',
  'land.chatGoal': 'लक्ष्य',
  'land.chatTarget': 'लक्षित रकम',
  'land.chatConfirm': 'पुष्टि गर्नुहोस्',

  // Proof strip
  'land.proofAria': 'ProMoney ले तपाईंका रेकर्डहरू कसरी सम्हाल्छ',
  'land.proof1': 'डेमो डेटा छुट्टै रहन्छ',
  'land.proof2': 'थप्नुअघि स्टेटमेन्टका पङ्क्तिहरू समीक्षा गर्नुहोस्',
  'land.proof3': 'Nidhi बाट प्रस्तावित परिवर्तनहरू पुष्टि गर्नुहोस्',

  // FAQ
  'land.faqTitle': 'जान्नु राम्रो।',
  'land.q1': 'ProMoney कसका लागि हो?',
  'land.a1': 'ProMoney जापानी येनमा आफ्नो पैसा व्यवस्थापन गर्नेहरूका लागि व्यक्तिगत वित्त कार्यक्षेत्र हो।',
  'land.q2': 'डेमोमा के छ?',
  'land.a2': 'डेमोले लेबल गरिएको नमुना डेटा प्रयोग गर्छ, ताकि तपाईंले आफ्ना रेकर्डहरू हाल्नुअघि अन्वेषण गर्न सक्नुहोस्।',
  'land.q3': 'के म स्टेटमेन्ट आयात गर्न सक्छु?',
  'land.a3': 'Nidhi मा CSV, XLSX वा PDF स्टेटमेन्ट संलग्न गर्नुहोस् र के बचत गर्ने छान्नुअघि पङ्क्तिहरू समीक्षा गर्नुहोस्। पुरानो XLS फाइलका लागि, पहिले त्यसलाई XLSX मा बदल्नुहोस्।',
  'land.q4': 'ProMoney ले के योजना बनाउन सकिन्छ?',
  'land.a4': 'खर्च सीमाका लागि बजेट, नियमित भुक्तानीका लागि बिल र सदस्यता, र छुट्याउन चाहेको कुराका लागि बचत लक्ष्यहरू प्रयोग गर्नुहोस्।',
  'land.q5': 'Nidhi ले के गर्न सक्छ?',
  'land.a5': 'Nidhi ले तपाईंका रेकर्ड गरिएका अंकहरू व्याख्या गर्न र तपाईंको समीक्षाका लागि परिवर्तनहरू तयार गर्न सक्छ। प्रस्तावित परिवर्तन बचत गर्न तपाईंको पुष्टि आवश्यक छ।',
  'land.q6': 'के म रिपोर्ट डाउनलोड गर्न सक्छु?',
  'land.a6': 'Nidhi लाई PDF, XLSX वा CSV मा रिपोर्ट माग्नुहोस् र रिपोर्ट कार्डबाट डाउनलोड गर्नुहोस्।',

  // Final call
  'land.finalTitle': 'वरिपरि हेर्नुहोस्।',
  'land.finalLead': 'नमुना खर्च, बिल र बचतको एक महिना कसरी मिल्छ हेर्नुहोस्।',
  'land.qrAria': 'QR छवि प्लेसहोल्डर',
};
