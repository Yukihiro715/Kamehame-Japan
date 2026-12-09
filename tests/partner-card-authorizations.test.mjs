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
  t.mock.method(globalThis, "fetch", async (input, init = {}) => {
    const path = new URL(typeof input === "string" ? input : input.url).pathname;
    const method = init.method ?? "GET";
    const form = new URLSearchParams(init.body ?? "");
    calls.push({ method, path });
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
      assert.equal(form.get("capture_method"), "manual");
      assert.equal(form.has("confirm"), false);
      assert.equal(form.get("payment_method"), "pm_saved");
      const key = new Headers(init.headers).get("idempotency-key");
      assert.ok(key);
      if (seen.has(key)) return Response.json(intents.get(seen.get(key)));
      const id = `pi_fixture_${intents.size + 1}`;
      const intent = {
        id, status: "requires_confirmation", capture_method: "manual", amount: Number(form.get("amount")),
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
  return { calls, intents, get setup() { return setup; } };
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
  const { id } = await cases.createCase(db, { siteId: site, userId: actor, by: actor, kind: "experience", experience: "kanji-name-calligraphy", customerName: "Customer" });
  async function quote() {
    const draft = await cases.createQuote(db, id, { by: actor, lines: [{ kind: "base", description: "Experience", quantity: 2, unitJpy: 3500 }] });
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

test("saved card authorization leaves the ledger unpaid until a single capture confirms the reservation", async (t) => {
  const { stripe, db, id, quote } = await fixture(t);
  const q = await quote();
  const c = await cases.getCase(db, id);
  await assert.rejects(cards.openPartnerAuthorization(db, env, c, q), /partner_card_required/);
  await register(db, stripe);
  const intent = await hold(db, stripe, id, q);
  assert.equal((await cases.caseDetail(db, id, "partner", origin)).quotes[0].authorization.status, "requires_capture");
  const reservation = () => db.first("SELECT status,payment_status,stripe_payment_intent FROM reservations WHERE id=?", [c.reservation_id]);
  assert.deepEqual(await reservation(), { status: "provisional", payment_status: "unpaid", stripe_payment_intent: null });
  assert.equal(await cards.capturePartnerAuthorization(db, env, q, "Venue confirmed"), id);
  assert.equal(await cards.capturePartnerAuthorization(db, env, q, "Retried"), null);
  assert.equal((await webhook(db, "payment_intent.succeeded", intent)).status, 200);
  assert.equal(stripe.calls.filter(({ path }) => path.endsWith("/capture")).length, 1);
  assert.deepEqual(await reservation(), { status: "confirmed", payment_status: "paid", stripe_payment_intent: intent.id });
  assert.equal((await db.first("SELECT COUNT(*) AS n FROM payments WHERE reservation_id=?", [c.reservation_id])).n, 1);
  assert.equal((await cases.getCase(db, id)).status_reason, "Venue confirmed");
});

test("an expired authorization cannot be captured and replacing or canceling the quote releases its hold", async (t) => {
  const { stripe, db, id, quote } = await fixture(t);
  await register(db, stripe);
  const first = await quote();
  const expired = await hold(db, stripe, id, first, -1);
  await assert.rejects(cards.capturePartnerAuthorization(db, env, first, null), /有効なカード与信/);
  assert.equal((await cases.caseDetail(db, id, "partner", origin)).quotes[0].authorization.expired, true);
  const second = await quote();
  assert.equal(expired.status, "canceled");
  await assert.rejects(cards.openPartnerAuthorization(db, env, await cases.getCase(db, id), await cases.getQuote(db, first.id)), /not_payable/);
  const current = await hold(db, stripe, id, second);
  await cases.setCaseStatus(db, id, { status: "cancelled", reason: "Guest withdrew", by: actor, actor: "partner" }, Date.now(), env);
  assert.equal(current.status, "canceled");
  assert.equal((await cases.getCase(db, id)).status, "cancelled");
  assert.equal(stripe.calls.filter(({ path }) => path.endsWith("/capture")).length, 0);
});
