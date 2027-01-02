/**
 * The few sentences of the shared bus golf page that sit outside BusCopy
 * (lib/golfpaq-copy.ts): the short hero, the price line, the phone booking
 * bar, the legal line, and the search title and description. Dates are
 * written here by hand rather than with Intl, so the server and every
 * browser print the same text.
 *
 * Japanese and Korean keep the longer hero from BusCopy, so they have no
 * `hero` entry.
 */
import type { Lang } from "@/lib/i18n";

export interface BusPageCopy {
  title: string;
  description: string;
  legal: string;
  /** The short hero with the starting price; absent where the BusCopy hero is used. */
  hero?: { title?: string; lede: string; priceBefore: string; priceAfter: string; included: string; cta: string; mobileIncluded: string; mobileCta: string; mobileAria: string };
}

const EN_LEGAL = "The seller of the tour, its travel-agency registration and the travel conditions and cancellation rules that apply are stated in the purchase instructions you receive.";

const PAGE: Record<Lang, BusPageCopy> = {
  en: {
    title: "Shared Bus Golf Tours from Tokyo",
    description: "18-hole golf with a round-trip shared bus from Shinjuku or Oimachi. Pick a date on the calendar, see the all-in price, send a free enquiry; our travel partner emails you the purchase details.",
    legal: EN_LEGAL,
    hero: { lede: "Depart from Shinjuku or Oimachi for 18 holes and a round-trip bus ride.", priceBefore: "From ", priceAfter: " per person", included: "Includes tax and booking fee", cta: "Check availability for your date", mobileIncluded: "Per person · tax and booking fee included", mobileCta: "Check dates", mobileAria: "Check dates and availability" },
  },
  es: {
    title: "Tours de golf en autobús compartido desde Tokio",
    description: "Golf de 18 hoyos con autobús compartido de ida y vuelta desde Shinjuku u Oimachi. Elige una fecha en el calendario, consulta el precio final y envía una consulta gratuita; nuestro socio de viajes te envía por correo los detalles de compra.",
    legal: "El vendedor del tour, su registro como agencia de viajes y las condiciones de viaje y de cancelación aplicables figuran en las instrucciones de compra que recibes.",
    hero: { lede: "Sal de Shinjuku u Oimachi para jugar 18 hoyos, con autobús de ida y vuelta.", priceBefore: "Desde ", priceAfter: " por persona", included: "Impuestos y tarifa de reserva incluidos", cta: "Consulta la disponibilidad para tu fecha", mobileIncluded: "Por persona · impuestos y tarifa de reserva incluidos", mobileCta: "Ver fechas", mobileAria: "Ver fechas y disponibilidad" },
  },
  ja: {
    title: "東京発・乗合バスゴルフツアー",
    description: "新宿または大井町から往復の乗合バスで行く、18ホールのゴルフツアーです。カレンダーで日程と総額を確認し、無料でお問い合わせいただくと、提携旅行会社から購入方法をメールでご案内します。",
    legal: "ツアーの契約・販売主体、旅行業登録情報、適用される旅行条件・取消規定は、購入案内に記載します。",
  },
  fr: {
    title: "Golf en bus partagé au départ de Tokyo",
    description: "Un parcours de 18 trous avec bus partagé aller-retour depuis Shinjuku ou Oimachi. Choisissez une date dans le calendrier, consultez le prix tout compris et envoyez une demande gratuite ; notre partenaire de voyage vous envoie les détails d'achat par e-mail.",
    legal: "Le vendeur du circuit, son immatriculation d'agence de voyages ainsi que les conditions de voyage et d'annulation applicables figurent dans les instructions d'achat que vous recevez.",
    hero: { lede: "Départ de Shinjuku ou d'Oimachi pour 18 trous, avec le trajet aller-retour en bus.", priceBefore: "Dès ", priceAfter: " par personne", included: "Taxes et frais de réservation inclus", cta: "Vérifier les disponibilités pour votre date", mobileIncluded: "Par personne · taxes et frais de réservation inclus", mobileCta: "Voir les dates", mobileAria: "Voir les dates et les disponibilités" },
  },
  "zh-tw": {
    title: "東京出發・高爾夫共乘巴士一日遊",
    description: "從新宿或大井町搭乘來回共乘巴士，享受 18 洞高爾夫。在日曆上選擇日期、確認含稅總價後免費查詢，合作旅行社會以電子郵件寄送購買說明。",
    legal: "行程的銷售主體、旅行業登記資訊，以及適用的旅遊條件與取消規定，均載明於您收到的購買說明中。",
    hero: { title: "東京出發・高爾夫共乘巴士一日遊", lede: "從新宿或大井町出發，搭乘來回巴士，享受 18 洞高爾夫行程。", priceBefore: "每人 ", priceAfter: " 起", included: "含稅及預訂手續費", cta: "查詢出發日期及名額", mobileIncluded: "含稅及預訂手續費", mobileCta: "查看日期", mobileAria: "查看日期及剩餘名額" },
  },
  ko: {
    title: "도쿄 출발 합승 버스 골프 투어",
    description: "신주쿠 또는 오이마치에서 왕복 합승 버스로 이동하는 18홀 골프 투어입니다. 달력에서 날짜와 전체 요금을 확인하고 무료로 문의하시면 여행 제휴사가 결제 안내를 이메일로 보내드립니다.",
    legal: EN_LEGAL,
  },
};
export const busPageCopy = (lang: Lang): BusPageCopy => PAGE[lang];

const WEEKDAYS: Partial<Record<Lang, string[]>> = {
  es: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"],
  fr: ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."],
};
const MONTHS: Partial<Record<Lang, { short: string[]; long: string[] }>> = {
  es: { short: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"], long: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"] },
  fr: { short: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."], long: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"] },
};

/** "lun, 5 ene", "lun. 5 janv.", "1月5日（二）": a tour date for the languages written by hand; `null` for the rest. */
export function busDateLabel(iso: string, lang: Lang): string | null {
  const x = new Date(`${iso}T00:00:00Z`);
  const day = x.getUTCDate(), month = x.getUTCMonth(), weekday = x.getUTCDay();
  if (lang === "zh-tw") return `${month + 1}月${day}日（${"日一二三四五六"[weekday]}）`;
  const w = WEEKDAYS[lang], m = MONTHS[lang];
  if (!w || !m) return null;
  return lang === "es" ? `${w[weekday]}, ${day} ${m.short[month]}` : `${w[weekday]} ${day} ${m.short[month]}`;
}
/** "enero de 2027", "janvier 2027", "2027年1月". */
export function busMonthLabel(year: number, month: number, lang: Lang): string | null {
  if (lang === "zh-tw") return `${year}年${month}月`;
  const m = MONTHS[lang];
  if (!m) return null;
  return lang === "es" ? `${m.long[month - 1]} de ${year}` : `${m.long[month - 1]} ${year}`;
}
/** When the schedule was refreshed, in Japan time: "5 ene, 14:30", "5 janv., 14:30", "1月5日 14:30". */
export function busUpdatedLabel(iso: string, lang: Lang): string | null {
  const t = new Date(Date.parse(iso) + 9 * 3600 * 1000);
  if (Number.isNaN(t.getTime())) return null;
  const clock = `${String(t.getUTCHours()).padStart(2, "0")}:${String(t.getUTCMinutes()).padStart(2, "0")}`;
  if (lang === "zh-tw") return `${t.getUTCMonth() + 1}月${t.getUTCDate()}日 ${clock}`;
  const m = MONTHS[lang];
  return m ? `${t.getUTCDate()} ${m.short[t.getUTCMonth()]}, ${clock}` : null;
}
