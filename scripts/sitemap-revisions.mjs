// Carry a source revision per public URL across ephemeral production builds.
// Only hashes and dates are stored. No source text or draft paths are exported.
import { hashOf } from "./sitemap-content.mjs";
const day = /^\d{4}-\d{2}-\d{2}$/;

export function revisions(xml, today) {
  const records = {};
  if (!xml.includes("</urlset>")) return records;
  for (const [block] of xml.matchAll(/<url>[\s\S]*?<\/url>/g)) {
    const path = block.match(/<loc>https:\/\/kamehame-japan\.com(\/[\w/-]*)<\/loc>/)?.[1];
    const m = block.match(/<!-- kh:([a-f0-9]{12}) (\d{4}-\d{2}-\d{2}) -->/);
    if (path && m && m[2] <= today && !Number.isNaN(Date.parse(m[2]))) {
      records[path] = {hash:m[1],lastmod:m[2]};
    }
  }
  return records;
}

export async function publishedRevisions(today) {
  if (process.env.GITHUB_ACTIONS !== "true" || process.env.GITHUB_REF !== "refs/heads/main") return {};
  for (let attempt=1;attempt<=2;attempt++) {
    try {
      const r = await fetch("https://kamehame-japan.com/sitemap.xml", {
        signal: AbortSignal.timeout(12000), redirect: "error", cache: "no-store"
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const entries = revisions(await r.text(), today);
      if (Object.keys(entries).length) return entries;
    } catch (e) {
      console.warn("Could not read published sitemap:", e.message);
    }
  }
  console.warn("Using the checked-in sitemap history.");
  return {};
}

export function resolveDates(entries, stored, published, today) {
  const own = new Map();
  const next = {};
  let bumped = 0;
  for (const e of entries) {
    if (e.date) { own.set(e.path, e.date); continue; }
    if (e.key == null) continue;
    const hash = hashOf(e.key);
    const prev = published[e.path] ?? stored[e.path];
    const same = prev?.hash === hash && day.test(prev.lastmod) && prev.lastmod <= today;
    const lastmod = same ? prev.lastmod : today;
    if (!same) bumped++;
    next[e.path] = { hash, lastmod };
    own.set(e.path, lastmod);
  }
  function lastmodOf(e) {
    return [own.get(e.path), ...e.deps.map(p => own.get(p))].filter(Boolean).sort().at(-1);
  }
  function revisionOf(e) {
    const item = next[e.path];
    return item ? "<!-- kh:" + item.hash + " " + item.lastmod + " -->" : "";
  }
  return { next, bumped, lastmodOf, revisionOf };
}
