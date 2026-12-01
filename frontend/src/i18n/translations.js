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

export const SUPPORTED_UI_LANGUAGES = ['en', 'ja'];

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
  },
};
