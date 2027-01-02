import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, existsSync} from "node:fs";
import ts from "typescript";

test("Campervan has six itineraries, five local photos and a quote-only form", () => {
  const page = readFileSync("app/[lang]/campervan/page.tsx","utf8");
  const images = [...page.matchAll(/"(\/images\/fuji\d.webp)"/g)];
  assert.equal(images.length,5);
  for (const [,url] of images) assert.ok(existsSync("public"+url));
  assert.match(page,/<EnquiryForm kind="guest"/);
  assert.doesNotMatch(page,/BookingProvider|checkout|<Money/);
  const js = ts.transpileModule(readFileSync("lib/campervan.ts","utf8"), {compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
  return import("data:text/javascript,"+encodeURIComponent(js)).then(({campervan, guide, rates, travelGuide})=>{
    assert.deepEqual(rates,[211000,237000,269000]);
    assert.equal(images[0][1],"/images/fuji5.webp");
    for (const lang of ["en","ja","fr","ko","zh-tw","es"]) {
      const copy = campervan[lang];
      assert.equal(travelGuide[lang].questions.length,5);
      assert.equal(travelGuide[lang].timing.length,copy.days.length);
      assert.equal(travelGuide[lang].extras.length,copy.days.length);
      for(const n of [1,3]) assert.equal(travelGuide[lang].costs[n].length,3);
      assert.equal(guide[lang].tiers.length, rates.length);
      assert.equal(copy.days.length,3);
      assert.equal(copy.photos.length,images.length);
      assert.ok(copy.age && copy.licence && copy.cta);
    }
  });
});
