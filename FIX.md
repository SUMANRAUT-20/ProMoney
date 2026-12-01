# Today's three packs, combined (2026-12-01)

Home dashboard v2 + site design rollout + Settings port, in one
extract. tokens.css comes pre-merged with both radius tokens at
20px, so there is no extract-order trap.

## Apply (PowerShell, in C:\Users\KHATIWADAARPAN\Desktop\ProMoney)
1) Download this zip, then:
     $zip = Get-ChildItem A:\Documents\promoney-today-combined*.zip, C:\Users\KHATIWADAARPAN\Downloads\promoney-today-combined*.zip -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
     $zip.FullName        (must print a path - blank = not downloaded)
     Expand-Archive $zip.FullName -DestinationPath . -Force
2) Install the one new dependency (xlsx, for Settings export):
     cd frontend
     npm install
     cd ..
3) Restart BOTH dev servers (backend financeMath + settings
   routes changed), then hard-refresh (Ctrl+Shift+R).

## Checks (all four must print True)
  Test-Path frontend\src\features\dashboard\DailySpending.jsx
  Select-String backend\src\services\financeMath.js -Pattern "getDailySpendingSeries" -Quiet
  Select-String frontend\src\tokens.css -Pattern "radius-card: 20px" -Quiet
  Select-String frontend\src\services\api.js -Pattern "deleteAccount" -Quiet
Then look: Home = new design with figures matching your old
Home; Transactions/Settings cards = rounder; Settings = 4 tabs
(Profile & Preferences / Categories / Data & Backup / Security).

## Commit (on your current branch - three clean commits)
  git add frontend/src/features/dashboard/DashboardView.jsx frontend/src/features/dashboard/DailySpending.jsx frontend/src/features/dashboard/home.css frontend/src/utils/financeMath.js backend/src/services/financeMath.js backend/tests/financeMath.test.js
  git commit -m "Home: daily-spending dashboard redesign"
  git add frontend/src/styles.css frontend/src/tokens.css
  git commit -m "Design: roll the Home redesign language out site-wide"
  git add backend/package-lock.json backend/src/controllers/settingsController.js backend/src/models/settingsModel.js backend/src/models/userModel.js backend/src/routes/settingsRoutes.js backend/tests/settings.test.js frontend/package-lock.json frontend/package.json frontend/src/context/FinanceContext.jsx frontend/src/features/settings/CategoriesSettings.jsx frontend/src/features/settings/ExportSettings.jsx frontend/src/features/settings/ImportSettings.jsx frontend/src/features/settings/NidhiMemorySettings.jsx frontend/src/features/settings/PasswordSettings.jsx frontend/src/features/settings/SecurityExtras.jsx frontend/src/features/settings/SettingsView.jsx frontend/src/features/settings/settings.css frontend/src/i18n/translations.js frontend/src/services/api.js frontend/src/utils/currencies.js frontend/src/utils/exportPdf.js frontend/src/utils/exportXlsx.js frontend/src/utils/formatters.js
  git commit -m "Settings: port the full settings (tabs, backup/restore, security)"
  git push

## Verified before shipping (sandbox, per pack)
- v2: figures identical to current Home; suite 161/116 vs
  baseline 159/114, failing set identical (45 DB-dependent).
- Rollout: 20px card radius computed on Transactions/Bills/
  Settings, 0 errors.
- Settings: 4 tabs in the rig, language switch persists,
  suite 162/117 vs the same baseline, failing set identical.
