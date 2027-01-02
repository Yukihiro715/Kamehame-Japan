// IndexNow: tell Bing and the other participating search engines which public
// pages were added, changed or removed by a production deploy, so they are
// re-crawled without waiting for the next scheduled visit. ChatGPT search and
// Copilot read Bing's index.
//
//   node scripts/indexnow.mjs snapshot <dir>   before the deploy: keep the live sitemap
//   node scripts/indexnow.mjs submit <dir>     after the deploy: submit what changed
//   --dry-run                                  print what would be sent, send nothing
//
// The key below is not a secret: the protocol publishes it at /<key>.txt to
// prove that the sender controls the host. Only URLs from the sitemap are
// sent, so previews and private pages are never announced. A failure here
// never fails the deploy (the workflow step continues on error).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const HOST = "kamehame-japan.com";
export const KEY = "bea93a76ce75c8eeaafd80933d491565";
const ORIGIN = "https://" + HOST;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** loc -> revision of each sitemap entry: the content hash when the build wrote one, and the date. */
export function sitemapRevisions(xml) {
  const out = new Map();
  for (const [block] of xml.matchAll(/<url>[\s\S]*?<\/url>/g)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!loc || !loc.startsWith(ORIGIN + "/")) continue;
    const hash = block.match(/<!-- kh:([a-f0-9]{12}) /)?.[1] ?? "";
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? "";
    out.set(loc, hash + " " + lastmod);
  }
  return out;
}

/** URLs that are new, changed or gone between two sitemaps. */
export function changedUrls(beforeXml, afterXml) {
  const before = sitemapRevisions(beforeXml), after = sitemapRevisions(afterXml);
  const urls = [];
  for (const [loc, rev] of after) if (before.get(loc) !== rev) urls.push(loc);
  for (const loc of before.keys()) if (!after.has(loc)) urls.push(loc);
  return urls;
}

/** What to send: everything the first time the key goes live, otherwise the difference. */
export function plan({ keyWasLive, beforeXml, afterXml }) {
  if (keyWasLive === false) return { urls: [...sitemapRevisions(afterXml).keys()], reason: "first submission" };
  if (keyWasLive !== true || !beforeXml) return { urls: [], reason: "the published site could not be read before the deploy" };
  const urls = changedUrls(beforeXml, afterXml);
  return { urls, reason: urls.length ? "changed since the last deploy" : "nothing changed" };
}

async function get(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000), cache: "no-store" });
    return { status: r.status, text: r.ok ? await r.text() : "" };
  } catch {
    return { status: 0, text: "" };
  }
}

async function snapshot(dir) {
  mkdirSync(dir, { recursive: true });
  const sitemap = await get(ORIGIN + "/sitemap.xml");
  const key = await get(ORIGIN + "/" + KEY + ".txt");
  // true: already published; false: not there yet (404); null: unknown, so nothing is sent.
  const keyWasLive = key.status === 200 && key.text.trim() === KEY ? true : key.status === 404 ? false : null;
  writeFileSync(join(dir, "indexnow-before.json"), JSON.stringify({ keyWasLive, beforeXml: sitemap.status === 200 && sitemap.text.includes("</urlset>") ? sitemap.text : null }));
  console.log("IndexNow snapshot: key " + (keyWasLive === true ? "live" : keyWasLive === false ? "not yet published" : "unknown") + ", sitemap " + (sitemap.status === 200 ? "read" : "unavailable"));
}

async function submit(dir, dryRun) {
  const file = join(dir, "indexnow-before.json");
  if (!existsSync(file)) return console.log("IndexNow: no snapshot from before the deploy; nothing sent.");
  const afterXml = readFileSync(join(root, "public/sitemap.xml"), "utf8");
  const { urls, reason } = plan({ ...JSON.parse(readFileSync(file, "utf8")), afterXml });
  console.log("IndexNow: " + urls.length + " URL(s), " + reason + ".");
  if (!urls.length) return;
  if (dryRun) return console.log(urls.slice(0, 20).join("\n") + (urls.length > 20 ? "\n…" : ""));
  // The engines fetch the key file to verify the sender, so it has to be live first.
  let live = false;
  for (let attempt = 0; attempt < 6 && !live; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 10000));
    const key = await get(ORIGIN + "/" + KEY + ".txt");
    live = key.status === 200 && key.text.trim() === KEY;
  }
  if (!live) return console.log("IndexNow: the key file is not live yet; nothing sent.");
  for (let i = 0; i < urls.length; i += 10000) {
    const r = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: ORIGIN + "/" + KEY + ".txt", urlList: urls.slice(i, i + 10000) }),
      signal: AbortSignal.timeout(20000),
    });
    console.log("IndexNow: HTTP " + r.status + (r.status === 200 || r.status === 202 ? " accepted" : " not accepted"));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mode, dir] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const dryRun = process.argv.includes("--dry-run");
  if (mode === "snapshot" && dir) await snapshot(dir);
  else if (mode === "submit" && dir) await submit(dir, dryRun);
  else { console.error("usage: node scripts/indexnow.mjs snapshot|submit <dir> [--dry-run]"); process.exit(64); }
}
