import type { Experience } from "./catalog";
import { accessFor, placeName } from "./experience-access";
import { FACT_COPY, type experienceJsonLd } from "./experience-seo";
import { t, type Lang } from "./i18n";
import { annex, geiko, teaOptions } from "./kyoto-tea";

type Fact = { name: string; value: string };
type Copy = {
  deadline: string; hours: (h: number) => string; previous: (time: string) => string;
  starts: string; regular: string; winter: string;
  access: string; walk: (station: string, minutes: string) => string; area: string;
  payment: string; tea: string; dinner: string; english: string;
};

export const planningCopy: Record<Lang, Copy> = {
  en: {
    deadline: "Request deadline", hours: h => `At least ${h} hours before your preferred start time (Japan time)`,
    previous: time => `Before ${time} on the previous day (Japan time)`,
    starts: "Start times (JST)", regular: "Mar–Nov", winter: "Dec–Feb, closed Sundays",
    access: "Getting there", walk: (s,m) => `About ${m} min on foot from ${s}`,
    area: "Use Ninenzaka as a landmark. Your confirmation gives the meeting point.",
    payment: "When to pay",
    tea: "Send a free request. We email availability, price and terms within 24 hours. Payment confirms your booking.",
    dinner: "We email room availability, price and cancellation terms within 24 hours. Once you accept and pay, arrangements start at the agreed time. We confirm the performer separately.",
    english: "Details in English",
  },
  ja: {
    deadline: "空き確認の受付期限", hours: h => `希望開始時刻の${h}時間前まで（日本時間）`,
    previous: time => `前日${time}に受付終了（日本時間）`,
    starts: "開始時刻（日本時間）", regular: "3〜11月", winter: "12〜2月は日曜休み",
    access: "アクセス", walk: (s,m) => `${s}から徒歩約${m}分`,
    area: "二年坂が目印です。集合場所は予約確認メールでご確認ください。",
    payment: "お支払いと予約",
    tea: "空き確認は無料です。24時間以内に空き状況・料金・条件をメールでお知らせします。ご入金の確認をもって予約が確定します。",
    dinner: "24時間以内にお部屋の空き・料金・取消条件をメールでお知らせします。条件へのご同意とご入金後、合意した時期に正式手配を始めます。出演者の確保は別途ご案内します。",
    english: "詳細は英語",
  },
  es: {
    deadline: "Plazo para solicitar", hours: h => `Al menos ${h} horas antes de la hora de inicio deseada (hora de Japón)`,
    previous: time => `Antes de las ${time} del día anterior (hora de Japón)`,
    starts: "Inicio (hora de Japón)", regular: "Mar–nov", winter: "Dic–feb, cerrado los domingos",
    access: "Cómo llegar", walk: (s,m) => `Unos ${m} min a pie desde ${s}`,
    area: "Toma Ninenzaka como referencia. Consulta el punto de encuentro en la confirmación.",
    payment: "Cuándo pagar",
    tea: "La consulta es gratuita. En 24 horas te enviaremos por correo la disponibilidad, el precio y las condiciones. El pago confirma la reserva.",
    dinner: "En 24 horas te enviaremos por correo la disponibilidad de la sala, el precio y las condiciones de cancelación. Tras tu aceptación y el pago, las gestiones comenzarán en el momento acordado. Confirmaremos la participación de la artista por separado.",
    english: "Detalles en inglés",
  },
  fr: {
    deadline: "Date limite de demande", hours: h => `Au moins ${h} h avant le début souhaité (heure du Japon)`,
    previous: time => `La veille avant ${time} (heure du Japon)`,
    starts: "Horaires (heure du Japon)", regular: "Mars à nov.", winter: "Déc. à fév., fermé le dimanche",
    access: "Accès", walk: (s,m) => `Environ ${m} min à pied depuis ${s}`,
    area: "Ninenzaka sert de repère. Vérifiez le lieu de rendez-vous dans la confirmation.",
    payment: "Quand payer",
    tea: "La demande est gratuite. Sous 24 h, nous vous indiquons par e-mail les disponibilités, le prix et les conditions. Le paiement confirme la réservation.",
    dinner: "Sous 24 h, vous recevez par e-mail les disponibilités du salon, le prix et les conditions d’annulation. Après votre accord et votre paiement, les démarches commencent au moment convenu. La présence de l’artiste est confirmée séparément.",
    english: "Détails en anglais",
  },
  "zh-tw": {
    deadline: "詢問截止時間", hours: h => `請至少於希望開始時間的 ${h} 小時前送出（日本時間）`,
    previous: time => `前一天 ${time} 之前（日本時間）`,
    starts: "開始時間（日本時間）", regular: "3 至 11 月", winter: "12 至 2 月，週日公休",
    access: "交通方式", walk: (s,m) => `從${s}步行約 ${m} 分鐘`,
    area: "二年坂為參考地標。集合地點請以預訂確認信為準。",
    payment: "付款與預訂",
    tea: "詢問免費。我們會在 24 小時內以電子郵件告知空位、費用及條件。收到款項後預訂才成立。",
    dinner: "我們會在 24 小時內以電子郵件告知包廂空位、費用及取消條件。您同意並付款後，我們會在約定時間開始正式安排，另行通知表演者是否已確定。",
    english: "英文詳情",
  },
  ko: {
    deadline: "문의 마감", hours: h => `희망 시작 시각 기준 최소 ${h}시간 전까지 (일본 시간)`,
    previous: time => `전날 ${time} 이전 (일본 시간)`,
    starts: "시작 시각 (일본 시간)", regular: "3~11월", winter: "12~2월 일요일 휴무",
    access: "오시는 길", walk: (s,m) => `${s}에서 도보 약 ${m}분`,
    area: "니넨자카는 참고 지점입니다. 집합 장소는 예약 확인 메일에서 확인해 주세요.",
    payment: "결제와 예약",
    tea: "문의는 무료입니다. 24시간 이내에 예약 가능 여부, 요금과 조건을 이메일로 안내해 드립니다. 입금이 확인되면 예약이 확정됩니다.",
    dinner: "24시간 이내에 별실 예약 가능 여부, 요금과 취소 조건을 이메일로 안내해 드립니다. 조건에 동의하고 결제하시면 약속한 시점에 정식 수배를 시작합니다. 출연자 확정 여부는 별도로 알려 드립니다.",
    english: "영어 상세 페이지",
  },
};

