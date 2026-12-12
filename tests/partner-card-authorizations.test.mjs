import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { openTestDb } from "./helpers/sqlite-db.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root, resolve: { alias: { "@": root } }, server: { middlewareMode: true, hmr: false }, logLevel: "silent" });
after(() => vite.close());
const cases = await vite.ssrLoadModule("/lib/portal/cases.ts");
const cards = await vite.ssrLoadModule("/lib/portal/partner-payments.ts");
const { receiveWebhook } = await vite.ssrLoadModule("/lib/payment-webhooks.ts");

const env = {
  KH_ENV: "staging",
  STRIPE_PARTNER_KEY: ["rk", "test", "fixture"].join("_"),
  STRIPE_PARTNER_PUBLISHABLE_KEY: ["pk", "test", "fixture"].join("_"),
  STRIPE_PARTNER_WEBHOOK_SECRET: "fixture-webhook-signature",
};
const origin = "https://staging.example";
const site = "site-partner-public-demo";
const actor = "u-partner-public-demo";

function stripeFixture(t) {
  let setup;
  const intents = new Map();
  const seen = new Map();
  const calls = [];
  const mails = [];
  t.mock.method(globalThis, "fetch", async (input, init = {}) => {
    const path = new URL(typeof input === "string" ? input : input.url).pathname;
    const method = init.method ?? "GET";
    const form = new URLSearchParams(init.body ?? "");
    calls.push({ method, path });
    if (new URL(typeof input === "string" ? input : input.url).hostname === "api.resend.com") { mails.push(JSON.parse(init.body)); return Response.json({ id: "mail-fixture" }); }
    if (path === "/v1/customers") return Response.json({ id: "cus_partner" });
    if (path === "/v1/checkout/sessions") {
      assert.equal(form.get("mode"), "setup");
      assert.equal(form.get("allowed_payment_method_types[0]"), "card");
      setup = {
        mode: "setup", customer: form.get("customer"), setup_intent: "seti_fixture",
        metadata: {
          booking_flow: form.get("metadata[booking_flow]"),
          partner_site_id: form.get("metadata[partner_site_id]"),
          setup_nonce: form.get("metadata[setup_nonce]"),
        },
      };
      return Response.json({ url: "https://checkout.stripe.com/setup/session" });
    }
    if (path === "/v1/setup_intents/seti_fixture") {
      return Response.json({ status: "succeeded", customer: "cus_partner", payment_method: { id: "pm_saved", type: "card" } });
    }
    if (path === "/v1/payment_intents" && method === "POST") {
      assert.ok(["manual", "automatic"].includes(form.get("capture_method")));
      assert.equal(form.has("confirm"), false);
      assert.equal(form.get("payment_method"), "pm_saved");
      const key = new Headers(init.headers).get("idempotency-key");
      assert.ok(key);
      if (seen.has(key)) return Response.json(intents.get(seen.get(key)));
      const id = `pi_fixture_${intents.size + 1}`;
      const intent = {
        id, status: "requires_confirmation", capture_method: form.get("capture_method"), amount: Number(form.get("amount")),
        currency: form.get("currency"), customer: form.get("customer"), payment_method: form.get("payment_method"),
        metadata: { booking_flow: "partner_card_booking", quote_id: form.get("metadata[quote_id]") },
        livemode: false, client_secret: "fixture-client-secret", latest_charge: null,
      };
      intents.set(id, intent);
      seen.set(key, id);
      return Response.json(intent);
    }
    const [, , , id, action] = path.split("/");
    const intent = intents.get(id);
    assert.ok(intent, path);
    if (action === "capture") {
      assert.equal(intent.status, "requires_capture");
      assert.equal(Number(form.get("amount_to_capture")), intent.amount);
      assert.ok(new Headers(init.headers).get("idempotency-key"));
      Object.assign(intent, { status: "succeeded", amount_received: intent.amount });
    }
    if (action === "cancel") Object.assign(intent, { status: "canceled", amount_capturable: 0 });
    return Response.json(intent);
  });
  return { calls, intents, mails, get setup() { return setup; } };
}

async function webhook(db, type, object, { live = false, sign = true } = {}) {
  const body = JSON.stringify({ id: "evt_fixture", livemode: live, type, data: { object } });
  const ts = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", env.STRIPE_PARTNER_WEBHOOK_SECRET).update(`${ts}.${body}`).digest("hex");
  const request = new Request(`${origin}/api/webhooks/stripe`, {
    method: "POST", body, headers: { "stripe-signature": `t=${ts},v1=${sign ? signature : "0".repeat(64)}` },
  });
  return receiveWebhook("stripe", request, { ...env, DB: db.d1 });
}

