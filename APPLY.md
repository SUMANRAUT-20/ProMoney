# ProMoney — MERGED build (best of both) — apply guide

**Base required: current GitHub main (`5a16f0b`) — NOT the old
feat/overview tree.** This package was built and verified against
`origin/main` after Suman's landing + dashboard redesign merged.
Fingerprint vs that base: **68 files changed, 5,566 insertions,
666 deletions** (plus 2 files to delete by hand, below).

What it is: Suman's landing page, unified auth and Home card grid,
merged with Arpan's Overview analytics, header navigation, auth
features (QR login, LINE, OTP password reset, gender + DOB),
Settings upgrades, Calendar, themes, and EN/JA + 30-currency /
live-FX support. Suman's Nidhi live-web / Wonder backend is kept
untouched (verified: his files restored after the port).

## Apply (PowerShell, repo root)

```powershell
cd ~\Desktop\ProMoney
git fetch origin
git switch -c feat/merged origin/main
$zip = Get-ChildItem A:\Documents\promoney-merged*.zip | Sort-Object LastWriteTime -Descending | Select-Object -First 1
Expand-Archive $zip.FullName -DestinationPath . -Force
Remove-Item frontend\src\components\layout\Sidebar.jsx, frontend\src\components\layout\sidebar.css
cd frontend; npm install; npm run build; cd ..
cd backend; npm install; cd ..
```

Then restart the backend and hard-refresh the browser
(Ctrl+Shift+R).

## Verify

```powershell
git diff --stat HEAD   # expect ≈ 68 files, +5,566 / −666 (lockfiles vary slightly)
cd backend; npm test   # sandbox baseline: upstream alone = 159 tests / 45 no-DB fails;
                       # merged = 179 tests, SAME 45 fails, +20 new passing
```

## Choices made in this merge (flip any of them)

- **Navigation: header tabs** (Arpan's), sidebar removed.
- **Home:** Overview layer on top (month picker, 5 KPIs with
  deltas, progress cards, balance chart, budget breakdown),
  Suman's daily cards below (Money You Hold, Safe to Spend,
  Needs Attention, goal rings, Spending Activity, Nidhi bar).
  "Add transaction" opens the form on Home.
- **Auth:** Suman's unified form + light navy split and brand
  logo, plus QR login, LINE button, a WORKING Forgot password
  (OTP by email), and Gender + Date of birth on register.
- **Copy:** landing/auth lines that said yen/Japan now say
  money/personal (Arpan's positioning). Exact lines: "Know where
  your money goes.", "in one personal workspace.", "Give every
  coin a place.", "Clarity for your money." — revert in
  LandingPage.jsx / LandingContent.jsx / AuthView.jsx if the
  team prefers Suman's wording.
- The header still shows the ¥ text mark; the brand-kit logo
  already appears on the landing and auth pages.

## Before this runs against the real TiDB

- Run migrations 006 (transaction currency), 007 (gender/DOB),
  008 (LINE) — with Suman, schema is shared.
- Backend `.env` additions for the new features: `SMTP_HOST`,
  `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` (OTP email;
  without them codes print to the backend console), and
  `LINE_CHANNEL_ID`, `LINE_CHANNEL_SECRET` (LINE login; without
  them the button explains it is not configured).

## Suggested commits (on feat/merged)

1. `feat(backend): QR login, OTP reset, LINE, profile fields, FX fields`
2. `feat(home): Overview analytics merged with the daily card grid`
3. `feat(auth): QR, LINE, OTP reset and gender/DOB in the unified form`
4. `feat(shell): header navigation, settings upgrades, calendar, i18n/FX`
