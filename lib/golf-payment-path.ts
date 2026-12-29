import { storedBookingAcquisition, type GolfStop } from "./attribution";
import type { SqlDb } from "./referral/db";

type Session = {
  client_reference_id?: string | null;
  metadata?: { reservation_id?: string; request_id?: string; booking_reference?: string };
};
type Row = { request_id:string; experience_slug:string; marketing_attribution_json:string|null };
export type GolfPaymentPath = {
  entry_plan: GolfStop;
  paid_plan: Exclude<GolfStop,"compare">;
  golf_path: string;
  entry_channel: string;
  last_channel: string;
};

// Only categorical values go back to the receipt. UTM values, customer data,
// click IDs, full paths and internal join keys stay out of this response.
function channelCode(value:string) {
  if (value === "google / paid" || value === "google / cpc") return "google_paid";
  if (value === "meta / paid_social") return "meta_paid";
  if (value === "ChatGPT広告") return "chatgpt_paid";
  if (value === "ChatGPT検索・参照") return "chatgpt_referral";
  if (value === "partner_outreach / email") return "partner_email";
  if (value === "unknown / direct") return "unknown";
  return "other";
}

/** Only call with a live, paid session returned by Stripe. Reject ambiguous joins. */
export async function golfPaymentPath(db: SqlDb, session: Session): Promise<GolfPaymentPath | undefined> {
  const m = session.metadata;
  const key = (v?:string|null) => typeof v === "string" && /^[A-Za-z0-9_.:-]{1,160}$/.test(v) ? v : null;
  const client = key(session.client_reference_id), ref = key(m?.booking_reference);
  const request = key(m?.request_id)?.toLowerCase() ?? null, id = key(m?.reservation_id);
  if (!client && !request && !ref && !id) return;
  const args = [client?.toLowerCase() ?? null, request, client, ref];
  const rows = await db.all<Row>(
    `SELECT request_id, experience_slug, marketing_attribution_json FROM reservations
     WHERE id = ? OR request_id IN (?,?) OR external_ref IN (?,?)
     UNION ALL
     SELECT request_id, 'golf-bus' AS experience_slug, marketing_attribution_json FROM bus_tour_enquiries
     WHERE request_id IN (?,?) OR reference IN (?,?) LIMIT 2`, [id, ...args, ...args]);
  if (rows.length !== 1) return;
  const row = rows[0];
  const paid = row.experience_slug === "golf-bus" ? "bus" : row.experience_slug === "mt-fuji-golf-day" ? "custom" :
    row.experience_slug === "group-golf" ? "group" : undefined;
  const a = storedBookingAcquisition(row.marketing_attribution_json);
  const trail = a?.golfJourney;
  if (!paid || !a || !trail?.length || trail.at(-1) !== paid) return;
  return {entry_plan:trail[0],paid_plan:paid,golf_path:trail.join(">"),
    entry_channel:channelCode(a.firstChannel),last_channel:channelCode(a.lastChannel)};
}
