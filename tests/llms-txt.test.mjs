import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { buildEntries } from "../scripts/sitemap-content.mjs";

// The sitemap the build would write from the sources as they are now, not the
// checked-in file: the comparison must not depend on when that file was regenerated.
const read = (f) => { const u = new URL("../" + f, import.meta.url); return existsSync(u) ? readFileSync(u, "utf8") : null; };
const listed = new Set(buildEntries(read).entries.map((e) => "https://kamehame-japan.com" + e.path));
const sitemap = `<urlset>${[...listed].map((loc) => `<url><loc>${loc}</loc></url>`).join("")}</urlset>`;

async function worker() {
  const url = new URL("../dist/server/index.js", import.meta.url);
  url.searchParams.set("test", `${process.pid}-${Date.now()}-${Math.random()}`);
  return (await import(url.href)).default;
}
const ctx = { waitUntil() {}, passThroughOnException() {} };
const assets = (withSitemap) => ({
  fetch: async (request) => withSitemap && new URL(request.url).pathname === "/sitemap.xml"
    ? new Response(sitemap, { headers: { "content-type": "application/xml" } })
    : new Response("Not found", { status: 404 }),
});

test("llms.txt maps only public, indexable pages with the pages' own facts", async () => {
  const res = await (await worker()).fetch(new Request("http://localhost/llms.txt"), { ASSETS: assets(true) }, ctx);
  assert.equal(res.status, 200, "served directly, without a trailing-slash redirect");
  assert.match(res.headers.get("content-type"), /^text\/plain; charset=utf-8/);
  assert.equal(res.headers.get("cache-control"), "public, max-age=3600");
  const text = await res.text();
  assert.ok(text.startsWith("# KAMEHAME JAPAN\n\n> "), "title and summary come first");
  for (const heading of ["## Experiences by city", "## Experiences by type", "## Journal", "## About", "## Optional"]) assert.ok(text.includes(`\n${heading}\n`), heading);

  const links = [...text.matchAll(/\]\((https:\/\/kamehame-japan\.com[^)\s]*)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 60, `${links.length} links`);
  assert.equal(new Set(links).size, links.length, "no page is listed twice");
  for (const link of links) assert.ok(listed.has(link), `${link} is in the sitemap`);

  const experiences = text.split("\n").filter((l) => /^- \[[^\]]+\]\(https:\/\/kamehame-japan\.com\/en\/[a-z-]+\/[a-z0-9-]+\/\)/.test(l) && !l.includes("/journal/") && !l.includes("/support/"));
  assert.ok(experiences.length > 30, `${experiences.length} experiences`);
  assert.ok(experiences.filter((l) => /Starting price: .*¥[\d,]+/.test(l)).length > experiences.length * 0.8, "most experiences carry the page's starting price");
  assert.ok(text.includes("https://kamehame-japan.com/en/kyoto/evening-with-geiko/"));

  // Previews and partner identities never appear.
  assert.doesNotMatch(text, /saijo-ishizuchi|roppongi-okonomiyaki|hofu-indigo|sanjo-blacksmith|\/previews\//);
  assert.doesNotMatch(text, /Contents Like|Sorayama|ソラヤマ|Viyago|Jikyuan|GetYourGuide|WA MUSUBI|Rion Japan/i);
  assert.doesNotMatch(text, /available (today|tomorrow|now)|in stock/i, "no availability is asserted");
});

test("without a readable sitemap the conditional landing pages are left out and the answer is not cached", async () => {
  const res = await (await worker()).fetch(new Request("http://localhost/llms.txt"), { ASSETS: assets(false) }, ctx);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const text = await res.text();
  assert.ok(text.includes("## Experiences by city") && !text.includes("## Guides and services"));
});

test("an AI agent's page view is logged with the listed page, and a preview without its path", async () => {
  const w = await worker();
  const messages = [];
  const original = console.log;
  try {
    console.log = (msg) => { try { const m = JSON.parse(msg); if (m?.event === "ai_public_html") messages.push(m); } catch {} };
    const get = (path, agent) => w.fetch(new Request(`https://kamehame-japan.com${path}`, { headers: { accept: "text/html", "user-agent": `Mozilla/5.0 (compatible; ${agent}/1.0)` } }), { ASSETS: assets(false) }, ctx);
    assert.equal((await get("/en/kyoto/?utm_source=chatgpt.com", "ClaudeBot")).status, 200);
    assert.equal((await get("/en/kyoto/evening-with-geiko/", "OAI-SearchBot")).status, 200);
    assert.equal((await get("/en/saijo/saijo-ishizuchi-hot-air-balloon-flight/", "ChatGPT-User")).status, 200);
    assert.equal((await get("/en/faq/", "Mozilla")).status, 200);
  } finally { console.log = original; }
  assert.deepEqual(messages, [
    { event: "ai_public_html", agent: "claudebot", kind: "city", lang: "en", slug: "kyoto" },
    { event: "ai_public_html", agent: "oai-searchbot", kind: "experience", lang: "en", slug: "evening-with-geiko", topic: "geisha" },
    { event: "ai_public_html", agent: "chatgpt-user", kind: "other" },
  ]);
});
