/** Comparison pages are internal routes. They must not replace the visitor's UTM/referrer. */
export const guidePages = {tea:"kyoto-private-tea",kendo:"kendo-experiences",ramen:"ramen-making-classes"} as const;
export type Guide = keyof typeof guidePages;
export const guideKinds: Guide[] = ["tea","kendo","ramen"];
export const guidePath = (lang: string, kind: Guide) => "/" + lang + "/" + guidePages[kind] + "/";
export const guideSpots = {home:"トップ",collection:"一覧上部",body:"記事本文",end:"記事末尾",detail:"体験詳細",thanks:"受付完了"} as const;
export type GuideSpot = keyof typeof guideSpots;
export type GuideVisit = {guide: Guide; spot: GuideSpot; source: string};
export const guideNames = {tea:"京都の茶道",kendo:"剣道",ramen:"ラーメン"};

const areas = ["tokyo","osaka","kyoto","nagoya","kanazawa","himeji","okinawa"];
export function guideForProduct(slug = ""): Guide | undefined {
  if (/^kyoto-(garden-teahouse|higashiyama-(shared|private|annex))-tea-ceremony$/.test(slug)) return "tea";
  if (slug === "nihonbashi-kendo-experience" || slug === "nihonbashi-bushido-experience" ||
    areas.some(area => area+"-kendo-experience-tour" === slug)) return "kendo";
  if (slug === "shibuya-ramen-class" || slug === "dotonbori-ramen-class") return "ramen";
}
export function collectionGuides(collection:string): Guide[] {
  if (collection === "experiences") return [...guideKinds];
  if (collection === "kyoto") return ["tea","kendo"];
  if (collection === "tea-ceremony" || collection === "geisha") return ["tea"];
  if (collection === "ramen") return ["ramen"];
  if (collection === "tokyo" || collection === "osaka") return ["ramen","kendo"];
  if (collection === "kendo" || areas.includes(collection)) return ["kendo"];
  return [];
}

// Only editorial matches. A passing reference to a city alone is not enough.
const reading = {
  "choosing-tea-ceremony-kyoto":["tea","tea"],
  "tokyo-tea-ceremony-comparison":["tea","alsoKyoto"],
  "kyoto-geisha-dinner-with-kids":["tea","familyTea"],
  "kyoto-geisha-maiko-photos":["tea","coupleTea"],
  "geiko-vs-maiko-kyoto":["tea","coupleTea"],
  "booking-a-maiko-evening":["tea","coupleTea"],
  "kyoto-station-to-kiyomizudera-bus":["tea","eastTea"],
  "kyoto-new-year-closures-2027":["tea","holidayTea"],
  "osaka-to-kyoto-special-rapid-icoca":["tea","tea"],
  "kyoto-knife-making-workshop-arashiyama":["tea","tea"],
  "when-to-visit-seasons":["tea","seasonTea"],
  "tatami-rooms-what-to-know":["tea","chairs"],
  "choosing-kendo-experience-japan":["kendo","kendo"],
  "himeji-castle-and-kendo-in-one-day":["kendo","kendo"],
  "nihonbashi-tokyo-half-day-itinerary":["kendo","nihonbashi"],
  "arashiyama-ninja-experience-with-kids":["kendo","familyKendo"],
  "tokyo-cooking-classes":["ramen","ramen"],
  "osaka-dotonbori-ramen-class-times":["ramen","ramen"],
  "osaka-metro-one-day-pass-with-kids":["ramen","familyRamen"],
  "kansai-airport-to-namba-icoca":["ramen","namba"],
} as const;
export type ReadingTopic = (typeof reading)[keyof typeof reading][1];
export function articleGuide(slug: string) {
  return Object.hasOwn(reading,slug) ? reading[slug as keyof typeof reading] : undefined;
}

export function safeGuideVisit(input: unknown): GuideVisit | undefined {
  if (!input || typeof input !== "object") return;
  const {guide,spot,source} = input as GuideVisit;
  if (!guideKinds.includes(guide) || typeof spot !== "string" || !Object.hasOwn(guideSpots,spot)
      || typeof source !== "string" || source.length > 130) return;
  const match = source.match(/^\/(?:en|ja|es|fr|zh-tw|ko)\/(?:([a-z0-9-]+)\/(?:([a-z0-9-]+)\/)?)?$/);
  const [,section,slug] = match ?? [];
  if (spot === "home") {
    if (source !== "/" && !(match && !section)) return;
  } else if (!match || !section) return;
  else if (spot === "collection") {
    if (slug || !collectionGuides(section).includes(guide)) return;
  } else if (spot === "body" || spot === "end") {
    if (section !== "journal" || !slug || articleGuide(slug)?.[0] !== guide) return;
  } else if (spot === "thanks") {
    if (section !== "thanks" || slug || guide !== "tea") return;
  } else if (!areas.includes(section) || !slug ||
      !(guideForProduct(slug) === guide || (guide === "tea" && slug === "evening-with-geiko"))) return;
  return {guide,spot,source};
}
