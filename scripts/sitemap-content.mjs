// The site's indexable pages, each with the source text it is rendered from
// (its "content key"). scripts/generate-sitemap.mjs hashes the key to tell
// whether a page's copy or conditions changed since the date it stored, so
// <lastmod> is the day the content actually changed, not the day of the
// build. Everything is read as plain text (no TS toolchain), through the
// `read(file)` function the caller supplies — the backfill reads from git.

import { createHash } from "node:crypto";

export const LANGS = ["en", "es", "ja", "fr", "zh-tw"];
export const CITY_SLUGS = "tokyo|kyoto|osaka|nagoya|okinawa|kanazawa|himeji|matsuyama|yakushima|hiroshima|hakuba|shiga|niigata|tokushima|yamaguchi|saijo";
const CATALOG = { en: "lib/catalog.ts", es: "lib/catalog.es.ts", ja: "lib/catalog.ja.ts", fr: "lib/catalog.fr.ts", "zh-tw": "lib/catalog.zh-tw.ts" };
const STATIC_PAGES = ["about", "faq", "journal", "contact", "trade", "privacy", "legal", "terms"];

export const hashOf = (key) => createHash("sha1").update(key).digest("hex").slice(0, 12);

/** `  { … },` block of the entry whose `slug: "x"` line sits at 4-space indent. */
function entryBlock(src, slug) {
  const i = src.indexOf(`\n    slug: "${slug}"`);
  if (i < 0) return null;
  const start = src.lastIndexOf("\n  {\n", i);
  const end = src.indexOf("\n  },\n", i);
  return start < 0 || end < 0 ? null : src.slice(start, end + 5);
}

/** Category entry `{ slug: "x", title: …, lead: "…" },` wherever it starts on the line. */
function categoryBlock(src, slug) {
  const m = src.match(new RegExp(`\\{\\s*slug:\\s*"${slug}",\\s*title:[\\s\\S]*?\\},`));
  return m ? m[0] : null;
}

/** One theme's `{ slug: "x", … },` block in lib/themes.ts (copy in every language). */
function themeBlock(src, slug) {
  const i = src.indexOf(`slug: "${slug}", tags:`);
  if (i < 0) return null;
  const start = src.lastIndexOf("\n  {", i);
  const end = src.indexOf("\n  },", i);
  return start < 0 || end < 0 ? null : src.slice(start, end + 5);
}

/** The `${indent}lang: {` … `${indent}},` block of a per-language object. */
function langBlock(src, lang, indent = "  ") {
  const key = lang.includes("-") ? `"${lang}"` : lang;
  const open = `\n${indent}${key}: {`;
  const i = src.indexOf(open);
  if (i < 0) return null;
  const end = src.indexOf(`\n${indent}},`, i);
  return end < 0 ? null : src.slice(i, end + indent.length + 3);
}

/** The values of the given keys inside one language block of lib/i18n.ts. */
function i18nKeys(block, keys) {
  if (!block) return null;
  const parts = [];
  for (const k of keys) {
    const i = block.indexOf(`\n    ${k}:`);
    if (i < 0) continue;
    const next = block.slice(i + 1).search(/\n    [A-Za-z_"][\w"-]*:/);
    parts.push(next < 0 ? block.slice(i) : block.slice(i, i + 1 + next));
  }
  return parts.join("\n");
}

const keysUsed = (pageSrc) => [...new Set([...(pageSrc ?? "").matchAll(/\bT\.([A-Za-z]\w*)/g)].map((m) => m[1]))].sort();
const join = (...parts) => (parts.some((p) => p == null) ? null : parts.join("\n"));

/**
 * Every indexable path with its sitemap attributes and either a content
 * `key` (hashed to detect change), a fixed `date` (pages that declare their
 * own "last updated"), or neither. `deps` are the paths whose dates a listing
 * page inherits when they are newer: a city page is as new as its newest
 * experience.
 */
