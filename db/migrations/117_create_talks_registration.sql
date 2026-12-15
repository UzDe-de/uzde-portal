BEGIN;
CREATE TABLE telegram_talks_events (event_id BIGINT PRIMARY KEY REFERENCES events(id), meeting_url TEXT NOT NULL, enabled BOOLEAN NOT NULL DEFAULT FALSE);
CREATE TABLE telegram_talks_registrations (event_id BIGINT REFERENCES telegram_talks_events(event_id), telegram_user_id BIGINT REFERENCES telegram_bot_users(telegram_user_id), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(event_id,telegram_user_id));
COMMIT;
