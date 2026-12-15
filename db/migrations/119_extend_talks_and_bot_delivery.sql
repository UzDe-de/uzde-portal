BEGIN;
ALTER TABLE uzde_talks ADD COLUMN description TEXT NOT NULL DEFAULT '';
CREATE TABLE telegram_bot_outbox (
 id BIGSERIAL PRIMARY KEY, chat_id BIGINT NOT NULL, body TEXT NOT NULL, keyboard JSONB,
 dedupe_key TEXT NOT NULL UNIQUE, available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 attempts INTEGER NOT NULL DEFAULT 0, sent_at TIMESTAMPTZ, failed_at TIMESTAMPTZ,
 lease_until TIMESTAMPTZ, last_error TEXT, kind TEXT NOT NULL DEFAULT 'reply',
 talk_id BIGINT REFERENCES uzde_talks(id)
);
CREATE INDEX telegram_bot_outbox_pending ON telegram_bot_outbox(available_at) WHERE sent_at IS NULL AND failed_at IS NULL;
COMMIT;
