import { golfPlanningCopy } from "@/lib/golf-planning-copy";
import { arrangementPolicy } from "@/lib/golf-arrangement-policy";
// Copy for the automatic acknowledgement a visitor receives right after
// sending an enquiry. Text is the source for both text and HTML alternatives.

import type { Lang } from "@/lib/i18n";
import { golfProcessCopy } from "@/lib/golf-booking-copy";
import { GOLF_ARRANGEMENT_COPY } from "@/lib/golf-arrangement-copy";
import { isArrangement } from "@/lib/golf-prices";
import { arrangementMailCopy } from "@/lib/golf-arrangement-mail-copy";
import type { Enquiry } from "@/lib/contact";
import { supportCopy } from "@/lib/support";

interface AckCopy {
  /** One subject for the whole exchange — acknowledgement, the follow-up and
   *  the team's copy — so a reply from the mailbox lands in the visitor's
   *  existing thread without anyone retyping the subject. */
  subject: (experience?: string, dates?: string) => string;
  subjectTrade: string;
  /** The personal follow-up sent a little after the acknowledgement. */
  followUp: { intro: string; golf: () => string; other: (experience: string) => string; wait: string; reply: string; sign: string };
  hello: (name: string) => string;
  thanks: (experience?: string) => string;
  thanksTrade: string;
  notYet: string;
  echoH: string;
  labels: { dates: string; party: string; company: string; country: string; message: string; plan: string; extras: string; estimate: string; interpreter: string; area: string; course: string; courseRecommended: string; courseSpecific: string; level: string; rental: string; shoes: string; clubs: string; pickup: string; whatsapp: string };
  addMore: string;
  sign: string;
}

/** One signature for every email the site sends, in the visitor's language. */
export const SIGN: Record<Lang, string> = {
  en: [
    "-----",
    "Best regards,",
    "Yukihiro",
    "KAMEHAME JAPAN | Prosent Inc.",
    "hello@kamehame-japan.com",
    "",
    "◆About our company",
    "KAMEHAME JAPAN launched in September 2026 and is operated by Prosent Inc. We also operate Mimipo for Travel, an online medical consultation service for international visitors, in partnership with over 3,500 hotels across Japan.",
    "",
    "Our experience supporting visitors throughout Japan is at the heart of the care we bring to every KAMEHAME JAPAN experience.",
    "",
    "Mimipo for Travel: https://travel.mimipo.jp/",
  ].join("\n"),
  ko: [
    "-----",
    "감사합니다.",
    "Yukihiro",
    "KAMEHAME JAPAN | Prosent Inc.",
    "hello@kamehame-japan.com",
    "",
    "◆About our company",
    "KAMEHAME JAPAN launched in September 2026 and is operated by Prosent Inc. We also operate Mimipo for Travel, an online medical consultation service for international visitors, in partnership with over 3,500 hotels across Japan.",
    "",
    "Our experience supporting visitors throughout Japan is at the heart of the care we bring to every KAMEHAME JAPAN experience.",
    "",
    "Mimipo for Travel: https://travel.mimipo.jp/",
  ].join("\n"),
  ja: [
    "-----",
    "ゆきひろ",
    "KAMEHAME JAPAN | Prosent Inc.",
    "hello@kamehame-japan.com",
    "",
    "◆運営会社について",
    "KAMEHAME JAPAN は2026年9月に開始し、Prosent Inc. が運営しています。訪日旅行者向けのオンライン医療相談サービス「Mimipo for Travel」も運営し、全国3,500以上のホテルと提携しています。",
    "",
    "日本各地で旅行者をサポートしてきた経験が、KAMEHAME JAPAN のすべての体験に込める心配りの土台です。",
    "",
    "Mimipo for Travel: https://travel.mimipo.jp/",
  ].join("\n"),
  es: [
    "-----",
    "Un cordial saludo,",
    "Yukihiro",
    "KAMEHAME JAPAN | Prosent Inc.",
    "hello@kamehame-japan.com",
    "",
    "◆Sobre nuestra empresa",
    "KAMEHAME JAPAN se lanzó en septiembre de 2026 y está operado por Prosent Inc. También operamos Mimipo for Travel, un servicio de consulta médica en línea para visitantes internacionales, en colaboración con más de 3.500 hoteles en todo Japón.",
    "",
    "Nuestra experiencia ayudando a visitantes en todo Japón es la base del cuidado que ponemos en cada experiencia de KAMEHAME JAPAN.",
    "",
    "Mimipo for Travel: https://travel.mimipo.jp/",
  ].join("\n"),
  fr: [
    "-----",
    "Bien cordialement,",
    "Yukihiro",
    "KAMEHAME JAPAN | Prosent Inc.",
    "hello@kamehame-japan.com",
    "",
    "◆À propos de notre société",
    "KAMEHAME JAPAN a été lancé en septembre 2026 et est exploité par Prosent Inc. Nous exploitons également Mimipo for Travel, un service de consultation médicale en ligne pour les visiteurs étrangers, en partenariat avec plus de 3 500 hôtels dans tout le Japon.",
    "",
    "Notre expérience de l'accompagnement des visiteurs partout au Japon est au cœur de l'attention que nous portons à chaque expérience KAMEHAME JAPAN.",
    "",
    "Mimipo for Travel: https://travel.mimipo.jp/",
  ].join("\n"),
  "zh-tw": [
    "-----",
    "Yukihiro 敬上",
    "KAMEHAME JAPAN | Prosent Inc.",
    "hello@kamehame-japan.com",
    "",
    "◆關於我們",
    "KAMEHAME JAPAN 於 2026 年 9 月推出，由 Prosent Inc. 營運。我們同時營運面向訪日旅客的線上醫療諮詢服務 Mimipo for Travel，與日本全國 3,500 多家飯店合作。",
    "",
    "在日本各地支援旅客的經驗，是我們為每一項 KAMEHAME JAPAN 體驗所投入用心的根基。",
    "",
    "Mimipo for Travel: https://travel.mimipo.jp/",
  ].join("\n"),
};

