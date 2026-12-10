CREATE TABLE experience_guide_rules (
  slug TEXT PRIMARY KEY,
  rules_json TEXT NOT NULL
);
ALTER TABLE partner_cases ADD COLUMN venue_language TEXT;
ALTER TABLE partner_cases ADD COLUMN interpreter_requested INTEGER;
ALTER TABLE partner_cases ADD COLUMN interpreter_language TEXT;
ALTER TABLE partner_cases ADD COLUMN guide_source TEXT;
ALTER TABLE partner_cases ADD COLUMN guide_fee TEXT;
