import type { Article } from "./articles";
import type { Lang } from "./i18n";
import { journalInfo as defaultInfo, labels, suggestions as defaultSuggestions } from "./journal-discovery";

export { labels };

// Additional editorial cards use the existing localized topic labels and ranking logic.
const tea = "tokyo-tea-ceremony-comparison";
const bags = "japan-luggage-forwarding-hotel-to-hotel";
const names: Record<string, Record<Lang, string>> = {
  [tea]: {
    ja: "東京の茶道体験3選", en: "Three Tokyo tea ceremonies", es: "Tres ceremonias del té en Tokio",
    fr: "Trois cérémonies du thé à Tokyo", "zh-tw": "東京茶道體驗三選",
  },
  [bags]: {
    ja: "日本の荷物配送ガイド", en: "Hotel-to-hotel luggage delivery", es: "Envío de maletas entre hoteles",
    fr: "Transfert de valises entre hôtels", "zh-tw": "日本飯店間行李寄送",
  },
};

export function journalInfo(article: Article, lang: Lang) {
  const info = defaultInfo(article, lang);
  const name = names[article.slug]?.[lang];
  if (!name) return info;
  if (article.slug === tea) return { ...info, name, topic: "culture" as const, tags: [labels[lang].culture, labels[lang].tokyo] };
  return { ...info, name };
}

export function suggestions(article: Article, list: Article[], lang: Lang) {
  const preferred = [...(article.relatedArticles ?? [])];
  if (article.slug === tea && !list.some(item => item.slug === "tatami-rooms-what-to-know")) {
    const slot = preferred.indexOf("tatami-rooms-what-to-know");
    if (slot >= 0) preferred[slot] = "your-name-in-japanese-kanji-tokyo";
  }
  if (["choosing-tea-ceremony-kyoto", "tatami-rooms-what-to-know"].includes(article.slug)) preferred.unshift(tea);
  if (["shinkansen-luggage-rules", "lost-and-found-tokyo"].includes(article.slug)) preferred.unshift(bags);
  return defaultSuggestions({ ...article, relatedArticles: preferred }, list, lang);
}
