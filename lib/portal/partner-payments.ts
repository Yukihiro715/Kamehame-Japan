import Stripe from "stripe";
import { jstDate, nowIso, randomId, type SqlDb } from "@/lib/referral/db";
import { applyPayment } from "@/lib/referral/reservations";
import { confirmationMessage, type CaseRow, type QuoteRow } from "./cases";
import { ApiError, bad, str } from "./util";

export interface PartnerPaymentEnv {
  KH_ENV?: string;
  STRIPE_PARTNER_KEY?: string;
  STRIPE_PARTNER_PUBLISHABLE_KEY?: string;
  STRIPE_PARTNER_WEBHOOK_SECRET?: string;
}
interface Card { stripe_customer_id: string | null; stripe_payment_method_id: string | null; setup_nonce: string | null }
interface Authorization {
  quote_id: string; reservation_id: string; customer_id: string | null; payment_method_id: string | null;
  intent_id: string | null; status: string; capture_before: string | null; confirm_note: string | null; confirm_by: string | null; created_at: string;
}

export function partnerPaymentsEnabled(env: PartnerPaymentEnv) {
  const mode = env.KH_ENV === "staging" ? "test" : "live";
  return !!(env.STRIPE_PARTNER_KEY?.startsWith(`rk_${mode}_`) &&
    env.STRIPE_PARTNER_PUBLISHABLE_KEY?.startsWith(`pk_${mode}_`) && env.STRIPE_PARTNER_WEBHOOK_SECRET);
}

function client(env: PartnerPaymentEnv) {
  if (!partnerPaymentsEnabled(env)) throw new ApiError(503, "partner_payment_unavailable");
  return new Stripe(env.STRIPE_PARTNER_KEY!, {
    httpClient: Stripe.createFetchHttpClient(), timeout: 12000, maxNetworkRetries: 1,
  });
}

const integrationIdentifier = "partner-card-setup-khpaovst";
const cardFor = (db: SqlDb, site: string) => db.first<Card>("SELECT stripe_customer_id, stripe_payment_method_id, setup_nonce FROM partner_cards WHERE site_id = ?", [site]);
const authorizationFor = (db: SqlDb, quote: string) => db.first<Authorization>("SELECT * FROM partner_card_authorizations WHERE quote_id = ?", [quote]);

export async function partnerCardStatus(db: SqlDb, env: PartnerPaymentEnv, site: string) {
  const enabled = partnerPaymentsEnabled(env);
  const card = enabled ? await cardFor(db, site) : null;
  return { enabled, registered: !!card?.stripe_payment_method_id, pending: !!card?.setup_nonce };
}

export async function startPartnerCardSetup(db: SqlDb, env: PartnerPaymentEnv, site: string, origin: string) {
  const stripe = client(env);
  await db.run("INSERT INTO partner_cards (site_id) VALUES (?) ON CONFLICT DO NOTHING", [site]);
  let customer = (await cardFor(db, site))?.stripe_customer_id;
  if (!customer) {
    const created = await stripe.customers.create({ metadata: { partner_site_id: site } }, { idempotencyKey: `partner-customer-${site}` });
    await db.run("UPDATE partner_cards SET stripe_customer_id = ? WHERE site_id = ? AND stripe_customer_id IS NULL", [created.id, site]);
    customer = (await cardFor(db, site))?.stripe_customer_id;
  }
  if (!customer) throw new ApiError(503, "partner_payment_unavailable");
  const nonce = randomId();
  await db.run("UPDATE partner_cards SET setup_nonce = ? WHERE site_id = ?", [nonce, site]);
  const session = await stripe.checkout.sessions.create({
    mode: "setup", customer, currency: "jpy", allowed_payment_method_types: ["card"],
    success_url: `${origin}/partner/account/?card=returned`,
    cancel_url: `${origin}/partner/account/`,
    integration_identifier: integrationIdentifier,
    metadata: { booking_flow: "partner_card_setup", partner_site_id: site, setup_nonce: nonce },
  }, { idempotencyKey: `partner-card-${nonce}` });
  if (!session.url) throw new ApiError(503, "partner_payment_unavailable");
  return { url: session.url };
}

export function usesPartnerAuthorization(env: PartnerPaymentEnv, c: CaseRow, q: QuoteRow) {
  return !!c.agency_pays && q.payment_mode === "stripe" && !q.stripe_session_id && partnerPaymentsEnabled(env);
}

function checkIntent(intent: Stripe.PaymentIntent, row: Authorization, quote: QuoteRow) {
  if (intent.metadata.quote_id !== row.quote_id || intent.customer !== row.customer_id ||
    intent.amount !== quote.total_jpy || intent.currency !== "jpy" || intent.capture_method !== (quote.pay_on_agreement ? "automatic" : "manual")) {
    throw bad("partner_payment_mismatch");
  }
}

