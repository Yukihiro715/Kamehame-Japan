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

const { koreanCopy } = await import("../lib/korean.ts");
import { readFileSync } from "node:fs";
test("Korean corrections remove encoding errors and unexpected Cyrillic/Thai scripts", () => {
  const data = Object.assign(
    JSON.parse(readFileSync(new URL("../lib/ko-content.json", import.meta.url), "utf8")),
    JSON.parse(readFileSync(new URL("../lib/ko-corrections.json", import.meta.url), "utf8"))
  );
  for (const [source, value] of Object.entries(data)) {
    assert.doesNotMatch(value, /[\uFFFD\u0400-\u04ff\u0e00-\u0e7f]/u, source);
  }
});
test("Korean booking terms retain critical pre-payment and refund conditions", () => {
  assert.match(koreanCopy("The booking service fee is ¥15,000 for the first golfer plus ¥5,000 for each additional golfer, including tax (¥20,000 for two golfers, ¥25,000 for three, ¥30,000 for four)."), /2명 20,000엔, 3명 25,000엔, 4명 30,000엔/);
  assert.match(koreanCopy("From age 6, provided they can follow the instructor's directions safely; for children aged 6–15 or guests aged 65 and over, tell us everyone's age and request a quote before paying. The standard adult rate is ¥26,500. Younger children cannot join a shared session; a private session can be arranged instead."), /결제 전에.*견적을 요청/);
});

test("Korean copy preserves displayed yen amounts and uses only intentional original Japanese characters", () => {
  const dictionary = Object.assign(
    JSON.parse(readFileSync(new URL("../lib/ko-content.json", import.meta.url), "utf8")),
    JSON.parse(readFileSync(new URL("../lib/ko-corrections.json", import.meta.url), "utf8"))
  );
  const yen = s => [...s.matchAll(/(?:¥|JPY\s*)\s*(\d[\d,]*(?:\.\d+)?)|(\d[\d,]*(?:\.\d+)?)\s*(?:엔|円)/g)].map(m => (m[1] || m[2]).replace(/,/g, "")).sort();
  for (const [source, localized] of Object.entries(dictionary)) {
    for (const m of localized.matchAll(/[\u3400-\u9fff\u3040-\u30ff]+/gu)) {
      assert.ok(source.includes(m[0]), `Unexpected non-Korean script: ${m[0]} in ${source}`);
    }
    if (yen(source).length) assert.deepEqual(yen(localized), yen(source), source);
  }
});
