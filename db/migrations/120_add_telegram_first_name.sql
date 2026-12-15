BEGIN;
ALTER TABLE telegram_bot_users ADD COLUMN first_name TEXT;
COMMIT;
