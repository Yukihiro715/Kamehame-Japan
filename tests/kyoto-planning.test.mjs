import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
const root = fileURLToPath(new URL('..', import.meta.url));
const vite = await createServer({ appType:'custom', configFile:false, root, resolve:{alias:{'@':root}},server:{middlewareMode:true},logLevel:'silent'});
after(()=>vite.close());

const { catalogFor } = await vite.ssrLoadModule('/lib/catalog.ts');
const { FACT_COPY, experienceFacts, experienceJsonLd } = await vite.ssrLoadModule('/lib/experience-seo.ts');
const { kyotoFacts, planningCopy, withKyotoFacts } = await vite.ssrLoadModule('/lib/kyoto-planning.ts');
const { garden, annex, geiko, teaOptions } = await vite.ssrLoadModule('/lib/kyoto-tea.ts');
const { addTripQuestions } = await vite.ssrLoadModule('/lib/trip-questions.ts');

const english = catalogFor("en").experiences;
for (const lang of ["ja", "en", "es", "fr", "zh-tw", "ko"]) {
  const c = planningCopy[lang], f = FACT_COPY[lang];
  const local = catalogFor(lang).experiences;
  test(lang + " · compare available tea times, requests and routes", () => {
    for (const slug of teaOptions) {
      const x = local.find(e => e.slug === slug) ?? english.find(e => e.slug === slug);
      const rows = kyotoFacts(x, lang, experienceFacts(x, lang), "compare");
      const get = name => rows.find(r => r.name === name)?.value;
      assert.equal(get(c.deadline), c.hours(x.availability.cutoffHours));
      assert.equal(get(f.cutoff), undefined);
      assert.equal(get(c.payment), undefined);
      assert.ok(get(c.access));
      assert.ok(get(c.starts).includes(x.availability.startTimes.join(" · ")));
      if (slug === garden) {
        assert.ok(get(c.starts).includes(c.winter));
        assert.ok(get(c.starts).includes(x.availability.scheduleSeason.startTimes.join(" · ")));
        assert.ok(get(c.access).includes("5"));
      } else if (slug === annex) assert.equal(get(c.access), c.area);
      else assert.ok(get(c.access).includes("15"));
    }
  });
  test(lang + " · details and schema use identical rows, including the separate dinner arrangement", () => {
    for (const x of local.filter(e => teaOptions.includes(e.slug) || e.slug === geiko)) {
      const facts = experienceFacts(x, lang);
      const rows = kyotoFacts(x, lang, facts, "detail");
      const get = name => rows.find(r => r.name === name)?.value;
      assert.equal(rows.filter(fact => fact.name === c.deadline).length, 1);
      assert.equal(get(c.payment), x.slug === geiko ? c.dinner : c.tea);
      assert.ok(get(c.access));
      if (x.slug === geiko) {
        assert.equal(get(c.deadline), c.previous(x.availability.cutoffTime));
        assert.equal(get(f.duration), x.interactionNote);
        assert.equal(get(c.access), x.venue.known[0]);
      }
      const base = experienceJsonLd(x, lang, x.faq);
      const schema = withKyotoFacts(base, rows);
      assert.deepEqual(schema["@graph"][0].additionalProperty.map(({name,value}) => ({name,value})), rows);
      assert.deepEqual(schema["@graph"][0].offers, base["@graph"][0].offers);
      assert.deepEqual(schema["@graph"].slice(1), base["@graph"].slice(1));
      for (const flag of ["bookingPaused","pricePending","consultationOnly"]) {
        assert.equal(kyotoFacts({...x, [flag]: true}, lang, facts, "detail"), facts);
      }
    }
  });
}

test("No route or payment claims outside the selected offers", () => {
  const x = english.find(e => e.slug === geiko);
  const winter = english.find(e => e.slug === garden);
  const starts = addTripQuestions(winter, []).find(f => f.q.startsWith("What start times"));
  assert.ok(starts.a.includes(planningCopy.en.winter));
  const raw = experienceFacts(x,"en");
  assert.equal(kyotoFacts({...x,slug:"another-experience"},"en",raw,"detail"),raw);
  assert.equal(kyotoFacts({...x,bookingType:"instant"},"en",raw,"detail"),raw);
  assert.equal(withKyotoFacts(null, raw), null);
  assert.ok(addTripQuestions(x, []).some(f => f.a.includes(x.venue.known[0])));
  assert.ok(!addTripQuestions({...x,venue:undefined}, []).some(f => /restaurant varies|How do we get to dinner/.test(f.q + f.a)));
});