async function fixture(t) {
  const stripe = stripeFixture(t);
  const db = openTestDb();
  await db.run("UPDATE partner_legal_entities SET partner_type='agency' WHERE id='le-partner-public-demo'");
  const { id } = await cases.createCase(db, { siteId: site, userId: actor, by: actor, kind: "experience", experience: "kanji-name-calligraphy", customerName: "Customer", preferredDate: "2027-02-01", timePref: "10:30", guests: 2 }, Date.parse("2027-01-20T03:00:00Z"));
  async function quote({ legacy = false } = {}) {
    const draft = await cases.createQuote(db, id, { by: actor, lines: [{ kind: "base", description: "Experience", quantity: 2, unitJpy: 3500 }] });
    if (legacy) await db.run("UPDATE case_quotes SET pay_on_agreement=0 WHERE id=?", [draft.id]);
    await cases.shareQuote(db, env, draft.id, { by: actor });
    return cases.getQuote(db, draft.id);
  }
  return { stripe, db, id, quote };
}

async function register(db, stripe) {
  await cards.startPartnerCardSetup(db, env, site, origin);
  assert.equal((await cards.partnerCardStatus(db, env, site)).registered, false);
  assert.equal((await webhook(db, "checkout.session.completed", stripe.setup, { sign: false })).status, 400);
  await webhook(db, "checkout.session.completed", stripe.setup, { live: true });
  assert.equal((await cards.partnerCardStatus(db, env, site)).registered, false);
  const result = await webhook(db, "checkout.session.completed", stripe.setup);
  assert.equal(result.status, 200);
  assert.deepEqual(await cards.partnerCardStatus(db, env, site), { enabled: true, registered: true, pending: false });
}

async function hold(db, stripe, id, quote, days = 5) {
  const c = await cases.getCase(db, id);
  const started = await cards.openPartnerAuthorization(db, env, c, quote);
  assert.equal(started.status, "requires_confirmation");
  const intent = [...stripe.intents.values()].find((pi) => pi.metadata.quote_id === quote.id);
  Object.assign(intent, {
    status: "requires_capture",
    amount_capturable: intent.amount,
    latest_charge: { payment_method_details: { card: { capture_before: Math.floor(Date.now() / 1000) + days * 86400 } } },
  });
  assert.equal((await webhook(db, "payment_intent.amount_capturable_updated", intent)).status, 200);
  return intent;
}

async function opsConfirm(db, id) {
  const { passwordHash } = await vite.ssrLoadModule("/lib/portal/password-auth.ts");
  const { handlePortalApi } = await vite.ssrLoadModule("/lib/portal/api.ts");
  await db.batch([
    { sql: "INSERT INTO users(id,email,status,created_at) VALUES ('fixture-cs','cs@example.com','active','2026-01-01')", params: [] },
    { sql: "INSERT INTO memberships(id,user_id,role,scope_type,created_at) VALUES ('fixture-cs','fixture-cs','ops_booking','ops','2026-01-01')", params: [] },
    { sql: "INSERT INTO ops_passwords(user_id,salt,password_hash,updated_at) VALUES ('fixture-cs','test-salt',?,'2026-01-01')",
      params: [await passwordHash("test fixture password", "test-salt")] },
  ]);
  const apiEnv = { ...env, DB: db.d1, RESEND_API_KEY: "fixture", NOTIFY_ALLOWLIST: "@example.com" };
  async function post(path, data, cookie = "") {
    return handlePortalApi(new Request(`${origin}/api/portal/${path}`, {
      method: "POST", body: JSON.stringify(data),
      headers: { "content-type": "application/json", origin, "x-kh-portal": "1", cookie },
    }), apiEnv, path.split("/"));
  }
  const login = await post("auth/password-login", { email: "cs@example.com", password: "test fixture password", kind: "ops" });
  assert.equal(login.status, 200);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  return data => post(`ops/cases/${id}/confirm`, data, cookie);
}

