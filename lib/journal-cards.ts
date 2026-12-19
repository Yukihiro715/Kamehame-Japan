import type { Article } from "./articles";
import type { Lang } from "./i18n";
import { journalInfo as defaultInfo, labels, suggestions as defaultSuggestions } from "./journal-discovery";

export { labels };

// Additional editorial cards use the existing localized topic labels and ranking logic.
const tea = "tokyo-tea-ceremony-comparison";
const bags = "japan-luggage-forwarding-hotel-to-hotel";
const geiko = "geiko-vs-maiko-kyoto";
const live = "tokyo-idol-live-guide";
const quake = "earthquake-in-japan-for-travelers";
const names: Record<string, Record<Lang, string>> = {
  [geiko]: {"ja":"京都の芸妓と舞妓の違い","en":"Geiko vs maiko in Kyoto","es":"Geiko y maiko en Kioto","fr":"Geiko et maiko à Kyoto","zh-tw":"京都藝妓與舞妓的差別"},
  [live]: {"ja":"東京アイドルライブ入門","en":"Your first Tokyo idol show","es":"Tu primer concierto de idols en Tokio","fr":"Premier concert d’idols à Tokyo","zh-tw":"東京偶像演唱會入門"},
  [quake]: {"ja":"日本旅行中の地震対策","en":"Earthquakes in Japan","es":"Terremotos en Japón","fr":"Séismes au Japon","zh-tw":"日本旅遊地震應變"},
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
  if (article.slug === geiko) return { ...info, name, topic: "culture" as const, tags: [labels[lang].culture, labels[lang].kyoto] };
  if (article.slug === live) return { ...info, name, topic: "culture" as const, tags: [labels[lang].culture, labels[lang].tokyo, {ja:"ナイトライフ",en:"Nightlife",es:"Vida nocturna",fr:"Vie nocturne","zh-tw":"夜生活"}[lang]] };
  if (article.slug === quake) return { ...info, name, tags: [labels[lang].travel, {ja:"日本の防災",en:"Japan safety",es:"Seguridad en Japón",fr:"Sécurité au Japon","zh-tw":"日本防災"}[lang]] };
  if (article.slug === tea) return { ...info, name, topic: "culture" as const, tags: [labels[lang].culture, labels[lang].tokyo] };
  return { ...info, name };
}

export function suggestions(article: Article, list: Article[], lang: Lang) {
  const preferred = [...(article.relatedArticles ?? [])];
  if (["booking-a-maiko-evening", "choosing-tea-ceremony-kyoto"].includes(article.slug)) preferred.unshift(geiko);
  if (article.slug === geiko && list.some(a=>a.slug==="booking-a-maiko-evening")) preferred.splice(2, 1, "booking-a-maiko-evening");
  if (article.slug === "english-rakugo-tokyo-comparison") preferred.unshift(live);
  if (article.slug === "lost-and-found-tokyo") preferred.unshift(quake);
  if (article.slug === tea && !list.some(item => item.slug === "tatami-rooms-what-to-know")) {
    const slot = preferred.indexOf("tatami-rooms-what-to-know");
    if (slot >= 0) preferred[slot] = "your-name-in-japanese-kanji-tokyo";
  }
  if (["choosing-tea-ceremony-kyoto", "tatami-rooms-what-to-know"].includes(article.slug)) preferred.unshift(tea);
  if (["shinkansen-luggage-rules", "lost-and-found-tokyo"].includes(article.slug)) preferred.unshift(bags);
  return defaultSuggestions({ ...article, relatedArticles: preferred }, list, lang);
}
