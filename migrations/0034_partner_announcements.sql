CREATE TABLE partner_announcements (
  id TEXT PRIMARY KEY,
  site_id TEXT REFERENCES hotels(id),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  published_at TEXT NOT NULL,
  expires_at TEXT
);
CREATE INDEX partner_announcements_scope ON partner_announcements(site_id, published_at);

CREATE TABLE partner_announcement_reads (
  announcement_id TEXT NOT NULL REFERENCES partner_announcements(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id),
  PRIMARY KEY (announcement_id, user_id)
);
