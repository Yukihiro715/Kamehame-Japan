import assert from "node:assert/strict";
import test, { after } from "node:test";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root, resolve: { alias: { "@": root } }, server: { middlewareMode: true } });
after(() => vite.close());
const { catalogFor } = await vite.ssrLoadModule("/lib/catalog.ts");
const { isBookable, firstOpenDate } = await vite.ssrLoadModule("/lib/booking-schedule.ts");
const { DECEMBER_GUIDES } = await vite.ssrLoadModule("/lib/december-guides.ts");
const { koreanCopy } = await vite.ssrLoadModule("/lib/korean.ts");
const slugs = ["hiroshima-yuki-konnyaku-making", "hiroshima-yuki-salamander-konnyaku-making"];
test("Yuki product dates are consistent across all six locales, with annual and moved Monday closures", () => {
  for (const lang of ["en", "ja", "es", "fr", "zh-tw", "ko"]) {
    for (const slug of slugs) {
      const x = catalogFor(lang).experiences.find(e => e.slug === slug);
      assert.equal(x.status, "live");
      assert.equal(x.price, slug === slugs[0] ? "¥54,000" : "¥56,000");
      const a = x.availability;
      for (const date of ["2026-12-28","2026-12-29","2027-01-01","2027-01-03","2027-01-04","2027-01-12","2027-01-18","2027-03-23","2027-05-06","2027-08-06"]) {
        assert.equal(isBookable(date,a),false,`${lang} ${slug} ${date}`);
      }
      for (const date of ["2026-12-27","2027-01-05","2027-01-11","2027-03-22","2027-05-03","2027-05-04","2027-05-05","2027-12-28","2028-01-04"]) {
        assert.equal(isBookable(date,a),true,`${lang} ${slug} ${date}`);
      }
      assert.equal(firstOpenDate(a,"2026-12-28"),"2027-01-05");
      assert.doesNotMatch(JSON.stringify([x.tagline,x.overview,x.included,x.includedShort,x.highlights,x.schedule,x.whatYoullDo,x.itinerary]), /taste it fresh|taste it straight|A tasting and|Tasting ·|1:40 — Taste|できたての試食|その場で試食し|1:40 — 試食|시식 ·/i);
    }
  }
  const en = catalogFor("en").experiences.find(x=>x.slug===slugs[0]);
  const ja = catalogFor("ja").experiences.find(x=>x.slug===slugs[0]);
  const ko = catalogFor("ko").experiences.find(x=>x.slug===slugs[0]);
  for (const item of [en,ja,ko]) {
    assert.doesNotMatch(JSON.stringify(item),/tasting|試食|시식|hiroshima-yuki-salamander/i);
  }
  assert.match(ja.tagline,/2玉/);
});
test("Yuki article removes tasting promises in each published source locale and Korean copy",()=>{
 const article = DECEMBER_GUIDES.find(a=>a.slug==="yuki-onsen-day-trip-from-hiroshima");
 const source=JSON.stringify(article);
 assert.doesNotMatch(source,/Taste and pack|Taste it fresh and take|Prueba el resultado|Goûtez sur place|現場試吃後|できたての試食/);
 for(const wording of ["no on-site tasting","現地での試食はありません","No se incluye degustación","sans dégustation","不提供現場試吃"]) assert.ok(source.includes(wording));
 assert.match(koreanCopy("Take two round konnyaku home; no on-site tasting is included."),/현장 시식은 제공되지 않습니다/);
});
test("production bundle renders both products and the journal with the corrected copy in all languages", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };
  const render = async (path) => {
    const response = await worker.fetch(new Request(`http://localhost${path}`, { headers:{ accept:"text/html" } }),env,ctx);
    assert.equal(response.status,200,path);
    return (await response.text()).replace(/<[^>]+>/g," ");
  };
  for (const lang of ["en","ja","es","fr","zh-tw","ko"]) {
    for (const slug of slugs) {
      const page = await render(`/${lang}/hiroshima/${slug}/`);
      assert.doesNotMatch(page,/taste it fresh|taste it straight|A tasting and|Tasting ·|1:40 — Taste|できたての試食|その場で試食し|1:40 — 試食|시식 ·/i);
      // Preserve each product, price and the changed annual closure.
      assert.match(page,slug===slugs[0] ? /¥54,000/ : /¥56,000/);
      const closing = {en:/29 December–3 January/,ja:/12月29日〜1月3日/,ko:/12월 29일~1월 3일/,
        es:/29 de diciembre al 3 de enero/,fr:/29 décembre au 3 janvier/,"zh-tw":/12 月 29 日至 1 月 3 日/};
      assert.match(page,closing[lang]);
    }
    const journal = await render(`/${lang}/journal/yuki-onsen-day-trip-from-hiroshima/`);
    assert.doesNotMatch(journal,/Taste and pack|Taste it fresh and take|Prueba el resultado|Goûtez sur place|現場試吃後|できたての試食/);
  }
  // Reject obsolete copies of the form before any ledger or email binding is used.
  for (const experience of slugs) {
    const response = await worker.fetch(new Request("http://localhost/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"guest",lang:"en",name:"Synthetic Test",email:"test@example.invalid",experience,dates:"2027-01-04 10:00",party:"4"})}),env,ctx);
    assert.equal(response.status,400);
    assert.equal((await response.json()).error,"date_unavailable");
  }
});

test('Tate keeps both sessions on 39 dates and excludes three February closures', () => {
  for (const lang of ["en", "ja", "es", "fr", "zh-tw", "ko"]) {
    const { availability } = catalogFor(lang).experiences.find(e => e.slug === "tokyo-tate-samurai-sword-experience");
    assert.equal(availability.dates.length, 39);
    for (const day of availability.dates) assert.deepEqual(day.times, ["13:00","15:00"]);
    for (const date of ["2027-02-05","2027-02-08","2027-02-19"]) assert.equal(isBookable(date, availability), false);
    assert.equal(isBookable("2027-02-06", availability), true);
  }
});
