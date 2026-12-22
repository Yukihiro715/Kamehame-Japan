import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { reviewsFor, reviewDate, type Review } from "@/lib/published-reviews";
import { golfReviewTranslationFor } from "@/lib/review-translations";
import { siteGolfReview, SITE_GOLF_REVIEW_ID } from "@/lib/site-reviewed-golf";

const englishStories = {
    "verified": "Verified booking",
    "partner": "Mt. Fuji area · Review supplied by the golf partner",
    "label": "Guest feedback",
    "original": "English original",
    "custom": "Check golf arrangements",
    "bus": "Bus dates and prices",
    "shared": "Shared bus",
    "note": "Individual experiences vary. Confirm transport, guides and any extra costs in your quote.",
    "photo": "Guest photo",
    "mitch": "Great communication and experience",
    "g1": "Having a private car pick us up from our hotel made the early start easy.",
    "g2": "They sent us the proposed course, tee time and price before we paid, which made us feel much more comfortable.",
    "g3": "We booked for the golf, but our guide ended up being a big part of what made the day so enjoyable. They were friendly, had a great sense of humour and were happy to answer our questions about Japan.",
    "g4": "During the drive, we mentioned that we liked anime, and our guide introduced us to a few Japanese anime songs we hadn't heard before.",
    "g5": "Our guide was lovely company, and lunch at the clubhouse gave us time to relax together. We were tired by the end, but very happy we'd made a day of it."
  };
const copy = {
  ko: { ...englishStories, verified: "예약 확인 완료", partner: "후지산 인근 · 골프 제휴사 제공 후기", label: "참가자 후기", original: "영어 원문", custom: "골프 예약 조건 확인", bus: "버스 일정 및 요금", shared: "승합 버스", note: "체험 내용은 달라질 수 있습니다. 교통편, 가이드 및 추가 비용은 견적서에서 확인하세요.", photo: "참가자 사진" },
  en: englishStories,
  "ja": {
    "verified": "予約確認済み",
    "partner": "富士山周辺のゴルフ体験・提携先提供の口コミ",
    "label": "参加者の声",
    "original": "英語の原文",
    "custom": "個別手配の内容を見る",
    "bus": "乗合バスの日程・料金を見る",
    "shared": "乗合バス",
    "note": "送迎やガイドの有無、追加料金はプランによって異なります。見積もりでご確認ください。",
    "photo": "参加者提供の写真",
    "mitch": "やり取りも体験も素晴らしかったです",
    "g1": "ホテルまで専用車が迎えに来てくれたので、朝早い出発も楽でした。",
    "g2": "支払いの前に候補のコース、スタート時刻、料金を送ってくれたので、ずいぶん安心できました。",
    "g3": "ゴルフが目的で予約しましたが、一日をこんなに楽しめたのはガイドさんのおかげでもあります。気さくでユーモアがあり、日本についての質問にも喜んで答えてくれました。",
    "g4": "車中でアニメが好きだと話したら、ガイドさんが私たちの知らなかった日本のアニメソングを何曲か紹介してくれました。",
    "g5": "ガイドさんと楽しく過ごし、クラブハウスでの昼食では夫婦でゆっくりできました。最後は疲れましたが、一日かけてよかったと心から思いました。"
  },
  "es": {
    "verified": "Reserva verificada",
    "partner": "Zona del monte Fuji · Opinión facilitada por el operador local",
    "label": "Opinión de un participante",
    "original": "Original en inglés",
    "custom": "Consultar las opciones de reserva",
    "bus": "Fechas y precios del autobús",
    "shared": "Autobús compartido",
    "note": "El transporte, el guía y los suplementos varían según el plan. Consulta el presupuesto.",
    "photo": "Foto del participante",
    "mitch": "Una comunicación y una experiencia excelentes",
    "g1": "Que un coche privado nos recogiera en el hotel facilitó la salida tan temprano.",
    "g2": "Antes de pagar nos enviaron la propuesta de campo, la hora de salida y el precio, lo que nos dio mucha tranquilidad.",
    "g3": "Reservamos por el golf, pero en gran parte disfrutamos tanto del día gracias a nuestro guía. Era amable, tenía mucho sentido del humor y respondía encantado a nuestras preguntas sobre Japón.",
    "g4": "Durante el trayecto comentamos que nos gustaba el anime y nuestro guía nos presentó varias canciones de anime japonés que no conocíamos.",
    "g5": "Fue un placer estar con nuestro guía y el almuerzo en la casa club nos dio tiempo para relajarnos juntos. Acabamos cansados, pero muy contentos de haber dedicado el día entero al golf."
  },
  "fr": {
    "verified": "Réservation vérifiée",
    "partner": "Région du mont Fuji · Avis fourni par le partenaire local",
    "label": "Témoignage",
    "original": "Original en anglais",
    "custom": "Voir les options sur mesure",
    "bus": "Dates et tarifs du bus",
    "shared": "Bus partagé",
    "note": "Transport, guide et suppléments varient selon la formule. Consultez votre devis.",
    "photo": "Photo du participant",
    "mitch": "Excellents échanges et très belle expérience",
    "g1": "La voiture privée est venue nous chercher à l’hôtel, ce qui a facilité le départ matinal.",
    "g2": "Avant le paiement, on nous a envoyé le parcours proposé, l’heure de départ et le prix, ce qui nous a beaucoup rassurés.",
    "g3": "Nous avions réservé pour le golf, mais notre guide a beaucoup contribué au plaisir de cette journée. Sympathique et plein d’humour, il répondait volontiers à nos questions sur le Japon.",
    "g4": "En voiture, nous avons parlé de notre passion pour les animés et notre guide nous a fait découvrir quelques chansons d’animés japonais.",
    "g5": "La compagnie de notre guide était agréable et le déjeuner au club-house nous a permis de nous détendre à deux. Nous étions fatigués à la fin, mais ravis d’y avoir consacré la journée."
  },
  "zh-tw": {
    "verified": "已驗證預訂",
    "partner": "富士山周邊高爾夫體驗・合作業者提供的評價",
    "label": "旅客心得",
    "original": "英文原文",
    "custom": "查看客製化安排",
    "bus": "查看共乘巴士日期及費用",
    "shared": "共乘巴士",
    "note": "接送、導遊及額外費用依方案而異，請核對報價。",
    "photo": "旅客提供的照片",
    "mitch": "溝通和體驗都很棒",
    "g1": "有專車到飯店接我們，一早出發也很輕鬆。",
    "g2": "付款前就收到建議的球場、開球時間和價格，讓我們安心多了。",
    "g3": "我們原本是為了打球才預訂，當天玩得這麼開心，有很大一部分要歸功於導遊。導遊親切幽默，也很樂意回答我們對日本的各種疑問。",
    "g4": "途中我們提到喜歡動畫，導遊就介紹了幾首我們沒聽過的日本動畫歌曲。",
    "g5": "和導遊相處得很愉快，在會館吃午餐也讓我們夫妻有時間一起放鬆。最後雖然累了，但很高興安排了一整天。"
  }
};

