// "Popular right now": demand ranking from the ledger, the manual order, and
// the default order when there is no demand (lib/popular.ts).
import assert from "node:assert/strict";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { openTestDb } from "./helpers/sqlite-db.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root, resolve: { alias: { "@": root } }, server: { middlewareMode: true }, logLevel: "silent" });
after(() => vite.close());
const P = await vite.ssrLoadModule("/lib/popular.ts");
const { d1Db } = await vite.ssrLoadModule("/lib/referral/db.ts");

const NOW = new Date("2026-11-03T03:00:00Z");
const day = (n) => new Date(NOW.getTime() - n * 86400000).toISOString();
async function reservation(db, slug, i, at, status = "confirmed") {
  await db.run(`INSERT INTO reservations (id, request_id, flow, experience_slug, status, created_at, updated_at) VALUES (?, ?, 'experience', ?, ?, ?, ?)`, [`r${i}`, `rq${i}`, slug, status, at, at]);
}

test("no demand: the default order, live experiences only, four cards; the bus tours only where their page is shown", async () => {
  const db = d1Db(openTestDb().d1);
  const r = await P.popularSlugs(db, NOW);
  assert.equal(r.mode, "auto");
  assert.ok(!r.slugs.includes("golf-bus"), "no bus card while the shared-bus page is hidden");
  assert.deepEqual(r.slugs.slice(0, 4), P.DEFAULT_POPULAR.filter((s) => s !== "golf-bus").slice(0, 4)); assert.equal(r.slugs.length, 8, "spare candidates for languages that lack some");
  assert.deepEqual((await P.popularSlugs(null, NOW)).slugs, r.slugs, "without a database the same default order");
  const withBus = await P.popularSlugs(db, NOW, { bus: true });
  assert.deepEqual(withBus.slugs.slice(0, 4), ["evening-with-geiko", "mt-fuji-golf-day", "golf-bus", "shibuya-ramen-class"], "the booking service and the bus tours are separate cards");
});

test("demand ranks: reservations count three, bus enquiries one and go to the bus tours, cancelled and old ones ignored, padded from the default", async () => {
  const db = d1Db(openTestDb().d1);
  await reservation(db, "shibuya-ramen-class", 1, day(3));
  await reservation(db, "shibuya-ramen-class", 2, day(10));
  await reservation(db, "kanji-name-calligraphy", 3, day(5));
  await reservation(db, "kanji-name-calligraphy", 4, day(6), "cancelled");
  await reservation(db, "evening-with-geiko", 5, day(120), "confirmed"); // outside the window
  await reservation(db, "asakusa-soba-making-class", 6, day(1)); // preview: never shown
  await reservation(db, "mt-fuji-golf-day", 7, day(8)); // the course booking service, on its own demand
  for (let i = 0; i < 4; i++) await db.run(`INSERT INTO bus_tour_enquiries (id, reference, request_id, tour_id, tour_date, course, pickup, people, source_yen, fee_yen, per_person_yen, tours_yen, rentals_yen, total_yen, name, email, status, created_at, updated_at) VALUES (?, ?, ?, '1-1-1', '2026-11-20', 'c', 'p', 1, 1, 1, 1, 1, 0, 1, 'n', 'e', 'received', ?, ?)`, [`b${i}`, `GP-${i}`, `u${i}`, day(2), day(2)]);
  const r = await P.popularSlugs(db, NOW, { bus: true });
  assert.deepEqual(r.demand.map((d) => [d.slug, d.score]), [["shibuya-ramen-class", 6], ["golf-bus", 4], ["asakusa-soba-making-class", 3], ["kanji-name-calligraphy", 3], ["mt-fuji-golf-day", 3]]);
  assert.deepEqual(r.demand.find((d) => d.slug === "mt-fuji-golf-day"), { slug: "mt-fuji-golf-day", reservations: 1, enquiries: 0, score: 3 }, "bus enquiries no longer count towards the booking service");
  assert.deepEqual(r.slugs.slice(0, 4), ["shibuya-ramen-class", "golf-bus", "kanji-name-calligraphy", "mt-fuji-golf-day"]);
  assert.deepEqual((await P.popularSlugs(db, NOW)).slugs.slice(0, 4), ["shibuya-ramen-class", "kanji-name-calligraphy", "mt-fuji-golf-day", "evening-with-geiko"], "with the bus page hidden its enquiries rank nothing");
  // A partner case for the bus day is a reservation under the same slug: three points on top of the enquiries.
  await reservation(db, "golf-bus", 8, day(4));
  const top = await P.popularSlugs(db, NOW, { bus: true });
  assert.deepEqual(top.demand[0], { slug: "golf-bus", reservations: 1, enquiries: 4, score: 7 });
  assert.equal(top.slugs[0], "golf-bus");
  const ov = await P.popularOverview(db, NOW, { bus: true });
  assert.equal(ov.effective[0].slug, "golf-bus"); assert.equal(ov.effective[0].title, "乗合バスゴルフツアー"); assert.ok(ov.experiences.every((e) => e.title && e.city));
  assert.ok(ov.experiences.some((e) => e.slug === "golf-bus"), "the bus tours can be picked by hand");
  assert.ok(!(await P.popularOverview(db, NOW)).experiences.some((e) => e.slug === "golf-bus"));
});

