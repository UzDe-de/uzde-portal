BEGIN;

-- Insert only; never overwrite an existing community or its Telegram URL.
INSERT INTO telegram_groups (
  bundesland,
  short_name,
  custom_name_uz,
  custom_name_de,
  custom_description_uz,
  custom_description_de,
  href,
  button_type,
  group_status,
  community_type,
  status,
  sort_order
)
VALUES (
  'Deutschland',
  'KP-ZM',
  'KP Zahnmedizin',
  'KP Zahnmedizin',
  'Germaniya bo‘ylab Kenntnisprüfung (KP) imtihoniga tayyorlanayotgan xorijiy stomatologlar uchun hamjamiyat. O‘quv materiallari (PDF, klinik qo‘llanmalar, videolar), tajribalar, savollar, foydali havolalar va maslahatlar almashiladi. O‘zaro yordam, tajriba almashish va motivatsiya uchun.',
  'Für ausländische Zahnärzt:innen, die sich deutschlandweit auf die Kenntnisprüfung (KP) vorbereiten. Austausch von Lernmaterialien (PDFs, Leitlinien, Videos), Erfahrungen, Fragen, hilfreichen Links und Tipps. Gemeinsam Wissen teilen, sich gegenseitig unterstützen und motivieren.',
  'https:' || '//t.me/ZahnmedizinKP',
  'group',
  'active',
  'professional',
  'published',
  200
)
ON CONFLICT (short_name) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM telegram_groups
    WHERE short_name = 'KP-ZM'
      AND bundesland = 'Deutschland'
      AND custom_name_uz = 'KP Zahnmedizin'
      AND custom_name_de = 'KP Zahnmedizin'
      AND href = 'https:' || '//t.me/ZahnmedizinKP'
      AND button_type = 'group'
      AND group_status = 'active'
      AND community_type = 'professional'
      AND status = 'published'
  ) THEN
    RAISE EXCEPTION 'KP Zahnmedizin community already exists with conflicting data';
  END IF;
END $$;

COMMIT;
