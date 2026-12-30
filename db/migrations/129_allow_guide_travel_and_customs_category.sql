BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE guide_articles
  DROP CONSTRAINT guide_articles_category_slug_check;

ALTER TABLE guide_articles
  ADD CONSTRAINT guide_articles_category_slug_check
  CHECK (
    category_slug IN (
      'coming-to-germany',
      'visas',
      'family',
      'invitation',
      'embassy-and-appointments',
      'documents',
      'language-and-certificates',
      'education',
      'work-and-career',
      'after-arrival',
      'recognition',
      'transport-and-driving',
      'housing-and-living',
      'integration',
      'travel-and-customs'
    )
  );

COMMIT;
