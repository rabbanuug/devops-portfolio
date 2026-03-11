DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'unique_experience_entry') THEN
        -- Cleanup existing duplicates before adding constraint
        DELETE FROM experience a USING experience b
        WHERE a.id < b.id 
          AND a.company = b.company 
          AND a.role = b.role 
          AND a.period = b.period;

        ALTER TABLE experience ADD CONSTRAINT unique_experience_entry UNIQUE (company, role, period);
    END IF;
END $$;
