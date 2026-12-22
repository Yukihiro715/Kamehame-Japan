// Shared Open Graph / Twitter Card metadata.
//
// Social apps (WhatsApp, LINE, Instagram DM, Facebook, X) only read absolute
// image URLs, so every helper here returns fully-qualified URLs built from
// SITE_ORIGIN rather than relying on metadataBase resolution.

import shareManifest from "./share-cards.generated.json";
import { koreanIndexablePath } from "./korean-indexing";
import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/catalog";
import type { Lang } from "@/lib/i18n";
import { ownAggregateFor, REVIEWS_PUBLISHED, type Aggregate } from "@/lib/published-reviews";

export const SITE_NAME = "KAMEHAME JAPAN";

/** Locale codes as Open Graph expects them. */
const OG_LOCALE: Record<Lang, string> = { en: "en_US",
  ko: "ko_KR", es: "es_ES", ja: "ja_JP", fr: "fr_FR", "zh-tw": "zh_TW" };

// The prebuild manifest only includes successfully rendered public pages.
const cards: Record<string,string> = shareManifest;
function sharePhoto(path: string, image?: string) {
  const [, section, slug] = path.split("/").filter(Boolean);
  const key = slug ? (section === "journal" ? "journal/" : "experience/") + slug : section;
  return cards[key] ?? image ?? cards.home ?? "/images/golf-gallery-07-fuji-fairway.webp";
}

export const absolute = (path: string) => `${SITE_ORIGIN}${path}`;

export function socialMeta({
  lang, title, description, path, image, type = "website",
}: {
  lang: Lang;
  title: string;
  description: string;
  /** Site-root-relative, with trailing slash (e.g. "/es/kyoto/"). */
  path: string;
  /** Site-root-relative image; the branded card is used when omitted. */
  image?: string;
  type?: "website" | "article";
}): Metadata {
  const url = absolute(path);
  const src = sharePhoto(path, image);
  const img = absolute(src);

  // Generated share cards are 1200 by 630, original photographs vary.
  const sized = src.startsWith("/og");

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      title,
      description,
      locale: OG_LOCALE[lang],
      images: [sized ? { url: img, width: 1200, height: 630, alt: title } : { url: img, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [img],
    },
  };
}

/** Merges social metadata with the hreflang map a page already declares. */
export function withAlternates(meta: Metadata, languages: Record<string, string>): Metadata {
  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      languages: Object.fromEntries(
        Object.entries(languages).filter(([code, p]) => code !== "ko" || koreanIndexablePath(p)).map(([code, p]) => [code, absolute(p)]),
      ),
    },
  };
}

/** schema.org Product for an experience or tour page. An aggregateRating is
 *  only emitted from reviews written through our own booking flow: reviews
 *  the host venue or a partner collected are shown on the page with their
 *  provenance but are not ours to declare to search engines. */
/** `highPrice` with `offerCount` (the number of priced options behind the range) makes an AggregateOffer; Search Console flags the range without the count. */
export function productJsonLd(title: string, description: string, img: string, url: string, price: string, slug?: string, highPrice?: number, offerCount?: number, aggregate?: Aggregate | null) {
  const agg = slug && REVIEWS_PUBLISHED ? aggregate === undefined ? ownAggregateFor(slug) : aggregate : null;
  const low = price.replace(/[^\d]/g, "");
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    description,
    image: new URL(img, SITE_ORIGIN).href,
    url: `${SITE_ORIGIN}${url}`,
    // A range (the golf packages by area and party size) or a single lowest price.
    offers: highPrice
      ? { "@type": "AggregateOffer", priceCurrency: "JPY", lowPrice: low, highPrice: String(highPrice), offerCount: Math.max(1, offerCount ?? 1), availability: "https://schema.org/PreOrder" }
      : { "@type": "Offer", priceCurrency: "JPY", price: low, availability: "https://schema.org/PreOrder" },
    ...(agg && { aggregateRating: { "@type": "AggregateRating", ratingValue: agg.average, reviewCount: agg.count, bestRating: 5, worstRating: 1 } }),
  };
}

/** Escape HTML delimiters even inside otherwise valid JSON strings. */
export const serializeJsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