const COPY: Record<Lang, AckCopy> = {
  en: {
    subject: (x, d) => `Your request${x ? ` — ${x}` : ""}${d ? ` · ${d}` : ""} — KAMEHAME JAPAN`,
    subjectTrade: "We've received your enquiry — KAMEHAME JAPAN",
    hello: (n) => `Hello ${n},`,
    thanks: (x) => x
      ? `Thank you for your request about "${x}". A person will reply within 24 hours, Japan time.`
      : "Thank you for your message. A person will reply within 24 hours, Japan time.",
    thanksTrade: "Thank you for your enquiry. A person will reply within 24 hours, Japan time, with our trade conditions.",
    notYet: "This is not a booking confirmation yet. We first check the date with the host, then send you the price and the conditions. Nothing is charged until you have seen them and chosen to go ahead.",
    echoH: "What you sent us:",
    labels: { dates: "Dates", party: "Guests", company: "Company", country: "Country", message: "Notes", plan: "Plan", extras: "Extras", estimate: "Estimate", interpreter: "Interpreter", area: "Golf area", course: "Course", courseRecommended: "Our recommended course (package price)", courseSpecific: "Specific course requested (quoted individually)", level: "Golf experience", rental: "Rental clubs", shoes: "Rental shoes", clubs: "Club preferences", pickup: "Pick-up", whatsapp: "WhatsApp" },
    followUp: {
      intro: "I'm Yukihiro, support staff at KAMEHAME JAPAN, and I'll be looking after your request from here.",
      golf: () => "Thank you for booking your golf experience with us. I'm now going through the details of your request.\n\nIn my next email I'll send you the price, the conditions and a payment link. Once your payment is in, I'll reserve your course and tee time and send you the details.",
      other: (x) => `Thank you for booking "${x}" with us. I'm now going through the details of your request.\n\nIn my next email I'll send you the price, the conditions and a payment link. Once your payment is in, I'll confirm the booking with the host and send you the details.`,
      wait: "I'll do my best to make it a day you'll remember. Thank you for bearing with me a little while I arrange it.",
      reply: "If anything changes on your side, or a question comes up in the meantime, just reply to this email.",
      sign: SIGN.en,
    },
    addMore: "If you want to add anything, just reply to this email.",
    sign: SIGN.en,
  },
  ko: {
    subject: (x, d) => `문의 접수 안내${x ? ` — ${x}` : ""}${d ? ` · ${d}` : ""} — KAMEHAME JAPAN`,
    subjectTrade: "제휴 문의가 접수되었습니다 — KAMEHAME JAPAN",
    hello: (n) => `${n} 님, 안녕하세요.`,
    thanks: (x) => x
      ? `‘${x}’에 문의해 주셔서 감사합니다. 일본 시간 기준 24시간 이내에 담당자가 답변드립니다.`
      : "문의해 주셔서 감사합니다. 일본 시간 기준 24시간 이내에 담당자가 답변드립니다.",
    thanksTrade: "문의해 주셔서 감사합니다. 일본 시간 기준 24시간 이내에 담당자가 거래 조건을 안내해 드립니다.",
    notYet: "아직 예약이 확정되지 않았습니다. 먼저 시설에 일정을 확인한 후 요금과 조건을 안내해 드립니다. 내용을 확인하고 진행을 결정하시기 전에는 비용이 청구되지 않습니다.",
    echoH: "보내 주신 내용",
    labels: { dates: "일정", party: "인원", company: "회사명", country: "국가", message: "요청 사항", plan: "플랜", extras: "추가 옵션", estimate: "예상 금액", interpreter: "통역", area: "골프 지역", course: "골프장", courseRecommended: "추천 골프장 (패키지 요금)", courseSpecific: "지정 골프장 (개별 견적)", level: "골프 경험", rental: "대여 클럽", shoes: "대여 골프화", clubs: "희망 클럽", pickup: "픽업", whatsapp: "WhatsApp" },
    followUp: {
      intro: "KAMEHAME JAPAN의 고객 지원 담당자 유키히로입니다. 지금부터 고객님의 문의를 담당하겠습니다.",
      golf: () => "골프 체험을 신청해 주셔서 감사합니다. 현재 신청 내용을 확인하고 있습니다. 다음 이메일로 요금, 조건 및 결제 링크를 보내 드립니다. 결제 확인 후 골프장과 티타임을 예약하고 세부 정보를 알려 드립니다.",
      other: (x) => `‘${x}’ 체험을 신청해 주셔서 감사합니다. 현재 신청 내용을 확인하고 있습니다. 다음 이메일로 요금, 조건 및 결제 링크를 보내 드립니다. 결제 확인 후 시설에 예약을 확정하고 세부 정보를 알려 드립니다.`,
      wait: "기억에 남는 하루를 보내실 수 있도록 준비하겠습니다. 잠시 기다려 주셔서 감사합니다.",
      reply: "변경 사항이나 궁금한 점이 있으시면 이 이메일에 답장해 주세요.",
      sign: SIGN.ko,
    },
    addMore: "추가로 전달하실 내용은 이 이메일에 답장해 주세요.",
    sign: SIGN.ko,
  },
  ja: {
    subject: (x, d) => `お問い合わせ${x ? ` — ${x}` : ""}${d ? ` · ${d}` : ""} — KAMEHAME JAPAN`,
    subjectTrade: "お問い合わせを受け付けました — KAMEHAME JAPAN",
    hello: (n) => `${n} 様`,
    thanks: (x) => x
      ? `「${x}」についてお問い合わせいただき、ありがとうございます。担当者が日本時間24時間以内にご返信します。`
      : "お問い合わせいただき、ありがとうございます。担当者が日本時間24時間以内にご返信します。",
    thanksTrade: "お問い合わせいただき、ありがとうございます。担当者が日本時間24時間以内に、取引条件をご案内します。",
    notYet: "この時点では予約は確定していません。まず受け入れ先に日程を確認し、料金と条件をお送りします。内容をご確認のうえお申込みいただくまで、お支払いは発生しません。",
    echoH: "お送りいただいた内容:",
    labels: { dates: "日程", party: "人数", company: "会社名", country: "国", message: "備考", plan: "プラン", extras: "オプション", estimate: "概算", interpreter: "通訳", area: "エリア", course: "コース", courseRecommended: "おすすめコース(標準料金)", courseSpecific: "希望コース指定(個別見積もり)", level: "ゴルフ経験", rental: "レンタルクラブ", shoes: "レンタルシューズ", clubs: "クラブのご希望", pickup: "お迎え場所", whatsapp: "WhatsApp" },
    followUp: {
      intro: "KAMEHAME JAPAN サポートスタッフのゆきひろと申します。このたびのご依頼を担当させていただきます。",
      golf: () => "この度は、ゴルフ体験アクティビティのご予約誠にありがとうございます。ご予約の詳細を確認させていただきます。\n\n次のご連絡で料金・条件とお支払いリンクをお送りし、お支払いの確認後にコースとスタート時刻を確保して詳細をご案内します。",
      other: (x) => `この度は、「${x}」のご予約誠にありがとうございます。ご予約の詳細を確認させていただきます。\n\n次のご連絡で料金・条件とお支払いリンクをお送りし、お支払いの確認後に受け入れ先と予約を確定して詳細をご案内します。`,
      wait: "ご満足いただける一日になるよう精一杯手配いたしますので、今しばらくお待ちください。",
      reply: "ご予定の変更やご質問がありましたら、このメールにそのまま返信してください。",
      sign: SIGN.ja,
    },
    addMore: "追加でお伝えいただくことがあれば、このメールにそのまま返信してください。",
    sign: SIGN.ja,
  },
  es: {
    subject: (x, d) => `Su solicitud${x ? ` — ${x}` : ""}${d ? ` · ${d}` : ""} — KAMEHAME JAPAN`,
    subjectTrade: "Hemos recibido su consulta — KAMEHAME JAPAN",
    hello: (n) => `Hola ${n}:`,
    thanks: (x) => x
      ? `Gracias por su solicitud sobre «${x}». Una persona le responderá en un plazo de 24 horas, hora de Japón.`
      : "Gracias por su mensaje. Una persona le responderá en un plazo de 24 horas, hora de Japón.",
    thanksTrade: "Gracias por su consulta. Una persona le responderá en un plazo de 24 horas, hora de Japón, con nuestras condiciones para agencias.",
    notYet: "Esto no es todavía una confirmación de reserva. Primero comprobamos la fecha con el anfitrión y después le enviamos el precio y las condiciones. No se cobra nada hasta que las haya visto y decida seguir adelante.",
    echoH: "Lo que nos ha enviado:",
    labels: { dates: "Fechas", party: "Personas", company: "Empresa", country: "País", message: "Notas", plan: "Plan", extras: "Extras", estimate: "Estimación", interpreter: "Intérprete", area: "Zona de golf", course: "Campo", courseRecommended: "Campo recomendado por nosotros (precio del paquete)", courseSpecific: "Campo concreto solicitado (presupuesto individual)", level: "Nivel de golf", rental: "Palos de alquiler", shoes: "Zapatos de alquiler", clubs: "Preferencias de palos", pickup: "Recogida", whatsapp: "WhatsApp" },
    followUp: {
      intro: "Soy Yukihiro, del equipo de atención de KAMEHAME JAPAN, y me ocuparé de su solicitud a partir de ahora.",
      golf: () => "Muchas gracias por reservar su experiencia de golf con nosotros. Estoy revisando los detalles de su solicitud.\n\nEn mi próximo correo le enviaré el precio, las condiciones y un enlace de pago. En cuanto reciba su pago, reservaré el campo y la hora de salida y le enviaré los detalles.",
      other: (x) => `Muchas gracias por reservar «${x}» con nosotros. Estoy revisando los detalles de su solicitud.\n\nEn mi próximo correo le enviaré el precio, las condiciones y un enlace de pago. En cuanto reciba su pago, confirmaré la reserva con el anfitrión y le enviaré los detalles.`,
      wait: "Haré todo lo posible para que sea un día inolvidable. Gracias por su paciencia mientras lo organizo.",
      reply: "Si algo cambia por su parte o le surge alguna duda, responda simplemente a este correo.",
      sign: SIGN.es,
    },
    addMore: "Si quiere añadir algo, responda simplemente a este correo.",
    sign: SIGN.es,
  },
  fr: {
    subject: (x, d) => `Votre demande${x ? ` — ${x}` : ""}${d ? ` · ${d}` : ""} — KAMEHAME JAPAN`,
    subjectTrade: "Nous avons bien reçu votre demande — KAMEHAME JAPAN",
    hello: (n) => `Bonjour ${n},`,
    thanks: (x) => x
      ? `Merci pour votre demande concernant « ${x} ». Une personne vous répondra sous 24 heures, heure du Japon.`
      : "Merci pour votre message. Une personne vous répondra sous 24 heures, heure du Japon.",
    thanksTrade: "Merci pour votre demande. Une personne vous répondra sous 24 heures, heure du Japon, avec nos conditions professionnelles.",
    notYet: "Ce n'est pas encore une confirmation de réservation. Nous vérifions d'abord la date auprès de l'hôte, puis nous vous envoyons le prix et les conditions. Rien n'est débité avant que vous les ayez vus et décidé de poursuivre.",
    echoH: "Ce que vous nous avez envoyé :",
    labels: { dates: "Dates", party: "Personnes", company: "Société", country: "Pays", message: "Remarques", plan: "Formule", extras: "Options", estimate: "Estimation", interpreter: "Interprète", area: "Zone de golf", course: "Parcours", courseRecommended: "Parcours recommandé par nos soins (prix du forfait)", courseSpecific: "Parcours précis demandé (devis individuel)", level: "Niveau de golf", rental: "Clubs de location", shoes: "Chaussures de location", clubs: "Préférences de clubs", pickup: "Prise en charge", whatsapp: "WhatsApp" },
    followUp: {
      intro: "Je suis Yukihiro, de l'équipe d'assistance de KAMEHAME JAPAN, et je m'occupe de votre demande à partir de maintenant.",
      golf: () => "Merci beaucoup d'avoir réservé votre expérience de golf avec nous. J'examine actuellement les détails de votre demande.\n\nDans mon prochain e-mail, je vous enverrai le prix, les conditions et un lien de paiement. Dès réception de votre paiement, je réserverai le parcours et l'heure de départ et vous enverrai les détails.",
      other: (x) => `Merci beaucoup d'avoir réservé « ${x} » avec nous. J'examine actuellement les détails de votre demande.\n\nDans mon prochain e-mail, je vous enverrai le prix, les conditions et un lien de paiement. Dès réception de votre paiement, je confirmerai la réservation auprès de l'hôte et vous enverrai les détails.`,
      wait: "Je ferai de mon mieux pour que cette journée soit mémorable. Merci de votre patience pendant que je l'organise.",
      reply: "Si quelque chose change de votre côté ou si vous avez une question entre-temps, répondez simplement à cet e-mail.",
      sign: SIGN.fr,
    },
    addMore: "Pour ajouter quelque chose, répondez simplement à cet e-mail.",
    sign: SIGN.fr,
  },
  "zh-tw": {
    subject: (x, d) => `您的詢問${x ? ` — ${x}` : ""}${d ? ` · ${d}` : ""} — KAMEHAME JAPAN`,
    subjectTrade: "已收到您的詢問 — KAMEHAME JAPAN",
    hello: (n) => `${n} 您好：`,
    thanks: (x) => x
      ? `感謝您對「${x}」的詢問。我們的同仁將於日本時間 24 小時內回覆。`
      : "感謝您的來信。我們的同仁將於日本時間 24 小時內回覆。",
    thanksTrade: "感謝您的詢問。我們的同仁將於日本時間 24 小時內回覆並提供業者合作條件。",
    notYet: "目前尚未成立預約。我們會先向店家確認日期，再將價格與條件寄給您；在您確認並決定進行之前，不會產生任何費用。",
    echoH: "您送出的內容：",
    labels: { dates: "日期", party: "人數", company: "公司", country: "國家", message: "備註", plan: "方案", extras: "加購", estimate: "預估", interpreter: "口譯", area: "高爾夫區域", course: "球場", courseRecommended: "我們推薦的球場(套裝價格)", courseSpecific: "指定球場(個別報價)", level: "高爾夫經驗", rental: "租借球桿", shoes: "租借球鞋", clubs: "球桿需求", pickup: "接送地點", whatsapp: "WhatsApp" },
    followUp: {
      intro: "我是 KAMEHAME JAPAN 的客服人員 Yukihiro，接下來由我負責您的這次預約。",
      golf: () => "感謝您預訂我們的高爾夫體驗。我正在確認您的預約內容。\n\n下一封郵件會寄給您價格、條件與付款連結；收到付款後，我會為您預訂球場與開球時間，並寄送詳細資訊。",
      other: (x) => `感謝您預訂「${x}」。我正在確認您的預約內容。\n\n下一封郵件會寄給您價格、條件與付款連結；收到付款後，我會向店家確認預約，並寄送詳細資訊。`,
      wait: "我會盡力讓這一天成為美好的回憶，安排期間請您稍候。",
      reply: "若您的計畫有變，或這段期間有任何疑問，直接回覆此郵件即可。",
      sign: SIGN["zh-tw"],
    },
    addMore: "若需補充，直接回覆此郵件即可。",
    sign: SIGN["zh-tw"],
  },
};

