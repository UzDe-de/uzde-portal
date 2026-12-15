BEGIN;
CREATE TABLE telegram_bot_users (
  telegram_user_id BIGINT PRIMARY KEY,
  chat_id BIGINT NOT NULL UNIQUE,
  locale TEXT NOT NULL DEFAULT 'uz' CHECK (locale IN ('uz', 'de')),
  broadcast_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  broadcast_consent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
COMMIT;
