/**
 * Bilingual UI dictionary — English + Japanese (Arpan, i18n Phase 1)
 *
 * Built-in translations, written for this app — NOT an online/machine
 * translation service: every string ships in the bundle, switching is
 * instant and works offline. `t(key, vars)` (FinanceContext) looks up
 * the active language, falls back to English when a key is missing,
 * and replaces {placeholders} with the given values.
 *
 * Phase 1 coverage: app shell (Sidebar / Topbar), Dashboard, Settings,
 * Login / Register + shared auth chrome. Remaining views still render
 * in English until Phase 2 adds their keys.
 */

import { en as shellEn, ja as shellJa, my as shellMy, ru as shellRu, ne as shellNe } from './frag-shell.js';
import { en as moneyEn, ja as moneyJa, my as moneyMy, ru as moneyRu, ne as moneyNe } from './frag-money.js';
import { en as planEn, ja as planJa, my as planMy, ru as planRu, ne as planNe } from './frag-plan.js';
import { en as landEn, ja as landJa, my as landMy, ru as landRu, ne as landNe } from './frag-land.js';

export const SUPPORTED_UI_LANGUAGES = ['en', 'ja', 'my', 'ru', 'ne'];

export const translations = {
  en: {
    // Sidebar navigation

    // Topbar

    // Auth chrome (layout + controls)

    // Login
    'auth.email': 'Email address',
    'auth.serverUnreachable': 'Could not reach the ProMoney server. Check that the backend is running, then try again.',

    // Register
    'auth.sendCodeBtn': 'Send reset code',
    'auth.otpCode': 'Reset code',
    'auth.newPassword': 'New password',
    'auth.resetBtn': 'Reset password',
    'auth.resetDoneBody': 'Your password has been reset. Every other session was signed out — log in with your new password.',
    'auth.backToLogin': 'Back to log in',
    'auth.confirmPassword': 'Confirm password',
    'auth.atLeast8': 'At least 10 characters (letter + number)',
    'auth.confirmPlaceholder': 'Re-enter your password',
    'auth.pwMismatch': 'Your passwords do not match.',
    'demo.bannerTitle': 'Sample data',
    'demo.bannerBody': 'You are viewing the Demo Account — all figures on this screen are sample data only and kept separate from real user accounts.',
    'demo.reset': 'Reset sample data',
    'demo.bannerAria': 'Sample data demo account notice',
    'fx.title': 'Currency converter',
    'fx.amount': 'Amount (JPY)',
    'fx.to': 'To',
    'fx.liveRates': 'Live rates',
    'fx.perUnit': '1 {code} =',
    'fx.updated': 'Updated {time}',
    'fx.refresh': 'Refresh',
    'fx.source': 'Source: open.er-api.com · rates update daily',
    'fx.unavailable': 'Live rates unavailable right now.',
    'fx.displayNote': 'App amounts are shown converted at this rate.',

    // Settings
    'settings.appearance': 'Appearance & Theme',
    'settings.baseCurrency': 'Base Currency',

    // Dashboard

    // Overview (2026-11-30 port — current dashboard strings)

    // Settings chrome (2026-11-30 port — tabbed settings)
    'set.title': 'Settings',
    'set.subtitle': 'Personalize ProMoney and keep your data under your control.',
    'set.tabProfile': 'Profile & Preferences',
    'set.tabCategories': 'Categories',
    'set.tabData': 'Data & Backup',
    'set.tabSecurity': 'Security',
    'set.language': 'Language',
    'set.languageDesc': 'Used across the app interface.',
    'set.weekStartsOn': 'Week Starts On',
    'set.weekStartsNote': 'Used by the Calendar page.',
    'set.monday': 'Monday',
    'set.sunday': 'Sunday',
    'set.engineTitle': 'Home & Engine Set-Once Rules',
    'set.profileTitle': 'Account Profile',
    'set.exportTitle': 'Export Your Data',
    'set.importTitle': 'Import & Restore',
    'set.nidhiMemory': 'What Nidhi remembers',
    'set.securityTitle': 'Security',
    'set.sessionsTitle': 'Sessions',
    'set.dangerTitle': 'Danger Zone',
    ...shellEn, ...moneyEn, ...planEn, ...landEn,
  },

  ja: {
    // Sidebar navigation

    // Topbar

    // Auth chrome (layout + controls)

    // Login
    'auth.email': 'メールアドレス',
    'auth.serverUnreachable': 'ProMoneyサーバーに接続できません。バックエンドが起動しているか確認して、もう一度お試しください。',

    // Register
    'auth.sendCodeBtn': 'リセットコードを送信',
    'auth.otpCode': 'リセットコード',
    'auth.newPassword': '新しいパスワード',
    'auth.resetBtn': 'パスワードをリセット',
    'auth.resetDoneBody': 'パスワードをリセットしました。他のすべてのセッションはサインアウトされました — 新しいパスワードでログインしてください。',
    'auth.backToLogin': 'ログインに戻る',
    'auth.confirmPassword': 'パスワード（確認）',
    'auth.atLeast8': '10文字以上（英字と数字を含む）',
    'auth.confirmPlaceholder': 'パスワードを再入力',
    'auth.pwMismatch': 'パスワードが一致しません。',
    'demo.bannerTitle': 'サンプルデータ',
    'demo.bannerBody': 'デモアカウントを表示しています — この画面の数値はすべてサンプルデータで、実際のユーザーアカウントとは分けて管理されます。',
    'demo.reset': 'サンプルデータをリセット',
    'demo.bannerAria': 'サンプルデータのデモアカウント通知',
    'fx.title': '為替コンバーター',
    'fx.amount': '金額（JPY）',
    'fx.to': '変換先',
    'fx.liveRates': '為替レート',
    'fx.perUnit': '1 {code} =',
    'fx.updated': '{time} 更新',
    'fx.refresh': '更新',
    'fx.source': '出典：open.er-api.com（レートは毎日更新）',
    'fx.unavailable': '為替レートを取得できませんでした。',
    'fx.displayNote': 'アプリ内の金額はこのレートで換算表示されます。',

    // Settings
    'settings.appearance': '外観とテーマ',
    'settings.baseCurrency': '基本通貨',

    // Dashboard

    // Overview (2026-11-30 port — current dashboard strings)

    // Settings chrome (2026-11-30 port — tabbed settings)
    'set.title': '設定',
    'set.subtitle': 'ProMoneyをカスタマイズし、データを管理しましょう。',
    'set.tabProfile': 'プロフィールと設定',
    'set.tabCategories': 'カテゴリー',
    'set.tabData': 'データとバックアップ',
    'set.tabSecurity': 'セキュリティ',
    'set.language': '言語',
    'set.languageDesc': 'アプリ全体の表示言語です。',
    'set.weekStartsOn': '週の開始日',
    'set.weekStartsNote': 'カレンダーページで使用されます。',
    'set.monday': '月曜日',
    'set.sunday': '日曜日',
    'set.engineTitle': 'ホームとエンジンの初期ルール',
    'set.profileTitle': 'アカウントプロフィール',
    'set.exportTitle': 'データをエクスポート',
    'set.importTitle': 'インポートと復元',
    'set.nidhiMemory': 'Nidhiの記憶',
    'set.securityTitle': 'セキュリティ',
    'set.sessionsTitle': 'セッション',
    'set.dangerTitle': '危険ゾーン',
    ...shellJa, ...moneyJa, ...planJa, ...landJa,
  },

  my: {
    // Login / Register
    'auth.email': 'အီးမေးလ်လိပ်စာ',
    'auth.serverUnreachable': 'ProMoney ဆာဗာသို့ ချိတ်ဆက်၍မရပါ။ Backend အလုပ်လုပ်နေကြောင်း စစ်ဆေးပြီး ထပ်စမ်းကြည့်ပါ။',
    'auth.sendCodeBtn': 'ပြန်လည်သတ်မှတ်ရန် ကုဒ်ပို့ရန်',
    'auth.otpCode': 'ပြန်လည်သတ်မှတ်ရန် ကုဒ်',
    'auth.newPassword': 'စကားဝှက်အသစ်',
    'auth.resetBtn': 'စကားဝှက်ကို ပြန်လည်သတ်မှတ်ရန်',
    'auth.resetDoneBody': 'စကားဝှက်ကို ပြန်လည်သတ်မှတ်ပြီးပါပြီ။ အခြားဆက်ရှင်များအားလုံး ထွက်လိုက်ပါပြီ — စကားဝှက်အသစ်ဖြင့် ဝင်ရောက်ပါ။',
    'auth.backToLogin': 'ဝင်ရောက်ရန် ပြန်သွားရန်',
    'auth.confirmPassword': 'စကားဝှက် အတည်ပြုရန်',
    'auth.atLeast8': 'အနည်းဆုံး 10 လုံး (အက္ခရာနှင့် ဂဏန်း ပါဝင်ရမည်)',
    'auth.confirmPlaceholder': 'စကားဝှက်ကို ပြန်ရိုက်ထည့်ပါ',
    'auth.pwMismatch': 'စကားဝှက်များ မကိုက်ညီပါ။',
    'demo.bannerTitle': 'နမူနာဒေတာ',
    'demo.bannerBody': 'သင်သည် Demo အကောင့်ကို ကြည့်နေသည် — ဤမျက်နှာပြင်ရှိ ကိန်းဂဏန်းများအားလုံးသည် နမူနာဒေတာများသာဖြစ်ပြီး အသုံးပြုသူအကောင့်အစစ်များနှင့် ခွဲခြားထားသည်။',
    'demo.reset': 'နမူနာဒေတာကို ပြန်သတ်မှတ်ရန်',
    'demo.bannerAria': 'နမူနာဒေတာ ဒီမိုအကောင့် အသိပေးချက်',
    'fx.title': 'ငွေလဲနှုန်း တွက်စက်',
    'fx.amount': 'ပမာဏ (JPY)',
    'fx.to': 'သို့',
    'fx.liveRates': 'တိုက်ရိုက်နှုန်းများ',
    'fx.perUnit': '1 {code} =',
    'fx.updated': '{time} တွင် အသစ်ပြင်ဆင်ပြီး',
    'fx.refresh': 'အသစ်ပြန်ယူရန်',
    'fx.source': 'အရင်းအမြစ်: open.er-api.com · နှုန်းများ နေ့တိုင်း အသစ်ဖြစ်သည်',
    'fx.unavailable': 'တိုက်ရိုက်နှုန်းများ မရရှိနိုင်ပါ။',
    'fx.displayNote': 'အက်ပ်ရှိ ပမာဏများကို ဤနှုန်းဖြင့် ပြောင်းလဲပြသသည်။',

    // Settings
    'settings.appearance': 'အသွင်အပြင်နှင့် အပြင်အဆင်',
    'settings.baseCurrency': 'အခြေခံ ငွေကြေး',
    'set.title': 'ဆက်တင်များ',
    'set.subtitle': 'ProMoney ကို စိတ်ကြိုက်ပြင်ဆင်ပြီး သင့်ဒေတာကို ထိန်းချုပ်ထားပါ။',
    'set.tabProfile': 'ပရိုဖိုင်နှင့် နှစ်သက်မှုများ',
    'set.tabCategories': 'အမျိုးအစားများ',
    'set.tabData': 'ဒေတာနှင့် အရံသိမ်းဆည်းမှု',
    'set.tabSecurity': 'လုံခြုံရေး',
    'set.language': 'ဘာသာစကား',
    'set.languageDesc': 'အက်ပ်မျက်နှာပြင် တစ်ခုလုံးတွင် အသုံးပြုသည်။',
    'set.weekStartsOn': 'ရက်သတ္တပတ် စတင်ရက်',
    'set.weekStartsNote': 'ပြက္ခဒိန် စာမျက်နှာတွင် အသုံးပြုသည်။',
    'set.monday': 'တနင်္လာနေ့',
    'set.sunday': 'တနင်္ဂနွေနေ့',
    'set.engineTitle': 'ပင်မမျက်နှာပြင်နှင့် အင်ဂျင် စတင်သတ်မှတ်ချက်များ',
    'set.profileTitle': 'အကောင့် ပရိုဖိုင်',
    'set.exportTitle': 'သင့်ဒေတာကို ထုတ်ယူရန်',
    'set.importTitle': 'ထည့်သွင်းခြင်းနှင့် ပြန်လည်ရယူခြင်း',
    'set.nidhiMemory': 'Nidhi မှတ်မိထားသည်များ',
    'set.securityTitle': 'လုံခြုံရေး',
    'set.sessionsTitle': 'ဆက်ရှင်များ',
    'set.dangerTitle': 'အန္တရာယ်ဇုန်',
    ...shellMy, ...moneyMy, ...planMy, ...landMy,
  },

  ru: {
    // Login / Register
    'auth.email': 'Адрес электронной почты',
    'auth.serverUnreachable': 'Не удалось подключиться к серверу ProMoney. Проверьте, что сервер запущен, и попробуйте снова.',
    'auth.sendCodeBtn': 'Отправить код сброса',
    'auth.otpCode': 'Код сброса',
    'auth.newPassword': 'Новый пароль',
    'auth.resetBtn': 'Сбросить пароль',
    'auth.resetDoneBody': 'Пароль сброшен. Все остальные сеансы завершены — войдите с новым паролем.',
    'auth.backToLogin': 'Вернуться ко входу',
    'auth.confirmPassword': 'Подтверждение пароля',
    'auth.atLeast8': 'Минимум 10 символов (буквы и цифры)',
    'auth.confirmPlaceholder': 'Введите пароль ещё раз',
    'auth.pwMismatch': 'Пароли не совпадают.',
    'demo.bannerTitle': 'Демо-данные',
    'demo.bannerBody': 'Вы просматриваете демо-аккаунт — все цифры на этом экране являются только образцами данных и хранятся отдельно от реальных аккаунтов.',
    'demo.reset': 'Сбросить демо-данные',
    'demo.bannerAria': 'Уведомление о демо-аккаунте с образцами данных',
    'fx.title': 'Конвертер валют',
    'fx.amount': 'Сумма (JPY)',
    'fx.to': 'В',
    'fx.liveRates': 'Актуальные курсы',
    'fx.perUnit': '1 {code} =',
    'fx.updated': 'Обновлено в {time}',
    'fx.refresh': 'Обновить',
    'fx.source': 'Источник: open.er-api.com · курсы обновляются ежедневно',
    'fx.unavailable': 'Курсы сейчас недоступны.',
    'fx.displayNote': 'Суммы в приложении показаны с пересчётом по этому курсу.',

    // Settings
    'settings.appearance': 'Внешний вид и тема',
    'settings.baseCurrency': 'Основная валюта',
    'set.title': 'Настройки',
    'set.subtitle': 'Настройте ProMoney под себя и управляйте своими данными.',
    'set.tabProfile': 'Профиль и предпочтения',
    'set.tabCategories': 'Категории',
    'set.tabData': 'Данные и резервная копия',
    'set.tabSecurity': 'Безопасность',
    'set.language': 'Язык',
    'set.languageDesc': 'Используется во всём интерфейсе приложения.',
    'set.weekStartsOn': 'Первый день недели',
    'set.weekStartsNote': 'Используется на странице календаря.',
    'set.monday': 'Понедельник',
    'set.sunday': 'Воскресенье',
    'set.engineTitle': 'Правила главного экрана и движка',
    'set.profileTitle': 'Профиль аккаунта',
    'set.exportTitle': 'Экспорт данных',
    'set.importTitle': 'Импорт и восстановление',
    'set.nidhiMemory': 'Что помнит Nidhi',
    'set.securityTitle': 'Безопасность',
    'set.sessionsTitle': 'Сеансы',
    'set.dangerTitle': 'Опасная зона',
    ...shellRu, ...moneyRu, ...planRu, ...landRu,
  },

  ne: {
    // Login / Register
    'auth.email': 'इमेल ठेगाना',
    'auth.serverUnreachable': 'ProMoney सर्भरमा जडान हुन सकेन। Backend चलिरहेको छ कि जाँच गरेर फेरि प्रयास गर्नुहोस्।',
    'auth.sendCodeBtn': 'रिसेट कोड पठाउनुहोस्',
    'auth.otpCode': 'रिसेट कोड',
    'auth.newPassword': 'नयाँ पासवर्ड',
    'auth.resetBtn': 'पासवर्ड रिसेट गर्नुहोस्',
    'auth.resetDoneBody': 'तपाईंको पासवर्ड रिसेट भयो। अन्य सबै सेसनहरू साइन आउट गरिए — नयाँ पासवर्डले लग इन गर्नुहोस्।',
    'auth.backToLogin': 'लग इनमा फर्कनुहोस्',
    'auth.confirmPassword': 'पासवर्ड पुष्टि गर्नुहोस्',
    'auth.atLeast8': 'कम्तीमा 10 अक्षर (अक्षर र अंक सहित)',
    'auth.confirmPlaceholder': 'पासवर्ड फेरि लेख्नुहोस्',
    'auth.pwMismatch': 'पासवर्डहरू मेल खाँदैनन्।',
    'demo.bannerTitle': 'नमुना डेटा',
    'demo.bannerBody': 'तपाईं डेमो खाता हेर्दै हुनुहुन्छ — यस स्क्रिनका सबै अंकहरू नमुना डेटा मात्र हुन् र वास्तविक प्रयोगकर्ता खाताहरूबाट अलग राखिएका छन्।',
    'demo.reset': 'नमुना डेटा रिसेट गर्नुहोस्',
    'demo.bannerAria': 'नमुना डेटा डेमो खाता सूचना',
    'fx.title': 'मुद्रा परिवर्तक',
    'fx.amount': 'रकम (JPY)',
    'fx.to': 'मा',
    'fx.liveRates': 'प्रत्यक्ष दरहरू',
    'fx.perUnit': '1 {code} =',
    'fx.updated': '{time} मा अद्यावधिक',
    'fx.refresh': 'ताजा गर्नुहोस्',
    'fx.source': 'स्रोत: open.er-api.com · दरहरू दैनिक अद्यावधिक हुन्छन्',
    'fx.unavailable': 'प्रत्यक्ष दरहरू अहिले उपलब्ध छैनन्।',
    'fx.displayNote': 'एपका रकमहरू यो दरमा रूपान्तरण गरेर देखाइन्छ।',

    // Settings
    'settings.appearance': 'रूप र थिम',
    'settings.baseCurrency': 'आधार मुद्रा',
    'set.title': 'सेटिङहरू',
    'set.subtitle': 'ProMoney लाई आफूअनुकूल बनाउनुहोस् र आफ्नो डेटा नियन्त्रणमा राख्नुहोस्।',
    'set.tabProfile': 'प्रोफाइल र प्राथमिकताहरू',
    'set.tabCategories': 'कोटीहरू',
    'set.tabData': 'डेटा र ब्याकअप',
    'set.tabSecurity': 'सुरक्षा',
    'set.language': 'भाषा',
    'set.languageDesc': 'एपको इन्टरफेसभरि प्रयोग हुन्छ।',
    'set.weekStartsOn': 'हप्ता सुरु हुने दिन',
    'set.weekStartsNote': 'क्यालेन्डर पृष्ठमा प्रयोग हुन्छ।',
    'set.monday': 'सोमबार',
    'set.sunday': 'आइतबार',
    'set.engineTitle': 'गृह र इन्जिनका एकपटक सेट गर्ने नियमहरू',
    'set.profileTitle': 'खाता प्रोफाइल',
    'set.exportTitle': 'आफ्नो डेटा निर्यात गर्नुहोस्',
    'set.importTitle': 'आयात र पुनर्स्थापना',
    'set.nidhiMemory': 'Nidhi ले सम्झेका कुराहरू',
    'set.securityTitle': 'सुरक्षा',
    'set.sessionsTitle': 'सेसनहरू',
    'set.dangerTitle': 'खतरनाक क्षेत्र',
    ...shellNe, ...moneyNe, ...planNe, ...landNe,
  },
};