test("saved card authorization leaves the ledger unpaid until a single capture confirms the reservation", async (t) => {
  const { stripe, db, id, quote } = await fixture(t);
  const q = await quote({ legacy: true });
  const c = await cases.getCase(db, id);
  await assert.rejects(cards.openPartnerAuthorization(db, env, c, q), /partner_card_required/);
  await register(db, stripe);
  const intent = await hold(db, stripe, id, q);
  assert.equal((await cases.caseDetail(db, id, "partner", origin)).quotes[0].authorization.status, "requires_capture");
  const reservation = () => db.first("SELECT status,payment_status,stripe_payment_intent FROM reservations WHERE id=?", [c.reservation_id]);
  assert.deepEqual(await reservation(), { status: "provisional", payment_status: "unpaid", stripe_payment_intent: null });
  const confirm = await opsConfirm(db, id);
  const expected = { quoteId: q.id, date: "2027-02-01", time: "10:30", guests: 2, note: "Venue confirmed" };
  assert.equal((await confirm({ ...expected, guests: 1 })).status, 400);
  assert.equal((await confirm({ ...expected, quoteId: "old-quote" })).status, 400);
  const confirmed = await confirm(expected);
  assert.equal(confirmed.status, 200);
  assert.equal((await confirmed.json()).case.status, "confirmed");
  assert.equal((await confirm(expected)).status, 200);
  assert.equal((await webhook(db, "payment_intent.succeeded", intent)).status, 200);
  assert.equal(stripe.calls.filter(({ path }) => path.endsWith("/capture")).length, 1);
  assert.deepEqual(await reservation(), { status: "confirmed", payment_status: "paid", stripe_payment_intent: intent.id });
  assert.equal((await db.first("SELECT COUNT(*) AS n FROM payments WHERE reservation_id=?", [c.reservation_id])).n, 1);
  assert.equal((await cases.getCase(db, id)).status_reason, "Venue confirmed");
  const messages = await cases.caseMessages(db, id, "partner");
  assert.deepEqual(messages.map(m => m.id), ["quote-shared:" + q.id, "booking-confirmed:" + id]);
  assert.deepEqual(JSON.parse(messages[1].body), { amount: 7000, date: "2027-02-01", time: "10:30", guests: 2 });
});

test("an expired authorization cannot be captured and replacing or canceling the quote releases its hold", async (t) => {
  const { stripe, db, id, quote } = await fixture(t);
  await register(db, stripe);
  const first = await quote({ legacy: true });
  const expired = await hold(db, stripe, id, first, -1);
  await assert.rejects(cards.capturePartnerAuthorization(db, env, first, null), /有効なカード与信/);
  assert.equal((await cases.caseDetail(db, id, "partner", origin)).quotes[0].authorization.expired, true);
  const second = await quote({ legacy: true });
  assert.equal(expired.status, "canceled");
  await assert.rejects(cards.openPartnerAuthorization(db, env, await cases.getCase(db, id), await cases.getQuote(db, first.id)), /not_payable/);
  const current = await hold(db, stripe, id, second);
  await cases.setCaseStatus(db, id, { status: "cancelled", reason: "Guest withdrew", by: actor, actor: "partner" }, Date.now(), env);
  assert.equal(current.status, "canceled");
  assert.equal((await cases.getCase(db, id)).status, "cancelled");
  assert.equal(stripe.calls.filter(({ path }) => path.endsWith("/capture")).length, 0);
});

test("quote payment precedes venue confirmation, including a repeated Stripe notification", async (t) => {
  const { stripe, db, id, quote } = await fixture(t);
  const q = await quote();
  assert.equal(q.pay_on_agreement, 1);
  const confirm = await opsConfirm(db, id);
  assert.equal((await confirm({})).status, 400);
  await register(db, stripe);
  const c = await cases.getCase(db, id);
  await cards.openPartnerAuthorization(db, env, c, q);
  const intent = [...stripe.intents.values()][0];
  assert.equal(intent.capture_method, "automatic");
  Object.assign(intent, { status: "succeeded", amount_received: q.total_jpy });
  for (let i = 0; i < 2; i++) assert.equal((await webhook(db, "payment_intent.succeeded", intent)).status, 200);
  const detail = await cases.caseDetail(db, id, "partner", origin);
  assert.equal(detail.case.displayStatus, "paid");
  assert.equal(detail.reservation.status, "provisional");
  assert.equal(detail.reservation.payment_status, "paid");
  assert.deepEqual(detail.messages.map(m => m.id), ["quote-shared:" + q.id, "quote-payment:" + q.id]);
  assert.equal((await confirm({ note: "Venue confirmed" })).status, 200);
  assert.equal((await confirm({})).status, 200);
  assert.equal((await cases.getCase(db, id)).status, "confirmed");
  assert.deepEqual((await cases.caseMessages(db, id, "partner")).map(m => m.id), ["quote-shared:" + q.id, "quote-payment:" + q.id, "booking-confirmed:" + id]);
  assert.equal(stripe.calls.filter(c => c.path.endsWith("/capture")).length, 0);
  assert.equal((await db.first("SELECT count(*) AS n FROM payments WHERE reservation_id=?", [c.reservation_id])).n, 1);
});