async function ensureIntent(db: SqlDb, stripe: Stripe, row: Authorization, quote: QuoteRow) {
  if (row.intent_id) return stripe.paymentIntents.retrieve(row.intent_id, { expand: ["latest_charge"] });
  if (!row.customer_id || !row.payment_method_id || Date.now() - Date.parse(row.created_at) >= 23 * 3600000) {
    throw bad("partner_authorization_closed");
  }
  const intent = await stripe.paymentIntents.create({
    amount: quote.total_jpy, currency: "jpy", capture_method: quote.pay_on_agreement ? "automatic" : "manual", customer: row.customer_id,
    payment_method: row.payment_method_id, allowed_payment_method_types: ["card"],
    metadata: { booking_flow: "partner_card_booking", quote_id: quote.id },
  }, { idempotencyKey: `partner-authorization-${quote.id}` });
  checkIntent(intent, row, quote);
  await db.run("UPDATE partner_card_authorizations SET intent_id = ? WHERE quote_id = ? AND intent_id IS NULL", [intent.id, quote.id]);
  return intent;
}

function deadlineOf(intent: Stripe.PaymentIntent) {
  const charge = typeof intent.latest_charge === "object" ? intent.latest_charge : null;
  const deadline = charge?.payment_method_details?.card?.capture_before;
  return deadline ? new Date(deadline * 1000).toISOString() : null;
}

async function syncIntent(db: SqlDb, intent: Stripe.PaymentIntent, row: Authorization, q: QuoteRow) {
  checkIntent(intent, row, q);
  const deadline = deadlineOf(intent);
  if (intent.status === "succeeded") {
    if (intent.amount_received !== q.total_jpy || intent.payment_method !== row.payment_method_id) throw bad("partner_payment_mismatch");
    if (row.status === "succeeded") return null;
    const at = nowIso();
    await applyPayment(db, row.reservation_id, {
      eventId: `partner-capture:${intent.id}`, paymentIntent: intent.id, amountTotal: intent.amount_received,
      amountSubtotal: q.total_jpy, paymentStatus: "paid", livemode: intent.livemode, occurredAt: at,
    });
    if (q.pay_on_agreement) {
      await db.batch([
        { sql: "UPDATE case_quotes SET status='paid', paid_at=COALESCE(paid_at,?) WHERE id=? AND status='shared'", params: [at, q.id] },
        { sql: "UPDATE partner_cases SET status='paid', updated_at=? WHERE id=? AND status NOT IN ('paid','confirmed','performed','cancelled','unavailable')", params: [at, q.case_id] },
        { sql: `INSERT INTO case_messages(id,case_id,visibility,author_kind,body,created_at)
                VALUES (?,?,'partner','system',?,?) ON CONFLICT(id) DO NOTHING`,
          params: ["quote-payment:" + q.id, q.case_id, `税込 ¥${q.total_jpy.toLocaleString("ja-JP")} の決済が完了しました。体験先の手配確定待ちです。`, at] },
      ]);
    } else {
      await db.batch([
        { sql: "UPDATE case_quotes SET status = 'paid', paid_at = COALESCE(paid_at, ?) WHERE id = ? AND status = 'shared'", params: [at, q.id] },
        { sql: "UPDATE reservations SET status = 'confirmed', updated_at = ? WHERE id = ? AND status IN ('provisional','arranging')", params: [at, row.reservation_id] },
        { sql: "UPDATE partner_cases SET status = 'confirmed', status_reason = (SELECT confirm_note FROM partner_card_authorizations WHERE quote_id=?), updated_at = ? WHERE id = ? AND status NOT IN ('confirmed','performed','cancelled','unavailable')", params: [q.id, at, q.case_id] },
        confirmationMessage(q.case_id, at, q.total_jpy),
        { sql: `INSERT INTO audit_logs (id,at,actor,action,target_type,target_id,reason,after_json)
            SELECT ?,?,COALESCE(confirm_by,'stripe'),'case.confirm','case',?,confirm_note,?
            FROM partner_card_authorizations WHERE quote_id=? ON CONFLICT DO NOTHING`,
          params: [`capture:${intent.id}`, at, q.case_id, JSON.stringify({ reservation: row.reservation_id, quote: q.id, amount: q.total_jpy }), q.id] },
      ]);
    }
    // A webhook and the confirm request may both reconcile the same capture.
    const update = await db.run("UPDATE partner_card_authorizations SET status = 'succeeded' WHERE quote_id = ? AND status != 'succeeded'", [q.id]);
    return update.changes ? {
      caseId: q.case_id,
      event: q.pay_on_agreement ? { kind: "paid" as const, totalJpy: q.total_jpy } : { kind: "confirmed" as const },
    } : null;
  }
  await db.run(`UPDATE partner_card_authorizations
    SET status = ?, capture_before = COALESCE(?, capture_before)
    WHERE quote_id = ? AND status NOT IN ('succeeded','canceled','closed')`, [intent.status, deadline, q.id]);
  return null;
}

