// Offline Korean review copy. Never send visitor data to a translation service.
// Only public catalog, editorial and policy data may use this helper.
import dictionary from "./ko-content.json";
import corrections from "./ko-corrections.json";
// Reviewed corrections to the offline translation draft. Source text stays the lookup key.
const translations: Record<string,string> = { ...dictionary, ...corrections };
const stable = /^(?:id|type|key|slug|city|category|categories|value|code|videoId|currency|icon|kind|variant|status|unitCode|src|img|date|color|className|source|credit|sku|tags|mode|pricingMode|country|timezone|lang|locale)$/;
function localize(text: string): string {
  if (text.startsWith("/en/")) return "/ko/" + text.slice(4);
  if (/^(?:https?:|mailto:|tel:|\/|#\w)/.test(text)) return text;
  // Keep inline link destinations and heading markers outside the translation.
  const link = /\[([^\]]+)\]\(([^)]+)\)/g;
  if (text.match(link)) {
    return text.split(/(\[[^\]]+\]\([^)]+\))/g).map(part => {
      const parsed = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
      if (!parsed) return localize(part);
      const href = parsed[2].replace(/^\/en\//, "/ko/");
      return `[${localize(parsed[1])}](${href})`;
    }).join("");
  }
  const prefix = text.match(/^#+\s+/)?.[0] ?? "";
  const body = text.slice(prefix.length);
  const key = body.trim().replace(/\s+/g, " ");
  const result = translations[key];
  if (typeof result !== "string") return text;
  return prefix + body.replace(body.trim(), () => result);
}
export function koreanCopy<T>(data: T, key = ""): T {
  if (stable.test(key)) return data;
  if (typeof data === "string") return localize(data) as T;
  if (Array.isArray(data)) return data.map(item => koreanCopy(item,key)) as T;
  if (data && typeof data === "object") return Object.fromEntries(
    Object.entries(data).map(([k,v]) => [k,koreanCopy(v,k)])
  ) as T;
  return data;
}
