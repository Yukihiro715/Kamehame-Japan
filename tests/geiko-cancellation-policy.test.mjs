import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL(f, import.meta.url), "utf8");
// Parse the authored copy without loading TypeScript in Node 22.
const GEIKO_CANCELLATION_COPY = JSON.parse(read("../lib/geiko-cancellation.ts").split(" = {")[1].replace(/;\s*$/, "").replace(/^/, "{"));
const block = s => {
  const start = s.indexOf('    slug: "evening-with-geiko"');
  assert.ok(start >= 0);
  return s.slice(start, s.indexOf("\n  },", start));
};
const locales = ["en", "ja", "es", "fr", "zh-tw"];
test("geiko enquiry has individualized conditions in every catalog and Korean localization", () => {
  const copy = GEIKO_CANCELLATION_COPY;
  assert.deepEqual(Object.keys(copy).sort(), [...locales, "ko"].sort());
  for (const lang of locales) {
    const b = block(read("../lib/catalog" + (lang === "en" ? "" : "." + lang) + ".ts"));
    assert.doesNotMatch(b, /cancellationTiers:/);
    assert.ok(b.includes(JSON.stringify(copy[lang].booking)));
    assert.doesNotMatch(b, /no later than 14 days|遅くとも開催14日前|13 to 4 days|13 to 7 days/);
  }
  const ko = JSON.parse(read("../lib/ko-corrections.json"));
  assert.equal(ko[copy.en.booking], copy.ko.booking);
  const cancellation = JSON.parse(block(read("../lib/catalog.ts")).match(/cancellation: ("(?:[^"\\]|\\.)*"),/)[1]);
  assert.ok(ko[cancellation].includes("결제 전에"));
  assert.ok(ko[cancellation].includes("이미 개별적으로 합의한"));
});
test("the geiko-specific detail override and enquiry flow do not enable direct payment", () => {
  const page = read("../app/[lang]/[collection]/[slug]/page.tsx");
  assert.match(page, /exp\.slug === "evening-with-geiko" \? GEIKO_CANCELLATION_COPY\[lang\]/);
  assert.match(page, /provisional \? P\.flow : geikoCancellation \?/);
  assert.match(page, /i === 1 && geikoCancellation/);
  const productMap = read("../lib/provisional-booking.ts").split("export function checkoutProductConfigured")[0];
  assert.doesNotMatch(productMap, /"evening-with-geiko":\s*\{/);
});
test("legal notice, terms and mail template preserve previously agreed terms", () => {
  const legal = read("../lib/legal.ts");
  assert.doesNotMatch(legal, /for the geisha evening: free up to 14 days|芸妓・舞妓の夕べ:開催14日前まで無料|formal request is placed no later than 14 days/);
  assert.equal((legal.match(/Existing individually agreed cancellation conditions remain valid/g) ?? []).length, 2);
  assert.match(legal, /既に個別に合意した条件は変更しません/);
  assert.match(legal, /take precedence over these general terms, including for no-shows/);
  const ko = JSON.parse(read("../lib/ko-corrections.json"));
  const legalEn = [...legal.matchAll(/"(?:[^"\\]|\\.)*"/g)]
    .map(m => JSON.parse(m[0]))
    .filter(text => text.includes("For the private geisha evening,"));
  assert.equal(legalEn.length, 4);
  for (const text of legalEn) assert.match(ko[text] ?? "", /결제 전/);
  assert.match(legal, /const golf = koreanCopy\(golfTerms\("en"\)\);/);
  assert.match(legal, /const c = provisionalCopy\("ko"\);/);
  const docs = read("../docs/EMAIL_TEMPLATES.md");
  assert.match(docs, /条件が未確認のまま決済リンクを送らない/);
  assert.match(docs, /repeat exactly the individual terms agreed before payment/);
  assert.match(docs, /仕入負担と顧客返金額に差が残る案件は、決済・手配前に責任者の判断/);
});
