import test, { after } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { openTestDb } from "./helpers/sqlite-db.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root, resolve: { alias: { "@": root } }, server: { middlewareMode: true }, logLevel: "silent" });
after(() => vite.close());
const { suggestedEmail } = await vite.ssrLoadModule("/lib/email-typo.ts");
const { issueReceipt, recoverEmail, alertDeliveryFailure } = await vite.ssrLoadModule("/lib/email-recovery.ts");

test("only suggest common typos, preserving the local part", () => {
  assert.equal(suggestedEmail("A+b@GMIAL.com"), "A+b@gmail.com");
  for (const email of ["a@gmail.com", "a@my-company.example", "a@@gmial.com"]) assert.equal(suggestedEmail(email), undefined);
});

test("single receipt, one correction, concurrent clicks and a duplicate bounce", async (t) => {
  const db = openTestDb();
  const env = { DB: db.d1, RESEND_API_KEY: "test", CONTACT_TO: "ops@example.com", SLACK_WEBHOOK_URL: "https://hooks.slack.com/services/test" };
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return new Response("ok");
  });
  const token = await issueReceipt(env, "GP-ABC123", "a@gmial.com", "ja", "12345");
  assert.ok(token);
  const post = (email, key = token, origin = "https://example.com") => recoverEmail(new Request("https://example.com/api/email-recovery", {
    method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify({ email, token: key }),
  }), env);
  assert.equal((await post("a@gmail.com", token, "https://elsewhere.test")).status, 403);
  assert.equal((await post("a@gmail.com", "a".repeat(22))).status, 410);
  assert.equal((await post("invalid")).status, 400);
  const results = await Promise.all([post("a@gmail.com"), post("a@gmail.com")]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 429]);
  assert.equal(calls[0].body.length, 2);
  assert.deepEqual(calls[0].body[0].to, ["a@gmail.com"]);
  assert.doesNotMatch(calls[0].body[0].text, /12345|gmial/);
  assert.deepEqual(calls[0].body[1].to, [env.CONTACT_TO]);
  assert.equal((await post("third@example.com")).status, 409);
  await db.run("UPDATE email_receipts SET retry_after = 0");
  assert.equal((await post("a@gmail.com")).status, 200);
  assert.equal(calls.at(-1).body.length, 1);
  const event = { type: "email.bounced", data: { email_id: "id1", tags: { receipt: "GP-ABC123" }, to: ["a@gmail.com"] } };
  const before = calls.length;
  await alertDeliveryFailure(env, event);
  await alertDeliveryFailure(env, event);
  assert.equal(calls.length, before + 1);
  assert.match(calls.at(-1).body.text, /12345/);
  await db.run("UPDATE email_receipts SET created = 0");
  assert.equal((await post("a@gmail.com")).status, 410);
  assert.equal((await db.first("SELECT count(*) AS n FROM bus_tour_enquiries")).n, 0);
  db.raw.close();
});

test("a failed Slack delivery can be retried and unrelated mail is ignored", async (t) => {
  const db = openTestDb();
  const env = { DB: db.d1, SLACK_WEBHOOK_URL: "https://hooks.slack.com/services/test" };
  let attempts = 0;
  t.mock.method(globalThis, "fetch", async () => new Response("", { status: ++attempts === 1 ? 503 : 200 }));
  const event = { type: "email.failed", data: { email_id: "second", to: ["guest@example.com"] } };
  await alertDeliveryFailure(env, event);
  assert.equal(attempts, 0);
  event.data.subject = "Receipt | KJ-E-" + "a".repeat(32);
  await assert.rejects(alertDeliveryFailure(env, event));
  await alertDeliveryFailure(env, event);
  await alertDeliveryFailure(env, event);
  assert.equal(attempts, 2);
  db.raw.close();
});
