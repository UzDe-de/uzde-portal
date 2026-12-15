BEGIN;
ALTER TABLE uzde_talks ADD COLUMN duration_minutes INTEGER NOT NULL DEFAULT 60 CHECK (duration_minutes BETWEEN 5 AND 480);
ALTER TABLE telegram_bot_outbox ADD COLUMN parse_mode TEXT CHECK (parse_mode IS NULL OR parse_mode = 'HTML');
COMMIT;
