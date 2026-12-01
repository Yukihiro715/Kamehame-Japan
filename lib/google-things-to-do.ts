import { catalogFor, isLive, SITE_ORIGIN, type Experience } from "@/lib/catalog";
import { pricingFor, quote } from "@/lib/pricing";
import { EXPERIENCE_PRODUCTS, checkoutProductConfigured } from "@/lib/provisional-booking";
import type { Lang } from "@/lib/i18n";

// Pilot candidates: public experiences with established direct checkout, clear
// adult pricing, and public destination information. Expand after verifying
// partner distribution rights, live availability, landing page and POI match.
const PILOT: Record<string, { name: string; address: string; seconds: number }> = {
  "shibuya-ramen-class": { name: "Tokyo", address: "Tokyo, Japan", seconds: 5400 },
  "dotonbori-ramen-class": { name: "Dotonbori", address: "Dotonbori, Osaka, Japan", seconds: 5400 },
  "nihonbashi-japanese-dance-salon": { name: "Nihonbashi", address: "Nihonbashi, Chuo, Tokyo, Japan", seconds: 3600 },
  "nihonbashi-english-rakugo-salon": { name: "Nihonbashi", address: "Nihonbashi, Chuo, Tokyo, Japan", seconds: 3600 },
  "nihonbashi-shamisen-salon": { name: "Nihonbashi", address: "Nihonbashi, Chuo, Tokyo, Japan", seconds: 3600 },
  "yotsuya-tea-ceremony": { name: "Yotsuya", address: "Yotsuya, Shinjuku, Tokyo, Japan", seconds: 5400 },
  "kanji-name-calligraphy": { name: "Shinjuku", address: "Shinjuku, Tokyo, Japan", seconds: 7200 },
};
const LOCALES: Lang[] = ["en", "ja", "es", "fr", "zh-tw"];
const localized = (values: { language_code: string; text: string }[]) => ({ localized_texts: values });
const langCode = (lang: Lang) => lang === "zh-tw" ? "zh-TW" : lang;
const text = (value: string) => localized([{ language_code: "en", text: value }]);
const landing = (exp: Experience, lang: Lang) => {
  const url = new URL(`/${lang}/${exp.city}/${exp.slug}/`, SITE_ORIGIN);
  url.searchParams.set("utm_source", "google");
  url.searchParams.set("utm_medium", "organic");
  url.searchParams.set("utm_campaign", "things_to_do");
  url.searchParams.set("utm_content", exp.slug);
  return url.href;
};

/** Do not advertise a per-person teaser for products requiring two or more
 * guests. Verify the minimum actual checkout total against both the public
 * pricing model and the existing checkout configuration. Seasonal/plan-priced
 * and quote-only products require separate review. */
export function googleThingsToDoPrice(exp: Experience, now = Date.now()) {
  const checkout = EXPERIENCE_PRODUCTS[exp.slug];
  if (!PILOT[exp.slug] || !isLive(exp) || exp.bookingPaused || exp.pricePending ||
      exp.consultationOnly || exp.variants || !exp.taxIncluded ||
      !checkout || !checkoutProductConfigured(exp.slug) ||
      checkout.groupPricing || checkout.privateTeaPricing || checkout.ticketPrices ||
      exp.pricing?.plans?.length || exp.pricing?.highSeason || exp.pricing?.peakWindows?.length) return null;
  if (exp.availability?.openFrom && Date.parse(exp.availability.openFrom + "T00:00:00+09:00") > now + 30 * 86400000) return null;
  const guests = Math.max(exp.partySize?.min ?? 1, checkout.min);
  if (exp.availability?.openFrom && !Number.isFinite(Date.parse(exp.availability.openFrom + "T00:00:00+09:00"))) return null;
  if (guests > checkout.max) return null;
  const quantity = checkout.chargeByGroup ? 1 : Math.max(guests, checkout.minCharge);
  const q = quote(pricingFor(exp, "en"), "", guests);
  if (!q || !Number.isSafeInteger(q.total) || q.total <= 0) return null;
  if (checkout.catalogRates) {
    const unit = q.total / quantity;
    if (!Number.isInteger(unit) || !checkout.catalogRates[unit]) return null;
  } else if (!checkout.price || q.total !== (checkout.amount ?? 0) * quantity) return null;
  return { amount: q.total, guests, group: exp.priceUnit === "group" || guests > 1 || checkout.minCharge > 1 || !!checkout.chargeByGroup };
}

export function buildGoogleThingsToDoFeed(now = Date.now()) {
  const catalogs = LOCALES.map(lang => ({ lang, experiences: catalogFor(lang).experiences }));
  const products = catalogs[0].experiences.flatMap(exp => {
    const rate = googleThingsToDoPrice(exp, now);
    const place = PILOT[exp.slug];
    if (!rate || !place) return [];
    // Do not claim a third-party venue's identity or publish its private
    // address. Use only the public neighborhood/destination from the listing.
    const translations = catalogs.flatMap(({lang, experiences}) => {
      const item = experiences.find(e => e.slug === exp.slug);
      if (!item || !isLive(item) || (lang !== "en" && item.title === exp.title)) return [];
      return [{ lang, item }];
    });
    const title = localized(translations.map(({lang,item}) => ({language_code: langCode(lang), text: item.title})));
    const description = localized(translations.map(({lang,item}) => ({language_code: langCode(lang), text: item.tagline})));
    const images = [...new Set([exp.img, ...exp.gallery.map(g => g.img)])].filter(path => path.startsWith("/images/")).slice(0,5);
    if (!images.length || translations.some(({item}) => !item.title || item.title.length > 150 || !item.tagline)) return [];
    return [{
      id: exp.slug, title, description,
      brand_name: text("KAMEHAME JAPAN"),
      related_media: images.map(path => ({ url: new URL(path, SITE_ORIGIN).href, type: "MEDIA_TYPE_PHOTO" })),
      options: [{
        id: "standard",
        title,
        landing_page: {
          url: landing(exp, "en"),
          localized_url: localized(translations.map(({lang,item}) => ({ language_code: langCode(lang), text: landing(item, lang) }))),
        },
        duration_sec: place.seconds,
        related_locations: [{
          location: { location: { place_info: { name: place.name, unstructured_address: place.address } } },
          relation_type: "RELATION_TYPE_RELATED_NO_ADMISSION",
        }],
        price_options: [{
          id: "adult",
          title: rate.group ? `Total for ${rate.guests} adults (minimum booking)` : "Adult",
          price: { currency_code: "JPY", units: rate.amount },
        }],
      }],
    }];
  }).sort((a,b) => a.id.localeCompare(b.id));
  return {
    feed_metadata: { shard_id: 0, total_shards_count: 1, processing_instruction: "PROCESS_AS_SNAPSHOT", nonce: now },
    products,
  };
}