export function buildEntries(read, { golfpaqLive = false } = {}) {
  const src = (f) => read(f) ?? "";
  const catalog = src("lib/catalog.ts");
  const cat = Object.fromEntries(LANGS.map((l) => [l, src(CATALOG[l])]));
  const slugs = (re) => [...catalog.matchAll(re)].map((m) => m[1]);

  const allCities = slugs(new RegExp(`slug:\\s*"(${CITY_SLUGS})",\\s*title:`, "g"));
  const workshop = src("lib/kohgen-workshop.ts");
  const allCategories = [...(catalog + "\n" + workshop).matchAll(/\{\s*slug:\s*"([a-z-]+)",\s*title:[^}]*?tag:/g)].map(m => m[1]);
  const allExperiences = [...(catalog + "\n" + workshop).matchAll(new RegExp(`slug:\\s*"([a-z-]+)",\\s*city:\\s*"(${CITY_SLUGS})",\\s*category:\\s*"([a-z-]+)"([^\\n]*)`, "g"))]
    .map((m) => ({ slug: m[1], city: m[2], category: m[3], live: /status:\s*"live"/.test(m[4]) }));
  const tours = slugs(/slug:\s*"([a-z-]+-private-day-tour)",\s*city:/g);

  // Tours are withheld until the operating partner holds a 旅行業 registration
  // (lib/catalog.ts TOURS_PUBLISHED); placeholder experiences (no signed
  // partner) are withheld with the cities and categories only they populate
  // (PLACEHOLDERS_PUBLISHED) — the same filters catalogFor() applies.
  const toursPublished = /export const TOURS_PUBLISHED = true/.test(catalog);
  const placeholdersPublished = /export const PLACEHOLDERS_PUBLISHED = true/.test(catalog);
  const experiences = placeholdersPublished ? allExperiences : allExperiences.filter((e) => e.live);
  const cities = allCities.filter((c) => placeholdersPublished || experiences.some((e) => e.city === c));
  const categories = allCategories.filter((c) => placeholdersPublished || experiences.some((e) => e.category === c));
  // Themes (lib/themes.ts) group categories by their English tag; a theme has a page while one published category sits in it.
  const tagOf = Object.fromEntries([...(catalog + "\n" + workshop).matchAll(/\{\s*slug:\s*"([a-z-]+)",\s*title:[^}]*?tag:\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const themesSrc = src("lib/themes.ts");
  const themeDefs = [...themesSrc.matchAll(/slug:\s*"([a-z-]+)",\s*tags:\s*\[([^\]]*)\]/g)].map((m) => ({ slug: m[1], tags: [...m[2].matchAll(/"([^"]+)"/g)].map((t) => t[1]) }));
  const themeCategories = (th) => categories.filter((c) => th.tags.includes(tagOf[c]));
  const themes = themeDefs.filter((th) => themeCategories(th).length > 0);
  const collections = [...new Set([...cities, ...categories, ...themes.map((th) => th.slug), ...(toursPublished ? ["tours"] : []), "experiences"])];

  const entries = [];
  const add = (path, { priority = "0.7", changefreq = "weekly", alternates = null, key = null, date = null, deps = [] } = {}) =>
    entries.push({ path, priority, changefreq, alternates, key, date, deps });
  const siblings = (fn, langs = LANGS) => Object.fromEntries(langs.map((l) => [l, fn(l)]));

  // English lives at the root; every other locale sits under its prefix.
  const homePath = (lang) => (lang === "en" ? "/" : `/${lang}/`);
  const expPath = (lang, e) => `/${lang}/${e.city}/${e.slug}/`;
  // Match catalogFor's explicit fallback allowlist, not arbitrary missing
  // translations. These pages render the English entry, so its content must
  // also control lastmod rather than falling back to the date of every build.
  const fallbackBlock = catalog.match(/const APPROVED_ENGLISH_FALLBACK = new Set\(\[([\s\S]*?)\]\)/)?.[1] ?? "";
  const englishFallback = new Set([...fallbackBlock.matchAll(/"([a-z-]+)"/g)].map((m) => m[1]));
  const expKey = (lang, slug) => slug === "kohgen-ueno-incense" ? workshop : join(entryBlock(cat.en, slug), lang === "en" ? "" : (entryBlock(cat[lang], slug) ?? (englishFallback.has(slug) ? "" : null)));
  const inCity = (c) => experiences.filter((e) => e.city === c);
  const inCategory = (c) => experiences.filter((e) => e.category === c);
  const collectionsCopy = src("lib/collections.ts");

  for (const lang of LANGS) {
    add(homePath(lang), {
      priority: "1.0", changefreq: "daily", alternates: siblings(homePath), key: "home",
      deps: [...collections.map((c) => `/${lang}/${c}/`), ...experiences.map((e) => expPath(lang, e))],
    });
  }

  for (const c of collections) {
    for (const lang of LANGS) {
      let key, members;
      if (cities.includes(c)) { members = inCity(c); key = join(entryBlock(cat.en, c), lang === "en" ? "" : entryBlock(cat[lang], c), members.map((e) => e.slug).join(",")); }
      else if (c === "incense") {
        members = inCategory(c);
        key = join(workshop, lang, members.map((e) => e.slug).join(","));
      }
      else if (categories.includes(c)) { members = inCategory(c); key = join(categoryBlock(cat.en, c), lang === "en" ? "" : categoryBlock(cat[lang], c), members.map((e) => e.slug).join(",")); }
      else if (themes.some((th) => th.slug === c)) {
        const th = themes.find((x) => x.slug === c); const cats = themeCategories(th).map((x) => x.slug);
        members = experiences.filter((e) => cats.includes(e.category));
        key = join(themeBlock(themesSrc, c), lang, members.map((e) => e.slug).join(","));
      }
      else if (c === "tours") { members = []; key = join(src("lib/booking-guidance.ts"), langBlock(collectionsCopy, lang), tours.join(",")); }
      else { members = experiences; key = join(src("lib/booking-guidance.ts"), langBlock(collectionsCopy, lang), experiences.map((e) => e.slug).join(",")); }
      const deps = members.map((e) => expPath(lang, e));
      if (c === "kyoto") deps.push(`/${lang}/kyoto/bamboo-sky-terrace/`);
      add(`/${lang}/${c}/`, { priority: "0.8", alternates: siblings((l) => `/${l}/${c}/`), key, deps });
    }
  }

  // Only these details include the planning rows. Don't advance unrelated lastmod dates.
  const kyotoPlanning = new Set(["kyoto-garden-teahouse-tea-ceremony", "kyoto-higashiyama-private-tea-ceremony",
    "kyoto-higashiyama-annex-tea-ceremony", "kyoto-higashiyama-shared-tea-ceremony", "evening-with-geiko"]);
  for (const e of experiences) {
    // A live English entry does not imply that every locale has a route.
    // Only authored translations and explicitly approved fallbacks resolve.
    const langs = LANGS.filter((lang) => expKey(lang, e.slug) != null);
    for (const lang of langs) {
      add(expPath(lang, e), { priority: "0.9", alternates: siblings((l) => expPath(l, e), langs), key: join(expKey(lang, e.slug), src("lib/experience-seo.ts"), src("components/site/experience-facts.tsx"),
        ...(kyotoPlanning.has(e.slug) ? [src("lib/kyoto-planning.ts")] : [])) });
    }
  }

  for (const slug of toursPublished ? tours : []) {
    for (const lang of LANGS) {
      add(`/${lang}/tours/${slug}/`, { priority: "0.9", alternates: siblings((l) => `/${l}/tours/${slug}/`), key: expKey(lang, slug) });
    }
  }

  // Articles render only in the locales they have been written for, and only
  // while one of the experiences they are tagged with is on the site
  // (lib/articles.ts articlesFor).
  const articles = src("lib/jan02-guides.ts") + "\n" + src("lib/jan01-guides.ts") + "\n" + src("lib/dec31-guides.ts") + "\n" + src("lib/dec30-guides.ts") + "\n" + src("lib/dec29-guides.ts") + "\n" + src("lib/dec28-guides.ts") + "\n" + src("lib/dec27-guides.ts") + "\n" + src("lib/dec26-guides.ts") + "\n" + src("lib/dec25-guides.ts") + "\n" + src("lib/dec24-guides.ts") + "\n" + src("lib/family-balance-guides.ts") + "\n" + src("lib/winter-guides.ts") + "\n" + src("lib/bus-guides.ts") + "\n" + src("lib/idol-earthquake-guides.ts") + "\n" + src("lib/tea-luggage-guides.ts") + "\n" + src("lib/island-airport-guides.ts") + "\n" + src("lib/december-guides.ts") + "\n" + src("lib/articles.ts") + "\n" + src("lib/golf-articles.ts");
  const golfTranslations = Object.fromEntries(LANGS.filter((lang) => lang !== "en").map((lang) => {
    const text = src(`lib/golf-articles.${lang}.json`);
    return [lang, text ? JSON.parse(text) : {}];
  }));
  const golfSlugs = new Set([...src("lib/golf-articles.ts").matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]));
  const listed = new Set(experiences.map((e) => e.slug));
  const articlePaths = Object.fromEntries(LANGS.map((l) => [l, []]));
  for (const m of articles.matchAll(/slug:\s*"([a-z0-9-]+)",\s*\n\s*date:/g)) {
    const slug = m[1];
    const block = entryBlock(articles, slug) ?? "";
    const tags = [...(block.match(/experiences:\s*\[([^\]]*)\]/)?.[1] ?? "").matchAll(/"([a-z0-9-]+)"/g)].map((t) => t[1]);
    if (!["fever-in-japan-for-travelers", "suica-refund-osaka", "fukuoka-airport-international-to-hakata", "tokyo-mishima-suica-atami", "kyoto-new-year-closures-2027", "send-postcard-from-japan", "osaka-to-kyoto-special-rapid-icoca", "haneda-airport-wrong-terminal", "japan-plug-adapter-and-100v", "missed-nozomi-shinkansen-tokyo", "welcome-suica-remaining-balance", "osaka-metro-one-day-pass-with-kids", "japan-atm-foreign-card-withdrawal-limits", "kyoto-station-to-kiyomizudera-bus", "tokyo-golf-bus-shinjuku-oimachi"].includes(slug) && slug !== "earthquake-in-japan-for-travelers" && slug !== "shinkansen-luggage-rules" && slug !== "lost-and-found-tokyo" && slug !== "japan-luggage-forwarding-hotel-to-hotel" && slug !== "kansai-airport-to-namba-icoca" && !tags.some((t) => listed.has(t))) continue;
    const head = block.slice(0, block.indexOf("copy:"));
    const copyFor = (lang) => golfSlugs.has(slug) && golfTranslations[lang]?.[slug]
      ? JSON.stringify(golfTranslations[lang][slug])
      : langBlock(block, lang, "      ");
    const langs = LANGS.filter((l) => copyFor(l));
    for (const lang of langs) {
      articlePaths[lang].push(`/${lang}/journal/${slug}/`);
      add(`/${lang}/journal/${slug}/`, { priority: "0.6", changefreq: "monthly", alternates: siblings((l) => `/${l}/journal/${slug}/`, langs), key: join(head, copyFor(lang), golfSlugs.has(slug) ? src("lib/journal-copy.ts") : "", /comparison:/.test(head) ? catalog + cat[lang] : "") });
    }
  }

  const staticCopy = src("lib/static-pages.ts");
  const aboutSrc = staticCopy.slice(staticCopy.indexOf("const ABOUT"), staticCopy.indexOf("const FAQ"));
  const faqSrc = staticCopy.slice(staticCopy.indexOf("const FAQ"));
  const i18n = src("lib/i18n.ts");
  const privacyDate = src("lib/privacy.ts").match(/const UPDATED = "(\d{4}-\d{2}-\d{2})"/)?.[1] ?? null;
  // LEGAL_UPDATED may be a plain date or a mode-dependent expression (the golf booking
  // service changed the terms); the newest date on that line is the page's date.
  const legalLine = src("lib/legal.ts").match(/LEGAL_UPDATED = [^\n]*/)?.[0] ?? "";
  const legalDate = [...legalLine.matchAll(/"(\d{4}-\d{2}-\d{2})"/g)].map((m) => m[1]).sort().pop() ?? null;
  const pageKeys = { contact: keysUsed(src("app/[lang]/contact/page.tsx")), trade: keysUsed(src("app/[lang]/trade/page.tsx")) };
  for (const page of STATIC_PAGES) {
    for (const lang of LANGS) {
      const opts = { priority: "0.5", changefreq: "monthly", alternates: siblings((l) => `/${l}/${page}/`) };
      if (page === "about") opts.key = join(langBlock(aboutSrc, lang), src("lib/booking-guidance.ts"));
      else if (page === "faq") opts.key = join(langBlock(faqSrc, lang), src("lib/booking-guidance.ts"));
      else if (page === "journal") { opts.key = "journal"; opts.deps = articlePaths[lang]; }
      else if (page === "contact" || page === "trade") opts.key = i18nKeys(langBlock(i18n, lang), pageKeys[page]);
      else if (page === "privacy") opts.date = privacyDate;
      else opts.date = legalDate; // legal, terms
      add(`/${lang}/${page}/`, opts);
    }
  }

  for (const page of ["kendo-experiences","ramen-making-classes"]) {
    const route = lang => `/${lang}/${page}/`;
    for (const lang of LANGS) {
      add(route(lang), {priority:"0.8", changefreq:"weekly", alternates:siblings(route),
        key:join(src(`app/[lang]/${page}/page.tsx`),src("components/site/activity-guide.tsx"),src("lib/guide-copy.ts"),src("components/site/experience-choices.tsx"))});
    }
  }
  const teaPath = (lang) => `/${lang}/kyoto-private-tea/`;
  for (const lang of LANGS) {
    add(teaPath(lang), { priority: "0.8", changefreq: "weekly", alternates: siblings(teaPath),
      key: join(src("app/[lang]/kyoto-private-tea/page.tsx"),src("lib/kyoto-tea.ts"),src("components/site/experience-choices.tsx"),src("lib/kyoto-planning.ts")) });
  }

  if (golfpaqLive) {
    // The bus page and the golf planner are written in every locale (Korean is added with the
    // other Korean pages). The bus page's Spanish, French and Chinese editions date from 2027-01-02.
    const golfCopy = src("lib/golfpaq-copy.ts");
    for (const [page, locales] of [["golf-bus", LANGS], ["golf-tours", LANGS]]) {
      const pagePath = (lang) => `/${lang}/${page}/`;
      const key = join(src(`app/[lang]/${page}/page.tsx`), golfCopy, page === "golf-bus" ? join(src("lib/golfpaq-page-copy.ts"), src("lib/golfpaq-copy.es.ts"), src("lib/golfpaq-copy.fr.ts"), src("lib/golfpaq-copy.zh-tw.ts")) : "");
      for (const lang of locales) {
        add(pagePath(lang), {
          priority: "0.7",
          changefreq: "weekly",
          alternates: siblings(pagePath, locales),
          key,
        });
      }
    }
  }

  // Group golf trips (lib/group-golf.ts): an enquiry page, translated in every locale.
  const groupGolfPath = (lang) => `/${lang}/group-golf/`;
  for (const lang of LANGS) {
    add(groupGolfPath(lang), {
      priority: "0.7", changefreq: "weekly", alternates: siblings(groupGolfPath),
      key: join(src("app/[lang]/group-golf/page.tsx"), src("lib/group-golf.ts")),
    });
  }

  const camperPath = lang => `/${lang}/campervan/`;
  for (const lang of LANGS) {
    add(camperPath(lang), {
      priority: "0.7", changefreq: "weekly", alternates: siblings(camperPath),
      key: join(src("app/[lang]/campervan/page.tsx"), src("lib/campervan.ts")),
    });
  }

  // Travel support (lib/support.ts): the index and the babysitting page, in every language.
  const supportSrc = join(src("lib/support.ts"), src("lib/support-fees.ts"));
  for (const lang of LANGS) {
    add(`/${lang}/support/`, { priority: "0.6", changefreq: "monthly", alternates: siblings((l) => `/${l}/support/`), key: join(langBlock(src("lib/support.ts"), lang) || supportSrc, src("app/[lang]/support/page.tsx")) });
    add(`/${lang}/support/babysitter/`, { priority: "0.7", changefreq: "monthly", alternates: siblings((l) => `/${l}/support/babysitter/`), key: join(supportSrc, src("app/[lang]/support/babysitter/page.tsx")) });
  }

  const terraceSrc = src("lib/bamboo-sky-terrace.ts");
  const terraceShared = terraceSrc.split("export const terraceCopy =")[0];
  const terracePage = src("app/[lang]/kyoto/bamboo-sky-terrace/page.tsx");
  for (const lang of LANGS) {
    add(`/${lang}/kyoto/bamboo-sky-terrace/`, {
      priority: "0.7", changefreq: "monthly", alternates: siblings((l) => `/${l}/kyoto/bamboo-sky-terrace/`),
      key: join(terracePage, terraceShared, langBlock(terraceSrc, lang)),
    });
  }

  add("/business/", { priority: "0.5", changefreq: "monthly", key: join(src("app/business/page.tsx"), src("components/suppliers/page.tsx"), src("components/suppliers/reach-channels.tsx"), src("lib/supplier-policy.ts")) });
  // The Ofukuro Dinner founding-guest campaign (published 2026-10-23): its copy lives in lib/ofukuro-dinner.ts and the page.
  add("/ofukuro-dinner/", { priority: "0.7", changefreq: "weekly", key: (src("app/ofukuro-dinner/page.tsx") || "") + (src("lib/ofukuro-dinner.ts") || "") || null });

  // Korean traveler copy is derived from the published English catalog with a
  // reviewed explicit path manifest. Never advertise unreviewed or private routes.
  const koreanTitles = JSON.parse(src("lib/ko-titles.json") || "{}");
  const koreanCopy = {
    ...JSON.parse(src("lib/ko-content.json") || "{}"),
    ...JSON.parse(src("lib/ko-corrections.json") || "{}"),
  };
  const koreanGuides = JSON.parse(src("lib/ko-guides.json") || "{}");
  const localPath = p => p === "/" ? "/ko/" : p.replace(/^\/en\//, "/ko/");
  const basePath = p => p === "/" ? "/" : p.slice(3);
  const koreanEntries = [];
  for (const english of entries.filter(e => e.path === "/" || e.path.startsWith("/en/"))) {
    const suffix = basePath(english.path);
    if (!Object.prototype.hasOwnProperty.call(koreanTitles, suffix)) continue;
    const path = localPath(english.path);
    // Retain dates for unrelated pages when one translation changes.
    const source = english.key || "";
    // The source keys contain the original quoted copy. Extract those strings once
    // rather than scanning the full dictionary for each route.
    const sourceKeys = new Set();
    for (const m of source.matchAll(/"(?:\\.|[^"\\])*"/g)) {
      let key;
      try { key = JSON.parse(m[0]); } catch { continue; }
      key = key.trim().replace(/\s+/g, " ");
      sourceKeys.add(key);
      for (const part of key.split(/(\[[^\]]+\]\([^)]+\))/g)) {
        const link = /^\[([^\]]+)\]\([^)]+\)$/.exec(part);
        sourceKeys.add((link ? link[1] : part).trim().replace(/\s+/g, " "));
      }
    }
    const matchingCopy = [...sourceKeys].filter(key => Object.hasOwn(koreanCopy, key))
      .map(key => [key, koreanCopy[key]]);
    const guide = koreanGuides[suffix.split("/")[2]];
    const alternates = { ...english.alternates, ko: path };
    for (const sibling of entries) {
      if (sibling.alternates?.en === english.path) sibling.alternates = { ...sibling.alternates, ko: path };
    }
    koreanEntries.push({
      ...english, path, alternates, date: null,
      key: join(source, koreanTitles[suffix], JSON.stringify(matchingCopy), guide ? JSON.stringify(guide) : "", english.date || ""),
      deps: english.deps.map(localPath),
    });
  }
  entries.push(...koreanEntries);

  // Add page-specific presentation copy after expanding Korean variants so an
  // English metadata change cannot invalidate dates in the other languages.
  const snippets = JSON.parse(src("lib/search-snippets.json") || "{}");
  const display = Object.fromEntries(LANGS.filter(l => l !== "en").map(l =>
    [l, JSON.parse(src("lib/catalog-copy/" + l + ".json") || "{}")]));
  const activities = new Set(experiences.filter(x =>
    /^(kendo|ramen)$/.test(x.category) || x.slug === "mt-fuji-golf-day").map(x => x.slug));
  const planning = src("lib/activity-planning.ts");
  for (const entry of entries) {
    const [, lang, section, slug] = entry.path.split("/");
    const extra = [];
    if (Object.hasOwn(snippets,entry.path)) extra.push(JSON.stringify(snippets[entry.path]));
    if (slug && section !== "journal" && display[lang]?.[slug]) extra.push(JSON.stringify(display[lang][slug]));
    if (activities.has(slug) || ["kendo-experiences","ramen-making-classes"].includes(section)) extra.push(planning);
    if (entry.key != null && extra.length) entry.key = join(entry.key,...extra);
  }

  return { entries, stats: { experiences: experiences.length, tours: toursPublished ? tours.length : 0, collections: collections.length } };
}
