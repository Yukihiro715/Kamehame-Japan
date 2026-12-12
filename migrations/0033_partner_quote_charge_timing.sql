-- Shared quotes keep their original consent and capture terms.
ALTER TABLE case_quotes ADD COLUMN pay_on_agreement INTEGER NOT NULL DEFAULT 0 CHECK (pay_on_agreement IN (0,1));
