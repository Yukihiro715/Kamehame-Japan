// The GOLFPAQ feed: parsing the partner's monthly listing and detail pages
// (saved fixtures from 2026-11-02), the public projection, and the pricing.
import assert from "node:assert/strict";
import test, { after } from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root, resolve: { alias: { "@": root } }, server: { middlewareMode: true }, logLevel: "silent" });
after(() => vite.close());
const g = await vite.ssrLoadModule("/lib/golfpaq.ts");
const fx = (name) => readFileSync(new URL(`./fixtures/golfpaq/${name}`, import.meta.url), "utf8");

test("listing: self-play rounds inside the window; sold-out and closed cards are kept and flagged, cancelled ones dropped", () => {
  const tours = g.parseGolfpaqListing(fx("month-2026-11.html"), "2026-11-09", "2027-01-09");
  assert.ok(tours.length >= 40 && tours.length <= 70, `tours from 11-09 in November: ${tours.length}`);
  assert.ok(tours.filter((t) => !t.closed && t.seats > 0).length >= 20, "open ones among them");
  assert.ok(tours.filter((t) => t.closed).length >= 10, "sold-out ones among them");
  for (const t of tours) {
    assert.ok(t.seats >= 0 && t.capacity > 0, "seats and capacity");
    if (!t.closed) assert.ok(t.seats > 0, "an open card has seats");
    assert.ok(t.date >= "2026-11-09" && t.date <= "2026-11-30", t.date);
    assert.match(t.id, /^\d+-\d+-\d+$/);
    assert.ok(t.sourceYen >= 13200 && t.sourceYen <= 23100, `partner price ${t.sourceYen}`);
    assert.equal(t.perPersonYen, t.sourceYen + 18300);
    assert.match(t.detailUrl, /^https:\/\/www\.golfpaq\.net\/booking\/plan\/show\//);
    if (t.imageUrl) assert.match(t.imageUrl, /^https:\/\/www\.golfpaq\.net\/booking\/storage\/images\/course\//);
  }
  // the closed card (受付終了, 3 seats shown) is kept but flagged, so the page shows it as sold out
  assert.equal(g.parseGolfpaqListing(fx("month-2026-11.html"), "2026-11-01", "2026-11-30").find((t) => t.id === "1-1066-30821")?.closed, true, "受付終了 is flagged even with seats shown");
  assert.ok(g.parseGolfpaqListing(fx("month-2026-11.html"), "2026-11-01", "2026-11-08").length > 0, "earlier dates exist but are outside the window");
  assert.equal(g.parseGolfpaqListing(fx("month-2026-11.html"), "2026-12-01", "2026-12-31").length, 0, "nothing outside the month");
});

test("index: the published calendar gives the last date the partner sells", () => {
  const dates = g.publishedDatesFromIndex(fx("index.html"));
  assert.ok(dates.length > 60);
  assert.equal(dates[0], "2026-11-01");
  assert.equal(dates[dates.length - 1], "2027-01-31", "the calendar links every day of its last published month");
});

test("detail: departure time, description, schedule and conditions", () => {
  const d = g.parseGolfpaqDetail(fx("detail-30821.html"), new Date("2026-11-02T00:00:00Z"));
  assert.equal(d.departureTime, "06:40");
  assert.match(d.features, /ピート・ダイ/);
  assert.match(d.access, /栃木県日光市/);
  assert.match(d.schedule, /到着/);
  assert.equal(d.lunchIncluded, false, "lunch is paid separately on this tour");
  assert.equal(d.cartIncluded, true);
  assert.ok(d.notes.some((n) => /ラウンド経験/.test(n)));
});

test("public projection: no partner price, no partner link, readable departure", () => {
  const [t] = g.parseGolfpaqListing(fx("month-2026-11.html"), "2026-11-09", "2027-01-09");
  t.details = g.parseGolfpaqDetail(fx("detail-30821.html"));
  const p = g.toPublicTour(t);
  assert.equal(p.perPersonYen, t.sourceYen + 18300);
  assert.ok(!("sourceYen" in p) && !("detailUrl" in p), "internal fields are stripped");
  assert.ok(!JSON.stringify(p).includes("golfpaq.net/booking/plan"), "no link to the partner product");
  assert.equal(p.departure.time, "06:40");
  assert.ok(["Shinjuku (Tokyo)", "Oimachi (Tokyo)", "Tokyo"].includes(p.departure.area));
  assert.ok(!/別途昼食代|ランチは別料金/.test(p.highlights ?? ""), "the lunch note is handled as a flag, not copied");
  assert.ok(!(p.notes ?? []).some((n) => /レンタルクラブは/.test(n)), "the partner's own rental price is not shown");
  assert.deepEqual(g.describePickup("☆大井町発着プラン　昼食補助付き♪"), { area: "Oimachi (Tokyo)", lunch: "subsidy", throughPlay: false });
  assert.deepEqual(g.describePickup("新宿発池袋経由プラン　スループレープランです♪"), { area: "Shinjuku (Tokyo)", via: "via Ikebukuro", lunch: "not_included", throughPlay: true });
  assert.equal(g.describePickup("新宿発王子経由プラン　昼食つき♪").lunch, "included");
});

test("pricing: ¥15,400 → ¥33,700 per person; rental ¥5,500 per renter; totals add up", () => {
  assert.equal(g.customerPricePerPerson(15400), 33700);
  assert.deepEqual(g.enquiryTotal(33700, 1, 0), { tours: 33700, rentals: 0, shoes: 0, total: 33700 });
  assert.deepEqual(g.enquiryTotal(33700, 1, 1), { tours: 33700, rentals: 5500, shoes: 0, total: 39200 });
  assert.deepEqual(g.enquiryTotal(33700, 3, 2), { tours: 101100, rentals: 11000, shoes: 0, total: 112100 });
  assert.deepEqual(g.enquiryTotal(33700, 3, 2, 1), { tours: 101100, rentals: 11000, shoes: 2200, total: 114300 });
  assert.equal(g.yen(33700), "¥33,700");
});

test("snapshot window: from today in Japan time with the sold-out rules, nothing when the feed is stale", () => {
  const now = new Date("2026-11-02T20:00:00Z"); // 05:00 JST on 11-03
  assert.equal(g.japanToday(now), "2026-11-03");
  assert.equal(g.firstPublicDay(now), "2026-11-05", "shown from the day after tomorrow");
  // the owner's rules: within 3 days everything is sold out; within 7 days one seat left is sold out; closed cards are sold out
  const open = (date, seats, closed) => !g.availabilityOf({ date, seats, closed }, now).soldOut;
  assert.equal(open("2026-11-03", 10, false), false); assert.equal(open("2026-11-06", 10, false), false);
  assert.equal(open("2026-11-07", 1, false), false); assert.equal(open("2026-11-07", 2, false), true);
  assert.equal(open("2026-11-10", 1, false), false); assert.equal(open("2026-11-11", 1, false), true);
  assert.equal(open("2026-11-20", 5, true), false); assert.equal(open("2026-11-20", 0, false), false);
  assert.deepEqual(g.availabilityOf({ date: "2026-11-20", seats: 3, closed: true }, now), { soldOut: true, seats: 0 });
  const tours = g.parseGolfpaqListing(fx("month-2026-11.html"), "2026-11-01", "2026-11-30");
  const fresh = { updatedAt: new Date(now.getTime() - 3600000).toISOString(), first: "2026-11-05", through: "2027-01-09", tours, months: ["2026-11"], fetchedMonths: 1, failedMonths: 0, detailsPending: 0 };
  const shown = g.publicToursFrom(fresh, now).tours;
  assert.ok(shown.every((t) => t.date >= "2026-11-05"), "today and tomorrow are not shown");
  assert.ok(shown.filter((t) => t.date <= "2026-11-06").every((t) => t.soldOut && t.seats === 0), "the next three days are sold out");
  assert.ok(shown.some((t) => t.soldOut) && shown.some((t) => !t.soldOut && t.seats > 1), "both states appear");
  assert.ok(!("sourceYen" in shown[0]) && !("closed" in shown[0]) && !("detailUrl" in shown[0]), "internal fields stay out");
  const stale = { ...fresh, updatedAt: new Date(now.getTime() - 7 * 3600000).toISOString() };
  assert.deepEqual(g.publicToursFrom(stale, now), { tours: [], updatedAt: null, through: null });
  assert.deepEqual(g.publicToursFrom(null, now).tours, []);
  // the page switch
  assert.equal(g.golfpaqVisible({ KH_ENV: "staging" }), true);
  assert.equal(g.golfpaqVisible({ GOLFPAQ_LIVE: "true" }), true);
  assert.equal(g.golfpaqVisible({}), false);
});

test("refresh: months and details come from the fetcher, details are cached in KV, the per-run budget holds", async () => {
  const store = new Map();
  const kv = { get: async (k) => (store.has(k) ? JSON.parse(store.get(k)) : null), put: async (k, v) => { store.set(k, v); } };
  const calls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    const u = String(url);
    const body = u.endsWith("/booking/") ? fx("index.html") : /coursecategory\/1\/2026\/11$/.test(u) ? fx("month-2026-11.html") : /coursecategory/.test(u) ? fx("month-2026-11.html").replace(/2026年11月/g, "2026年12月") : fx("detail-30821.html");
    return new Response(body, { status: 200, headers: { "content-type": "text/html" } });
  };
  try {
    const now = new Date("2026-11-02T00:00:00Z");
    const s = await g.refreshGolfpaqSnapshot(kv, now, { detailFetches: 3 });
    assert.deepEqual(s.months, ["2026-11", "2026-12", "2027-01"]);
    assert.equal(s.fetchedMonths, 3);
    assert.ok(s.tours.length > 30);
    assert.equal(s.tours.filter((t) => t.details).length, 3, "three details this run");
    assert.equal(s.detailsPending, s.tours.length - 3);
    assert.equal(calls.filter((c) => /plan\/show/.test(c)).length, 3);
    // a second run inside three hours does nothing; a forced run reuses the cached details
    const before = calls.length;
    assert.equal((await g.refreshGolfpaqSnapshot(kv, new Date(now.getTime() + 60000))).updatedAt, s.updatedAt);
    assert.equal(calls.length, before);
    const s2 = await g.refreshGolfpaqSnapshot(kv, new Date(now.getTime() + 4 * 3600000), { detailFetches: 3 });
    assert.equal(s2.tours.filter((t) => t.details).length, 6, "three cached plus three new");
  } finally { globalThis.fetch = realFetch; }
});

test("course names: the English pages use the map, the database overrides it, spacing and width variants match", async () => {
  const c = await vite.ssrLoadModule("/lib/golf-courses-db.ts");
  const names = { [ (await vite.ssrLoadModule("/lib/golf-course-images.ts")).normaliseCourseName("ジェイゴルフ霞ヶ浦") ]: { en: "J-Golf Kasumigaura (DB)", area: "Ibaraki" } };
  assert.equal(c.displayCourseName("ゴルフ５カントリーサニーフィールド", "en"), "Golf5 Country Sunny Field", "full-width digit matches the map");
  assert.equal(c.displayCourseName("ピートダイGC VIPコース", "en"), "Pete Dye Golf Club, VIP Course");
  assert.equal(c.displayCourseName("ジェイゴルフ霞ヶ浦", "en", names), "J-Golf Kasumigaura (DB)", "the database wins");
  assert.equal(c.displayCourseName("ジェイゴルフ霞ヶ浦", "fr", names), "J-Golf Kasumigaura (DB)", "other languages fall back to English");
  assert.equal(c.displayCourseName("ジェイゴルフ霞ヶ浦", "ja", names), "ジェイゴルフ霞ヶ浦", "Japanese keeps the partner's name unless overridden");
  assert.equal(c.displayCourseName("未知のゴルフ倶楽部", "en"), "未知のゴルフ倶楽部", "unknown courses keep their name");
  assert.equal(c.displayCourseArea("白帆カントリークラブ"), "Ibaraki");
});

test("translation: the cron adds English to the cached details and names unknown courses, without touching the snapshot's age", async () => {
  const T = await vite.ssrLoadModule("/lib/golfpaq-translate.ts");
  const now = new Date("2026-11-02T03:00:00Z");
  const tours = g.parseGolfpaqListing(fx("month-2026-11.html"), g.firstPublicDay(now), "2027-01-31").slice(0, 3);
  tours[0].details = { ...g.parseGolfpaqDetail(fx("detail-30821.html"), now), features: "丘陵コース。\nお問い合わせは GOLFPAQ 03-1234-5678 まで\n3188Y(東 OUT)" };
  tours[1].details = { ...g.parseGolfpaqDetail(fx("detail-30821.html"), now), en: { features: "Already there", at: "2026-11-01T00:00:00Z", tries: 1 } };
  tours[2].course = "架空の森ゴルフ倶楽部";
  const updatedAt = new Date(now.getTime() - 600000).toISOString();
  const store = new Map([[g.GOLFPAQ_SNAPSHOT_KEY, JSON.stringify({ updatedAt, first: g.firstPublicDay(now), through: "2027-01-31", tours, months: ["2026-11"], fetchedMonths: 1, failedMonths: 0, detailsPending: 0 })]]);
  const kv = { get: async (k) => (store.has(k) ? JSON.parse(store.get(k)) : null), put: async (k, v) => { store.set(k, v); } };
  const calls = [];
  const ai = { run: async (model, input) => {
    const text = input.messages[1].content; calls.push(text);
    if (/英語名|golf course as the club/.test(input.messages[0].content)) return { response: "Fictional Forest Golf Club" };
    if (/^1\. /.test(text)) return { response: text.split("\n").map((l, i) => `${i + 1}. EN ${l.replace(/^\d+\. /, "")}`).join("\n") };
    return { response: "EN: " + text.replace(/\n/g, " / ") };
  } };
  const done = await T.translatePendingGolfpaq(kv, ai, { now, maxDetails: 5, hasName: () => false });
  assert.deepEqual(done, { details: 1, names: 1 });
  const snap = JSON.parse(store.get(g.GOLFPAQ_SNAPSHOT_KEY));
  assert.equal(snap.updatedAt, updatedAt, "translation never makes the feed look fresher");
  const en = snap.tours[0].details.en;
  assert.match(en.features, /^EN: 丘陵コース。 \/ 3188Y/); assert.ok(!/GOLFPAQ|03-1234/.test(en.features), "partner line and phone stripped before translation");
  assert.ok(en.notes.length > 0 && en.notes.every((n) => n.startsWith("EN ")), "notes come back one per line without numbering");
  assert.equal(JSON.parse(store.get(g.GOLFPAQ_DETAIL_PREFIX + tours[0].id)).en.features, en.features, "the detail cache carries it for the next refresh");
  assert.equal(snap.tours[1].details.en.features, "Already there", "done ones are left alone");
  assert.ok(!calls.some((c) => /GOLFPAQ/.test(c)), "nothing sent to the model names the partner");
  const auto = JSON.parse(store.get(g.GOLFPAQ_COURSE_NAMES_KEY));
  assert.equal(Object.values(auto)[0].en, "Fictional Forest Golf Club");
  // the public projection: English fields, and the facts a visitor sees carry no phone numbers
  const pub = g.toPublicTour(snap.tours[0], now);
  assert.equal(pub.highlightsEn, en.features); assert.ok(!/03-1234|GOLFPAQ/.test(pub.highlights ?? ""));
  const names = await (await vite.ssrLoadModule("/lib/golf-courses-db.ts")).loadCourseNames(null, kv);
  assert.equal(names[(await vite.ssrLoadModule("/lib/golf-course-images.ts")).normaliseCourseName("架空の森ゴルフ倶楽部")]?.en, "Fictional Forest Golf Club");
});

test("expired detail keys reuse only complete translations of unchanged freshly fetched text", async (t) => {
  const now = new Date("2026-11-02T00:00:00Z");
  const tours = g.parseGolfpaqListing(fx("month-2026-11.html"), g.firstPublicDay(now), "2027-01-31").sort((a,b)=>a.date.localeCompare(b.date)||a.perPersonYen-b.perPersonYen).slice(0,5);
  for (const tour of tours) tour.details = {...g.parseGolfpaqDetail(fx("detail-30821.html"), now), en:{features:"Saved translation", at:now.toISOString(), tries:1}};
  tours[1].details.notes = ["Changed terms"];
  tours[2].details.en.incomplete = true;
  tours[3].details.schedule = "Changed schedule";
  tours[4].details.features = "Changed features";
  const store = new Map([[g.GOLFPAQ_SNAPSHOT_KEY, JSON.stringify({updatedAt:"2026-11-01T00:00:00Z",tours})]]);
  const kv = {get:async k=>store.has(k)?JSON.parse(store.get(k)):null, put:async(k,v)=>store.set(k,v)};
  t.mock.method(globalThis,"fetch",async url=>new Response(String(url).endsWith("/booking/")?fx("index.html"):/coursecategory/.test(String(url))?fx("month-2026-11.html"):fx("detail-30821.html")));
  const snapshot = await g.refreshGolfpaqSnapshot(kv, now, {detailFetches:5});
  assert.equal(snapshot.tours.find(t=>t.id===tours[0].id).details.en.features,"Saved translation");
  for (const tour of tours.slice(1)) assert.equal(snapshot.tours.find(t=>t.id===tour.id).details.en,undefined,"changed or incomplete needs translation");
  assert.equal(JSON.parse(store.get(g.GOLFPAQ_DETAIL_PREFIX+tours[0].id)).fetchedAt,now.toISOString(),"detail itself is refreshed");
});

test("reprice cached inventory once without mutating the earlier quote", async () => {
  const old = { updatedAt: "2026-12-29T00:00:00Z", tours: [{ sourceYen: 15400, perPersonYen: 30400 }] };
  const fresh = await g.readGolfpaqSnapshot({ get: async () => old });
  assert.equal(old.tours[0].perPersonYen, 30400);
  assert.equal(fresh.tours[0].perPersonYen, 33700);
  assert.equal(g.enquiryTotal(fresh.tours[0].perPersonYen, 2, 2, 1).total, 80600);
});

test("the listing page sends each course text once, in the page's language", () => {
  const base = { date: "2027-02-01", course: "コース", courseEn: "Course", pickup: "新宿発着プラン", departure: { area: "Shinjuku (Tokyo)", lunch: "not_included", throughPlay: false }, perPersonYen: 30000, seats: 3, capacity: 16, soldOut: false, cartIncluded: true };
  const source = { highlights: "説明", schedule: "行程", notes: ["注意"] };
  const tours = [
    { ...base, id: "1", ...source },                                                                        // same course, not translated yet
    { ...base, id: "2", ...source, highlightsEn: "About", scheduleEn: "Day", notesEn: ["Note"] },
    { ...base, id: "3", ...source, highlightsEn: "About, worded differently", scheduleEn: "Day", notesEn: ["Note"] },
    { ...base, id: "4", highlights: "別の説明", schedule: "別の行程" },                                        // no translation anywhere
    { ...base, id: "5" },                                                                                   // no text at all
  ];
  const heavy = ["highlights", "schedule", "notes", "highlightsEn", "scheduleEn", "notesEn"];

  const en = g.listedTours(tours, false);
  assert.deepEqual(en.tours.map((t) => t.text), [0, 0, 0, 1, undefined], "departures with one source share one entry, and so one translation");
  assert.equal(en.texts.length, 2);
  assert.deepEqual([en.texts[0].highlights, en.texts[0].schedule, en.texts[0].notes, en.texts[0].pending], ["About", "Day", ["Note"], undefined]);
  assert.deepEqual([en.texts[1].highlights, en.texts[1].pending], [undefined, true], "untranslated text is announced, never shown in Japanese on an English page");
  assert.ok(!JSON.stringify(en).includes("説明"), "no Japanese text travels to a non-Japanese page");

  const ja = g.listedTours(tours, true);
  assert.deepEqual(ja.tours.map((t) => t.text), [0, 0, 0, 1, undefined]);
  assert.deepEqual(ja.texts.map((t) => t.highlights), ["説明", "別の説明"]);
  assert.ok(!JSON.stringify(ja).includes("About"), "no English text travels to the Japanese page");

  for (const list of [en, ja]) for (const t of list.tours) {
    for (const key of heavy) assert.ok(!(key in t), `${key} is not repeated on each departure`);
    assert.deepEqual([t.course, t.perPersonYen, t.seats, t.departure.area], [base.course, 30000, 3, "Shinjuku (Tokyo)"], "everything else is untouched");
  }
});

test("the bus tour copy is complete in every language and carries the English edition's numbers", async () => {
  const { busCopy } = await vite.ssrLoadModule("/lib/golfpaq-copy.ts");
  const en = busCopy("en");
  const digits = (s) => (s.match(/\d+/g) ?? []).sort().join(" ");
  const holes = (s) => [...new Set(s.match(/\{[a-z]+\}/g) ?? [])].sort().join(" ");
  const compare = (lang, strict) => {
    const problems = []; let same = 0, leaves = 0;
    (function walk(a, b, path) {
      if (path === "areaNames" || path === "viaNames") return;
      if (typeof a === "string") {
        leaves++;
        if (typeof b !== "string" || !b.trim() && a.trim()) return problems.push(`${path}: missing`);
        if (a === b && /[A-Za-z]{5}/.test(a)) same++;
        if (holes(a) !== holes(b)) problems.push(`${path}: placeholders`);
        if (strict && digits(a) !== digits(b)) problems.push(`${path}: numbers`);
        if (strict && a.split("|").length !== b.split("|").length) problems.push(`${path}: plural forms`);
        return;
      }
      if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) return problems.push(`${path}: length`); a.forEach((x, i) => walk(x, b[i], `${path}[${i}]`)); return; }
      if (a && typeof a === "object") { for (const k of Object.keys(a)) { if (!b || !(k in b)) problems.push(`${path}.${k}: missing`); else walk(a[k], b[k], path ? `${path}.${k}` : k); } return; }
      if (a !== b) problems.push(`${path}: ${a} vs ${b}`);
    })(en, busCopy(lang), "");
    return { problems, same, leaves };
  };
  // Spanish and French were written from the English in one pass: every number, price, time and placeholder matches.
  for (const lang of ["es", "fr"]) {
    const r = compare(lang, true);
    assert.deepEqual(r.problems, [], lang);
    assert.ok(r.leaves > 300 && r.same < 12, `${lang}: ${r.same} of ${r.leaves} strings are still English`);
  }
  // Chinese keeps earlier wording that spells some numbers out, so its shape and placeholders are checked, and the money terms by value.
  const zh = compare("zh-tw", false);
  assert.deepEqual(zh.problems, [], "zh-tw");
  assert.ok(zh.same === 0, `zh-tw: ${zh.same} strings are still English`);
  const c = busCopy("zh-tw");
  for (const key of ["cancel", "costExtra", "costIncluded", "faq"]) assert.equal(digits(JSON.stringify(c[key])), digits(JSON.stringify(en[key])), `zh-tw ${key} states the same amounts`);
  assert.match(c.includesLine, /預訂手續費.*含稅/, "the price line names the booking fee and the tax");
  for (const lang of ["es", "fr", "zh-tw"]) {
    const t = busCopy(lang);
    assert.equal(t.weekdays.length, 7);
    assert.deepEqual(Object.keys(t.areaNames).sort(), Object.keys(busCopy("ja").areaNames).sort(), `${lang} names every departure point`);
    assert.deepEqual(Object.keys(t.viaNames).sort(), Object.keys(busCopy("ja").viaNames).sort(), `${lang} names every stop on the way`);
  }
});

