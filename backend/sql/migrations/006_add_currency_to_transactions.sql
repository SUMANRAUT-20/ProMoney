-- Migration 006: multi-currency transactions (port of PR #13, 2026-11-30)
-- Owner: Arpan Khatiwada — REQUIRES Suman Raut's review before merging.
--
-- What this changes and why:
-- A transaction may be entered in a foreign currency. It stores what
-- was entered (amount + currency) AND its value in the user's base
-- currency converted at entry time (base_amount, at fx_rate), so
-- totals never shift when exchange rates move later.
-- 1. currency: the entered currency (ISO code). Existing rows are
--    JPY, which matches how every amount was treated until now.
-- 2. base_amount: whole-unit base-currency snapshot. NULL for legacy
--    rows — readers fall back to amount (see txBaseAmount in the
--    frontend financeMath and its backend mirror).
-- 3. fx_rate: the rate used (1 unit of currency = fx_rate base
--    units), kept for audit. NULL for legacy / base-currency rows.
--
-- Run AFTER backend/sql/schema.sql:
--   mysql -u promoney_app -p promoney < backend/sql/migrations/006_add_currency_to_transactions.sql

USE promoney;

ALTER TABLE transactions
  ADD COLUMN currency CHAR(3) NOT NULL DEFAULT 'JPY',
  ADD COLUMN base_amount BIGINT NULL,
  ADD COLUMN fx_rate DECIMAL(18, 8) NULL;
