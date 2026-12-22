import assert from "node:assert/strict";
import test, { after } from "node:test";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root, resolve: { alias: { "@": root } }, server: { middlewareMode: true } });
after(() => vite.close());
const { handleSupplierSubmission: handle, parseSupplierSubmission: parse, supplierNotification, supplierAcknowledgement } = await vite.ssrLoadModule("/lib/supplier-enquiry.ts");
const { SUPPLIER_POLICY_VERSION } = await vite.ssrLoadModule("/lib/supplier-policy.ts");
const good = { kind: "consult", company: "体験工房", name: "山田", email: "test@example.com", title: "茶道体験", phone: "03-1234-5678", message: "茶道体験の掲載について相談したいです。", websiteUrl: "https://example.com/experience", consent: true, requestId: "11111111-2222-4333-8444-555555555555" };
const photo = { filename: "tea.png", content: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO5bFZkAAAAASUVORK5CYII=" };
const env = { CONTACT_TO: "ops@example.com", RESEND_API_KEY: "test-key" };
const req = (body, headers = {}) => new Request("https://kamehame-japan.com/api/supplier", { method: "POST", headers: { "content-type": "application/json", origin: "https://kamehame-japan.com", ...headers }, body: JSON.stringify(body) });

test("consultations require company, contact, consent and a valid URL without confusing it with the honeypot", () => {
  assert.ok(parse(good));
  assert.ok(parse({ ...good, phone: "" }), "phone is optional");
  for (const [key, value] of [["company", " "], ["title", ""], ["title", "x".repeat(161)], ["phone", "x".repeat(61)], ["email", "a\r\nBcc: other@example.com"], ["consent", false], ["name", "山田\nBCC"], ["message", ""], ["requestId", "bad"], ["websiteUrl", "javascript:alert(1)"], ["websiteUrl", "https://user:pass@example.com"], ["message", "x".repeat(3001)]]) assert.equal(parse({ ...good, [key]: value }), null, key);
});

test("consultations notify operations and send a thank-you receipt without the registration link", async () => {
  const calls = [];
  const res = await handle(req(good), env, async (url, init) => { calls.push({ url, init }); return Response.json({ data: [{ id: "team-test" }, { id: "ack-test" }] }); });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).reference, `KHS-${good.requestId}`);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.resend.com/emails/batch");
  const [mail, ack] = JSON.parse(calls[0].init.body);
  assert.deepEqual(mail.to, [env.CONTACT_TO, "hello@kamehame-japan.com"]);
  assert.equal(mail.reply_to, good.email);
  assert.match(mail.text, /https:\/\/example.com\/experience/);
  assert.match(mail.text, /https:\/\/kamehame-japan.com\/business\/register\//);
  assert.equal(calls[0].init.headers["Idempotency-Key"], `supplier/consult-v2/${good.requestId}`);
  assert.match(mail.text, /電話番号: 03-1234-5678/);
  assert.match(mail.text, /体験名: 茶道体験/);
  assert.deepEqual(ack.to, [good.email]);
  assert.equal(ack.reply_to, "hello@kamehame-japan.com");
  assert.match(ack.text, /掲載のご相談をいただき、ありがとうございます/);
  assert.match(ack.text, /担当者が内容を確認/);
  assert.doesNotMatch(ack.text + ack.html, /business\/register|相談内容:|ご相談内容:/);
  assert.match(ack.html, /<html lang="ja">/);
});

test("a retry keeps the identical provider idempotency key and mail body", async () => {
  const calls = [];
  const send = async (_, init) => { calls.push(init); return Response.json({ data: [{ id: "team-test" }, { id: "ack-test" }] }); };
  await handle(req(good), env, send); await handle(req(good), env, send);
  assert.equal(calls[0].headers["Idempotency-Key"], calls[1].headers["Idempotency-Key"]);
  assert.equal(calls[0].body, calls[1].body);
});

test("invalid, cross-origin, honeypot, oversized and unconfigured requests never send", async () => {
  let sent = 0; const send = async () => { sent++; return Response.json({ data: [{ id: "team-test" }, { id: "ack-test" }] }); };
  assert.equal((await handle(req(null), env, send)).status, 400);
  assert.equal((await handle(req({ ...good, consent: false }), env, send)).status, 400);
  assert.equal((await handle(req(good, { origin: "https://other.example" }), env, send)).status, 403);
  assert.equal((await handle(req(good, { "content-type": "text/plain" }), env, send)).status, 415);
  assert.equal((await handle(req({ ...good, website: "spam" }), env, send)).status, 200);
  assert.equal((await handle(req({ ...good, message: "x".repeat(96001) }), env, send)).status, 413);
  assert.equal((await handle(req(good), {}, send)).status, 503);
  assert.equal((await handle(req(good), { ...env, KH_ENV: "staging" }, send)).status, 503);
  assert.equal((await handle(req(good), { ...env, KH_ENV: "staging", NOTIFY_ALLOWLIST: env.CONTACT_TO }, send)).status, 503, "visitor acknowledgement is also allowlisted in staging");
  assert.equal(sent, 0);
});

