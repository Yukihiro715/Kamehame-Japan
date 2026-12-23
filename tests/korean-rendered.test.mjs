import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import worker from "../dist/server/index.js";

const titles = JSON.parse(readFileSync(new URL("../lib/ko-titles.json", import.meta.url), "utf8"));
const sitemap = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const bus = new Set(["/golf-bus/", "/golf-tours/"]);
const origin = "https://kamehame-japan.com";
const env = { ASSETS: { fetch: async () => new Response(null, { status: 404 }) } };
const ctx = { waitUntil() {}, passThroughOnException() {} };
const render = path => worker.fetch(new Request(origin + path, { headers: { accept: "text/html" } }), env, ctx);

test("Every published Korean traveler route renders and is listed in the sitemap with a Korean heading", async () => {
  let count = 0;
  for (const path of Object.keys(titles)) {
    const url = path === "/" ? "/ko/" : "/ko" + path;
    // These two live routes need the runtime Cloudflare binding, not available on Node.
    if (bus.has(path)) continue;
    const response = await render(url);
    assert.equal(response.status, 200, url);
    assert.equal(response.headers.get("location"), null, url);
    assert.doesNotMatch(response.headers.get("x-robots-tag") || "", /noindex/i, url);
    const html = await response.text();
    assert.match(html, /<html[^>]+lang="ko"/i, url);
    assert.match(html, /<h1(?:\s[^>]*)?>[\s\S]*?[가-힣][\s\S]*?<\/h1>/i, url);
    assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+noindex/i, url);
    assert.ok(sitemap.includes("<loc>" + origin + url + "</loc>"), url + " in sitemap");
    count++;
  }
  assert.equal(count, Object.keys(titles).length - bus.size);
  console.log("Verified all " + count + " Korean non-gated traveler pages.");
});
test("Korean confirmation pages are private and never in the sitemap", async () => {
  for (const path of ["/ko/booked/", "/ko/thanks/"]) {
    const response = await render(path);
    assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
    assert.ok(!sitemap.includes("<loc>" + origin + path + "</loc>"));
    await response.arrayBuffer();
  }
});
