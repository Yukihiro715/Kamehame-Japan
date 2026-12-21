CREATE TABLE IF NOT EXISTS supplier_brochure_clicks (
  reference TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  first_clicked_at INTEGER,
  last_clicked_at INTEGER,
  clicks INTEGER NOT NULL DEFAULT 0
);
