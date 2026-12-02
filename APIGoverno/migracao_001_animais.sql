DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'animais'
          AND column_name = 'tutor'
    ) AND NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'animais'
          AND column_name = 'tutor_id'
    ) THEN
        ALTER TABLE animais RENAME COLUMN tutor TO tutor_id;
    END IF;
END
$$;

ALTER TABLE animais ADD COLUMN IF NOT EXISTS nome_tutor VARCHAR;
ALTER TABLE animais ADD COLUMN IF NOT EXISTS nome_vet_rfid VARCHAR;