test("mail-provider errors and timeouts never show a successful receipt", async () => {
  for (const send of [async () => new Response("error", { status: 500 }), async () => { throw new Error("timeout"); }, async () => Response.json({}), async () => Response.json({ data: [{ id: "team-only" }] }), async () => Response.json({ data: [{ id: "team" }, {}] })]) {
    const res = await handle(req(good), env, send);
    assert.equal(res.status, 502); assert.equal((await res.json()).ok, false);
  }
});

test("detailed registrations require all details, integer prices and the current policy; all prices stay in the team notification", async () => {
  const apply = { ...good, kind: "apply", policyVersion: SUPPLIER_POLICY_VERSION, location: "東京都", category: "茶道", title: "茶道体験", description: "茶道の体験です", duration: "90分", capacity: "2〜8名", availability: "毎日", languages: "日本語", meetingPoint: "茶室", meetingMapUrl: "https://maps.google.com/?q=Tokyo", snsUrl: "https://instagram.com/tea", photos: [photo], photoPromotionConsent: false, included: "お茶", cancellation: "3日前まで無料", priceUnit: "1名", retailPrice: "10000", wholesalePrice: "7500" };
  assert.ok(parse(apply));
  assert.equal(parse({ ...apply, photos: [] }), null, "a shared drive link cannot replace a directly uploaded photo");
  assert.equal(parse({ ...apply, photos: [{ ...photo, filename: "tea.pdf" }] }), null);
  assert.equal(parse({ ...apply, photoPromotionConsent: "true" }), null);
  assert.equal(parse({ ...apply, meetingMapUrl: "javascript:alert(1)" }), null);
  assert.equal(parse({ ...apply, snsUrl: "https://user:pass@example.com" }), null);
  for (const [key, value] of [["title", ""], ["languages", ""], ["retailPrice", "0"], ["wholesalePrice", "1.1"], ["policyVersion", "outdated"]]) assert.equal(parse({ ...apply, [key]: value }), null);
  const note = supplierNotification(parse(apply));
  assert.match(note.text, /審査と掲載条件の合意が必要/);
  assert.match(note.text, /5〜10％/);
  assert.match(note.text, /希望卸価格（税込・円）: 7500/);
  assert.match(note.text, /SNS等での写真利用許可：許可なし/);
  assert.match(note.text, /予約確定後に共有/);
  const requests = [];
  const res = await handle(req(apply), env, async (_, init) => { requests.push(JSON.parse(init.body)); return Response.json({ id: "application-test" }); });
  assert.deepEqual(requests[0].attachments, [photo]);
  const receipt = await res.json();
  assert.equal(receipt.ok, true); assert.equal(JSON.stringify(receipt).includes("7500"), false);
});

test("cross-origin requests do not consume a shared network's quota", async () => {
  const ip = "192.0.2.233", send = async () => Response.json({ data: [{ id: "team" }, { id: "ack" }] });
  for (let i = 0; i < 12; i++) {
    const hostile = req(good, { "cf-connecting-ip": ip, origin: "https://hostile.example", "content-type": "text/plain" });
    Object.defineProperty(hostile, "body", { get() { throw new Error("origin rejection must not read body"); } });
    assert.equal((await handle(hostile, env, send)).status, 403);
  }
  assert.equal((await handle(req(good, { "cf-connecting-ip": ip }), env, send)).status, 200);
});

test("the per-IP burst limit stops repeated submissions", async () => {
  let sends = 0;
  const send = async () => { sends++; return Response.json({ data: [{ id: "team-test" }, { id: "ack-test" }] }); };
  for (let i = 0; i < 10; i++) assert.equal((await handle(req(good, { "cf-connecting-ip": "192.0.2.1" }), env, send)).status, 200);
  assert.equal((await handle(req(good, { "cf-connecting-ip": "192.0.2.1" }), env, send)).status, 429);
  assert.equal(sends, 10);
});

test("invalid and oversized requests consume quota before the body is read", async () => {
  const ip = "192.0.2.231";
  let sends = 0;
  const send = async () => { sends++; return Response.json({ data: [{ id: "team" }, { id: "ack" }] }); };
  // Previously these were rejected before the guard and never counted.
  for (let i = 0; i < 4; i++) {
    const invalid = req({ ...good, attachments: [{ filename: "rates.pdf", content: "bad" }] }, { "cf-connecting-ip": ip });
    assert.equal((await handle(invalid, env, send)).status, 400);
  }
  for (let i = 0; i < 6; i++) {
    const oversized = req(good, { "cf-connecting-ip": ip, "content-length": String(13 * 1024 * 1024) });
    assert.equal((await handle(oversized, env, send)).status, 413);
  }
  const blocked = req(good, { "cf-connecting-ip": ip });
  Object.defineProperty(blocked, "body", { get() { throw new Error("rate limit must not touch the body"); } });
  assert.equal((await handle(blocked, env, send)).status, 429);
  assert.equal(sends, 0);
  assert.equal((await handle(req(good, { "cf-connecting-ip": "192.0.2.232" }), env, send)).status, 200, "other IPs keep their own quota");
});


