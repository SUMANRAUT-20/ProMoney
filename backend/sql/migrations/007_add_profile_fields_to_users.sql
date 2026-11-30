-- 007: profile fields collected at registration (Arpan, 2026-11-30).
-- Both columns are nullable: existing accounts and Google-created
-- accounts have neither. gender is one of
-- 'male' | 'female' | 'other' | 'prefer_not_to_say'
-- (validated in the API layer, see validateProfileFields).
ALTER TABLE users
  ADD COLUMN gender VARCHAR(20) NULL,
  ADD COLUMN date_of_birth DATE NULL;
