import type { ArticleBlock } from "@/lib/articles";
import { catalogFor } from "@/lib/catalog";
import type { Lang } from "@/lib/i18n";
import { addOnTotal, pricingFor, yen } from "@/lib/pricing";

export const TEA_COMPARISON_SLUG = "choosing-tea-ceremony-kyoto";
export type TeaBookingTable = Extract<ArticleBlock, { type: "table" }> & { rowLinks: string[] };

const teaComparison = {
  en: {
    heading: "Private or shared tea ceremony in Higashiyama?",
    caption: "Total cost for two guests, including tax (regular / peak season)",
    columns: ["Session", "Who can join", "Tea ceremony", "With two kimono"],
    private: "Private tea ceremony", shared: "Shared tea ceremony",
    privateGroup: "1–5 guests, ages 4+", sharedGroup: "Up to 8 guests in the room, ages 6+",
    family: "For a four- or five-year-old, choose the private session. Both sessions last about 45 minutes and are led in English.",
    booking: "Kimono rental is optional. Send your dates for a quote. We’ll check availability before you pay.",
  },
  ko: {
    heading: "히가시야마에서 개인 또는 공유 다도식을 진행할까요?",
    caption: "세금 포함 2인 총 비용 (정상 시즌 / 피크 시즌)",
    columns: ["세션", "참가 조건", "다도", "2개의 기모노 포함"],
    private: "개인 다도식", shared: "공유 다도식",
    privateGroup: "4세 이상 1-5명", sharedGroup: "6세 이상 최대 8명",
    family: "4세 또는 5세의 경우, 개인 세션을 선택하세요. 두 세션 모두 약 45분 정도 소요되며 영어로 진행됩니다.",
    booking: "기모노 대여는 선택 사항입니다. 희망일을 알려 주시면 결제 전에 예약 가능 여부와 견적을 안내합니다.",
  },
  ja: {
    heading: "東山の茶道体験で貸切と相席を比較",
    caption: "2名分の税込総額（通常期／繁忙期）",
    columns: ["プラン", "参加条件", "茶道体験のみ", "着物2名分込み"],
    private: "貸切茶道", shared: "相席茶道",
    privateGroup: "1〜5名・4歳以上", sharedGroup: "最大8名で相席・6歳以上",
    family: "4〜5歳のお子様がご参加の場合は貸切をお選びください。どちらも英語で進行し、所要時間は約45分です。",
    booking: "着物は別途お申し込みいただけます。ご希望日をお送りください。空き状況とお見積もりをご案内してからのお支払いです。",
  },
  es: {
    heading: "¿Ceremonia privada o compartida en Higashiyama?",
    caption: "Precio total para dos personas, impuestos incluidos (temporada normal / alta)",
    columns: ["Sesión", "Participantes", "Solo ceremonia", "Con dos kimonos"],
    private: "Ceremonia privada", shared: "Ceremonia compartida",
    privateGroup: "De 1 a 5 personas, desde 4 años", sharedGroup: "Hasta 8 en la sala, desde 6 años",
    family: "Si viaja con un niño de 4 o 5 años, elija la sesión privada. Ambas sesiones duran unos 45 minutos y se imparten en inglés.",
    booking: "El alquiler de kimono es opcional. Envíanos las fechas y te confirmaremos la disponibilidad y el precio antes del pago.",
  },
  fr: {
    heading: "Cérémonie privée ou partagée à Higashiyama ?",
    caption: "Prix total pour deux personnes, taxes comprises (saison normale / haute saison)",
    columns: ["Séance", "Participants", "Cérémonie seule", "Avec deux kimonos"],
    private: "Cérémonie privée", shared: "Cérémonie partagée",
    privateGroup: "1 à 5 personnes, dès 4 ans", sharedGroup: "Jusqu’à 8 dans la salle, dès 6 ans",
    family: "Si vous venez avec un enfant de 4 ou 5 ans, choisissez la séance privée. Les deux séances durent environ 45 minutes et sont animées en anglais.",
    booking: "La location de kimono est facultative. Indiquez vos dates pour recevoir les disponibilités et un devis avant tout paiement.",
  },
  "zh-tw": {
    heading: "東山茶道怎麼選？比較包場與共席",
    caption: "兩人含稅總價（一般期間／旺季）",
    columns: ["場次", "參加條件", "僅茶道體驗", "含兩人和服"],
    private: "包場茶道", shared: "共席茶道",
    privateGroup: "1 至 5 人，4 歲以上", sharedGroup: "同場最多 8 人，6 歲以上",
    family: "若有 4 至 5 歲的兒童參加，請選擇包場。兩種場次都以英語進行，約 45 分鐘。",
    booking: "和服租借可另行加訂。請告訴我們希望的日期，確認空位與報價後再付款。",
  },
} satisfies Record<Lang, Record<string, string | string[]>>;

export function higashiyamaTeaComparison(lang: Lang): (ArticleBlock | TeaBookingTable)[] {
  const copy = teaComparison[lang];
  const { experiences } = catalogFor(lang);
  const english = lang === "en" ? experiences : catalogFor("en").experiences;
  const options = [
    { slug: "kyoto-higashiyama-private-tea-ceremony", title: copy.private, group: copy.privateGroup },
    { slug: "kyoto-higashiyama-shared-tea-ceremony", title: copy.shared, group: copy.sharedGroup },
  ];
  const rows = options.flatMap(({ slug, title, group }) => {
    const localized = experiences.find((entry) => entry.slug === slug);
    const experience = localized ?? english.find((entry) => entry.slug === slug);
    if (!experience) return [];
    const targetLang = localized ? lang : "en";
    const pricing = pricingFor(experience, targetLang);
    const regular = pricing.rows.find((row) => row.party === 2);
    const peak = pricing.highSeason?.rows.find((row) => row.party === 2);
    if (!regular || !peak) return [];
    const kimono = addOnTotal(pricing, ["kimono"], 2);
    return [{
      cells: [targetLang === lang ? title : `${title} (EN)`, group, `${yen(regular.total)} / ${yen(peak.total)}`, `${yen(regular.total + kimono)} / ${yen(peak.total + kimono)}`],
      href: `/${targetLang}/${experience.city}/${slug}/#request-form`,
    }];
  });
  return [
    `## ${copy.heading}`,
    { type: "table", caption: copy.caption, headings: copy.columns, rows: rows.map(({ cells }) => cells), rowLinks: rows.map(({ href }) => href) },
    copy.family,
    copy.booking,
  ];
}
