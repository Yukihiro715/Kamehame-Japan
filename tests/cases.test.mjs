// The booking relay (lib/portal/cases.ts): a partner's case, the quote, the
// customer's page, the payment and the attribution fixed by the case.
// T-N03 attribution without a cookie, on any device; T-N04 no double counting
// on duplicate events; T-N05 paid ≠ confirmed; T-N06 an old version cannot be
// paid; T-N07 nothing internal on the customer page; T-N08 other partners'
// cases are invisible.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import test, { after, before, mock } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { openTestDb } from "./helpers/sqlite-db.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root, resolve: { alias: { "@": root } }, server: { middlewareMode: true, hmr: false }, logLevel: "silent" });
after(() => vite.close());
const C = await vite.ssrLoadModule("/lib/portal/cases.ts");
const { handlePortalApi } = await vite.ssrLoadModule("/lib/portal/api.ts");
const { receiveWebhook } = await vite.ssrLoadModule("/lib/payment-webhooks.ts");

const T = Date.parse("2026-11-06T03:00:00Z");
const iso = (t) => new Date(t).toISOString();
// Keep API timestamps and expiring fixtures independent of the day CI runs.
before(() => mock.timers.enable({ apis: ["Date"], now: new Date("2026-11-06T03:00:00Z") }));
after(() => mock.timers.reset());

const ORIGIN = "https://staging.example";
const SECRET = "whsec_test_secret";

async function seed(db, type="guide") {
  const at = iso(T);
  const user = (id, email, name) => ({ sql: `INSERT INTO users (id, email, name, status, created_at) VALUES (?, ?, ?, 'active', ?)`, params: [id, email, name, at] });
  const member = (id, user, role, scope) => ({ sql: `INSERT INTO memberships (id, user_id, role, scope_type, scope_id, created_at) VALUES (?, ?, ?, ?, ?, ?)`, params: [id, user, role, scope ? "hotel" : "ops", scope, at] });
  await db.batch([
    user("u-ops", "ops@example.com", "Ops"), member("m-ops", "u-ops", "ops_booking", null),
    user("u-fin", "fin@example.com", "Fin"), member("m-fin", "u-fin", "ops_finance", null),
    { sql: `INSERT INTO partner_legal_entities (id, name, partner_type, contact_email, created_at, updated_at) VALUES ('le1', 'Example Travel', ?, 'office@agency.example', ?, ?)`, params: [type, at, at] },
    { sql: `INSERT INTO hotels (id, legal_entity_id, public_id, name, site_kind, features_json, created_at, updated_at) VALUES ('sA', 'le1', 'HP-0001', 'Agency Tokyo', 'branch', '{"refer":true,"cases":true,"settlement":true,"members":false}', ?, ?)`, params: [at, at] },
    { sql: `INSERT INTO settlement_profiles (id, legal_entity_id, name, payee_name, min_payout_jpy, fee_borne_by, valid_from, created_at, updated_at) VALUES ('spA', 'le1', 'A payout', 'EXAMPLE TRAVEL', 3000, 'hotel', '2026-01-01', ?, ?)`, params: [at, at] },
    { sql: `INSERT INTO settlement_profile_hotels (profile_id, hotel_id, valid_from) VALUES ('spA', 'sA', '2026-01-01')` },
    { sql: `INSERT INTO partner_legal_entities (id, name, partner_type, created_at, updated_at) VALUES ('le2', 'Other Hotel', 'hotel', ?, ?)`, params: [at, at] },
    { sql: `INSERT INTO hotels (id, legal_entity_id, public_id, name, features_json, created_at, updated_at) VALUES ('sB', 'le2', 'HP-0002', 'Other Hotel', '{"refer":true,"cases":true,"settlement":true,"members":false}', ?, ?)`, params: [at, at] },
    { sql: `INSERT INTO hotels (id, legal_entity_id, public_id, name, created_at, updated_at) VALUES ('sC', 'le2', 'HP-0003', 'No Relay Hotel', ?, ?)`, params: [at, at] },
    user("u-agent", "agent@agency.example", "Agent"), member("m-agent", "u-agent", "partner_agent", "sA"),
    user("u-agent2", "agent2@agency.example", "Agent Two"), member("m-agent2", "u-agent2", "partner_agent", "sA"),
    user("u-mgr", "manager@agency.example", "Manager"), member("m-mgr", "u-mgr", "partner_manager", "sA"),
    user("u-viewer", "viewer@agency.example", "Viewer"), member("m-viewer", "u-viewer", "hotel_viewer", "sA"),
    user("u-other", "agent@other.example", "Other"), member("m-other", "u-other", "partner_manager", "sB"),
    user("u-norelay", "agent@norelay.example", "NoRelay"), member("m-norelay", "u-norelay", "partner_agent", "sC"),
    { sql: `INSERT INTO experience_referral_policies (id, experience_slug, rate_bp, tax_rate_bp, price_basis, referral_enabled, valid_from, version, created_by, created_at) VALUES ('pol1', 'kanji-name-calligraphy', 1000, 1000, 'tax_inclusive', 1, '2026-01-01T00:00:00Z', 1, 'seed', ?)`, params: [at] },
    { sql: `INSERT INTO experience_referral_policies (id, experience_slug, rate_bp, tax_rate_bp, price_basis, referral_enabled, valid_from, version, created_by, created_at) VALUES ('pol2', 'golf-bus', 500, 1000, 'tax_inclusive', 1, '2026-01-01T00:00:00Z', 1, 'seed', ?)`, params: [at] },
  ]);
}
function client(db, jar = new Map(), mails = [], stripe = []) {
  const env = { DB: db.d1, KH_ENV: "staging", RESEND_API_KEY: "re_test", NOTIFY_ALLOWLIST: "@agency.example,@example.com,@customer.example", CONTACT_TO: "team@example.com", STRIPE_CHECKOUT_KEY: "rk_test_x", STRIPE_WEBHOOK_SECRET: SECRET };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    if (u.startsWith("https://api.resend.com/")) { mails.push(JSON.parse(init.body)); return Response.json({ id: "m" }); }
    if (u.startsWith("https://api.stripe.com/v1/checkout/sessions")) {
      if (u.endsWith("/expire")) { stripe.push({ expire: u.split("/").at(-2) }); return Response.json({ id: u.split("/").at(-2), status: "expired" }); }
      const p = new URLSearchParams(String(init.body));
      let total = 0; for (let i = 0; i < 20; i++) { const a = p.get(`line_items[${i}][price_data][unit_amount]`); if (a === null) break; total += Number(a) * Number(p.get(`line_items[${i}][quantity]`)); }
      const id = `cs_test_${stripe.length + 1}`;
      stripe.push({ create: id, params: Object.fromEntries(p), idem: init.headers["Idempotency-Key"] });
      return Response.json({ id, url: `https://checkout.stripe.com/c/pay/${id}`, status: "open", livemode: false, amount_total: total, currency: "jpy" });
    }
    return realFetch(url, init);
  };
  return { db,
    env, mails, stripe, restore: () => { globalThis.fetch = realFetch; },
    async call(method, path, body, raw) {
      const headers = new Headers();
      if (method !== "GET") { headers.set("content-type", raw ? raw.type : "application/json"); headers.set("origin", ORIGIN); headers.set("x-kh-portal", "1"); if (raw) headers.set("content-length", String(raw.body.length)); }
      if (jar.size) headers.set("cookie", [...jar].map(([k, v]) => `${k}=${v}`).join("; "));
      const res = await handlePortalApi(new Request(`${ORIGIN}/api/portal/${path}`, { method, headers, body: raw ? raw.body : body === undefined ? undefined : JSON.stringify(body) }), env, path.split("?")[0].split("/"));
      for (const sc of res.headers.getSetCookie?.() ?? []) { const [kv] = sc.split(";"); const [k, v] = kv.split("="); if (v) jar.set(k, v); else jar.delete(k); }
      const type = res.headers.get("content-type") ?? "";
      return { status: res.status, body: type.includes("json") ? await res.json() : await res.text() };
    },
  };
}
async function signIn(c, email, kind) {
  const { passwordHash } = await vite.ssrLoadModule("/lib/portal/password-auth.ts");
  const password = "fixture-password-123", salt = "test-only-salt";
  // Both portal kinds now require passwords; retired OTP endpoints return 410.
  // Seed a test credential, then exercise the real login/session boundary.
  const table = kind === "ops" ? "ops_passwords" : "partner_passwords";
  await c.db.run(`INSERT OR REPLACE INTO ${table} SELECT id,?,?,? FROM users WHERE email=?`, [salt, await passwordHash(password, salt), new Date().toISOString(), email]);
  const r = await c.call("POST", "auth/password-login", { email, password, kind });
  assert.equal(r.status, 200, JSON.stringify(r.body));
}
/** A signed checkout.session.completed from Stripe, as the Worker receives it. */
async function stripeEvent(env, { id, sessionId, ref, amount, reservationId, quoteId, caseId, paymentStatus = "paid", type = "checkout.session.completed" }) {
  const raw = JSON.stringify({ id, type, created: Math.floor(T / 1000), livemode: false, data: { object: { id: sessionId, object: "checkout.session", client_reference_id: ref, payment_status: paymentStatus, payment_intent: `pi_${sessionId}`, amount_total: amount, amount_subtotal: amount, currency: "jpy", livemode: false, metadata: { booking_flow: "partner_case", reservation_id: reservationId, quote_id: quoteId, case_id: caseId }, total_details: { amount_discount: 0, amount_tax: 0 } } } });
  const ts = String(Math.floor(Date.now() / 1000));
  const sig = createHmac("sha256", SECRET).update(`${ts}.${raw}`).digest("hex");
  return receiveWebhook("stripe", new Request(`${ORIGIN}/api/webhooks/stripe`, { method: "POST", body: raw, headers: { "stripe-signature": `t=${ts},v1=${sig}` } }), env);
}
const LINES = [{ kind: "base", description: "Kanji calligraphy class × 2", quantity: 2, unitJpy: 19800, taxRateBp: 1000, commissionable: true }, { kind: "onsite", description: "Ink set to take home (paid at the studio)", quantity: 1, unitJpy: 3000, taxRateBp: 1000, commissionable: false }];

