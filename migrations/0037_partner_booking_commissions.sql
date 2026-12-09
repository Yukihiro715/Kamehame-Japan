-- Partner-booked cases earn 5% on the amount collected by KAMEHAME.
ALTER TABLE commission_entries ADD COLUMN commission_gross_jpy INTEGER;
ALTER TABLE commission_adjustments ADD COLUMN delta_gross_jpy INTEGER;

UPDATE case_quotes SET lines_json = (
  SELECT json_group_array(json_set(value, '$.commissionable',
    json(CASE WHEN json_extract(value,'$.kind')='onsite' THEN 'false' ELSE 'true' END)))
  FROM json_each(case_quotes.lines_json)
) WHERE EXISTS (
  SELECT 1 FROM json_each(case_quotes.lines_json)
  WHERE json_extract(value,'$.commissionable') IS NOT (json_extract(value,'$.kind') <> 'onsite')
);
UPDATE reservation_lines SET commissionable = (kind <> 'onsite')
WHERE reservation_id IN (SELECT reservation_id FROM reservation_referrals WHERE basis='case' OR case_id IS NOT NULL);

CREATE TABLE case_fee_backfill_0037 AS
WITH amounts AS (
  SELECT e.id, e.commission_net_jpy AS old_net,
    e.commission_net_jpy + CAST(ROUND(e.commission_net_jpy * e.tax_rate_bp / 10000.0) AS INTEGER) AS old_gross,
    COALESCE(SUM(l.net_jpy),0) AS base_net,
    CASE WHEN f.status='removed' OR r.status IN ('cancelled','no_show') THEN 0 ELSE
      (COALESCE(SUM(MAX(0,l.gross_jpy-l.discount_jpy-l.refunded_gross_jpy)),0)+10)/20 END AS gross
  FROM commission_entries e
  JOIN reservation_referrals f ON f.reservation_id=e.reservation_id AND (f.basis='case' OR f.case_id IS NOT NULL)
  JOIN reservations r ON r.id=e.reservation_id
  LEFT JOIN reservation_lines l ON l.reservation_id=r.id AND l.kind <> 'onsite'
  GROUP BY e.id
)
SELECT *, (gross*10+5)/11 AS net FROM amounts;
CREATE UNIQUE INDEX case_fee_backfill_key_0037 ON case_fee_backfill_0037(id);

INSERT INTO commission_adjustments (id,entry_id,delta_net_jpy,delta_gross_jpy,reason,created_by,created_at)
SELECT 'case-fee-0037:'||e.id,e.id,b.net-b.old_net,b.gross-b.old_gross,'case_booking_rate','migration:0037',strftime('%Y-%m-%dT%H:%M:%fZ','now')
FROM commission_entries e JOIN case_fee_backfill_0037 b ON b.id=e.id
WHERE e.status IN ('confirmed','adjusted') AND (b.net<>b.old_net OR b.gross<>b.old_gross);

UPDATE commission_entries AS e SET
  base_net_jpy=b.base_net, commission_net_jpy=b.net, commission_gross_jpy=b.gross, rate_bp=500, tax_rate_bp=1000,
  status=CASE WHEN e.status='confirmed' AND (b.net<>b.old_net OR b.gross<>b.old_gross) THEN 'adjusted'
    WHEN e.status='pending' AND e.hold_reason='rate_missing' AND e.performed_on_jst IS NOT NULL AND e.settlement_profile_id IS NOT NULL THEN 'confirmed'
    ELSE e.status END,
  hold_reason=NULLIF(trim(replace(','||e.hold_reason||',',',rate_missing,',','),','),''),
  updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
FROM case_fee_backfill_0037 b WHERE b.id=e.id;
UPDATE reservation_referrals SET rate_bp=500, policy_id=NULL, policy_version=NULL, rate_setting_id=NULL,
  status=CASE WHEN status='rate_missing' THEN 'attributed' ELSE status END WHERE basis='case' OR case_id IS NOT NULL;
DROP TABLE case_fee_backfill_0037;
