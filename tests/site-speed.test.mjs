import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
async function worker() {
  const url = new URL("../dist/server/index.js", import.meta.url);
  url.searchParams.set("test", `${process.pid}-${Date.now()}-${Math.random()}`);
  return (await import(url.href)).default;
}
const ctx = { waitUntil() {}, passThroughOnException() {} };
const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
const get = async (path) => (await worker()).fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), env, ctx);

test("a photo gets a srcset only when the build makes its copies", async () => {
  const { responsive, responsiveUrl } = await import("data:text/javascript," + encodeURIComponent(stripTypeScriptTypes(read("lib/responsive-image.ts"))));
  assert.deepEqual(responsive("/images/city-kyoto.jpg", "full"), {
    srcSet: "/img-r/640/images/city-kyoto.jpg.webp 640w, /img-r/1080/images/city-kyoto.jpg.webp 1080w, /images/city-kyoto.jpg 1600w",
    sizes: "(max-width: 700px) 92vw, 100vw",
  });
  assert.equal(responsiveUrl("/images/partner-listings/a-b/01.webp", 1080), "/img-r/1080/images/partner-listings/a-b/01.webp.webp");
  for (const src of [undefined, null, "", "/images/jan02-care-0.svg", "https://example.com/images/a.jpg", "/api/review-media/abc.jpg", "/images/with space.jpg", "/og/share/home.jpg"]) {
    assert.deepEqual(responsive(src, "card"), {}, String(src));
  }
  // The generator and the helper must agree on which addresses have copies.
  const rule = (source) => source.match(/= (\/\^\\\/images\\\/.*\$\/i);/)?.[1];
  assert.ok(rule(read("lib/responsive-image.ts")));
  assert.equal(rule(read("lib/responsive-image.ts")), rule(read("scripts/generate-image-variants.mjs")));
  assert.match(read("package.json"), /"prebuild": "[^"]*generate-image-variants\.mjs/);
  assert.match(read("package.json"), /"predev": "[^"]*generate-image-variants\.mjs/);
});

test("pages send phones the smaller copies, load the first photo first, and every copy they name exists", async () => {
  const home = await (await get("/en/")).text();
  assert.match(home, /<link rel="preload" as="image" href="\/img-r\/1080\/images\/hero-sushi-counter\.jpg\.webp" media="\(max-width: 700px\)"/i);
  assert.match(home, /<link rel="preload" as="image" href="\/images\/hero-sushi-counter\.jpg" media="\(min-width: 701px\)"/i);
  assert.ok(read("app/globals.css").includes("url('/img-r/1080/images/hero-sushi-counter.jpg.webp')"), "the phone hero background is the preloaded copy");

  const list = await (await get("/en/kyoto/")).text();
  const hero = list.match(/<img[^>]*src="\/images\/city-kyoto\.jpg"[^>]*>/)?.[0] ?? "";
  assert.match(hero, /srcSet="\/img-r\/640\/images\/city-kyoto\.jpg\.webp 640w, /i);
  assert.match(hero, /fetchPriority="high"/i);
  assert.doesNotMatch(hero, /loading="lazy"/);

  const detail = await (await get("/en/kyoto/evening-with-geiko/")).text();
  let copies = 0;
  for (const html of [home, list, detail]) {
    assert.ok((html.match(/srcset="/gi) ?? []).length >= 5, "several photos carry a srcset");
    for (const [, path] of html.matchAll(/(\/img-r\/\d+\/images\/[A-Za-z0-9/_.-]+\.webp)/g)) {
      copies++;
      assert.ok(existsSync(new URL("../public" + path, import.meta.url)), `${path} was generated`);
    }
    // A slide whose photo is loaded later must not start downloading through a srcset.
    for (const [img] of html.matchAll(/<img\b[^>]*>/g)) if (!/\ssrc="/.test(img)) assert.doesNotMatch(img, /srcset=/i, img.slice(0, 120));
  }
  assert.ok(copies > 40, `${copies} copies referenced`);
});

test("a copy that was not built is answered with the original photo", async () => {
  const res = await get("/img-r/640/images/not-built-yet.jpg.webp");
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "/images/not-built-yet.jpg");
  // Only a copy of a photo under /images/ is sent to its original.
  for (const path of ["/img-r/640/other/file.jpg.webp", "/img-r/640/images/file.svg.webp", "/img-r/640/images/file.jpg"]) {
    assert.doesNotMatch((await get(path)).headers.get("location") ?? "", /^\/(images|other)\//, path);
  }
});

test("the tag container waits for the page, but not on the pages a payment or request lands on", async () => {
  const html = await (await get("/en/")).text();
  const consent = html.indexOf("gtag('consent'") >= 0 ? html.indexOf("gtag('consent'") : html.indexOf("consent");
  const gtm = html.indexOf("googletagmanager.com/gtm.js");
  assert.ok(consent >= 0 && gtm > consent, "consent defaults still come before the container");
  const snippet = html.slice(html.lastIndexOf("<script", gtm), html.indexOf("</script>", gtm));
  assert.match(snippet, /'gtm\.start'/, "the start time is queued at once");
  assert.match(snippet, /\(thanks\|booked\)/);
  assert.match(snippet, /addEventListener\('load'/);
  assert.match(snippet, /setTimeout\(g,6000\)/);
  for (const event of ["pointerdown", "keydown", "touchstart", "scroll"]) assert.ok(snippet.includes(`'${event}'`), event);
  // A carousel that settles on load fires scroll on its own element: only the page's scroll may start the tags.
  assert.match(snippet, /addEventListener\('scroll',g,\{once:true,passive:true\}\)/);
  assert.ok(html.includes("googletagmanager.com/ns.html?id=GTM-"), "the noscript frame stays");
});
