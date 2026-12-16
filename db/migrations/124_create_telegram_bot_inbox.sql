BEGIN;

CREATE TABLE telegram_bot_compositions (
  telegram_user_id BIGINT PRIMARY KEY REFERENCES telegram_bot_users(telegram_user_id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('contact', 'talk_question')),
  talk_id BIGINT REFERENCES uzde_talks(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + interval '24 hours'),
  CHECK ((kind = 'talk_question') = (talk_id IS NOT NULL))
);

CREATE TABLE telegram_bot_inquiries (
  id BIGSERIAL PRIMARY KEY,
  telegram_user_id BIGINT NOT NULL REFERENCES telegram_bot_users(telegram_user_id),
  kind TEXT NOT NULL CHECK (kind IN ('contact', 'talk_question')),
  talk_id BIGINT REFERENCES uzde_talks(id),
  body TEXT NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 3000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  answer_text TEXT CHECK (char_length(btrim(answer_text)) BETWEEN 1 AND 3000),
  answered_at TIMESTAMPTZ,
  answer_outbox_id BIGINT UNIQUE REFERENCES telegram_bot_outbox(id),
  CHECK ((kind = 'talk_question') = (talk_id IS NOT NULL)),
  CHECK ((answer_text IS NULL) = (answered_at IS NULL)),
  CHECK ((answer_text IS NULL) = (answer_outbox_id IS NULL))
);
CREATE INDEX telegram_bot_inquiries_user_idx ON telegram_bot_inquiries(telegram_user_id, created_at DESC, id DESC);
CREATE INDEX telegram_bot_inquiries_kind_idx ON telegram_bot_inquiries(kind, created_at DESC, id DESC);

COMMIT;