const isLang = (l: string): l is Lang => l in COPY;

/** Subject and plain-text body of the acknowledgement, in the visitor's language. */
export function acknowledgement(e: Enquiry, experienceTitle?: string): { subject: string; text: string } {
  const lang = isLang(e.lang) ? e.lang : "en";
  const original = COPY[lang];
  const arrangement = e.kind === "guest" && e.experience === "mt-fuji-golf-day" && isArrangement();
  const a = GOLF_ARRANGEMENT_COPY[lang];
  const c = arrangement ? { ...original, labels: { ...original.labels,
    dates: arrangementMailCopy[lang].dates, estimate: a.form.package, pickup: a.form.pickup,
    courseRecommended: a.form.recommendedCourse, courseSpecific: a.form.specificCourse,
  } } : original;
  const trade = e.kind === "trade";
  // Travel support (babysitting): its own thanks and its own echo lines.
  if (e.support) {
    const S = supportCopy(lang);
    const L = S.form.labels;
    const s = e.support;
    const lines = [
      `${L.service}: ${S.services.babysitter.title}`,
      e.dates && `${L.date}: ${e.dates}`,
      `${L.hours}: ${s.start}–${s.end}`,
      `${L.place}: ${S.form.placeOpts[s.place]} — ${s.placeDetail}`,
      e.party && `${L.children}: ${e.party}`,
      `${L.ages}: ${s.ages}`,
      `${L.language}: ${S.form.languageOpts[s.language]}`,
      s.golfVenue && `${L.golfVenue}: ${s.golfVenue}`,
      s.travel && `${L.travel}: ${L.travelYes}`,
      e.whatsapp && `${c.labels.whatsapp}: ${e.whatsapp}`,
      e.message && `${L.notes}: ${e.message}`,
    ].filter((l): l is string => typeof l === "string" && l.length > 0);
    const text = [c.hello(e.name), "", S.mail.thanks, "", S.mail.next, "", c.echoH, ...lines.map((l) => `  ${l}`), "", c.addMore, "", c.sign].join("\n");
    return { subject: threadSubject(e), text };
  }
  const echo = [
    e.company && `${c.labels.company}: ${e.company}`,
    e.country && `${c.labels.country}: ${e.country}`,
    e.plan && `${c.labels.plan}: ${e.plan}`,
    e.area && `${c.labels.area}: ${e.area}`,
    e.courseMode && `${c.labels.course}: ${e.courseMode === "specific" ? c.labels.courseSpecific : c.labels.courseRecommended}${e.course ? ` — ${e.course}` : ""}`,
    e.dates && `${c.labels.dates}: ${e.dates}`,
    e.party && `${c.labels.party}: ${e.party}`,
    e.level && `${c.labels.level}: ${e.level}`,
    e.rental && `${c.labels.rental}: ${e.rental}`,
    e.shoes && `${c.labels.shoes}: ${e.shoes}`,
    e.clubs && `${c.labels.clubs}: ${e.clubs}`,
    e.pickup && `${c.labels.pickup}: ${e.pickup}`,
    arrangement && e.assistant && `${a.process.assistant}: ${a.process.assistants[e.assistant === "required" ? 1 : e.assistant === "unsure" ? 2 : 0]}`,
    arrangement && e.transfer && `${a.process.transfer}: ${a.process.transfers[e.transfer === "introduce" ? 1 : e.transfer === "unsure" ? 2 : 0]}`,
    arrangement && e.caddie && `${a.process.caddie}: ${a.process.caddies[e.caddie === "required" ? 1 : e.caddie === "unsure" ? 2 : 0]}`,
    e.whatsapp && `${c.labels.whatsapp}: ${e.whatsapp}`,
    e.interpreter && `${c.labels.interpreter}: ${e.interpreter}`,
    e.addons && `${c.labels.extras}: ${e.addons}`,
    e.estimate && `${c.labels.estimate}: ${e.estimate}`,
    e.message && `${c.labels.message}: ${e.message}`,
  ].filter((l): l is string => typeof l === "string" && l.length > 0);
  const text = [
    c.hello(e.name),
    "",
    arrangement ? golfPlanningCopy[lang].ack : trade ? c.thanksTrade : e.areaId ? golfProcessCopy(isLang(e.lang) ? e.lang : "en").received : c.thanks(experienceTitle),
    "",
    ...(trade || arrangement ? [] : [e.areaId ? [golfProcessCopy(isLang(e.lang) ? e.lang : "en").arrange, golfProcessCopy(isLang(e.lang) ? e.lang : "en").protection].join("\n\n") : c.notYet, ""]),
    ...(arrangement ? [golfPlanningCopy[lang].support, "", arrangementPolicy[lang].confirmation, "", `${golfPlanningCopy[lang].termsLink}: https://kamehame-japan.com/${lang}/tokyo/mt-fuji-golf-day/#terms`, ""] : []),
    ...(echo.length ? [c.echoH, ...echo.map((l) => `  ${l}`), ""] : []),
    c.addMore,
    "",
    c.sign,
  ].join("\n");
  return { subject: threadSubject(e, experienceTitle), text };
}