test("T-N03/T-N04/T-N05: case → quote → shared page → payment from anywhere → the reservation carries basis=case, once, and confirmation is a separate step", async () => {
  const db = openTestDb(); await seed(db);
  const agent = client(db); await signIn(agent, "agent@agency.example", "hotel");
  try {
    // The partner registers the case: no cookie, no link.
    const created = await agent.call("POST", "hotel/cases", { hotel: "sA", kind: "experience", experience: "kanji-name-calligraphy", preferredDate: "2026-12-10", altDates: ["2026-12-11"], guests: 2, lang: "en", customerName: "Jane Doe", customerEmail: "jane@customer.example", requirements: "Afternoon if possible", partnerRef: "AG-77" });
    assert.equal(created.status, 200, JSON.stringify(created.body));
    assert.match(created.body.publicRef, /^KC-261106-01$/);
    assert.deepEqual(agent.mails.filter((m) => m.to[0] === "team@example.com").map((m) => m.subject), [`【取り次ぎ】新しい案件 KC-261106-01（Agency Tokyo）`], "operations hear of the new case");
    const caseId = created.body.id;

    // Operations quote it and share.
    const ops = client(db, new Map(), agent.mails, agent.stripe); await signIn(ops, "ops@example.com", "ops");
    const q1 = await ops.call("POST", `ops/cases/${caseId}/quote`, { lines: LINES, remarks: "Meet upstairs\nBring ID", includes: "Teacher, materials", excludes: "Transport", validUntil: "2026-11-20", cancelTerms: "Free until 7 days before" });
    assert.equal(q1.status, 200, JSON.stringify(q1.body));
    assert.equal(q1.body.quotes[0].status, "draft");
    assert.equal(q1.body.quotes[0].totalJpy, 39600); assert.equal(q1.body.quotes[0].onsiteJpy, 3000);
    assert.deepEqual(q1.body.quotes[0].commission, { baseNetJpy: 36000, rateBp: 500, estimateNetJpy: 1800, policyMissing: false }, "partner-only commission preview from the commissionable lines");
    const agentDraft = await agent.call("GET", `hotel/cases/${caseId}`);
    assert.equal(agentDraft.body.quotes.length, 0, "a draft is not shown to the partner");
    const shared = await ops.call("POST", `ops/quotes/${q1.body.id}/share`, { notifyCustomer: true });
    assert.equal(shared.status, 200, JSON.stringify(shared.body));
    assert.match(shared.body.shareUrl, new RegExp(`^${ORIGIN}/en/quote/[A-Za-z0-9_-]{20,}/$`));
    assert.equal(shared.body.case.displayStatus, "awaiting_payment");
    assert.ok(shared.body.reservation, "the reservation exists from the share"); assert.equal(shared.body.reservation.payment_status, "unpaid");
    assert.equal(q1.body.quotes[0].remarks, "Meet upstairs\nBring ID");
    assert.equal((await agent.call("GET", `hotel/chats/${caseId}?hotel=sA`)).body.quotes[0].remarks, "Meet upstairs\nBring ID");
    const ref = await db.first(`SELECT * FROM reservation_referrals WHERE reservation_id = ?`, [shared.body.reservation.id]);
    assert.equal(ref.basis, "case"); assert.equal(ref.case_id, caseId); assert.equal(ref.hotel_id, "sA"); assert.equal(ref.status, "attributed"); assert.equal(ref.link_id, null);
    const entry0 = await db.first(`SELECT * FROM commission_entries WHERE reservation_id = ?`, [shared.body.reservation.id]);
    assert.equal(entry0.status, "estimated"); assert.equal(entry0.commission_net_jpy, 1800); assert.equal(entry0.settlement_profile_id, "spA");
    const toCustomer = agent.mails.find((m) => m.to[0] === "jane@customer.example");
    assert.ok(toCustomer, "the customer gets the link when asked"); assert.doesNotMatch(toCustomer.text, /Agency|commission|紹介/i);
    assert.ok(agent.mails.some((m) => m.to[0] === "agent@agency.example" && m.subject.includes("見積もりを共有")), "the partner hears of the share");

    // The customer's page, from another device: no partner, no commission, no internal references.
    const token = shared.body.shareUrl.split("/").at(-2);
    const view = await C.quoteByToken(db, token, T);
    assert.equal(view.state, "open"); assert.equal(view.canPay, true); assert.equal(view.totalJpy, 39600); assert.equal(view.version, 1);
    const text = JSON.stringify(view);
    assert.doesNotMatch(text, /Agency|KC-261106|commission|rate|3600|36000|sA|spA/);
    const checkout = await C.openQuoteCheckout(db, agent.env, token, ORIGIN, T);
    assert.equal(checkout.ok, true, JSON.stringify(checkout));
    const created1 = agent.stripe.find((s) => s.create);
    assert.equal(created1.params.client_reference_id, `KJ-C-${q1.body.id}`); assert.equal(created1.params["metadata[reservation_id]"], shared.body.reservation.id);
    assert.equal(created1.params["line_items[0][price_data][unit_amount]"], "19800"); assert.equal(created1.params["line_items[0][quantity]"], "2"); assert.equal(created1.params["line_items[1][quantity]"], undefined, "on-site lines are not charged");
    const again = await C.openQuoteCheckout(db, agent.env, token, ORIGIN, T + 60000);
    assert.equal(again.url, checkout.url, "the open session is reused");

    // Stripe's webhook: the payment lands on the reservation, the case turns paid, nothing is forwarded to Sheets.
    const w1 = await stripeEvent(agent.env, { id: "evt_1", sessionId: created1.create, ref: `KJ-C-${q1.body.id}`, amount: 39600, reservationId: shared.body.reservation.id, quoteId: q1.body.id, caseId });
    const w1body = await w1.json(); assert.equal(w1.status, 200, JSON.stringify(w1body)); assert.deepEqual(w1body, { ok: true, outcome: "processed" });
    const afterPay = await agent.call("GET", `hotel/cases/${caseId}`);
    assert.equal(afterPay.body.case.displayStatus, "paid"); assert.equal(afterPay.body.reservation.payment_status, "paid"); assert.equal(afterPay.body.reservation.amount_status, "known");
    assert.equal(afterPay.body.reservation.status, "provisional", "T-N05: paid is not confirmed");
    assert.equal(afterPay.body.quotes[0].status, "paid");
    assert.equal((await C.quoteByToken(db, token, T)).state, "paid");
    assert.ok(agent.mails.some((m) => m.to[0] === "agent@agency.example" && m.subject.includes("決済が完了")));
    assert.ok(agent.mails.some((m) => m.to[0] === "team@example.com" && m.subject.includes("決済が完了")));
    // T-N04: the same event again, and a second event for the same session: one payment, one reservation.
    const w2 = await stripeEvent(agent.env, { id: "evt_1", sessionId: created1.create, ref: `KJ-C-${q1.body.id}`, amount: 39600, reservationId: shared.body.reservation.id, quoteId: q1.body.id, caseId });
    assert.deepEqual(await w2.json(), { ok: true, outcome: "duplicate" });
    assert.equal((await db.first(`SELECT COUNT(*) AS n FROM payments`)).n, 1);
    assert.equal((await db.first(`SELECT COUNT(*) AS n FROM reservations`)).n, 1);
    assert.equal((await db.first(`SELECT COUNT(*) AS n FROM commission_entries`)).n, 1);
    const paidMails = agent.mails.filter((m) => m.subject.includes("決済が完了")).length;
    assert.equal(paidMails, 2, "no second round of notices for the duplicate");

    // Confirmation is operations' own step; the partner cannot do it and cannot cancel a paid case.
    const cancel = await agent.call("POST", `hotel/cases/${caseId}/cancel`, { reason: "changed mind" });
    assert.equal(cancel.status, 400); assert.equal(cancel.body.error, "case_locked");
    const confirmed = await ops.call("POST", `ops/cases/${caseId}/confirm`, { note: "Studio holds 14:00" });
    assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
    assert.equal(confirmed.body.case.displayStatus, "confirmed"); assert.equal(confirmed.body.reservation.status, "confirmed");
    assert.ok(agent.mails.some((m) => m.to[0] === "agent@agency.example" && m.subject.includes("予約が確定")));
    // The partner's booking list shows the case's reservation under its site, like any referral.
    const list = await agent.call("GET", "hotel/reservations?hotel=sA");
    assert.equal(list.body.rows.length, 1); assert.equal(list.body.rows[0].commissionNet, 1800);
  } finally { agent.restore(); }
});

