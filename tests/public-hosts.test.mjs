import assert from "node:assert/strict";
import test from "node:test";
import worker from "../dist/server/index.js";

const hosts = ["www.kamehame-japan.com", "kamehame-japan.com"];
const query = "?utm_source=host-check&utm_content=a%2Bb";
const paths = [
  "/", "/en/tokyo/mt-fuji-golf-day/", "/en/golf-bus/",
  "/ja/", "/fr/", "/es/", "/zh-tw/", "/business/",
  "/ko/", "/ko/experiences/", "/ko/tokyo/mt-fuji-golf-day/", "/ko/journal/", "/ko/journal/geiko-vs-maiko-kyoto/", "/ko/contact/",
];

async function requestPage(url, method) {
  const request = new Request(url, { method, headers: { accept: "text/html" } });
  return worker.fetch(request, {
    ASSETS: { fetch: async () => new Response(null, { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
}

for (const host of hosts) {
  for (const method of ["GET", "HEAD"]) {
    test(`${method} public pages stay on ${host}`, async () => {
      for (const path of paths) {
        const url = `https://${host}${path}${query}`;
        const response = await requestPage(url, method);
        await response.arrayBuffer();
        assert.equal(response.headers.get("location"), null, url);
        // The bus calendar is gated by a Cloudflare binding absent in Node.
        if (path === "/en/golf-bus/" && response.status === 404) continue;
        assert.equal(response.status, 200, url);
      }
    });

    test(`${method} legacy supplier links preserve ${host} and tracking`, async () => {
      for (const [path, target, status] of [
        ["/partners-lp", "/business/", 308],
        ["/partners-lp/register/", "/business/register/", 308],
        ["/partners/", "/business/", 302],
      ]) {
        const response = await requestPage(`https://${host}${path}${query}`, method);
        assert.equal(response.status, status);
        assert.equal(response.headers.get("location"), `https://${host}${target}${query}`);
      }
    });
  }
}
