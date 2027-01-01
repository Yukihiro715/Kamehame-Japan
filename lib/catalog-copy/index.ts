import type { Experience } from "../catalog";
import es from "./es.json";
import fr from "./fr.json";
import ja from "./ja.json";
import zh from "./zh-tw.json";

const editions: Record<"es"|"fr"|"ja"|"zh-tw", Record<string, Record<string,string>>> =
  {es,fr,ja,"zh-tw":zh};

// Use the original display string as the key. New or reordered copy cannot pick
// up an unrelated translation. Never localize booking or routing identifiers.
const display = new Set([
  "title","tagline","overview","duration","group","ages","area","alt","galleryNote","timeLabel",
  "availabilityNote","scheduleNote","langTag","cancellation","includedShort","highlights","included",
  "notIncluded","schedule","itinerary","venue","notesLabel","notesHint","flow","faq","whatYoullDo",
  "master","goodToKnow","story","gallery","cta","feeTable","replyNote","perk","addOns","mapNote",
]);
const control = new Set(["id","slug","img","src","url","href","key","icon","type","mode","currency","unit","code"]);
const cache = new WeakMap<Experience, Map<string,Experience>>();
export function localizeDisplay(exp: Experience, lang: keyof typeof editions): Experience {
  const dictionary = editions[lang][exp.slug];
  if (!dictionary) return exp;
  const versions = cache.get(exp) ?? new Map<string,Experience>();
  const existing = versions.get(lang);
  if (existing) return existing;
  function translate(value:unknown):unknown {
    if (typeof value === "string") return Object.hasOwn(dictionary,value) ? dictionary[value] : value;
    if (Array.isArray(value)) return value.map(translate);
    if (!value || typeof value !== "object") return value;
    return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,control.has(k) ? v : translate(v)]));
  }
  const row = {...exp};
  for (const [key,value] of Object.entries(exp)) {
    if (display.has(key)) Object.assign(row, {[key]: translate(value)});
  }
  versions.set(lang,row);
  cache.set(exp,versions);
  return row;
}
