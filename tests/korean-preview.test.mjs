import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "tsx/esm/api";
register();
const { articlesFor } = await import("../lib/articles.ts");
const { catalogFor } = await import("../lib/catalog.ts");
const { isLang, t } = await import("../lib/i18n.ts");
test("Korean UI and routes follow the live catalog", () => {
  assert.ok(isLang("ko"));
  assert.deepEqual(Object.keys(t("ko")).sort(),Object.keys(t("en")).sort());
  for (const key of ["experiences","cities","categories","tours"]) {
    const ids = lang => catalogFor(lang)[key].map(row => row.slug);
    assert.deepEqual(ids("ko"),ids("en"));
  }
});
test("Korean experience data preserves prices, numerical limits and IDs", () => {
  const facts = obj => JSON.parse(JSON.stringify(obj,(k,v)=>typeof v==="string" && !/^(slug|id|city|category|type|value|key|code|img|src)$/.test(k) ? "" : v));
  assert.deepEqual(facts(catalogFor("ko").experiences),facts(catalogFor("en").experiences));
});
test("Korean articles retain structured content and local destinations", () => {
  const ko = articlesFor("ko");
  assert.deepEqual(ko.map(a=>a.slug),articlesFor("en").map(a=>a.slug));
  for (const a of ko) {
    const data = a.copy.ko;
    assert.match(data.title,/[가-힣]/);
    assert.ok(data.body.length);
    assert.doesNotMatch(JSON.stringify(data),/"href":"\/en\//);
  }
});