test("manual order wins, unknown and preview slugs are dropped, the page's language and cache behave", async () => {
  const db = d1Db(openTestDb().d1);
  await reservation(db, "shibuya-ramen-class", 1, day(3));
  const saved = await P.savePopularSetting(db, { mode: "manual", slugs: ["kyoto-garden-teahouse-tea-ceremony", "nope", "asakusa-soba-making-class", "golf-bus", "mt-fuji-golf-day"], by: "ops@example.com" });
  assert.deepEqual(saved.slugs, ["kyoto-garden-teahouse-tea-ceremony", "mt-fuji-golf-day"], "the bus tours cannot be saved while their page is hidden");
  const r = await P.popularSlugs(db, NOW);
  assert.equal(r.mode, "manual");
  assert.deepEqual(r.slugs.slice(0, 4), ["kyoto-garden-teahouse-tea-ceremony", "mt-fuji-golf-day", "evening-with-geiko", "shibuya-ramen-class"]);
  P.resetPopularCache();
  const ja = await P.popularItems(db, "ja", NOW);
  assert.equal(ja.length, 4, "four cards even though the Japanese catalog lacks the garden tea ceremony"); assert.equal(ja[0].slug, "mt-fuji-golf-day");
  P.resetPopularCache(); const en = await P.popularItems(db, "en", NOW); assert.equal(en[0].slug, "kyoto-garden-teahouse-tea-ceremony"); assert.match(ja[0].experience.title, /[぀-ヿ一-鿿]/, "Japanese title on the Japanese page");
  assert.ok(en.every((item) => item.kind === "experience"));
  await assert.rejects(P.savePopularSetting(db, { mode: "manual", slugs: [], by: "ops@example.com" }), /slugs_required/);
  const log = await db.first(`SELECT action, actor FROM audit_logs WHERE action = 'popular.update'`);
  assert.deepEqual(log, { action: "popular.update", actor: "ops@example.com" });
});

test("the bus tours are a card of their own: picked by hand, shown beside the booking service, in every language", async () => {
  const db = d1Db(openTestDb().d1);
  const saved = await P.savePopularSetting(db, { mode: "manual", slugs: ["golf-bus", "mt-fuji-golf-day"], by: "ops@example.com" }, { bus: true });
  assert.deepEqual(saved.slugs, ["golf-bus", "mt-fuji-golf-day"]);
  for (const lang of ["en", "ja", "es", "fr", "zh-tw"]) {
    P.resetPopularCache();
    const items = await P.popularItems(db, lang, NOW, { bus: true });
    assert.equal(items.length, 4, lang);
    assert.deepEqual(items[0], { kind: "bus", slug: "golf-bus" }, `${lang}: the bus card first`);
    assert.equal(items[1].kind, "experience"); assert.equal(items[1].slug, "mt-fuji-golf-day", `${lang}: the booking service second`);
    assert.equal(new Set(items.map((item) => item.slug)).size, 4, `${lang}: no card twice`);
  }
  // The same isolate asked without the bus page: the cached order is not reused.
  const hidden = await P.popularItems(db, "en", NOW);
  assert.ok(hidden.every((item) => item.kind === "experience")); assert.equal(hidden[0].slug, "mt-fuji-golf-day");
});
