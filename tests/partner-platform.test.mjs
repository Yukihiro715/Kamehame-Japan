// Partner platform, step 2a (docs/PARTNER_PLATFORM_STAGE1.md 4.1–4.3): hotels
// read as partner sites after the migration, type and features are
// independent (T-N01), an individual guide or a branch-less agency is one
// entity with one site (T-N02), and a site with link referral switched off
// gives no new referral session while everything else stays as it was.
import assert from "node:assert/strict";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { openTestDb } from "./helpers/sqlite-db.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root, resolve: { alias: { "@": root } }, server: { middlewareMode: true, hmr: false }, logLevel: "silent" });
after(() => vite.close());
const { handlePortalApi } = await vite.ssrLoadModule("/lib/portal/api.ts");
const links = await vite.ssrLoadModule("/lib/referral/links.ts");

const ORIGIN = "https://staging.example";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1";
const now = new Date("2026-11-06T03:00:00Z").toISOString();

function client(db, jar = new Map(), overrides = {}) {
  const env = { DB: db.d1, KH_ENV: "staging", ...overrides };
  return { db,
    async call(method, path, body) {
      const headers = new Headers();
      if (method !== "GET") { headers.set("content-type", "application/json"); headers.set("origin", ORIGIN); headers.set("x-kh-portal", "1"); }
      if (jar.size) headers.set("cookie", [...jar].map(([k, v]) => `${k}=${v}`).join("; "));
      const res = await handlePortalApi(new Request(`${ORIGIN}/api/portal/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), env, path.split("?")[0].split("/"));
      for (const sc of res.headers.getSetCookie?.() ?? []) { const [kv] = sc.split(";"); const [k, v] = kv.split("="); if (v) jar.set(k, v); else jar.delete(k); }
      return { status: res.status, body: (res.headers.get("content-type") ?? "").includes("json") ? await res.json() : null };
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
async function seed(db) {
  await db.batch([
    { sql: `INSERT INTO users (id, email, name, status, created_at) VALUES ('u-admin', 'admin@example.com', 'Admin', 'active', ?)`, params: [now] },
    { sql: `INSERT INTO memberships (id, user_id, role, scope_type, scope_id, created_at) VALUES ('m-admin', 'u-admin', 'ops_admin', 'ops', NULL, ?)`, params: [now] },
    // A hotel from before the migration: no partner columns given.
    { sql: `INSERT INTO partner_legal_entities (id, name, created_at, updated_at) VALUES ('le1', 'Example Hotels Co.', ?, ?)`, params: [now, now] },
    { sql: `INSERT INTO hotels (id, legal_entity_id, public_id, name, created_at, updated_at) VALUES ('hA', 'le1', 'HP-0001', 'Hotel A', ?, ?)`, params: [now, now] },
    { sql: `INSERT INTO settlement_profiles (id, legal_entity_id, name, valid_from, created_at, updated_at) VALUES ('spA', 'le1', 'A payout', '2026-01-01', ?, ?)`, params: [now, now] },
    { sql: `INSERT INTO settlement_profile_hotels (profile_id, hotel_id, valid_from) VALUES ('spA', 'hA', '2026-01-01')` },
  ]);
}

test("after the migration an existing hotel reads as hotel / company / link referral and settlement on; the old roles still work", async () => {
  const db = openTestDb(); await seed(db);
  const ops = client(db); await signIn(ops, "admin@example.com", "ops");
  const list = (await ops.call("GET", "ops/partners")).body;
  // Migrations seed demo sites beside the test's hotel; look at the legacy hotel alone.
  assert.deepEqual(list.entities.filter((e) => e.id === "le1").map((e) => [e.partner_type, e.entity_kind]), [["hotel", "company"]]);
  const hA = list.hotels.find((h) => h.id === "hA");
  assert.deepEqual(hA.features, { refer: true, cases: false, settlement: true, members: false });
  assert.equal(hA.site_kind, "hotel");
  assert.equal((await ops.call("POST", "ops/hotels/hA/members", { email: "front@hotel-a.example", role: "hotel_viewer" })).status, 200);
  assert.equal((await ops.call("POST", "ops/hotels/hA/members", { email: "x@hotel-a.example", role: "partner_agent" })).status, 403, "relay roles need the relay feature, whatever the type");
});

test("T-N01: type and features are independent; T-N02: an agency without branches and an individual guide are one entity with one site", async () => {
  const db = openTestDb(); await seed(db);
  const ops = client(db); await signIn(ops, "admin@example.com", "ops");
  // An agency that may only refer links.
  const agency = (await ops.call("POST", "ops/legal-entities", { name: "Sakura Travel", partnerType: "agency", entityKind: "company", contactEmail: "desk@sakura.example", loginEmail: "Admin@Sakura.example", representativeName: "佐藤 美咲", statementEmail: "billing@sakura.example", withSite: true, features: { refer: true, cases: false, settlement: true, members: false } })).body;
  assert.ok(agency.site?.id, "withSite creates the one site");
  const d1 = (await ops.call("GET", `ops/hotels/${agency.site.id}`)).body;
  assert.equal(d1.entity.login_email, "admin@sakura.example");
  assert.equal(d1.entity.representative_name, "佐藤 美咲");
  assert.equal(d1.entity.statement_email, "billing@sakura.example");
  assert.equal(d1.entity.contact_email, "desk@sakura.example");
  assert.equal(d1.hotel.site_kind, "branch"); assert.equal(d1.entity.partner_type, "agency"); assert.deepEqual(d1.hotel.features.cases, false);
  assert.equal(d1.profiles.length, 1, "a settlement profile like a hotel's");
  assert.equal((await ops.call("POST", `ops/hotels/${agency.site.id}/members`, { email: "a@sakura.example", role: "partner_manager" })).status, 403);
  // Switch the relay on without touching the type: the role can now be given.
  assert.equal((await ops.call("POST", `ops/hotels/${agency.site.id}`, { features: { cases: true } })).status, 200);
  const d2 = (await ops.call("GET", `ops/hotels/${agency.site.id}`)).body;
  assert.deepEqual(d2.hotel.features, { refer: true, cases: true, settlement: true, members: true }); assert.equal(d2.entity.partner_type, "agency");
  assert.equal((await ops.call("POST", `ops/hotels/${agency.site.id}/members`, { email: "a@sakura.example", role: "partner_manager" })).status, 200);
  // A hotel may relay bookings too.
  assert.equal((await ops.call("POST", "ops/hotels/hA", { features: { cases: true } })).status, 200);
  assert.equal((await ops.call("POST", "ops/hotels/hA/members", { email: "x@hotel-a.example", role: "partner_agent" })).status, 200);
  // An individual guide.
  const guide = (await ops.call("POST", "ops/legal-entities", { name: "Yamada Taro", partnerType: "guide", entityKind: "individual", withSite: true })).body;
  const g = (await ops.call("GET", `ops/hotels/${guide.site.id}`)).body;
  assert.equal(g.hotel.site_kind, "guide"); assert.equal(g.entity.entity_kind, "individual"); assert.equal(g.hotel.name, "Yamada Taro");
  assert.equal((await ops.call("POST", `ops/hotels/${guide.site.id}/members`, { email: "taro@guide.example", role: "hotel_viewer" })).status, 200);
  const taro = client(db); await signIn(taro, "taro@guide.example", "hotel");
  const me = (await taro.call("GET", "hotel/me")).body;
  assert.equal(me.hotels.length, 1); assert.equal(me.hotels[0].site_kind, "guide"); assert.equal(me.hotels[0].features.refer, true);
  assert.equal((await taro.call("GET", `hotel/dashboard?hotel=${guide.site.id}`)).status, 200);
  assert.equal((await taro.call("GET", `hotel/dashboard?hotel=hA`)).status, 403, "another partner's site stays closed");
  // Entity details can be corrected.
  assert.equal((await ops.call("POST", `ops/legal-entities/${guide.id}`, { registrationStatus: "unregistered", contactEmail: "taro@guide.example" })).status, 200);
  assert.equal((await ops.call("GET", "ops/partners")).body.entities.find((e) => e.id === guide.id).registration_status, "unregistered");
});

test("link referral switched off: no new links or material, arrivals still reach the page without a session; switched back on, as before", async () => {
  const db = openTestDb(); await seed(db);
  const ops = client(db); await signIn(ops, "admin@example.com", "ops");
  const link = (await ops.call("POST", "ops/hotels/hA/links", { medium: "brochure", kind: "qr" })).body.link;
  const on = await links.handleReferralArrival(db, { token: link.token, userAgent: UA });
  assert.ok(on.setCookie, "a session while referral is on");
  assert.equal((await ops.call("POST", "ops/hotels/hA", { features: { refer: false } })).status, 200);
  const off = await links.handleReferralArrival(db, { token: link.token, userAgent: UA });
  assert.equal(off.setCookie, undefined, "no session while referral is off"); assert.equal(off.redirect, on.redirect, "the visitor still reaches the page");
  assert.equal((await ops.call("POST", "ops/hotels/hA/links", { medium: "front", kind: "url" })).status, 403);
  assert.equal((await ops.call("POST", "ops/hotels/hA/members", { email: "front@hotel-a.example", role: "hotel_viewer" })).status, 200);
  const front = client(db); await signIn(front, "front@hotel-a.example", "hotel");
  assert.equal((await front.call("POST", "hotel/materials", { hotel: "hA" })).status, 403);
  assert.equal((await front.call("GET", "hotel/dashboard?hotel=hA")).status, 200, "the dashboard is not a referral feature");
  assert.equal((await ops.call("POST", "ops/hotels/hA", { features: { refer: true } })).status, 200);
  assert.ok((await links.handleReferralArrival(db, { token: link.token, userAgent: UA })).setCookie);
  assert.equal((await front.call("POST", "hotel/materials", { hotel: "hA" })).status, 200);
});

test("the Prosent master and partner manager issue scoped accounts with single-use password setup", async (t) => {
  const db = openTestDb();
  await seed(db);
  const { OPS_MASTER_EMAIL } = await vite.ssrLoadModule("/lib/portal/auth.ts");
  const mail = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://api.resend.com/emails");
    mail.push(JSON.parse(init.body));
    return Response.json({ id: "fixture" });
  });
  const env = { RESEND_API_KEY: "fixture-only", NOTIFY_ALLOWLIST: "@example.com,@prosent.co.jp" };
  const master = client(db, new Map(), env);
  const lastToken = () => /#password-token=([\w-]+)/.exec(mail.at(-1)?.text ?? "")?.[1];
  async function setup(portal, email, kind) {
    const token = lastToken();
    assert.ok(token);
    const password = "Fixture-Password-2468!";
    assert.equal((await portal.call("POST", "auth/password-set", { token, password, kind })).status, 200);
    assert.equal((await portal.call("POST", "auth/password-set", { token, password, kind })).status, 400);
    assert.equal((await portal.call("POST", "auth/password-login", { email, password, kind })).status, 200);
  }
  assert.equal((await master.call("POST", "auth/password-request", { email: OPS_MASTER_EMAIL, kind: "ops" })).status, 200);
  await setup(master, OPS_MASTER_EMAIL, "ops");
  assert.equal((await master.call("GET", "ops/me")).body.isMaster, true);
  await master.call("POST", "ops/hotels/hA", { features: { cases: true } });
  const manager = client(db, new Map(), env);
  const managerInvitation = await master.call("POST", "ops/hotels/hA/members", {
    email: "manager@example.com", role: "partner_manager",
  });
  assert.equal(managerInvitation.status, 200);
  assert.equal(managerInvitation.body.mail, "sent");
  assert.ok(!JSON.stringify(managerInvitation.body).includes(lastToken()));
  await setup(manager, "manager@example.com", "hotel");
  assert.equal((await manager.call("GET", "hotel/staff?hotel=hA")).body.members[0].role, "partner_manager");
  assert.equal((await manager.call("POST", "hotel/staff", { hotel: "another-site", email: "agent@example.com" })).status, 403);

  const missingName = await manager.call("POST", "hotel/staff", { hotel: "hA", name: "  ", email: "unnamed@example.com" });
  assert.equal(missingName.status, 400);
  assert.equal(await db.first("SELECT id FROM users WHERE email='unnamed@example.com'"), null);
  const agent = client(db);
  const invitation = await manager.call("POST", "hotel/staff", {
    hotel: "hA", email: "agent@example.com", name: "Test Agent", role: "partner_manager",
  });
  assert.equal(invitation.status, 200);
  assert.equal(invitation.body.mail, "sent");
  assert.ok(!JSON.stringify(invitation.body).includes(lastToken()));
  await setup(agent, "agent@example.com", "hotel");
  const roster = (await manager.call("GET", "hotel/staff?hotel=hA")).body.members;
  assert.equal(roster.find((member) => member.email === "agent@example.com").role, "partner_agent");
  assert.equal(roster.find((member) => member.email === "agent@example.com").passwordSet, 1);
  assert.equal((await agent.call("GET", "hotel/staff?hotel=hA")).status, 403);
  assert.equal((await agent.call("POST", "hotel/staff", { hotel: "hA", email: "third@example.com" })).status, 403);

  const otherDevice = client(db);
  const credentials = {kind:"hotel",email:"agent@example.com",password:"Fixture-Password-2468!"};
  const changed = "Second-Fixture-Password!";
  assert.equal((await otherDevice.call("POST","auth/password-login",credentials)).status,200);
  await manager.call("POST","auth/password-request",{email:credentials.email,kind:"hotel"});
  const pendingToken = lastToken();
  assert.ok(pendingToken);
  assert.equal((await agent.call("POST","auth/partner-password-change",{currentPassword:"incorrect",password:changed})).status,400);
  assert.equal((await agent.call("GET","hotel/me")).status,200);
  assert.equal((await agent.call("POST","auth/partner-password-change",{currentPassword:credentials.password,password:changed})).status,200);
  assert.equal((await otherDevice.call("GET","hotel/me")).status,401);
  assert.equal((await agent.call("POST","auth/password-set",{kind:"hotel",token:pendingToken,password:credentials.password})).status,400);
  assert.notEqual((await agent.call("POST","auth/password-login",credentials)).status,200);
  assert.equal((await agent.call("POST","auth/password-login",{...credentials,password:changed})).status,200);
  assert.equal((await manager.call("GET","hotel/me")).status,200);

  const pending = await manager.call("POST","hotel/staff",{hotel:"hA",name:"Invite fixture",email:"pending@example.com"});
  const initial = lastToken();
  assert.equal(pending.status,200);
  const pendingRoster = (await manager.call("GET","hotel/staff?hotel=hA")).body.members;
  const membershipPath = "hotel/staff/" + pendingRoster.find(m=>m.email==="pending@example.com").userId;
  assert.equal((await agent.call("POST",membershipPath+"/remove",{hotel:"hA"})).status,403);
  assert.equal((await manager.call("POST",membershipPath+"/resend",{hotel:"hA"})).body.mail,"sent");
  const resent = lastToken();
  assert.notEqual(resent, initial);
  assert.equal((await manager.call("POST",membershipPath+"/remove",{hotel:"hA"})).body.ok,true);
  for (const token of [initial,resent]) assert.equal((await agent.call("POST","auth/password-set",{kind:"hotel",token,password:changed})).status,400);
  assert.equal((await manager.call("GET","hotel/staff?hotel=hA")).body.members.some(m=>m.email==="pending@example.com"),false);
  assert.equal((await manager.call("POST","hotel/staff/"+roster.find(m=>m.email==="agent@example.com").userId+"/remove",{hotel:"hA"})).body.ok,true);
  assert.notEqual((await agent.call("GET","hotel/me")).status,200);

  const { createReservation } = await vite.ssrLoadModule("/lib/referral/reservations.ts");
  const booking = { flow: "experience", experienceSlug: "kanji-name-calligraphy", lines: [] };
  const referral = { basis: "manual", hotelId: "hA", chainProfileId: "spA" };
  const confirmed = await createReservation(db, { ...booking, requestId: "confirmed-fixture" }, referral);
  await db.run("UPDATE reservations SET status='confirmed' WHERE id=?", [confirmed.id]);
  await createReservation(db, { ...booking, requestId: "provisional-fixture" }, referral);
  await createReservation(db, { ...booking, requestId: "unattributed-fixture" }, null);
  assert.deepEqual((await master.call("GET", "ops/hotels/hA")).body.reservations,
    { total: 2, pending: 1, confirmed: 1, completed: 0, cancelled: 0, noShow: 0 });
  assert.equal((await master.call("GET", "ops/reservations?hotel=hA")).body.rows.length, 2);
});
