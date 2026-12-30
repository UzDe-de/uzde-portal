BEGIN;

ALTER TABLE guide_articles
  ADD COLUMN IF NOT EXISTS body_uz text,
  ADD COLUMN IF NOT EXISTS body_de text,
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS image_alt_uz text,
  ADD COLUMN IF NOT EXISTS image_alt_de text;

COMMIT;
