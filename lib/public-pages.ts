/**
 * Which public page a path is, from the same lists the site renders.
 *
 * Used where a path is written somewhere outside the request (the AI-visit log
 * in lib/portal/listing-metrics.ts): a slug is returned only when it is a
 * listed city, category, experience, article or fixed landing page, so a
 * private or token-bearing path (a quote, a review link, a preview) is never
 * echoed. Anything else is `null`.
 */
import { catalogFor } from "@/lib/catalog";
import { articlesFor } from "@/lib/articles";
import { LANGS } from "@/lib/i18n";

export type PublicPage = {
  kind: "home" | "city" | "category" | "experience" | "journal" | "article" | "page";
  lang?: string;
  slug?: string;
};

/** Fixed pages under a locale: static pages, themes and product landing pages. */
const LANDING = new Set([
  "experiences", "about", "faq", "contact", "trade", "privacy", "legal", "terms",
  "food", "arts-crafts", "tradition", "wellness-beauty", "sports",
  "kyoto-private-tea", "kendo-experiences", "ramen-making-classes",
  "golf-bus", "golf-tours", "group-golf", "campervan", "support",
]);
const NESTED = new Set(["support/babysitter"]);
const ROOT = new Set(["business", "ofukuro-dinner"]);

let known: { cities: Set<string>; categories: Set<string>; experiences: Set<string>; articles: Set<string> } | undefined;
function lists() {
  if (known) return known;
  const catalog = catalogFor("en");
  return (known = {
    cities: new Set(catalog.cities.map((c) => c.slug)),
    categories: new Set(catalog.categories.map((c) => c.slug)),
    experiences: new Set(catalog.experiences.map((e) => `${e.city}/${e.slug}`)),
    // An article can exist in one language only, so every locale's list counts.
    articles: new Set(LANGS.flatMap((l) => articlesFor(l).map((a) => a.slug))),
  });
}

export function publicPageOf(pathname: string): PublicPage | null {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return { kind: "home", lang: "en" };
  if (parts.length > 3 || parts.some((p) => !/^[a-z0-9-]+$/.test(p))) return null;
  const [lang, a, b] = parts;
  if (!(LANGS as readonly string[]).includes(lang)) {
    return parts.length === 1 && ROOT.has(lang) ? { kind: "page", slug: lang } : null;
  }
  if (!a) return { kind: "home", lang };
  const k = lists();
  if (!b) {
    if (a === "journal") return { kind: "journal", lang };
    if (k.cities.has(a)) return { kind: "city", lang, slug: a };
    if (k.categories.has(a)) return { kind: "category", lang, slug: a };
    return LANDING.has(a) ? { kind: "page", lang, slug: a } : null;
  }
  if (a === "journal") return k.articles.has(b) ? { kind: "article", lang, slug: b } : null;
  if (k.experiences.has(`${a}/${b}`)) return { kind: "experience", lang, slug: b };
  return NESTED.has(`${a}/${b}`) ? { kind: "page", lang, slug: `${a}/${b}` } : null;
}