export async function openPartnerAuthorization(db: SqlDb, env: PartnerPaymentEnv, c: CaseRow, q: QuoteRow) {
  if (!usesPartnerAuthorization(env, c, q) || !c.reservation_id || q.total_jpy <= 0 ||
    ["cancelled", "unavailable", "confirmed", "paid", "performed"].includes(c.status) ||
    q.status !== "shared" || (q.valid_until && q.valid_until < jstDate())) throw bad("not_payable");
  const stripe = client(env);
  const card = await cardFor(db, c.site_id);
  if (!card?.stripe_customer_id || !card.stripe_payment_method_id) throw bad("partner_card_required");
  await db.run(`INSERT INTO partner_card_authorizations (quote_id,reservation_id,customer_id,payment_method_id,status,created_at)
    SELECT q.id,c.reservation_id,?,?,'creating',? FROM case_quotes q JOIN partner_cases c ON c.id=q.case_id
    WHERE q.id=? AND q.status='shared' AND q.stripe_session_id IS NULL
      AND EXISTS (SELECT 1 FROM reservations r WHERE r.id=c.reservation_id AND r.payment_status='unpaid'
        AND r.status IN ('provisional','arranging') AND r.external_ref=?)
      AND c.status NOT IN ('cancelled','unavailable','confirmed','paid','performed')
    ON CONFLICT DO NOTHING`, [card.stripe_customer_id, card.stripe_payment_method_id, nowIso(), q.id, `KJ-C-${q.id}`]);
  const row = await authorizationFor(db, q.id);
  if (!row || ["canceled", "closed"].includes(row.status)) throw bad("partner_authorization_closed");
  let intent = await ensureIntent(db, stripe, row, q);
  if (intent.status === "requires_payment_method") {
    if (row.payment_method_id !== card.stripe_payment_method_id) {
      // This intent is tied to the card originally shown to the partner.
      throw bad("partner_authorization_new_quote");
    }
    intent = await stripe.paymentIntents.update(intent.id, { payment_method: card.stripe_payment_method_id });
  }
  // The refresh endpoint or webhook records the successful payment and sends its notification.
  if (intent.status !== "succeeded") await syncIntent(db, intent, row, q);
  if (intent.status === "canceled") throw bad("partner_authorization_closed");
  if (!["requires_confirmation", "requires_action"].includes(intent.status)) return { status: intent.status };
  return { status: intent.status, clientSecret: intent.client_secret, publishableKey: env.STRIPE_PARTNER_PUBLISHABLE_KEY };
}

export async function refreshPartnerAuthorization(db: SqlDb, env: PartnerPaymentEnv, q: QuoteRow) {
  const row = await authorizationFor(db, q.id);
  if (!row?.intent_id || row.status === "succeeded") return null;
  const intent = await client(env).paymentIntents.retrieve(row.intent_id, { expand: ["latest_charge"] });
  return syncIntent(db, intent, row, q);
}

export async function capturePartnerAuthorization(db: SqlDb, env: PartnerPaymentEnv, q: QuoteRow, note: unknown, by = "ops") {
  if (q.pay_on_agreement) throw bad("partner_payment_required", "代理店のお支払いをお待ちください");
  const row = await authorizationFor(db, q.id);
  if (!row?.intent_id) throw bad("partner_authorization_required", "パートナーのカード与信が必要です");
  const stripe = client(env);
  let intent = await stripe.paymentIntents.retrieve(row.intent_id, { expand: ["latest_charge"] });
  checkIntent(intent, row, q);
  const deadline = deadlineOf(intent);
  if (intent.status !== "succeeded") {
    if (q.status !== "shared" || (q.valid_until && q.valid_until < jstDate()) || intent.status !== "requires_capture" || intent.amount_capturable !== q.total_jpy ||
      intent.payment_method !== row.payment_method_id || !deadline || Date.parse(deadline) <= Date.now()) {
      await syncIntent(db, intent, row, q);
      throw bad("partner_authorization_required", "有効なカード与信がありません。期限を過ぎた場合は見積もりを再発行してください");
    }
    const reservation = await db.first(`SELECT 1 FROM reservations r JOIN partner_cases c ON c.reservation_id=r.id
      JOIN case_quotes q ON q.case_id=c.id WHERE r.id=? AND r.payment_status='unpaid'
      AND r.external_ref=? AND r.status IN ('provisional','arranging') AND q.id=? AND q.status='shared'
      AND c.status NOT IN ('cancelled','unavailable','paid','confirmed','performed')`, [row.reservation_id, `KJ-C-${q.id}`, q.id]);
    if (!reservation) throw bad("partner_payment_mismatch");
    await db.run(`UPDATE partner_card_authorizations SET confirm_note = ?, confirm_by = ?
      WHERE quote_id = ? AND confirm_by IS NULL AND status NOT IN ('succeeded','canceled','closed')`, [str(note, 500) || null, by, q.id]);
    intent = await stripe.paymentIntents.capture(intent.id, { amount_to_capture: q.total_jpy }, { idempotencyKey: `partner-capture-${q.id}` });
  }
  if (intent.status !== "succeeded") throw bad("partner_capture_pending", "Stripeで売上確定を処理中です");
  return syncIntent(db, intent, row, q);
}