// Keep the cutoff in sync with the form. Never turn a submission deadline into a promise of availability.
export function requestDeadline(x: Experience, lang: Lang) {
  const a = x.availability, c = planningCopy[lang];
  return a?.cutoffHours ? c.hours(a.cutoffHours) : a?.cutoffDays === 1 ? c.previous(a.cutoffTime) : undefined;
}

export function teaStartTimes(x: Experience, lang: Lang) {
  const a = x.availability, c = planningCopy[lang];
  if (!teaOptions.includes(x.slug) || !a?.startTimes.length) return undefined;
  const season = a.scheduleSeason, times = a.startTimes.join(" · ");
  if (!season) return times;
  if (season.from === "12-01" && season.to === "02-29" && season.closedWeekdays?.join() === "0") {
    return `${c.regular}  ${times}\n${c.winter}  ${season.startTimes.join(" · ")}`;
  }
  // Never label a new seasonal schedule with the old calendar.
  return undefined;
}

// Use the same rows for the visible list and the product in the graph, without changing unrelated pages.
export function withKyotoFacts(schema: ReturnType<typeof experienceJsonLd>, facts?: Fact[]) {
  if (!schema || !facts) return schema;
  return { ...schema, "@graph": schema["@graph"].map(node =>
    "additionalProperty" in node
      ? { ...node, additionalProperty: facts.map(({ name, value }) => ({ "@type": "PropertyValue", name, value })) }
      : node) };
}

export function kyotoFacts(x: Experience, lang: Lang, facts: Fact[], view: "compare" | "detail") {
  const tea = teaOptions.includes(x.slug);
  const dinner = x.slug === geiko;
  if ((!tea && !dinner) || (view === "compare" && dinner) || x.bookingType !== "request" ||
      x.bookingPaused || x.pricePending || x.consultationOnly) return facts;
  const c = planningCopy[lang], labels = FACT_COPY[lang];
  if (!facts.some(f => f.name === labels.price)) return facts;
  const route = accessFor(x.slug);
  const walk = route?.stations.find(s => s.mode === "walking" && s.minutes);
  const access = dinner ? x.venue?.known[0] : route?.scope === "venue" && walk?.minutes
    ? c.walk(placeName(walk.place, lang), walk.minutes)
    : x.slug === annex && route?.scope === "area" && route.destination?.en.startsWith("Ninenzaka") ? c.area : undefined;
  const result: Fact[] = [];
  for (const fact of facts) {
    if (fact.name === labels.cutoff) continue;
    if (fact.name === labels.duration && dinner && x.interactionTime) {
      result.push({ ...fact, value: x.interactionNote ?? t(lang).detail.interactionNote(x.duration, x.interactionTime) });
    } else result.push(fact);
    if (fact.name !== labels.price) continue;
    const limit = facts.find(f => f.name === labels.cutoff);
    if (limit) {
      const value = requestDeadline(x, lang) ?? limit.value;
      result.push({ name: c.deadline, value });
    }
    if (view === "detail") result.push({ name: c.payment, value: dinner ? c.dinner : c.tea });
    const times = view === "compare" && teaStartTimes(x, lang);
    if (times) result.push({ name: c.starts, value: times });
    if (access) result.push({ name: c.access, value: access });
  }
  return result;
}
