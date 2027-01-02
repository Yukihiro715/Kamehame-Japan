import type { Experience } from "./catalog";
import { guideForProduct } from "./guide-paths";
import { bookingSchedule } from "./booking-schedule";
import { accessFor, placeName } from "./experience-access";
import { FACT_COPY } from "./experience-seo";
import { type Lang, t } from "./i18n";
import { planningCopy } from "./kyoto-planning";
import { pricingFor, yen } from "./pricing";
import { isArrangement } from "./golf-prices";

type Fact = { name: string; value: string };
const tr = (en:string, ja:string, es:string, fr:string, zh:string, ko:string): Record<Lang,string> =>
  ({en,ja,es,fr,"zh-tw":zh,ko});
const totals = tr("Standard total, tax included", "通常料金の合計（税込）", "Total estándar con impuestos", "Total au tarif normal, TTC", "一般費用合計（含稅）", "일반 요금 합계 (세금 포함)");
const fees = tr("Booking fee only, tax included", "予約手配料のみ（税込）", "Solo gestión de reserva, impuestos incluidos", "Frais de réservation seuls, TTC", "僅預約手續費（含稅）", "예약 대행료만 (세금 포함)");
const landmark = tr("Area reference. See confirmation for the meeting point.", "周辺の目印です。集合場所は予約確認メールをご覧ください。", "Referencia de la zona. Consulta el punto de encuentro en la confirmación.", "Point de repère. Le lieu de rendez-vous figure dans la confirmation.", "僅供辨識方位，集合地點請以確認信為準。", "주변 지표입니다. 집합 장소는 예약 확인 메일을 확인하세요.");
const varies = tr("Venue varies by date. Check the meeting point in your confirmation.", "会場は日によって異なります。集合場所は予約確認メールでご確認ください。", "La sede depende de la fecha. Consulta el punto de encuentro en la confirmación.", "Le lieu varie selon la date. Consultez le point de rendez-vous dans la confirmation.", "場地依日期而異，集合地點請以確認信為準。", "날짜에 따라 장소가 다릅니다. 집합 장소는 확인 메일을 참고하세요.");
export const beginnerNote = tr("Beginners welcome. Check the minimum age for each session.", "初めての方も参加できます。対象年齢はプランごとに異なります。", "Se admiten principiantes. Comprueba la edad mínima de cada sesión.", "Les débutants sont bienvenus. Vérifiez l’âge minimum de chaque séance.", "歡迎初學者，請確認各方案的最低年齡。", "초보자도 참가할 수 있습니다. 프로그램별 최소 연령을 확인하세요.");
const golfMeeting = tr("Meet at the course. Tell us your playing experience. Transport is separate.", "ゴルフ場に現地集合です。プレー経験をお知らせください。交通費は別途必要です。", "Encuentro en el campo. Indica tu experiencia de juego. Transporte aparte.", "Rendez-vous au golf. Précisez votre niveau. Transport en supplément.", "於球場集合，請告知打球經驗。交通費另計。", "골프장에서 만납니다. 골프 경력을 알려 주세요. 교통비는 별도입니다.");
const golfPayment = tr(
  "Agree on requirements and pay the fee to start the search. We book after you approve the course, time, costs and cancellation terms. Wait for written confirmation.",
  "希望条件に合意し、手配料をお支払いいただいてからコースをお探しします。コース・時刻・費用・取消条件をご了承いただいた後に予約し、確定内容を書面でお送りします。",
  "Tras acordar los requisitos y pagar la gestión, buscamos opciones. Reservamos cuando apruebes campo, hora, costes y cancelación. Espera la confirmación escrita.",
  "La recherche commence après accord sur vos critères et paiement des frais. Nous réservons après votre accord sur le parcours, l’horaire, les coûts et les conditions d’annulation. Attendez la confirmation écrite.",
  "確認需求並支付手續費後開始尋找球場。您同意球場、開球時間、費用及取消條件後才會代訂，請等候書面確認。",
  "조건 합의 및 대행료 결제 후 골프장을 찾습니다. 코스, 시간, 비용과 취소 조건에 동의하시면 예약을 진행합니다. 서면 확정을 기다려 주세요.");
const accessName = tr("Meeting point", "集合場所", "Punto de encuentro", "Rendez-vous", "集合地點", "집합 장소");

export function plannedActivity(x: Experience) {
  const kind = guideForProduct(x.slug);
  if (x.bookingType !== "request" || x.bookingPaused || x.pricePending || x.consultationOnly) return;
  if (x.slug === "mt-fuji-golf-day" && isArrangement()) return "golf";
  if (kind === "kendo" || kind === "ramen") return kind;
}

export function activityFacts(x: Experience, lang: Lang, base: Fact[], view: "detail"|"compare") {
  const kind = plannedActivity(x);
  if (!kind) return base;
  const f = FACT_COPY[lang], c = planningCopy[lang], d = t(lang).detail;
  const golf = kind === "golf";
  const price = pricingFor(x,lang);
  const a = bookingSchedule(x);
  const access = accessFor(x.slug);
  const route = golf ? golfMeeting[lang] : access?.scope === "variable" ? varies[lang]
    : access?.scope === "area" && access.destination ? placeName(access.destination,lang) + " · " + landmark[lang] : x.venue?.known[0];
  const rows = base.filter(z => z.name !== f.cutoff);
  const at = rows.findIndex(z => z.name === f.price);
  if (at < 0) return base;
  const extra: Fact[] = [];
  if (!price.highSeason && !price.visitRates && !price.plans) {
    const examples = price.rows.filter(r => [1,2,4].includes(r.party) && r.party <= (x.partySize?.max ?? 4) && r.party >= (x.partySize?.min ?? 1));
    if (examples.length) extra.push({name:(golf ? fees : totals)[lang],value:examples.map(r=>d.estimateFor(r.party)+" · "+yen(r.total)).join("\n")});
  }
  extra.push({name:c.deadline, value:a.cutoffHours ? c.hours(a.cutoffHours) : d.availCutoff(a.leadDays,a.cutoffTime)});
  if (route) extra.push({name:accessName[lang],value:route});
  if (view === "detail") extra.push({name:c.payment,value:golf ? golfPayment[lang] : c.tea});
  if (view === "compare" && x.notIncluded?.length) extra.push({name:f.excluded,value:x.notIncluded.join(" · ")});
  rows.splice(at+1,0,...extra);
  return rows;
}
