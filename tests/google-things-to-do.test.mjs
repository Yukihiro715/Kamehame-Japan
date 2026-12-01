import assert from "node:assert/strict";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root, resolve: { alias: { "@": root } }, server: { middlewareMode: true }, logLevel: "silent" });
after(() => vite.close());
const { buildGoogleThingsToDoFeed, googleThingsToDoPrice } = await vite.ssrLoadModule("/lib/google-things-to-do.ts");
const { catalogFor, previewsFor } = await vite.ssrLoadModule("/lib/catalog.ts");
const now = Date.parse("2026-12-01T12:00:00+09:00");
const feed = buildGoogleThingsToDoFeed(now);
const products = Object.fromEntries(feed.products.map(p => [p.id,p]));
test("pilot snapshot uses only approved public products and stable Google IDs", () => {
  assert.equal(feed.feed_metadata.processing_instruction,"PROCESS_AS_SNAPSHOT");
  assert.equal(feed.feed_metadata.total_shards_count,1);
  assert.equal(feed.feed_metadata.nonce,now);
  assert.deepEqual(Object.keys(products).sort(),[
    "dotonbori-ramen-class","kanji-name-calligraphy","nihonbashi-english-rakugo-salon",
    "nihonbashi-japanese-dance-salon","nihonbashi-shamisen-salon","shibuya-ramen-class","yotsuya-tea-ceremony"
  ]);
  assert.equal(feed.products.length,Object.keys(products).length);
  for (const exp of previewsFor("en").experiences) assert.equal(googleThingsToDoPrice(exp,now),null);
  const ramen = catalogFor("en").experiences.find(e => e.slug === "shibuya-ramen-class");
  for (const change of [{bookingPaused:true},{pricePending:true},{consultationOnly:true},{status:"preview"},{price:"¥1"},{taxIncluded:false}]) {
    assert.equal(googleThingsToDoPrice({...ramen,...change},now),null);
  }
});
test("minimum paid amount matches checkout rather than teaser or per-person group price", () => {
  const price = id => products[id].options[0].price_options[0];
  assert.equal(price("shibuya-ramen-class").price.units,26500);
  assert.equal(price("dotonbori-ramen-class").price.units,26500);
  assert.equal(price("kanji-name-calligraphy").price.units,43000);
  assert.match(price("kanji-name-calligraphy").title,/2 adults/);
  assert.equal(price("yotsuya-tea-ceremony").price.units,17500);
  assert.equal(price("nihonbashi-english-rakugo-salon").price.units,21500);
});
test("localized titles, booking URLs, photos, tracking and public locations", () => {
  for (const product of feed.products) {
    const option = product.options[0], price = option.price_options[0];
    assert.equal(price.price.currency_code,"JPY");
    assert.ok(price.price.units>0);
    assert.ok(product.title.localized_texts.some(t=>t.language_code==="en"));
    assert.ok(product.related_media.length);
    for(const media of product.related_media) {
      assert.equal(new URL(media.url).origin,"https://kamehame-japan.com");
      assert.equal(media.type,"MEDIA_TYPE_PHOTO");
    }
    for (const {text:href,language_code} of option.landing_page.localized_url.localized_texts) {
      const url = new URL(href), lang=language_code.toLowerCase();
      const exp = catalogFor(lang).experiences.find(e=>e.slug===product.id);
      assert.equal(url.pathname,`/${lang}/${exp.city}/${exp.slug}/`);
      assert.equal(url.searchParams.get("utm_campaign"),"things_to_do");
      assert.equal(url.searchParams.get("utm_content"),product.id);
    }
    assert.equal(option.related_locations[0].relation_type,"RELATION_TYPE_RELATED_NO_ADMISSION");
    assert.match(option.related_locations[0].location.location.place_info.unstructured_address,/Japan$/);
  }
});
