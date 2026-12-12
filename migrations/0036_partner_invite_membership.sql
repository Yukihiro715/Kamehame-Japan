ALTER TABLE partner_password_tokens ADD COLUMN membership_id TEXT REFERENCES memberships(id);
