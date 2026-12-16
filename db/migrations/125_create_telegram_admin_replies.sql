BEGIN;

CREATE TABLE telegram_bot_admin_replies (
  admin_id BIGINT PRIMARY KEY REFERENCES telegram_bot_users(telegram_user_id) ON DELETE CASCADE,
  inquiry_id BIGINT NOT NULL REFERENCES telegram_bot_inquiries(id) ON DELETE CASCADE,
  nonce TEXT NOT NULL CHECK (nonce ~ '^[0-9a-f]{24}$'),
  body TEXT CHECK (char_length(btrim(body)) BETWEEN 1 AND 3000),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + interval '30 minutes')
);

COMMIT;