type Partner = "g1"|"g2"|"g3"|"g4"|"g5";
type Story = { after: number; id: string; partner?: Partner; paragraph?: number; sentence?: number; photo?: number; course?: string };
const placements: Record<string, Story[]> = {
  "play-golf-in-japan-as-a-visitor": [{after:2,id:"tyler-takane-2026-11", paragraph:1, photo:1, course:"Takane Country Club"}],
  "golf-day-trip-tokyo-cost": [{after:5,id:"mitch-golf-bus-2026-11",photo:0}],
  "golf-near-mount-fuji-from-tokyo": [{after:2,id:"g1",partner:"g1"},{after:5,id:"g5",partner:"g5"}],
  "golf-japan-solo-two-players": [{after:1,id:"suan-golf-2026-11",sentence:0,course:"Kumagaya Golf Club"}],
  "golf-transport-from-tokyo": [{after:3,id:SITE_GOLF_REVIEW_ID,paragraph:1,photo:2},{after:1,id:"g4",partner:"g4"}],
  "renting-golf-clubs-shoes-japan": [{after:1,id:"suan-golf-2026-11",sentence:1,course:"Kumagaya Golf Club"}],
  "first-golf-round-in-japan": [{after:1,id:"neil-golf-2026-11",course:"Taiheiyo Club Mashiko PGA"},{after:4,id:"g3",partner:"g3"}],
  "booking-golf-in-japan": [{after:2,id:"g2",partner:"g2"}],
};

function extract(body: string, item: Story) {
  const p = body.split("\n\n")[item.paragraph ?? 0] ?? "";
  return item.sentence === undefined ? p : p.split(/(?<=[。.])\s*/u).map(x=>x.trim()).filter(Boolean)[item.sentence];
}

export async function golfStories(slug: string, lang: Lang) {
  const items = placements[slug] ?? [];
  const cards = new Map<number, React.ReactNode>();
  if (!items.length) return cards;
  const pool: Review[] = [...reviewsFor("mt-fuji-golf-day"), ...reviewsFor("golf-bus")];
  if (items.some(x=>x.id === SITE_GOLF_REVIEW_ID)) {
    const approved = await siteGolfReview();
    if (approved) pool.push(approved);
  }
  const c = copy[lang];
  for (const item of items) {
    const r = pool.find(x=>x.id === item.id);
    if (!r || (item.partner ? r.source !== "partner" : r.source !== "direct" || !r.verified)) continue;
    const bus = r.experience === "golf-bus";
    const original = item.partner ? copy.en[item.partner] : extract(r.body,item);
    if (!original || !r.body.includes(original)) continue;
    const translation = golfReviewTranslationFor(r,lang);
    const local = item.partner ? c[item.partner] : r.id === "mitch-golf-bus-2026-11" ? c.mitch : translation && extract(translation.body,item);
    const photo = item.photo === undefined ? undefined : r.photos?.[item.photo];
    const path = bus ? "golf-bus" : "tokyo/mt-fuji-golf-day";
    cards.set(item.after, <aside key={r.id} data-golf-story={r.id} aria-label={c.label}
      style={{margin:"1.8rem 0",padding:"clamp(16px, 4vw, 28px)",borderLeft:"3px solid #847043",background:"#85713c0d",overflowWrap:"anywhere"}}>
      <strong>{c.label} · {r.author}</strong>
      <div style={{fontSize:"0.88rem",lineHeight:1.6}}>{[item.partner ? c.partner : c.verified, bus && c.shared, item.course, r.date && reviewDate(r.date,lang)].filter(Boolean).join(" · ")}</div>
      <blockquote lang={local ? lang : "en"} style={{margin:"1rem 0",lineHeight:1.85}}>{local || original}</blockquote>
      {lang !== "en" && local && <details><summary style={{cursor:"pointer"}}>{c.original}</summary><p lang="en">{original}</p></details>}
      {photo && <figure style={{margin:"1rem 0"}}><img src={photo} loading="lazy" decoding="async" alt={c.photo+" · "+r.author} style={{display:"block",width:"100%",height:"auto",maxHeight:440,objectFit:"contain"}}/><figcaption>{c.photo} · {r.author}</figcaption></figure>}
      <small style={{display:"block",margin:"0.8rem 0"}}>{c.note}</small>
      <Link className="underlined-link" href={`/${lang}/${path}/`}>{bus ? c.bus : c.custom} →</Link>
    </aside>);
  }
  return cards;
}
