import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { buildEntries } from "../scripts/sitemap-content.mjs";

const read = (f) => { const u = new URL("../" + f, import.meta.url); return existsSync(u) ? readFileSync(u, "utf8") : null; };
async function worker() {
  const url = new URL("../dist/server/index.js", import.meta.url);
  url.searchParams.set("test", `${process.pid}-${Date.now()}-${Math.random()}`);
  return (await import(url.href)).default;
}
const ctx = { waitUntil() {}, passThroughOnException() {} };
const get = async (path, env = {}) => (await worker()).fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), { ASSETS: { fetch: async () => new Response("", { status: 404 }) }, ...env }, ctx);
const meta = (html, name) => html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1] ?? "";
const LANGS = ["en", "es", "ja", "fr", "zh-tw", "ko"];

test("the home description says what the site offers now, in every language", async () => {
  for (const lang of LANGS) {
    const d = meta(await (await get(`/${lang}/`)).text(), "description");
    assert.ok(d.length > (["ja", "zh-tw", "ko"].includes(lang) ? 40 : 120), `${lang}: ${d}`);
    assert.doesNotMatch(d, /more to come|y más\.$|plus encore|順次|陸續加入|starting with|empezando por|à commencer par/, lang);
  }
  assert.match(meta(await (await get("/")).text(), "description"), /tea ceremony, geiko evenings in Kyoto, kendo/);
});

test("the Wellness category is described, not just named", async () => {
  for (const lang of LANGS) {
    const html = await (await get(`/${lang}/wellness/`)).text();
    const d = meta(html, "description");
    assert.ok(d.length > (["ja", "zh-tw", "ko"].includes(lang) ? 40 : 110), `${lang}: ${d}`);
    if (lang === "ko") assert.doesNotMatch(d, /^Slow down/, "Korean has its own wording");
  }
});

test("translated golf pages are in the sitemap; the untranslated bus pages point at the English one", async () => {
  const paths = (golfpaqLive) => new Set(buildEntries(read, { golfpaqLive }).entries.map((e) => e.path));
  const off = paths(false), on = paths(true);
  for (const lang of ["en", "es", "ja", "fr", "zh-tw"]) {
    assert.ok(off.has(`/${lang}/group-golf/`), `${lang} group golf`);
    assert.ok(on.has(`/${lang}/golf-tours/`) && !off.has(`/${lang}/golf-tours/`), `${lang} golf planner follows the switch`);
  }
  for (const lang of ["es", "fr", "zh-tw"]) assert.ok(!on.has(`/${lang}/golf-bus/`), `${lang} bus page is not listed`);
  assert.ok(on.has("/en/golf-bus/") && on.has("/ja/golf-bus/"));
  // The bus pages need the production switch, which this harness cannot set for a page render:
  // the rule itself is checked here, and the rendered canonical in the Workers runtime before release.
  const bus = read("app/[lang]/golf-bus/page.tsx");
  assert.match(bus, /const translated = lang !== "es" && lang !== "fr";/);
  assert.match(bus, /translated \? meta : \{ \.\.\.meta, alternates: \{ \.\.\.meta\.alternates, canonical: `\$\{SITE_ORIGIN\}\/en\/golf-bus\/` \} \}/);
  assert.equal((await (await get("/en/group-golf/")).text()).match(/<link rel="canonical" href="([^"]*)"/)?.[1], "https://kamehame-japan.com/en/group-golf/");
});

test("every journal article shares a picture social sites can show, and links inside the site stay on one host", async () => {
  // The card list is rebuilt with every build, so the built pages are the evidence, not the checked-in list.
  for (const file of ["lib/jan02-guides.ts", "lib/dec24-guides.ts", "lib/family-balance-guides.ts"]) assert.ok(read("scripts/build-share.mjs").includes(`"${file}"`), file);
  for (const slug of ["fever-in-japan-for-travelers", "missed-nozomi-shinkansen-tokyo", "welcome-suica-remaining-balance"]) {
    for (const lang of ["en", "ja"]) {
      const html = await (await get(`/${lang}/journal/${slug}/`)).text();
      assert.match(html.match(/<meta property="og:image" content="([^"]*)"/)?.[1] ?? "", /\.jpg$/, `${lang} ${slug}`);
    }
  }
  for (const file of ["lib/dec27-guides.ts"]) assert.ok(!read(file).includes("www.kamehame-japan.com"), file);
  const incense = await (await get("/en/journal/incense-making-workshop-tokyo/")).text();
  assert.ok(incense.includes('href="/en/tokyo/kohgen-ueno-incense/"'));
});

test("a long headline is the whole title; a short one keeps the site name", async () => {
  const title = async (path) => (await (await get(path)).text()).match(/<title>([^<]*)<\/title>/)?.[1].replace(/&amp;/g, "&") ?? "";
  const long = await title("/en/journal/fever-in-japan-for-travelers/");
  assert.ok(long.length > 60 && !long.includes("| KAMEHAME JAPAN"), long);
  assert.match(await title("/en/journal/"), /\| KAMEHAME JAPAN$/);
  assert.match(await title("/en/about/"), /\| KAMEHAME JAPAN$/);
});

test("the About page states who runs the site and what it lists, from public details only", async () => {
  for (const lang of LANGS) {
    const html = await (await get(`/${lang}/about/`)).text();
    const facts = html.slice(html.indexOf('<section id="facts">'), html.indexOf("</dl>", html.indexOf('<section id="facts">')));
    assert.ok(facts.includes('class="legal-table"'), `${lang} uses the shared table`);
    for (const value of ["KAMEHAME JAPAN", "Prosent Inc.", "7010001232139", "hello@kamehame-japan.com", "https://www.instagram.com/kamehame.japan/", "https://www.facebook.com/kamehame.japan/", `/${lang}/legal/`, `/${lang}/contact/`]) assert.ok(facts.includes(value), `${lang} ${value}`);
    assert.match(facts.replace(/<!-- -->/g, ""), /\d{2,3}/, `${lang} states how many experiences are listed`);
    assert.match(facts, /2023/, `${lang} gives the establishment the owner confirmed`);
    assert.doesNotMatch(facts, /Chihiro|伊藤|employees|従業員|guests served/i, `${lang} adds nothing the owner has not confirmed`);
  }
  const en = await (await get("/en/about/")).text();
  assert.match(en, /\d+ experiences in \d+ cities: Tokyo, Kyoto/);
  assert.match(en, /"description":"Online booking of hands-on experiences in Japan/);
  assert.match(en, /Company established<\/dt><dd>January 2023/);
  assert.match(en, /"foundingDate":"2023-01"/);
});
