import { d1Db, isD1Like, randomId } from "./referral/db";
import { recipientAllowed, PORTAL_MAIL_FROM, type PortalMailEnv } from "./portal/mail";
import { notifySlack } from "./slack";

interface Env extends PortalMailEnv {
  DB?: unknown;
  STRIPE_READ_KEY?: string;
  CONTACT_TO?: string;
  SLACK_WEBHOOK_URL?: string;
}
interface Receipt {
  reference: string;
  address: string;
  phone: string | null;
  lang: string;
  attempts: number;
  corrected: number;
}
const now = () => Math.floor(Date.now() / 1000);
const escapeSlack = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
async function digest(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}

// Called after acceptance. Recovery failures must never ask the guest to
// resubmit an enquiry or trigger the contact handler's fallback sender.
export async function issueReceipt(env: Env, reference: string, email: string, lang: string, phone?: string, sent = true) {
  if (!sent) await notifySlack(env.SLACK_WEBHOOK_URL, {
    text: escapeSlack(`受付メール未送信・要対応 ${reference} / ${email} / 電話・WhatsApp: ${phone || "登録なし"}`),
  });
  if (!isD1Like(env.DB) || !env.RESEND_API_KEY) return;
  try {
    const token = randomId();
    const db = d1Db(env.DB);
    await db.batch([
      { sql: "DELETE FROM email_receipts WHERE created < ?", params: [now() - 7 * 86400] },
      { sql: "DELETE FROM email_failure_alerts WHERE created < ?", params: [now() - 7 * 86400] },
      { sql: "INSERT INTO email_receipts (digest, reference, address, phone, lang, created) VALUES (?, ?, ?, ?, ?, ?)",
        params: [await digest(token), reference, email.trim().toLowerCase(), phone || null, lang, now()] },
    ]);
    return token;
  } catch {
    console.error("Email receipt unavailable");
  }
}

const acknowledgement: Record<string, string> = {
  en: "We received your request. We’ll contact you separately to confirm your booking.",
  ko: "문의가 접수되었습니다. 예약 확정에 관해서는 별도로 연락드리겠습니다.",
  ja: "お申し込みを受け付けました。予約確定については別途ご連絡します。",
  es: "Hemos recibido tu solicitud. Te contactaremos por separado para confirmar la reserva.",
  fr: "Nous avons reçu votre demande. Nous vous contacterons séparément pour confirmer votre réservation.",
  "zh-tw": "我們已收到您的申請，將另行通知預訂結果。",
};
const reply = (status: number) => Response.json({ ok: status === 200 }, { status, headers: { "cache-control": "no-store" } });

