CREATE TABLE host_page_views (
 slug TEXT NOT NULL, day TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(slug,day)
);
CREATE TABLE host_page_tracking (
 slug TEXT PRIMARY KEY, since TEXT NOT NULL
);
