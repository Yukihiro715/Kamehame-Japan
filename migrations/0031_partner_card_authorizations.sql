CREATE TABLE partner_cards (
  site_id TEXT PRIMARY KEY REFERENCES hotels(id),
  stripe_customer_id TEXT UNIQUE,
  stripe_payment_method_id TEXT,
  setup_nonce TEXT
);

CREATE TABLE partner_card_authorizations (
  quote_id TEXT PRIMARY KEY REFERENCES case_quotes(id),
  reservation_id TEXT NOT NULL REFERENCES reservations(id),
  customer_id TEXT,
  payment_method_id TEXT,
  intent_id TEXT UNIQUE,
  status TEXT NOT NULL,
  capture_before TEXT,
  confirm_note TEXT,
  confirm_by TEXT,
  created_at TEXT NOT NULL
);