test("receipt HTML escapes company and name, and never reflects the arbitrary message", () => {
  const ack = supplierAcknowledgement(parse({ ...good, company: '<img src="bad" onerror="alert(1)">', name: '<script>bad()</script>', message: 'https://untrusted.example/offer' }));
  assert.doesNotMatch(ack.html, /<img|<script|onerror="|untrusted\.example/);
  assert.match(ack.html, /&lt;img/);
  assert.match(ack.text, /このメールにそのままご返信/);
});

test("brochure requests fall back to a fixed PDF link without DB and separate lead notification", async () => {
  const lead = {kind:"brochure", company:"工房", name:"田中", email:good.email, consent:true, requestId:good.requestId};
  for (const key of ["company","email","name","consent"]) assert.equal(parse({...lead,[key]:null}),null);
  let calls=0;
  const res=await handle(req(lead),env,async(url,init)=>{
    calls++;
    assert.match(url,/emails\/batch$/);
    const [ops,mail]=JSON.parse(init.body);
    assert.match(ops.subject,/資料請求/);
    assert.equal(ops.reply_to,lead.email);
    assert.deepEqual(mail.to,[lead.email]);
    assert.match(mail.html,/href="https:\/\/kamehame-japan\.com\/kamehame-business\.pdf"/);
    assert.match(mail.text,/kamehame-business\.pdf/);
    assert.doesNotMatch(mail.text,/register/);
    return Response.json({data:[{id:"team"},{id:"delivery"}]});
  });
  assert.equal(res.status,200);
  assert.equal(calls,1);
});

test("tracked guide links, first click, prefetch, deduplication and calendar fallback", async () => {
  const { DatabaseSync } = await import("node:sqlite");
  const { readFileSync } = await import("node:fs");
  const { recordBrochureClick } = await vite.ssrLoadModule("/lib/supplier-brochure.ts");
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(root+"/migrations/0044_supplier_brochure_clicks.sql","utf8"));
  db.exec(readFileSync(root+"/migrations/0045_brochure_company.sql","utf8"));
  const DB = {batch(){},prepare(sql){const q=db.prepare(sql);return {bind(...x){return {first:()=>q.get(...x),run:()=>({meta:q.run(...x)})}}}}};
  const mock = {...env, DB,CONTACT_TO:"hello@kamehame-japan.com"};
  const lead = {...good, kind:"brochure"};
  const mails=[];
  const send = async (_,init)=>{mails.push(JSON.parse(init.body));return Response.json({data:[{id:"t"},{id:"r"}]})};
  for(let i=0;i<2;i++)assert.equal((await handle(req(lead,{"cf-connecting-ip":"192.0.2.12"}),mock,send)).status,200);
  const [ops,mail]=mails[0];
  assert.deepEqual(ops.to,[mock.CONTACT_TO]);
  assert.equal(mail.text,mails[1][1].text);
  assert.match(mail.text,/体験工房\n山田 様/);
  assert.ok(mail.html.includes('href="https://timerex.net/s/prosent/d56a1b4f"'));
  assert.ok(mail.text.includes('https://timerex.net/s/prosent/d56a1b4f'));
  assert.match(supplierAcknowledgement(parse(lead),undefined,"https://example.com/book").html,/href="https:\/\/example\.com\/book"/);
  const url=mail.text.match(/https:\/\/kamehame-japan.com\/business\/guide\/[a-f0-9-]{36}/)[0];
  assert.equal(mail.html.split(url).length,2);
  assert.ok(mail.html.includes('href="'+url+'"'));
  assert.equal(db.prepare("select company from supplier_brochure_clicks").get().company,lead.company);
  const log=init=>recordBrochureClick(new Request(url,init),mock,url.split("/").pop(),send);
  await log({method:"HEAD"});await log({headers:{purpose:"prefetch"}});await log({headers:{"user-agent":"Slackbot 1.0"}});
  assert.equal(mails.length,2);
  await log();await log();
  assert.equal(mails.length,2);
  assert.ok(db.prepare("select first_clicked_at,last_clicked_at from supplier_brochure_clicks").get().first_clicked_at);
  assert.equal(db.prepare("select clicks from supplier_brochure_clicks").get().clicks,2);
  db.close();
});

test("both LP receipts provide optional TimeRex scheduling and email replies", () => {
  for (const kind of ["consult", "brochure"]) {
    const parsed = parse({ ...good, kind });
    for (const schedule of [undefined, "", "javascript:alert(1)"]) {
      const ack = supplierAcknowledgement(parsed, undefined, schedule);
      for (const body of [ack.html, ack.text]) {
        assert.equal(body.split("https://timerex.net/s/prosent/d56a1b4f").length, 2);
        assert.match(body, /無料オンライン相談を予約する（30分）/);
        assert.match(body, /メールでのご相談も承ります/);
        assert.doesNotMatch(body, /javascript:|2〜3候補/);
      }
    }
  }
});
