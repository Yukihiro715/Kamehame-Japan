import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
const { default: worker } = await import("../dist/server/index.js");
const ctx = { waitUntil() {}, passThroughOnException() {} };
const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
const render = (path) => worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), env, ctx);
test("Kohgen is public in all six languages, keeps five images and opens request-only booking", async () => {
  const copy = {
    ja: ["水〜日曜", "店内でお買い求めいただけます"],
    en: ["Wednesday to Sunday", "purchased in the shop"],
    es: ["miércoles a domingo", "comprar en la tienda"],
    fr: ["mercredi au dimanche", "disponibles à l’achat en boutique"],
    "zh-tw": ["週三至週日", "可在店內購買"],
    ko: ["수요일부터 일요일까지", "매장에서 구매하실 수 있습니다"]
  };
  const sitemap = readFileSync("public/sitemap.xml", "utf8");
  for (const [lang, [days, faq]] of Object.entries(copy)) {
    const path = `/${lang}/tokyo/kohgen-ueno-incense/`;
    const response = await render(path);
    assert.equal(response.status, 200, lang);
    const html = await response.text();
    assert.ok(html.includes(days), lang + " days");
    assert.ok(html.includes(faq), lang + " FAQ");
    assert.ok(html.includes("kohgen-ueno-incense-shop.webp"), lang + " fifth image");
    assert.ok(html.includes('id="bk-students"'), lang + " student control");
    assert.ok(html.includes('id="enq-students"'), lang + " form student control");
    assert.ok(!html.includes('class="xp-preview-banner"'), lang + " public");
    assert.ok(sitemap.includes(`<loc>https://kamehame-japan.com${path}</loc>`), lang + " sitemap");
  }
});