/** The subject shared by every email in one enquiry's exchange. */
export function threadSubject(e: Enquiry, experienceTitle?: string): string {
  const c = COPY[isLang(e.lang) ? e.lang : "en"];
  if (e.support) return supportCopy(isLang(e.lang) ? e.lang : "en").mail.subject(e.dates);
  return e.kind === "trade" ? c.subjectTrade : c.subject(experienceTitle, e.dates);
}

/** The personal follow-up from the person handling the request, sent a
 *  little after the acknowledgement so the visitor hears from a human
 *  without waiting for the first manual reply. Guest enquiries only. */
export function followUp(e: Enquiry, experienceTitle?: string): { subject: string; text: string } {
  const c = COPY[isLang(e.lang) ? e.lang : "en"];
  const f = c.followUp;
  const arrangement = e.kind === "guest" && e.experience === "mt-fuji-golf-day" && isArrangement();
  const body = arrangement ? `${golfPlanningCopy[isLang(e.lang) ? e.lang : "en"].follow}\n\n${golfPlanningCopy[isLang(e.lang) ? e.lang : "en"].termsLink}: https://kamehame-japan.com/${isLang(e.lang) ? e.lang : "en"}/tokyo/mt-fuji-golf-day/#terms` : e.areaId ? f.golf() : f.other(experienceTitle ?? e.experience ?? "");
  const text = [c.hello(e.name), "", f.intro, "", body, "", f.wait, "", f.reply, "", f.sign].join("\n");
  return { subject: threadSubject(e, experienceTitle), text };
}
