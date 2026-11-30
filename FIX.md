# Landing header — enlarged brand, Log in + Sign up
Base: chore/cleanup AFTER the duplicates-removed pack.
2026-11-30. This pack SUPERSEDES promoney-landing-header-2026-11-30.zip
— apply this one only, not both.

Header (from Arpan's reference image):
- The white pill bar is gone: the header sits directly on the cream
  landing background.
- Logo mark enlarged 32px -> 68px; "ProMoney" wordmark is now a
  bold clamp(30px, 5vw, 44px) beside it.
- Right side, vertically centered with the brand: "Log in" text
  link with the arrow, plus a solid dark-green "Sign up" button
  (the landing's forest green, same family as "Try the demo").

Behavior:
- Log in opens the auth dialog on the sign-in form.
- Sign up opens the same dialog on the create-account form
  (LandingPage passes the mode through LandingLogin into AuthView,
  whose dialog mode now starts from that prop). The in-dialog
  switch still flips between the two.
- Nothing else on the landing changed; the workspace is untouched.

## Verify after applying
cd frontend; npm run build  -> passes
Landing, logged out: Log in -> "Sign in to ProMoney" dialog;
Sign up -> "Create your ProMoney account" dialog.

## Suggested commit
git add frontend/src/features/landing frontend/src/features/auth/AuthView.jsx
-> "Enlarge landing header brand; Sign up opens create-account"