test("the bus page's own sentences and dates exist in every language, written without Intl", async () => {
  const p = await vite.ssrLoadModule("/lib/golfpaq-page-copy.ts");
  for (const lang of ["en", "es", "ja", "fr", "zh-tw", "ko"]) {
    const c = p.busPageCopy(lang);
    assert.ok(c.title && c.description.length > 30 && c.legal.length > 20, lang);
    assert.equal(!!c.hero, ["en", "es", "fr", "zh-tw"].includes(lang), `${lang} hero`);
  }
  assert.notEqual(p.busPageCopy("es").title, p.busPageCopy("en").title);
  assert.notEqual(p.busPageCopy("ja").title, p.busPageCopy("en").title, "the Japanese page no longer carries the English title");
  assert.deepEqual([p.busDateLabel("2027-01-08", "es"), p.busDateLabel("2027-01-08", "fr"), p.busDateLabel("2027-01-08", "zh-tw")], ["vie, 8 ene", "ven. 8 janv.", "1月8日（五）"]);
  assert.deepEqual([p.busDateLabel("2027-03-07", "es"), p.busDateLabel("2027-08-01", "fr")], ["dom, 7 mar", "dim. 1 août"]);
  assert.deepEqual([p.busMonthLabel(2027, 1, "es"), p.busMonthLabel(2027, 12, "fr"), p.busMonthLabel(2027, 2, "zh-tw")], ["enero de 2027", "décembre 2027", "2027年2月"]);
  // 20:30 UTC is 05:30 the next morning in Japan.
  assert.deepEqual([p.busUpdatedLabel("2027-01-04T20:30:00.000Z", "es"), p.busUpdatedLabel("2027-01-04T20:30:00.000Z", "fr"), p.busUpdatedLabel("2027-01-04T20:30:00.000Z", "zh-tw")], ["5 ene, 05:30", "5 janv., 05:30", "1月5日 05:30"]);
  for (const lang of ["en", "ja", "ko"]) assert.equal(p.busDateLabel("2027-01-08", lang), null, `${lang} keeps its existing format`);
});