/** Close the Stripe authorization before anything can replace or cancel its quote. */
export async function closePartnerAuthorization(db: SqlDb, env: PartnerPaymentEnv, c: CaseRow, q: QuoteRow) {
  if (!c.agency_pays || !c.reservation_id || q.payment_mode !== "stripe" || q.stripe_session_id) return;
  const existing = await authorizationFor(db, q.id);
  if (!existing && !partnerPaymentsEnabled(env)) return;
  await db.run(`INSERT INTO partner_card_authorizations (quote_id,reservation_id,status,created_at)
    VALUES (?,?,'closed',?) ON CONFLICT DO NOTHING`, [q.id, c.reservation_id, nowIso()]);
  const row = await authorizationFor(db, q.id);
  if (!row || ["closed", "canceled"].includes(row.status)) return;
  if (row.status === "succeeded") throw bad("already_paid");
  if (!row.intent_id && Date.now() - Date.parse(row.created_at) >= 23 * 3600000) {
    const closed = await db.run("UPDATE partner_card_authorizations SET status='closed' WHERE quote_id=? AND intent_id IS NULL", [q.id]);
    if (closed.changes) return;
    return closePartnerAuthorization(db, env, c, q);
  }
  const stripe = client(env);
  let intent = await ensureIntent(db, stripe, row, q);
  if (intent.status !== "canceled" && intent.status !== "succeeded") {
    try { intent = await stripe.paymentIntents.cancel(intent.id, {}, { idempotencyKey: `partner-cancel-${q.id}` }); }
    catch { intent = await stripe.paymentIntents.retrieve(intent.id, { expand: ["latest_charge"] }); }
  }
  if (intent.status !== "canceled") throw bad(intent.status === "succeeded" ? "already_paid" : "partner_payment_pending");
  await syncIntent(db, intent, row, q);
}

export async function handlePartnerStripeEvent(db: SqlDb, env: PartnerPaymentEnv, event: Stripe.Event) {
  const live = env.KH_ENV !== "staging";
  if (event.livemode !== live) return null;
  if (event.type === "checkout.session.completed" && event.data.object.metadata?.booking_flow === "partner_card_setup") {
    const session = event.data.object;
    const site = session.metadata!.partner_site_id, nonce = session.metadata!.setup_nonce;
    if (session.mode !== "setup" || typeof session.setup_intent !== "string" || typeof session.customer !== "string" || !site || !nonce) return null;
    const setup = await client(env).setupIntents.retrieve(session.setup_intent, { expand: ["payment_method"] });
    const method = setup.payment_method;
    if (setup.status === "succeeded" && setup.customer === session.customer && typeof method === "object" && method?.type === "card") {
      await db.run(`UPDATE partner_cards SET stripe_payment_method_id = ?, setup_nonce = NULL
        WHERE site_id = ? AND stripe_customer_id = ? AND setup_nonce = ?`, [method.id, site, session.customer, nonce]);
    }
  }
  if (event.type === "payment_intent.amount_capturable_updated" || event.type === "payment_intent.succeeded" ||
      event.type === "payment_intent.payment_failed" || event.type === "payment_intent.canceled") {
    const { id, metadata } = event.data.object;
    if (metadata.booking_flow !== "partner_card_booking") return null;
    const row = await authorizationFor(db, metadata.quote_id);
    if (row?.intent_id !== id) return null;
    const quote = await db.first<QuoteRow>("SELECT * FROM case_quotes WHERE id = ?", [row.quote_id]);
    if (quote) return refreshPartnerAuthorization(db, env, quote);
  }
  return null;
}
