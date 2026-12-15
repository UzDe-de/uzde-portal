BEGIN;
CREATE TABLE uzde_talks (id BIGSERIAL PRIMARY KEY, title TEXT NOT NULL, starts_at TIMESTAMPTZ NOT NULL, meeting_url TEXT NOT NULL, enabled BOOLEAN NOT NULL DEFAULT FALSE);
CREATE TABLE uzde_talks_participants (talk_id BIGINT REFERENCES uzde_talks(id), telegram_user_id BIGINT REFERENCES telegram_bot_users(telegram_user_id), full_name TEXT NOT NULL, phone TEXT NOT NULL, location TEXT NOT NULL, consent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(talk_id,telegram_user_id));
CREATE TABLE uzde_talks_drafts (telegram_user_id BIGINT PRIMARY KEY REFERENCES telegram_bot_users(telegram_user_id), talk_id BIGINT NOT NULL REFERENCES uzde_talks(id), step INTEGER NOT NULL DEFAULT 0, full_name TEXT, phone TEXT, location TEXT);
CREATE TABLE telegram_processed_updates (id BIGINT PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
COMMIT;
