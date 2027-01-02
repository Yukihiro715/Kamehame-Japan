/**
 * /llms.txt: a plain-Markdown map of the public site for AI assistants and
 * answer engines (llmstxt.org). Served by the Worker (worker/index.ts).
 *
 * Built from the catalog and article lists the pages themselves render, so a
 * preview, a withheld listing or an unpublished article never appears, and a
 * price is the page's own "starting price" fact, never a copy. Product landing
 * pages that exist only while their product is published are listed when the
 * sitemap carries them. No availability is asserted. See docs/AI_SEARCH.md.
 */
import { catalogFor, SITE_ORIGIN, type Experience } from "@/lib/catalog";
import { articlesFor } from "@/lib/articles";
import { experienceFacts, FACT_COPY } from "@/lib/experience-seo";

const LANG = "en" as const;

/** Landing pages published with their product: [path, label, what it answers]. */
const CONDITIONAL: [string, string, string][] = [
  ["/en/kyoto-private-tea/", "Private tea ceremonies in Kyoto", "Compares the Kyoto tea ceremony options for couples, families and groups"],
  ["/en/kendo-experiences/", "Kendo experiences in Japan", "Compares the kendo sessions by age, location and what you do"],
  ["/en/ramen-making-classes/", "Ramen classes in Tokyo and Osaka", "Compares the ramen-making classes and their times"],
  ["/en/golf-tours/", "Golf in Japan", "The ways to play: a private golf day with transport, a shared bus tour, or a custom or group trip"],
  ["/en/golf-bus/", "Shared bus golf tours from Tokyo", "18-hole rounds with a round-trip shared bus, by date, with the all-in price"],
  ["/en/campervan/", "Mt. Fuji by campervan", "A two-night campervan trip from Tokyo to the Fuji Five Lakes area"],
  ["/en/support/", "Travel support", "Babysitting, transfers, interpreter guides and trip planning around an experience"],
  ["/en/support/babysitter/", "Babysitting at your hotel, in English", "A screened, English-speaking babysitter at your hotel or apartment, quoted per request"],
];

const clean = (s: string) => s.replace(/\s+/g, " ").replace(/[[\]]/g, "").trim();
/** A category's opening sentence, unless it only repeats the title. */
const firstSentence = (lead: string, title: string) => {
  const s = clean(lead).match(/^.*?[.!?](?=\s|$)/)?.[0] ?? clean(lead);
  return s === clean(title) ? undefined : s;
};
const link = (label: string, path: string, note?: string) =>
  `- [${clean(label)}](${SITE_ORIGIN}${path})${note ? `: ${clean(note)}` : ""}`;

function experienceLine(exp: Experience) {
  const C = FACT_COPY[LANG];
  const facts = new Map(experienceFacts(exp, LANG).map((f) => [f.name, f.value]));
  const price = facts.get(C.price);
  const parts = [facts.get(C.duration), facts.get(C.group), price ? `${C.price}: ${price}` : undefined].filter((v): v is string => !!v);
  return link(exp.title, `/${LANG}/${exp.city}/${exp.slug}/`, parts.join(" · "));
}

/**
 * @param sitemapPaths Paths in the published sitemap; `null` when it could not
 *   be read, in which case the conditional landing pages are left out.
 */
export function buildLlmsTxt(sitemapPaths: Set<string> | null): string {
  const catalog = catalogFor(LANG);
  const articles = articlesFor(LANG);
  const out: string[] = [
    "# KAMEHAME JAPAN",
    "",
    "> KAMEHAME JAPAN is a booking site for curated, hands-on experiences in Japan for visitors from overseas: tea ceremony, geiko evenings, kendo, cooking classes, craft workshops, golf and more, each hosted by a local expert. It is operated by Prosent Inc., Tokyo.",
    "",
    "This file is a map of the public site. Each linked page is the source of truth for its price and conditions.",
    "",
    "- Prices are in Japanese yen. The starting price below is the one shown on the page; the page has the full price table by party size.",
    "- Group size, minimum age, language support, booking deadline and cancellation terms differ by experience. Quote the experience page, not a general rule.",
    "- A listing here does not mean a date is open. Availability is confirmed when the guest sends a request or checks out on the page.",
    "- This file links the English pages. Most pages also exist in Spanish, Japanese, French, Traditional Chinese and Korean under /es/, /ja/, /fr/, /zh-tw/ and /ko/.",
    "- Questions the pages do not answer: hello@kamehame-japan.com, or the contact page below.",
    "",
    "## Experiences by city",
  ];
  for (const city of catalog.cities) {
    const list = catalog.experiences.filter((e) => e.city === city.slug);
    if (!list.length) continue;
    out.push("", `### ${clean(city.title)}`, "", link(`All experiences in ${city.title}`, `/${LANG}/${city.slug}/`), ...list.map(experienceLine));
  }
  out.push("", "## Experiences by type", "", link("All experiences", `/${LANG}/experiences/`),
    ...catalog.categories.map((c) => link(c.title, `/${LANG}/${c.slug}/`, firstSentence(c.lead, c.title))));

  const guides = CONDITIONAL.filter(([path]) => sitemapPaths?.has(path));
  if (guides.length) out.push("", "## Guides and services", "", ...guides.map(([path, label, note]) => link(label, path, note)));

  if (articles.length) {
    out.push("", "## Journal", "", link("All articles", `/${LANG}/journal/`, "Practical guides for a trip to Japan and background on the crafts and hosts"),
      ...articles.map((a) => link(a.copy[LANG]!.title, `/${LANG}/journal/${a.slug}/`, a.copy[LANG]!.description ?? a.copy[LANG]!.standfirst)));
  }

  out.push("", "## About", "",
    link("Our approach", `/${LANG}/about/`, "Who runs KAMEHAME JAPAN and how experiences are chosen"),
    link("Frequently asked questions", `/${LANG}/faq/`, "Booking, language, timing, dress, dietary needs and cancellation"),
    link("Contact", `/${LANG}/contact/`, "A person reads every message"),
    link("For travel agencies and tour operators", `/${LANG}/trade/`),
    "", "## Optional", "",
    link("Terms", `/${LANG}/terms/`),
    link("Privacy", `/${LANG}/privacy/`),
    link("Legal notice", `/${LANG}/legal/`, "Operator details under Japan's Act on Specified Commercial Transactions"),
    "");
  return out.join("\n");
}

/** Paths listed in a sitemap.xml document. */
export function sitemapPaths(xml: string): Set<string> {
  return new Set([...xml.matchAll(/<loc>https:\/\/kamehame-japan\.com(\/[^<]*)<\/loc>/g)].map((m) => m[1]));
}
