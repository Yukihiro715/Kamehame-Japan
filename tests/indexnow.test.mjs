import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { changedUrls, plan, KEY, HOST } from "../scripts/indexnow.mjs";

const url = (path, lastmod, hash) => `  <url>${hash ? `<!-- kh:${hash} ${lastmod} -->` : ""}
    <loc>https://kamehame-japan.com${path}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`;
const sitemap = (...urls) => `<?xml version="1.0"?>\n<urlset>\n${urls.join("\n")}\n</urlset>\n`;

test("the IndexNow key is published at the site root, as the protocol requires", () => {
  assert.match(KEY, /^[a-f0-9]{32}$/);
  assert.equal(HOST, "kamehame-japan.com");
  const file = new URL(`../public/${KEY}.txt`, import.meta.url);
  assert.ok(existsSync(file), "public/<key>.txt");
  assert.equal(readFileSync(file, "utf8").trim(), KEY);
});

test("only pages a deploy added, changed or removed are announced", () => {
  const before = sitemap(url("/", "2026-12-17"), url("/en/kyoto/", "2026-12-20", "aaaaaaaaaaaa"), url("/en/tokyo/old/", "2026-11-01", "bbbbbbbbbbbb"), url("/en/faq/", "2026-12-01", "cccccccccccc"));
  const after = sitemap(url("/", "2026-12-17"), url("/en/kyoto/", "2027-01-02", "dddddddddddd"), url("/en/faq/", "2026-12-01", "cccccccccccc"), url("/en/osaka/new/", "2027-01-02", "eeeeeeeeeeee"));
  assert.deepEqual(changedUrls(before, after), ["https://kamehame-japan.com/en/kyoto/", "https://kamehame-japan.com/en/osaka/new/", "https://kamehame-japan.com/en/tokyo/old/"]);
  assert.deepEqual(changedUrls(after, after), []);
  // The same day's second edit changes the content hash but not the date.
  assert.deepEqual(changedUrls(sitemap(url("/en/faq/", "2027-01-02", "cccccccccccc")), sitemap(url("/en/faq/", "2027-01-02", "ffffffffffff"))), ["https://kamehame-japan.com/en/faq/"]);
});

test("everything is sent once when the key first goes live, and nothing when the earlier state is unknown", () => {
  const afterXml = sitemap(url("/", "2026-12-17"), url("/en/kyoto/", "2027-01-02", "dddddddddddd"));
  assert.equal(plan({ keyWasLive: false, beforeXml: null, afterXml }).urls.length, 2);
  assert.equal(plan({ keyWasLive: null, beforeXml: afterXml, afterXml }).urls.length, 0);
  assert.equal(plan({ keyWasLive: true, beforeXml: null, afterXml }).urls.length, 0);
  assert.equal(plan({ keyWasLive: true, beforeXml: afterXml, afterXml }).urls.length, 0);
  assert.deepEqual(plan({ keyWasLive: true, beforeXml: sitemap(url("/", "2026-12-17")), afterXml }).urls, ["https://kamehame-japan.com/en/kyoto/"]);
});

test("the production deploy takes the snapshot before publishing and announces afterwards without failing the deploy", () => {
  const workflow = readFileSync(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8");
  const snapshot = workflow.indexOf('node scripts/indexnow.mjs snapshot'), deploy = workflow.indexOf("npx wrangler deploy"), submit = workflow.indexOf('node scripts/indexnow.mjs submit');
  assert.ok(snapshot > 0 && snapshot < deploy && deploy < submit);
  for (const at of [snapshot, submit]) assert.match(workflow.slice(workflow.lastIndexOf("- name:", at), at), /continue-on-error: true/);
  assert.ok(!readFileSync(new URL("../.github/workflows/deploy-staging.yml", import.meta.url), "utf8").includes("indexnow"), "staging is never announced");
});
