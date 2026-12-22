BEGIN;

ALTER TABLE telegram_bot_compositions
  ADD COLUMN service_id TEXT,
  ADD CONSTRAINT telegram_bot_compositions_service_check
    CHECK (service_id IS NULL OR (
      kind = 'contact' AND char_length(service_id) <= 27
      AND service_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    ));

ALTER TABLE telegram_bot_inquiries
  ADD COLUMN service_id TEXT,
  ADD CONSTRAINT telegram_bot_inquiries_service_check
    CHECK (service_id IS NULL OR (
      kind = 'contact' AND char_length(service_id) <= 27
      AND service_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    ));

CREATE INDEX telegram_bot_inquiries_service_idx
  ON telegram_bot_inquiries(created_at DESC, id DESC)
  WHERE service_id IS NOT NULL;

COMMIT;
