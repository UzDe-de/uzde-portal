BEGIN;
CREATE TABLE uzde_talks_guests (
 talk_id BIGINT NOT NULL REFERENCES uzde_talks(id) ON DELETE CASCADE,
 position INTEGER NOT NULL CHECK (position >= 0),
 name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
 profile TEXT NOT NULL DEFAULT '',
 PRIMARY KEY (talk_id, position)
);
INSERT INTO uzde_talks_guests(talk_id,position,name,profile)
SELECT id,0,guest_name,guest_profile FROM uzde_talks WHERE trim(guest_name) <> '';
COMMIT;
