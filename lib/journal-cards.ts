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
  "kyoto-station-to-kiyomizudera-bus": {"ja": "京都駅から清水寺へバスで行く", "en": "Kyoto Station to Kiyomizu-dera by bus",
  ko: "교토역에서 기요미즈데라까지 버스로 가기", "es": "En bus a Kiyomizu-dera", "fr": "Kiyomizu-dera en bus", "zh-tw": "京都車站搭公車到清水寺"},
  "tokyo-golf-bus-shinjuku-oimachi": {"ja": "ゴルフバスは新宿発？大井町発？", "en": "Golf bus: Shinjuku or Oimachi?",
  ko: "골프 버스, 신주쿠와 오이마치 어디서 탈까?", "es": "Golf: ¿Shinjuku u Oimachi?", "fr": "Golf : Shinjuku ou Oimachi ?", "zh-tw": "高爾夫巴士選新宿或大井町？"},
  [geiko]: {"ja":"京都の芸妓と舞妓の違い","en":"Geiko vs maiko in Kyoto",
  ko: "교토 게이코와 마이코의 차이","es":"Geiko y maiko en Kioto","fr":"Geiko et maiko à Kyoto","zh-tw":"京都藝妓與舞妓的差別"},
  [live]: {"ja":"東京アイドルライブ入門","en":"Your first Tokyo idol show",
  ko: "도쿄에서 처음 보는 아이돌 공연","es":"Tu primer concierto de idols en Tokio","fr":"Premier concert d’idols à Tokyo","zh-tw":"東京偶像演唱會入門"},
  [quake]: {"ja":"日本旅行中の地震対策","en":"Earthquakes in Japan",
  ko: "일본 여행 중 지진이 발생했다면","es":"Terremotos en Japón","fr":"Séismes au Japon","zh-tw":"日本旅遊地震應變"},
  [tea]: {
    ja: "東京の茶道体験3選", en: "Three Tokyo tea ceremonies",
  ko: "도쿄 다도 체험 3곳 비교", es: "Tres ceremonias del té en Tokio",
    fr: "Trois cérémonies du thé à Tokyo", "zh-tw": "東京茶道體驗三選",
  },
  [bags]: {
    ja: "日本の荷物配送ガイド", en: "Hotel-to-hotel luggage delivery",
  ko: "일본 호텔 간 여행 가방 배송", es: "Envío de maletas entre hoteles",
    fr: "Transfert de valises entre hôtels", "zh-tw": "日本飯店間行李寄送",
  },
};

export function journalInfo(article: Article, lang: Lang) {
  const info = defaultInfo(article, lang);
  const name = names[article.slug]?.[lang];
  if (article.slug === "tokyo-golf-bus-shinjuku-oimachi") return { ...info, name, topic: "golf" as const, tags: [labels[lang].golf, labels[lang].tokyo] };
  if (article.slug === "kyoto-station-to-kiyomizudera-bus") return { ...info, name, topic: "travel" as const, tags: [labels[lang].travel, labels[lang].kyoto] };
  if (!name) return info;
  if (article.slug === geiko) return { ...info, name, topic: "culture" as const, tags: [labels[lang].culture, labels[lang].kyoto] };
  if (article.slug === live) return { ...info, name, topic: "culture" as const, tags: [labels[lang].culture, labels[lang].tokyo, {ja:"ナイトライフ",en:"Nightlife",
  ko: "밤 문화",es:"Vida nocturna",fr:"Vie nocturne","zh-tw":"夜生活"}[lang]] };
  if (article.slug === quake) return { ...info, name, tags: [labels[lang].travel, {ja:"日本の防災",en:"Japan safety",
  ko: "일본 여행 안전",es:"Seguridad en Japón",fr:"Sécurité au Japon","zh-tw":"日本防災"}[lang]] };
  if (article.slug === tea) return { ...info, name, topic: "culture" as const, tags: [labels[lang].culture, labels[lang].tokyo] };
  return { ...info, name };
}

export function suggestions(article: Article, list: Article[], lang: Lang) {
  const preferred = [...(article.relatedArticles ?? [])];
  if (["golf-transport-from-tokyo", "golf-day-trip-tokyo-cost"].includes(article.slug)) preferred.unshift("tokyo-golf-bus-shinjuku-oimachi");
  if (article.slug === "kansai-airport-to-namba-icoca") preferred.unshift("kyoto-station-to-kiyomizudera-bus");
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
  if (article.slug === "yuki-onsen-day-trip-from-hiroshima") preferred.unshift("tokyo-private-onsen-day-use-nerima");
  if (article.slug === "kyoto-station-to-kiyomizudera-bus") preferred.unshift("osaka-metro-one-day-pass-with-kids");
  return defaultSuggestions({ ...article, relatedArticles: preferred }, list, lang);
}
