ALTER TABLE case_quotes ADD COLUMN partner_remarks TEXT;
ALTER TABLE case_messages ADD COLUMN author_name TEXT;

UPDATE case_messages
SET author_name = (SELECT NULLIF(TRIM(u.name), '') FROM users u WHERE u.email = case_messages.author_email)
WHERE author_email IS NOT NULL AND author_kind IN ('ops','partner');
