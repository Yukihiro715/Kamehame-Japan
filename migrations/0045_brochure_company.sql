ALTER TABLE supplier_brochure_clicks ADD COLUMN company TEXT;
CREATE INDEX IF NOT EXISTS supplier_brochure_recent ON supplier_brochure_clicks(created_at DESC,reference DESC);