export async function recoverEmail(request: Request, env: Env) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return reply(403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415);
  if (!isD1Like(env.DB) || !env.RESEND_API_KEY) return reply(503);
  const input = await request.json().catch(() => null) as { token?: string; email?: string; session?: string } | null;
  if (typeof input?.token !== "string" || !/^[\w-]{22}$/.test(input.token)) return reply(400);
  const db = d1Db(env.DB);
  const key = await digest(input.token);
  const row = await db.first<Receipt>("SELECT * FROM email_receipts WHERE digest = ? AND created > ?", [key, now() - 1800]);
  if (!row) return reply(410);
  if (row.reference.startsWith("KJ-E-")) {
    // For existing prepaid products, only a matching paid return permits a receipt.
    if (!env.STRIPE_READ_KEY || typeof input.session !== "string" || !/^cs_live_[a-zA-Z0-9]{10,200}$/.test(input.session)) return reply(403);
    const check = await fetch("https://api.stripe.com/v1/checkout/sessions/" + input.session, {
      headers: { authorization: "Bearer " + env.STRIPE_READ_KEY }, signal: AbortSignal.timeout(8000),
    });
    if (!check.ok) return reply(503);
    const session = await check.json() as { client_reference_id: string; payment_status: string };
    if (session.client_reference_id !== row.reference || session.payment_status !== "paid") return reply(403);
  }
  const address = typeof input.email === "string" ? input.email.trim().toLowerCase() : row.address;
  if (address.length > 200 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(address)) return reply(400);
  const change = address !== row.address;
  if (change && row.corrected) return reply(409);
  if (!recipientAllowed(env, address)) return reply(403);
  const staff = env.CONTACT_TO;
  if (change && (!staff || !recipientAllowed(env, staff))) return reply(503);

  // Claim the attempt before contacting Resend, even for simultaneous clicks.
  const claim = await db.run(
    `UPDATE email_receipts SET attempts = attempts + 1, retry_after = ?
     WHERE digest = ? AND attempts = ? AND attempts < 3 AND retry_after <= ? AND address = ?`,
    [now() + 60, key, row.attempts, now(), row.address]);
  if (!claim.changes) return reply(row.attempts >= 3 ? 410 : 429);

  // Fixed copy only. Never forward the original message, guest details or links.
  const note = `${row.reference} / ${row.address} → ${address}\n台帳・送信予約・提携先の連絡先を確認してください。新規申込ではありません。`;
  const messages = [{
    from: PORTAL_MAIL_FROM, to: [address], subject: "KAMEHAME JAPAN · " + row.reference,
    text: (acknowledgement[row.lang] || acknowledgement.en) + "\n\n" + row.reference + "\nhello@kamehame-japan.com",
    tags: [{ name: "kind", value: "receipt_copy" }, { name: "receipt", value: row.reference }],
  }];
  if (change && staff) messages.push({
    from: PORTAL_MAIL_FROM, to: [staff], subject: "[連絡先変更] " + row.reference,
    text: note, tags: [{ name: "kind", value: "address_change" }],
  });
  const res = await fetch("https://api.resend.com/emails/batch", {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json",
      "Idempotency-Key": "receipt-" + key + "-" + row.attempts },
    body: JSON.stringify(messages),
  }).catch(() => null);
  if (!res?.ok) {
    await notifySlack(env.SLACK_WEBHOOK_URL, { text: escapeSlack(`受付メール再送要確認 ${row.reference} / ${address} / 電話・WhatsApp: ${row.phone || "登録なし"}`) });
    return reply(502);
  }
  if (change) {
    await db.batch([
      { sql: "UPDATE email_receipts SET address = ?, corrected = 1 WHERE digest = ?", params: [address, key] },
      { sql: "UPDATE bus_tour_enquiries SET email = ?, updated_at = ? WHERE reference = ? AND lower(email) = ? AND status IN ('received','handed_over')",
        params: [address, new Date().toISOString(), row.reference, row.address] },
    ]);
    await notifySlack(env.SLACK_WEBHOOK_URL, { text: escapeSlack("連絡先変更 " + note) });
  }
  return reply(200);
}

interface DeliveryEvent {
  type: string;
  data: { subject?: string; email_id?: string; to?: string[]; tags?: Record<string, string> };
}

// Only invoked after the existing Svix signature and timestamp checks.
export async function alertDeliveryFailure(env: Env, event: DeliveryEvent) {
  if (!["email.bounced", "email.failed", "email.suppressed"].includes(event.type)) return;
  const { email_id: id, tags, to } = event.data;
  if (!id || !Array.isArray(to) || to.length !== 1 || !env.SLACK_WEBHOOK_URL?.startsWith("https://hooks.slack.com/") || !isD1Like(env.DB)) return;
  const db = d1Db(env.DB);
  const email = to[0].trim().toLowerCase();
  // Existing Apps Script receipts use a reference suffix rather than Resend tags.
  const experience = event.data.subject?.match(/\| (KJ-E-[0-9a-f]{32})$/i)?.[1];
  const booking = tags?.receipt || tags?.booking || experience;
  if (!booking && !["ack", "receipt_copy", "bus_guest", "follow-up"].includes(tags?.kind ?? "")) return;
  const row = await db.first<Receipt>(
    "SELECT * FROM email_receipts WHERE address = ? AND (? IS NULL OR reference = ?) AND created >= ? ORDER BY created DESC LIMIT 1",
    [email, booking ?? null, booking ?? null, now() - 7 * 86400]);
  const claimed = await db.run("INSERT OR IGNORE INTO email_failure_alerts VALUES (?, ?)", [id, now()]);
  if (!claimed.changes) return;
  const ref = booking || (row ? "直近受付 " + row.reference : id);
  const phone = row && (!booking || row.reference === booking) ? row.phone : undefined;
  const text = `メール不達・要対応 (${event.type}) ${ref} / ${email} / 電話・WhatsApp: ${phone || "要確認"} / Resend ${id}`;
  try {
    const res = await fetch(env.SLACK_WEBHOOK_URL, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: escapeSlack(text) }), signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw Error("Slack notification failed");
  } catch (error) {
    await db.run("DELETE FROM email_failure_alerts WHERE mail_id = ?", [id]);
    throw error;
  }
}
