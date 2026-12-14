-- Short-lived capability for a single request. Never store the browser secret.
CREATE TABLE email_receipts (
  digest TEXT PRIMARY KEY,
  reference TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT,
  lang TEXT NOT NULL,
  created INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  retry_after INTEGER NOT NULL DEFAULT 0,
  corrected INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX receipt_address ON email_receipts(address, created);
CREATE INDEX receipt_cleanup ON email_receipts(created);
CREATE TABLE email_failure_alerts (
  mail_id TEXT PRIMARY KEY,
  created INTEGER NOT NULL
);
CREATE INDEX alert_cleanup ON email_failure_alerts(created);
