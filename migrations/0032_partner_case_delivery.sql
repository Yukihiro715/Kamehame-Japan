CREATE TABLE case_message_reads (
  case_id TEXT NOT NULL REFERENCES partner_cases(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  last_message_rowid INTEGER NOT NULL,
  PRIMARY KEY (case_id, user_id)
);

CREATE TABLE case_ticket_deliveries (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES partner_cases(id),
  destination TEXT NOT NULL CHECK (destination IN ('guest','guide','handed_over')),
  recipient TEXT,
  status TEXT NOT NULL CHECK (status IN ('sending','sent','failed','blocked','unconfigured','handed_over')),
  updated_at TEXT NOT NULL,
  actor TEXT NOT NULL,
  CHECK ((destination = 'handed_over') = (recipient IS NULL))
);
CREATE INDEX case_ticket_deliveries_case_idx ON case_ticket_deliveries(case_id, updated_at);
CREATE UNIQUE INDEX case_ticket_email_once ON case_ticket_deliveries(case_id, recipient) WHERE recipient IS NOT NULL;
CREATE UNIQUE INDEX case_ticket_handover_once ON case_ticket_deliveries(case_id) WHERE destination = 'handed_over';