test("T-N06: a new version supersedes the old one, closes its Checkout session, and the old link leads to the new quote; a late payment on the old amount is held, not credited silently", async () => {
  const db = openTestDb(); await seed(db);
  const agent = client(db); await signIn(agent, "manager@agency.example", "hotel");
  const ops = client(db, new Map(), agent.mails, agent.stripe); await signIn(ops, "ops@example.com", "ops");
  try {
    const created = await agent.call("POST", "hotel/cases", { hotel: "sA", kind: "experience", experience: "kanji-name-calligraphy", guests: 2, lang: "ja", customerName: "山田 太郎" });
    const caseId = created.body.id;
    const q1 = await ops.call("POST", `ops/cases/${caseId}/quote`, { lines: LINES, validUntil: "2026-11-20" });
    const s1 = await ops.call("POST", `ops/quotes/${q1.body.id}/share`, {});
    const token1 = s1.body.shareUrl.split("/").at(-2);
    assert.match(s1.body.shareUrl, /\/ja\/quote\//);
    const co1 = await C.openQuoteCheckout(db, agent.env, token1, ORIGIN, T);
    const session1 = agent.stripe.find((s) => s.create).create;
    assert.ok(co1.ok);
    // Version 2 with a different price.
    const q2 = await ops.call("POST", `ops/cases/${caseId}/quote`, { lines: [{ ...LINES[0], unitJpy: 18000 }], validUntil: "2026-11-25" });
    assert.equal(q2.status, 200, JSON.stringify(q2.body));
    const s2 = await ops.call("POST", `ops/quotes/${q2.body.id}/share`, {});
    assert.equal(s2.status, 200, JSON.stringify(s2.body));
    assert.equal(s2.body.superseded, 1); assert.equal(s2.body.expire, "expired");
    assert.deepEqual(agent.stripe.filter((s) => s.expire).map((s) => s.expire), [session1], "the old session is expired at Stripe");
    const v1 = await C.quoteByToken(db, token1, T);
    assert.equal(v1.state, "superseded"); assert.equal(v1.canPay, false); assert.equal(v1.newerToken, s2.body.shareUrl.split("/").at(-2));
    assert.equal((await C.openQuoteCheckout(db, agent.env, token1, ORIGIN, T)).error, "superseded");
    const res = await db.first(`SELECT * FROM reservations WHERE id = ?`, [s2.body.reservation.id]);
    assert.equal(res.external_ref, `KJ-C-${q2.body.id}`, "the reservation follows the current version");
    assert.equal((await db.all(`SELECT gross_jpy FROM reservation_lines WHERE reservation_id = ?`, [res.id])).map((l) => l.gross_jpy).join(","), "36000");
    assert.equal((await db.first(`SELECT COUNT(*) AS n FROM reservations`)).n, 1, "still one reservation per case");
    // Stripe nevertheless reports a payment on the old session (a race before the expire): it lands on the reservation but the amount does not match the current lines, so it is held for operations.
    const w = await stripeEvent(agent.env, { id: "evt_late", sessionId: session1, ref: `KJ-C-${q1.body.id}`, amount: 39600, reservationId: res.id, quoteId: q1.body.id, caseId });
    assert.deepEqual(await w.json(), { ok: true, outcome: "processed" });
    const after = await db.first(`SELECT payment_status, amount_status FROM reservations WHERE id = ?`, [res.id]);
    assert.equal(after.payment_status, "paid"); assert.equal(after.amount_status, "pending", "mismatched total → amount pending, commission held");
    const d = await ops.call("GET", `ops/cases/${caseId}`);
    assert.equal(d.body.case.displayStatus, "paid");
    assert.equal(d.body.quotes.find((x) => x.id === q1.body.id).status, "paid", "the version actually paid is marked");
    // No further version can be created on a paid case.
    const q3 = await ops.call("POST", `ops/cases/${caseId}/quote`, { lines: LINES });
    assert.equal(q3.body.error, "already_paid");
  } finally { agent.restore(); }
});

test("external payment (shared-bus golf): operations record the payment to the travel partner; the commission base is the displayed tour price net of tax", async () => {
  const db = openTestDb(); await seed(db);
  const agent = client(db); await signIn(agent, "agent@agency.example", "hotel");
  const ops = client(db, new Map(), agent.mails, agent.stripe); await signIn(ops, "ops@example.com", "ops");
  const fin = client(db, new Map(), agent.mails, agent.stripe); await signIn(fin, "fin@example.com", "ops");
  try {
    const created = await agent.call("POST", "hotel/cases", { hotel: "sA", kind: "experience", experience: "golf-bus", preferredDate: "2026-12-03", guests: 3, customerName: "Golf Group", extra: { area: "Chiba", transfer: "needed", rental_clubs: "some", join_others: "ok", nonsense: "x" } });
    assert.equal(created.status, 200, JSON.stringify(created.body));
    const d0 = await agent.call("GET", `hotel/cases/${created.body.id}`);
    assert.deepEqual(d0.body.case.extra, { area: "Chiba", transfer: "needed", rental_clubs: "some", join_others: "ok" }, "only the product's fields are kept");
    assert.equal(d0.body.case.extraFields.length, 9);
    const q = await ops.call("POST", `ops/cases/${created.body.id}/quote`, { lines: [{ kind: "base", description: "Shared-bus golf day × 3", quantity: 3, unitJpy: 22000, commissionable: true }], paymentMode: "external", confirmationNote: "Seats are confirmed by the tour operator" });
    assert.equal(q.status, 200, JSON.stringify(q.body));
    const s = await ops.call("POST", `ops/quotes/${q.body.id}/share`, {});
    assert.equal(s.body.case.displayStatus, "proposed", "no online payment: proposed, not awaiting payment");
    const view = await C.quoteByToken(db, s.body.shareUrl.split("/").at(-2), T);
    assert.equal(view.canPay, false); assert.equal(view.paymentMode, "external");
    assert.equal((await C.openQuoteCheckout(db, agent.env, view && s.body.shareUrl.split("/").at(-2), ORIGIN, T)).error, "not_payable");
    const notFinance = await ops.call("POST", `ops/cases/${created.body.id}/payment`, { reason: "paid to the tour operator" });
    assert.equal(notFinance.status, 403, "recording money is a finance action");
    const paid = await fin.call("POST", `ops/cases/${created.body.id}/payment`, { reason: "paid to the tour operator, receipt #123", reference: "BT-123" });
    assert.equal(paid.status, 200, JSON.stringify(paid.body));
    assert.equal(paid.body.case.displayStatus, "paid"); assert.equal(paid.body.reservation.payment_status, "paid"); assert.equal(paid.body.reservation.amount_status, "known");
    assert.equal(paid.body.entry.base_net_jpy, 60000, "¥66,000 displayed → ¥60,000 net"); assert.equal(paid.body.entry.commission_net_jpy, 3000);
  } finally { agent.restore(); }
});

test("T-N08: another partner's case is not found; an agent sees only their own, a manager the site's; viewers and sites without the relay are refused; internal notes stay internal", async () => {
  const db = openTestDb(); await seed(db);
  const agent = client(db); await signIn(agent, "agent@agency.example", "hotel");
  const agent2 = client(db, new Map(), agent.mails, agent.stripe); await signIn(agent2, "agent2@agency.example", "hotel");
  const mgr = client(db, new Map(), agent.mails, agent.stripe); await signIn(mgr, "manager@agency.example", "hotel");
  const other = client(db, new Map(), agent.mails, agent.stripe); await signIn(other, "agent@other.example", "hotel");
  const viewer = client(db, new Map(), agent.mails, agent.stripe); await signIn(viewer, "viewer@agency.example", "hotel");
  const norelay = client(db, new Map(), agent.mails, agent.stripe); await signIn(norelay, "agent@norelay.example", "hotel");
  const ops = client(db, new Map(), agent.mails, agent.stripe); await signIn(ops, "ops@example.com", "ops");
  try {
    const c1 = await agent.call("POST", "hotel/cases", { hotel: "sA", kind: "free", customerName: "A", requirements: "Anything in Kyoto" });
    const c2 = await agent2.call("POST", "hotel/cases", { hotel: "sA", kind: "experience", experience: "kanji-name-calligraphy", customerName: "B" });
    assert.equal(c1.status, 200); assert.equal(c2.status, 200);
    assert.equal((await agent.call("GET", "hotel/cases?hotel=sA")).body.rows.map((r) => r.customerName).join(), "A");
    assert.equal((await mgr.call("GET", "hotel/cases?hotel=sA")).body.rows.map((r) => r.customerName).sort().join(), "A,B");
    assert.equal((await agent.call("GET", `hotel/cases/${c2.body.id}`)).status, 404, "another agent's case");
    assert.equal((await other.call("GET", `hotel/cases/${c1.body.id}`)).status, 404, "another partner's case");
    assert.equal((await other.call("GET", "hotel/cases?hotel=sA")).status, 403);
    assert.equal((await viewer.call("GET", "hotel/cases?hotel=sA")).status, 403, "viewers have no relay role");
    assert.equal((await viewer.call("GET", `hotel/cases/${c1.body.id}`)).status, 404);
    assert.equal((await norelay.call("GET", "hotel/cases?hotel=sC")).status, 403, "feature off");
    assert.equal((await norelay.call("POST", "hotel/cases", { hotel: "sC", kind: "free", customerName: "X" })).body.error, "feature_off");
    assert.equal((await agent.call("POST", "hotel/cases", { hotel: "sB", kind: "free", customerName: "X" })).status, 403, "not their site");
    // Messages: an internal note never reaches the partner; a partner cannot write one.
    await ops.call("POST", `ops/cases/${c1.body.id}/message`, { visibility: "internal", body: "wholesale ¥12,000 — do not share" });
    await ops.call("POST", `ops/cases/${c1.body.id}/message`, { visibility: "partner", body: "Checking the studio's calendar" });
    const d = await agent.call("GET", `hotel/cases/${c1.body.id}`);
    assert.deepEqual(d.body.messages.map((m) => m.visibility), ["partner"]); assert.doesNotMatch(JSON.stringify(d.body), /wholesale/);
    assert.equal((await agent.call("POST", `hotel/cases/${c1.body.id}/message`, { visibility: "internal", body: "x" })).status, 403);
    const reply = await agent.call("POST", `hotel/cases/${c1.body.id}/message`, { body: "Customer prefers the 12th" });
    assert.equal(reply.status, 200); assert.ok(agent.mails.some((m) => m.to[0] === "team@example.com" && m.subject.includes("パートナーから")));
    assert.ok(agent.mails.some((m) => m.to[0] === "agent@agency.example" && m.subject.includes("運営から")));
    assert.equal((await ops.call("GET", `ops/cases/${c1.body.id}`)).body.messages.length, 3);
    // A free consultation needs an experience before it can be quoted; operations set it.
    assert.equal((await ops.call("POST", `ops/cases/${c1.body.id}/quote`, { lines: LINES })).body.error, "experience_required");
    const q = await ops.call("POST", `ops/cases/${c1.body.id}/quote`, { lines: LINES, experience: "kanji-name-calligraphy" });
    assert.equal(q.status, 200, JSON.stringify(q.body)); assert.equal(q.body.case.kind, "experience"); assert.equal(q.body.case.experience_slug, "kanji-name-calligraphy");
    // A partner may withdraw an unpaid case with a reason; the open quote closes with it.
    assert.equal((await agent.call("POST", `hotel/cases/${c1.body.id}/cancel`, {})).body.error, "reason_required");
    const cancelled = await agent.call("POST", `hotel/cases/${c1.body.id}/cancel`, { reason: "Customer changed plans" });
    assert.equal(cancelled.body.case.displayStatus, "cancelled"); assert.equal(cancelled.body.quotes.length, 0, "void drafts are not listed to the partner");
    assert.equal((await ops.call("GET", `ops/cases/${c1.body.id}`)).body.quotes[0].status, "void");
  } finally { agent.restore(); }
});

test("expiry: shared quotes past their date close on the cron; the customer page says so", async () => {
  const db = openTestDb(); await seed(db);
  const agent = client(db); await signIn(agent, "agent@agency.example", "hotel");
  const ops = client(db, new Map(), agent.mails, agent.stripe); await signIn(ops, "ops@example.com", "ops");
  try {
    const c = await agent.call("POST", "hotel/cases", { hotel: "sA", kind: "experience", experience: "kanji-name-calligraphy", customerName: "A" });
    const q = await ops.call("POST", `ops/cases/${c.body.id}/quote`, { lines: LINES, validUntil: "2026-11-08" });
    const s = await ops.call("POST", `ops/quotes/${q.body.id}/share`, {});
    const token = s.body.shareUrl.split("/").at(-2);
    await C.openQuoteCheckout(db, agent.env, token, ORIGIN, T);
    assert.equal(await C.expireQuotes(db, agent.env, T), 0);
    assert.equal(await C.expireQuotes(db, agent.env, Date.parse("2026-11-09T00:00:00Z")), 1);
    assert.equal(agent.stripe.filter((x) => x.expire).length, 1);
    assert.equal((await C.quoteByToken(db, token, Date.parse("2026-11-09T00:00:00Z"))).state, "expired");
    assert.equal((await ops.call("GET", `ops/cases/${c.body.id}`)).body.quotes[0].status, "expired");
    assert.equal((await ops.call("POST", `ops/quotes/${q.body.id}/share`, {})).body.error, "not_draft");
  } finally { agent.restore(); }
});

test("agency wholesale quote is payable only through its partner case and earns 5% on the KAMEHAME booking amount",async()=>{
  const db=openTestDb();await seed(db,"agency");
  const agent=client(db);await signIn(agent,"agent@agency.example","hotel");
  const ops=client(db,new Map(),agent.mails,agent.stripe);await signIn(ops,"ops@example.com","ops");
  try{
    const created=await agent.call("POST","hotel/cases",{hotel:"sA",kind:"experience",experience:"kanji-name-calligraphy",customerName:"Guest",customerEmail:"guest@customer.example"});
    const id=created.body.id;
    const lines = [
      {kind:"base",description:"Experience",quantity:1,unitJpy:1500,taxRateBp:1000,commissionable:false},
      {kind:"addon",description:"Materials",quantity:1,unitJpy:500,taxRateBp:800,commissionable:false},
      LINES[1],
    ];
    const quote=await ops.call("POST",`ops/cases/${id}/quote`,{lines});
    const shared=await ops.call("POST",`ops/quotes/${quote.body.id}/share`,{notifyCustomer:true});
    assert.equal(shared.status,200,JSON.stringify(shared.body));
    assert.equal(shared.body.shareUrl,null);
    assert.equal(await C.quoteByToken(db,shared.body.token,T),null);
    assert.equal(shared.body.quotes[0].totalJpy,2000);
    assert.equal(shared.body.quotes[0].commission.estimateNetJpy,91);
    assert.ok(!agent.mails.some(m=>m.to.includes("guest@customer.example")));
    const unavailable = await agent.call("POST", `hotel/cases/${id}/pay-wholesale`, { quoteId: quote.body.id });
    assert.equal(unavailable.status, 503, "unconfigured authorization must not open a legacy Checkout");
    await db.run("UPDATE case_quotes SET stripe_session_id='cs_fixture_legacy' WHERE id=?", [quote.body.id]);
    const pay=await agent.call("POST",`hotel/cases/${id}/pay-wholesale`,{quoteId:quote.body.id});
    assert.equal(pay.status,200,JSON.stringify(pay.body));
    assert.match(pay.body.url,/checkout.stripe.com/);
    const entry = await db.first("SELECT e.* FROM commission_entries e JOIN partner_cases c ON c.reservation_id=e.reservation_id WHERE c.id=?",[id]);
    assert.equal(entry.commission_gross_jpy,100);
    // Recreate a pre-migration ledger with the old agency exclusion.
    await db.run("UPDATE commission_entries SET commission_net_jpy=0,rate_bp=0 WHERE id=?",[entry.id]);
    await db.run("UPDATE reservation_lines SET commissionable=0 WHERE reservation_id=?",[entry.reservation_id]);
    db.raw.exec("ALTER TABLE commission_entries DROP COLUMN commission_gross_jpy; ALTER TABLE commission_adjustments DROP COLUMN delta_gross_jpy;");
    db.raw.exec(readFileSync(new URL("../migrations/0037_partner_booking_commissions.sql",import.meta.url),"utf8"));
    assert.deepEqual(await db.first("SELECT commission_gross_jpy,rate_bp FROM commission_entries WHERE id=?",[entry.id]),{commission_gross_jpy:100,rate_bp:500});
    const {recomputeCommission} = await vite.ssrLoadModule("/lib/referral/reservations.ts");
    await db.run("UPDATE reservation_lines SET refunded_gross_jpy=390 WHERE reservation_id=? AND kind='base'",[entry.reservation_id]);
    assert.equal((await recomputeCommission(db,entry.reservation_id,"test")).commission_gross_jpy,81);
    await db.run("UPDATE commission_entries SET status='confirmed',performed_on_jst='2026-01-01',settlement_profile_id='spA',hold_reason=NULL WHERE id=?",[entry.id]);
    const {closeQuarter} = await vite.ssrLoadModule("/lib/portal/settlement.ts");
    await closeQuarter(db,{period:"2026-Q1",by:"test"},Date.UTC(2026,4,1));
    assert.equal((await db.first("SELECT gross_jpy FROM statements WHERE profile_id='spA'")).gross_jpy,81);
  }finally{ops.restore();agent.restore();}
});

test("ticket delivery is manual, applies after capture and confirmation, and records each recipient once", async () => {
  const db = openTestDb(); await seed(db, "agency");
  const agent = client(db); await signIn(agent, "agent@agency.example", "hotel");
  const ops = client(db, new Map(), agent.mails, agent.stripe); await signIn(ops, "ops@example.com", "ops");
  const other = client(db, new Map(), agent.mails, agent.stripe); await signIn(other, "agent@other.example", "hotel");
  const { publicGuide } = await vite.ssrLoadModule("/lib/portal/guest-guide.ts");
  try {
    const reg = await agent.call("POST", "hotel/cases", {
      hotel: "sA", experience: "kanji-name-calligraphy", customerName: "Guide sample",
      customerEmail: "guest@customer.example", preferredDate: "2026-12-23", timePref: "10:30", guests: 2,
    });
    assert.equal(reg.status, 200, JSON.stringify(reg.body));
    const id = reg.body.id, op = `ops/cases/${id}`, hotel = `hotel/cases/${id}`;
    await db.run("UPDATE hotels SET auto_guest_guide=1 WHERE id='sA'");
    await ops.call("POST", op + "/guest-guide", { instructions: "Meet at the north entrance" });
    await db.run("UPDATE case_guest_guides SET send_mode='auto' WHERE case_id=?", [id]);
    const child = await agent.call("POST", "hotel/cases", {
      hotel: "sA", experience: "golf-bus", customerName: "Not the actual name", previousCase: id,
    });
    assert.equal(child.status, 200, JSON.stringify(child.body));
    const related = (await agent.call("GET", "hotel/cases?hotel=sA")).body.rows;
    assert.equal(related.length, 2);
    assert.equal(related[0].customerGroup, related[1].customerGroup);
    assert.equal(related[0].customerName, "Guide sample");
    assert.equal((await other.call("POST", "hotel/cases", { hotel: "sB", experience: "golf-bus", previousCase: id })).status, 404);

    assert.equal((await ops.call("POST", "ops/support-name", { name: "Yuki" })).status, 200);
    await ops.call("POST", op + "/message", { body: "Private conversation", visibility: "partner" });
    assert.equal((await agent.call("GET", "hotel/cases?hotel=sA")).body.rows.find(r => r.id === id).unread, true);
    const inbox = "hotel/chats?hotel=sA&unread=1";
    await ops.call("POST", op + "/message", { body: "Operations only", visibility: "internal" });
    const firstPage = (await agent.call("GET", inbox)).body;
    assert.equal(firstPage.total, 1);
    assert.equal(firstPage.rows[0].authorName, "Kamehameサポート Yuki");
    assert.equal(firstPage.rows[0].preview, "Private conversation");
    assert.equal(firstPage.rows[0].id, id);
    assert.equal((await other.call("GET", "hotel/chats?hotel=sB")).body.total, 0);
    assert.equal((await other.call("GET", "hotel/chats/" + id + "?hotel=sB")).status, 404);
    const notices = "hotel/notifications?hotel=sA";
    await db.run(`INSERT INTO partner_announcements (id,site_id,title,body,published_at) VALUES
      ('global',NULL,'General','Public notice',?),('branch','sB','Branch','Branch notice',?),('future',NULL,'Upcoming','Scheduled',?)`,
      [iso(T), iso(T), iso(T + 86_400_000)]);
    const feed = (await agent.call("GET", notices)).body;
    assert.deepEqual(feed.rows.map(n => n.kind).sort(), ["announcement", "message"]);
    assert.equal(feed.rows.find(n => n.kind === "message").id, id);
    assert.deepEqual((await other.call("GET","hotel/notifications?hotel=sB")).body.rows.map(n => n.id).sort(), ["branch","global"]);
    await agent.call("POST","hotel/notifications/branch/read?hotel=sA",{});
    assert.equal(await db.first("SELECT 1 FROM partner_announcement_reads WHERE announcement_id='branch'"), null);
    await agent.call("POST","hotel/notifications/global/read?hotel=sA",{});
    assert.equal((await agent.call("GET", notices)).body.total, 1);
    assert.equal((await other.call("GET","hotel/notifications?hotel=sB")).body.total, 2);
    const visibleChat = (await agent.call("GET", "hotel/chats/" + id + "?hotel=sA")).body;
    assert.equal(visibleChat.messages[0].author_name, "Kamehameサポート Yuki");
    assert.deepEqual(visibleChat.messages.map(m => m.body), ["Private conversation"]);
    const thread = (await agent.call("GET", hotel + "/message")).body.messages;
    assert.equal(thread[0].body, "Private conversation");
    assert.equal((await other.call("GET", hotel + "/message")).status, 404);
    assert.ok(agent.mails.some(m => m.to.includes("agent@agency.example") && m.text.includes("/partner/chats/" + id)));
    assert.ok(agent.mails.some(m => m.text.includes("Private conversation")));
    assert.ok(!agent.mails.some(m => m.text.includes("Operations only")));
    await agent.call("POST", hotel + "/read-messages", { messageId: thread[0].id });
    assert.equal((await agent.call("GET", "hotel/cases?hotel=sA")).body.rows.find(r => r.id === id).unread, false);

    assert.equal((await agent.call("GET", notices)).body.total, 0);
    assert.equal((await agent.call("GET", inbox)).body.total, 0);
    assert.equal((await agent.call("GET", "hotel/chats?hotel=sA")).body.total, 1);

    await agent.call("POST", hotel + "/message", { body: "Could we change the date?" });
    assert.ok(agent.mails.some(m => m.to.includes("team@example.com") && m.text.includes("Could we change the date?")));
    const sender = await db.first("SELECT name FROM users WHERE email=?", ["agent@agency.example"]);
    assert.ok(sender.name);
    await db.run("UPDATE users SET name='Renamed sender' WHERE email=?", ["agent@agency.example"]);
    assert.equal((await agent.call("GET", hotel + "/message")).body.messages.at(-1).author_name, sender.name);
    assert.equal((await agent.call("GET", "hotel/chats?hotel=sA&search=Guide&waiting=1")).body.rows[0].id, id);
    assert.equal((await agent.call("GET", "hotel/chats?hotel=sA&search=Nobody&waiting=1")).body.total, 0);
    const quote = await ops.call("POST", op + "/quote", { lines: LINES });
    const shared = await ops.call("POST", `ops/quotes/${quote.body.id}/share`, {});
    assert.equal((await agent.call("GET", notices)).body.rows[0].kind, "quote");
    const chatQuote = (await agent.call("GET","hotel/chats/" + id + "?hotel=sA")).body;
    assert.equal(chatQuote.quotes[0].id,quote.body.id);
    assert.equal(chatQuote.messages.filter(m => m.id === "quote-shared:" + quote.body.id).length,1);
    assert.equal((await agent.call("GET",inbox)).body.rows[0].unreadCount,1);
    assert.equal((await agent.call("GET","hotel/chats?hotel=sA&waiting=1")).body.total,0);
    await db.run("UPDATE case_quotes SET stripe_session_id='cs_fixture_legacy' WHERE id=?", [quote.body.id]);
    assert.equal((await ops.call("POST", op + "/confirm", {})).status, 400);
    assert.equal((await agent.call("POST", hotel + "/guest-guide", { destination: "guest" })).status, 400);
    assert.equal((await agent.call("GET", hotel + "/guest-guide")).body.ticket, null);
    await db.batch([
      { sql: "UPDATE reservations SET payment_status='paid' WHERE id=?", params: [shared.body.reservation.id] },
      { sql: "UPDATE case_quotes SET status='paid' WHERE id=?", params: [quote.body.id] },
      { sql: "UPDATE partner_cases SET status='paid' WHERE id=?", params: [id] },
    ]);
    assert.equal((await ops.call("POST", op + "/confirm", {})).status, 200);
    assert.equal((await ops.call("POST", op + "/confirm", {})).status, 200);
    assert.equal((await agent.call("GET", hotel + "/message")).body.messages.filter(m => m.id.startsWith("booking-confirmed:")).length, 1);
    assert.equal(agent.mails.filter(m => m.to.includes("guest@customer.example")).length, 0, "old automatic settings are ignored");
    const details = (await agent.call("GET", hotel + "/guest-guide")).body;
    assert.equal(details.ticket.time, "10:30");
    assert.equal(details.ticket.guests, 2);
    assert.match(details.url, /\/api\/guest-guide\//);
    const token = details.url.split("/").at(-1);
    assert.equal((await publicGuide(db, token)).instructions, "Meet at the north entrance");
    assert.equal((await other.call("POST", hotel + "/guest-guide", { destination: "guest" })).status, 404);
    assert.equal((await agent.call("POST", hotel + "/guest-guide", { destination: "guide", recipient: "outside@not-allowed.example" })).body.outcome, "blocked");
    assert.equal((await agent.call("POST", hotel + "/guest-guide", { destination: "guide", recipient: "guide@customer.example" })).body.outcome, "sent");
    assert.equal((await agent.call("POST", hotel + "/guest-guide", { destination: "guest", recipient: "ignore@customer.example" })).body.outcome, "sent");
    assert.equal((await agent.call("POST", hotel + "/guest-guide", { destination: "guest" })).body.outcome, "sent");
    assert.equal((await agent.call("POST", hotel + "/guest-guide", { destination: "handed_over" })).body.outcome, "handed_over");
    assert.equal(agent.mails.filter(m => m.to.includes("guest@customer.example")).length, 1);
    assert.equal(agent.mails.filter(m => m.to.includes("guide@customer.example")).length, 1);
    assert.equal(agent.mails.filter(m => m.to.includes("ignore@customer.example")).length, 0);
    await db.run("UPDATE reservations SET status='cancelled' WHERE id=?", [shared.body.reservation.id]);
    assert.equal(await publicGuide(db, token), null);
  } finally { other.restore(); ops.restore(); agent.restore(); }
});


test("partner ramen primary and alternative dates require three calendar days in Japan and actual session times", async () => {
  const db = openTestDb();
  await seed(db);
  const request = { siteId: "sA", userId: "u-agent", by: "agent@agency.example", kind: "experience", experience: "shibuya-ramen-class", customerName: "Example", preferredDate: "2026-12-10", timePref: "11:00" };
  const before = Date.parse("2026-12-07T23:59:00+09:00");
  const cutoff = Date.parse("2026-12-08T00:00:00+09:00");
  const created = await C.createCase(db, { ...request, guests: 3, adults: 1, childAges: [0, 17] }, before);
  const row = await db.first("SELECT guests,child_ages_json FROM partner_cases WHERE id=?", [created.id]);
  assert.equal(row.guests, 3);
  assert.deepEqual(JSON.parse(row.child_ages_json), [0, 17]);
  await assert.rejects(C.createCase(db, { ...request, guests: 2, adults: 1, childAges: [18] }, before), /bad_guests/);
  await assert.rejects(C.createCase(db, { ...request, guests: 2, adults: 1, childAges: [] }, before), /bad_guests/);
  await assert.rejects(C.createCase(db, request, cutoff), /case_date_unavailable/);
  await assert.rejects(C.createCase(db, { ...request, preferredDate: "2026-12-11", altDates: ["2026-12-10"] }, cutoff), /case_date_unavailable/);
  await assert.rejects(C.createCase(db, { ...request, timePref: "14:00" }, before), /case_time_unavailable/);
});

test("partner guide choices follow the product settings and preserve the recorded arrangements", async () => {
  const db = openTestDb();
  await seed(db);
  const slug = "shibuya-ramen-class";
  const request = {siteId:"sA",userId:"u-agent",by:"agent@agency.example",kind:"experience",experience:slug,customerName:"Sample"};
  const none = {language:"",interpreter:false,interpreterLanguage:"",source:"none"};
  async function configure(languages,required,sources,fee="quote") {
    await db.run("INSERT OR REPLACE INTO experience_guide_rules VALUES(?,?)",[slug,JSON.stringify({languages,required,sources,fee})]);
  }
  const book = guide=>C.createCase(db,{...request,guide});
  await book({...none,language:"en"});
  await configure([],false,["partner"]);
  await assert.rejects(book({...none,language:"en"}),{code:"invalid_guide"});
  await configure(["ja"],false,["kamehame","partner"]);
  await book(none);
  await assert.rejects(book({...none,language:"ja"}),{code:"invalid_guide"});
  await configure(["ja"],true,["partner"]);
  const cantonese = {...none,interpreter:true,interpreterLanguage:"yue",source:"partner"};
  const {id} = await book(cantonese);
  const row = await C.getCase(db,id);
  assert.equal(row.interpreter_language,"yue");
  assert.equal(row.guide_source,"partner");
  await book({...none,source:"partner"});
  for(const invalid of [none,{...cantonese,source:""},{...cantonese,source:"none"},{...cantonese,source:"kamehame"},{...cantonese,interpreterLanguage:""},{...cantonese,interpreter:false}])
    await assert.rejects(book(invalid),{code:"invalid_guide"});
  await configure(["en"],false,["kamehame"],"included");
  const english = await book({...none,language:"en",source:"kamehame"});
  assert.equal((await C.getCase(db,english.id)).guide_fee,"included");
});

test("confirmed venue rules retain qualifications and snapshot Yuki's fee once per group", async () => {
  const db = openTestDb();
  await seed(db);
  async function rules(slug) {
    const row = await db.first("SELECT rules_json FROM experience_guide_rules WHERE slug=?", [slug]);
    return row && JSON.parse(row.rules_json);
  }
  assert.deepEqual((await rules("matsuyama-tobe-pottery-full-course")).languages, ["ja"]);
  assert.match((await rules("yakushima-sea-turtle-snorkeling")).languageNote, /翻訳アプリ/);
  assert.ok(!(await rules("yakushima-jomonsugi-trekking")));
  const request = {siteId:"sA",userId:"u-agent",by:"agent@agency.example",kind:"experience",
    experience:"hiroshima-yuki-konnyaku-making",customerName:"Sample",guests:3};
  const guide = {language:"",interpreter:true,interpreterLanguage:"en",source:"kamehame"};
  await assert.rejects(C.createCase(db,request),{code:"invalid_guide"});
  const booking = await C.createCase(db,{...request,guide});
  assert.equal((await C.getCase(db,booking.id)).guide_fee_jpy,20000);
  const partner = await C.createCase(db,{...request,guide:{...guide,source:"partner"}});
  assert.equal((await C.getCase(db,partner.id)).guide_fee_jpy,null);
});
