import { BOOKING_GUIDANCE } from "@/lib/booking-guidance";
// Resolves a /{lang}/{collection}/ slug (city, category, tours, experiences)
// into everything the shared listing template needs, in the given language.

import {
  cancellationFor, catalogFor, cityBySlug,
  isLive, TOURS_PUBLISHED, type Experience, type Tour,
} from "@/lib/catalog";
import { t, type Lang } from "@/lib/i18n";
import { listPrice } from "@/lib/pricing";
import { THEMES, themeBySlug, themeCategories } from "@/lib/themes";
import { OFUKURO_CAMPAIGN, OFUKURO_FOUNDING, ofukuroFoundingRows, yenOf } from "@/lib/ofukuro-dinner";
import { aggregateFor } from "@/lib/published-reviews";

export interface ListingItem {
  kind: "experience" | "tour";
  /** Catalog slug, so a card can look up its own rating. */
  slug: string;
  /** False for placeholder experiences that no venue has signed for yet. */
  live: boolean;
  unit: "person" | "group";
  href: string;
  img: string;
  alt: string;
  tags: string[];
  title: string;
  line: string;
  meta: string;
  price: string;
  /** Under the price: the party size and group total the figure is based on. */
  priceNote?: string;
  comparison?: { action: string; ratingContext: string };
  // ---- for the card and the in-place filters (components/site/listing-grid.tsx)
  /** Up to five photos the card can swipe through; the first is `img`. */
  photos: string[];
  city: string;
  cityLabel: string;
  category: string;
  categoryLabel: string;
  durationLabel: string;
  /** Parsed from the duration text; null when it cannot be read. */
  minutes: number | null;
  /** The "from" price in yen, for sorting and price bands; null when unknown. */
  priceYen: number | null;
  isPrivate: boolean;
  bookingType: "instant" | "request";
  rating: { average: number; count: number } | null;
}

/** "About 1.5 to 2 hours" → 90, "90 minutes" → 90, "Full day" → 480. The lower bound of a range. */
export function parseMinutes(s: string): number | null {
  const t = s.toLowerCase();
  const h = t.match(/(\d+(?:\.\d+)?)\s*(?:to\s*\d+(?:\.\d+)?\s*)?(?:hours?|hrs?|h\b|時間)/);
  if (h) return Math.round(Number(h[1]) * 60);
  const m = t.match(/(\d+)\s*(?:minutes?|mins?|分)/);
  if (m) return Number(m[1]);
  if (/day|日/.test(t)) return 480;
  return null;
}
export function parseYen(s: string): number | null {
  const m = s.replace(/,/g, "").match(/(\d{3,})/);
  return m ? Number(m[1]) : null;
}
const photosOf = (img: string, gallery: { img: string }[]) => [...new Set([img, ...gallery.map((g) => g.img)])].slice(0, 5);

export interface Faq { q: string; a: string }

export interface Collection {
  slug: string;
  crumb: string;
  h1: string;
  heroImg: string;
  heroAlt: string;
  lead: string;
  items: ListingItem[];
  refine: { label: string; href: string }[];
  about: { heading: string; body: string };
  faq: Faq[];
  explore: { label: string; href: string }[];
}

interface CollectionStrings {
  cityH1: (city: string) => string;
  catH1: (cat: string, where: string) => string;
  toursH1: string;
  allH1: string;
  toursCrumb: string;
  allCrumb: string;
  guidedTours: string;
  allExperiences: string;
  privateTag: string;
  smallGroupTag: string;
  tourTag: string;
  cityAboutH: (city: string) => string;
  cityAbout: (city: string) => string;
  cityFaqQ: (city: string) => string;
  cityFaqA: (city: string, area: string) => string;
  catAboutH: (cat: string) => string;
  catAbout: string;
  catFaqQ: string;
  catFaqA: string;
  toursLead: string;
  toursAboutH: string;
  toursAbout: string;
  toursFaqQ: string;
  toursFaqA: string;
  allLead: string;
  allAboutH: string;
  allAbout: string;
  allFaqQ: string;
  allFaqA: string;
  faqGuideQ: string; faqGuideA: string;
  faqBookQ: string; faqBookA: string;
  faqCancelQ: string;
  cityStreet: (city: string) => string;
  toursHeroAlt: string;
  allHeroAlt: string;
}

const STR: Record<Lang, CollectionStrings> = {
  en: {
    cityH1: (c) => `Experiences in ${c}`,
    catH1: (cat, where) => `${cat} experiences in ${where}`,
    toursH1: "Private guided tours",
    allH1: "Experiences in Japan",
    toursCrumb: "Guided tours",
    allCrumb: "Experiences",
    guidedTours: "Guided tours",
    allExperiences: "All experiences",
    privateTag: "Private", smallGroupTag: "Small group", tourTag: "Tour",
    cityAboutH: (c) => `About our ${c} experiences`,
    cityAbout: (c) => `Each ${c} experience is run by the people who actually do the work, in real working places — never a set built for tour groups. Groups stay small, every page says who speaks English with you (the host, a guide or an interpreter), and venue names and exact addresses are shared once your booking is confirmed, out of respect for our partners' daily work.`,
    cityFaqQ: (c) => `Where in ${c} do the experiences take place?`,
    cityFaqA: (c, area) => `Each listing shows its general area (for example “${area}”). The exact address follows in your confirmation email — our partners' venues are working businesses, so we share precise locations only with confirmed guests.`,
    catAboutH: (cat) => `About ${cat.toLowerCase()} experiences`,
    catAbout: "These experiences are hosted by people who do this for a living, not presenters, and kept small enough that they can actually give you their attention. Each page says who speaks English with you — the host, a guide or an interpreter — and prices are shown “from ¥” for the group size stated, paid securely in yen.",
    catFaqQ: "Do I need any experience to join?",
    catFaqA: "Usually not. Most experiences are designed for first-timers and adapted to you on the day. Any condition, such as a minimum age, is shown on the experience page.",
    toursLead: "A full day in Tokyo or Kyoto with a private licensed guide, planned around your interests. Any of our masterclasses can sit at the heart of the route — the tour handles everything around it: timing, transport, tables and the stories in between.",
    toursAboutH: "About our private tours",
    toursAbout: "Tours are operated with our licensed tour operations partner. Your guide is nationally licensed, the day is planned for your group alone, and routes flex on the day — linger where you are absorbed, skip what you have already seen. Combine a tour with a masterclass to turn one booking into a complete day.",
    toursFaqQ: "Can a tour include one of the masterclasses?",
    toursFaqA: "Yes — that is the recommended way to book. Tell us which experience you want at the centre of the day and the route is built around its schedule.",
    allLead: "From centuries-old traditions to the culture shaping Japan today. Explore carefully selected experiences — food, craft, art, beauty, sport and special access you won't find in a typical sightseeing itinerary. Choose by city, interest or simply what sounds unforgettable.",
    allAboutH: "About KAMEHAME JAPAN experiences",
    allAbout: "We work directly with a small number of hosts and masters, and keep every group small enough to sit at their side. You send us a date, we confirm it with the venue, and only then do you pay — online, in yen. Venue details follow your confirmation.",
    allFaqQ: "How do I choose?",
    allFaqA: "Every experience page shows what is included, the price for your group size, when it runs and how the booking works. If you are unsure whether it fits your trip, send an enquiry with your dates and we will tell you honestly.",
    faqGuideQ: "Is an interpreter guide included?",
    faqGuideA: "Yes. Every experience and tour includes a private interpreter guide who accompanies you throughout, so nothing the master says — or that you want to ask — is lost.",
    faqBookQ: "How do I book and pay?",
    faqBookA: "Send a request with your preferred date and group size. We confirm the date with the venue — usually within 24 hours — and send you a secure payment link in Japanese yen (card or bank transfer). Your booking is final once payment arrives, and the meeting details follow by email.",
    faqCancelQ: "What is the cancellation policy?",
    cityStreet: (c) => `${c} street scene`,
    toursHeroAlt: "Path through the Arashiyama bamboo grove",
    allHeroAlt: "Tea ceremony host serving a bowl of tea",
  },
  ko: {
    cityH1: (c) => `${c} 체험`,
    catH1: (cat, where) => `${where}에서 즐기는 ${cat} 체험`,
    toursH1: "프라이빗 가이드 투어",
    allH1: "모든 체험",
    toursCrumb: "가이드 투어",
    allCrumb: "체험",
    guidedTours: "가이드 투어",
    allExperiences: "모든 체험",
    privateTag: "단독", smallGroupTag: "소규모", tourTag: "투어",
    cityAboutH: (c) => `${c} 체험 안내`,
    cityAbout: (c) => `${c}에서 실제로 활동하는 현지 전문가가 일터에서 소규모로 진행하는 체험입니다. 각 체험 페이지에서 진행자, 가이드, 통역 중 누가 영어로 안내하는지 확인하세요. 시설명과 정확한 주소는 예약 확정 후 알려 드립니다.`,
    cityFaqQ: (c) => `${c}의 어디에서 체험하나요?`,
    cityFaqA: (c, area) => `각 체험 페이지에서 대략적인 지역(예시 · ${area})을 확인할 수 있습니다. 시설의 일상 업무를 위해 정확한 주소는 예약이 확정된 분에게만 이메일로 안내합니다.`,
    catAboutH: (cat) => `${cat} 체험 안내`,
    catAbout: "현업에서 일하는 전문가가 참가자 각자에게 집중할 수 있도록 소규모로 진행합니다. 체험 페이지에는 진행자와 가이드, 통역 중 누가 영어로 안내하는지 표시합니다. 요금은 기재된 인원 기준으로 최저 금액부터 엔화로 안내하며 결제도 안전하게 엔화로 진행합니다.",
    catFaqQ: "경험이 있어야 참여할 수 있나요?",
    catFaqA: "대부분 처음 참여하는 분을 위한 체험이며 당일 참가자에 맞춰 진행합니다. 최소 연령 등 조건이 있는 경우 체험 페이지에서 확인할 수 있습니다.",
    toursLead: "A full day in Tokyo or Kyoto with a private licensed guide, planned around your interests. Any of our masterclasses can sit at the heart of the route — the tour handles everything around it: timing, transport, tables and the stories in between.",
    toursAboutH: "About our private tours",
    toursAbout: "Tours are operated with our licensed tour operations partner. Your guide is nationally licensed, the day is planned for your group alone, and routes flex on the day — linger where you are absorbed, skip what you have already seen. Combine a tour with a masterclass to turn one booking into a complete day.",
    toursFaqQ: "Can a tour include one of the masterclasses?",
    toursFaqA: "Yes — that is the recommended way to book. Tell us which experience you want at the centre of the day and the route is built around its schedule.",
    allLead: "수백 년 이어진 전통부터 오늘의 일본을 만들어 가는 문화까지. 음식과 공예, 예술, 뷰티, 스포츠, 일반적인 관광 일정에서 만나기 어려운 특별한 체험을 엄선했습니다. 도시와 관심사에 따라 고르거나 오래 기억에 남을 것 같은 체험을 찾아보세요.",
    allAboutH: "KAMEHAME JAPAN 체험 소개",
    allAbout: "저희는 소수의 진행자와 장인들과 직접 협력하며 곁에 앉을 수 있을 만큼 소규모로 진행합니다. 희망 날짜를 보내 주시면 시설에 확인하고 그 후 온라인으로 엔화 결제를 진행합니다. 예약 확정 후 시설 세부 정보를 안내합니다.",
    allFaqQ: "어떤 체험을 고르면 좋을까요?",
    allFaqA: "각 체험 페이지에서 포함 사항과 인원별 가격, 진행 시간과 예약 방법을 확인할 수 있습니다. 여행 일정과 맞을지 모르겠다면 날짜를 적어 문의해 주세요. 솔직하게 안내해 드립니다.",
    faqGuideQ: "통역 가이드가 포함되나요?",
    faqGuideA: "체험에 따라 언어 지원과 통역 포함 여부가 다릅니다. 예약 전 상세 페이지에서 확인하세요.",
    faqBookQ: "예약과 결제는 어떻게 하나요?",
    faqBookA: "원하는 날짜와 인원을 보내 주세요. 보통 24시간 이내에 시설에 일정을 확인한 후 엔화로 안전하게 결제할 수 있는 링크를 보내 드립니다. 카드 또는 계좌 이체로 결제할 수 있습니다. 입금이 확인되면 예약이 확정되고 집합 장소 등은 이메일로 안내합니다.",
    faqCancelQ: "취소 규정은 어떻게 되나요?",
    cityStreet: (c) => `${c} 거리 풍경`,
    toursHeroAlt: "아라시야마 대나무 숲길",
    allHeroAlt: "손님에게 차를 내는 다도 진행자",
  },
  es: {
    cityH1: (c) => `Experiencias en ${c}`,
    catH1: (cat, where) => `${cat} en ${where}`,
    toursH1: "Tours privados con guía",
    allH1: "Experiencias en Japón",
    toursCrumb: "Tours guiados",
    allCrumb: "Experiencias",
    guidedTours: "Tours guiados",
    allExperiences: "Todas las experiencias",
    privateTag: "Privado", smallGroupTag: "Grupo reducido", tourTag: "Tour",
    cityAboutH: (c) => `Sobre nuestras experiencias en ${c}`,
    cityAbout: (c) => `Cada experiencia en ${c} la dirigen quienes realmente se dedican a ello, en lugares de trabajo reales — nunca un decorado montado para grupos turísticos. Los grupos son reducidos, cada página indica quién te atiende en inglés (el anfitrión, un guía o un intérprete), y el nombre y la dirección exacta del lugar se comparten al confirmar la reserva, por respeto al trabajo diario de nuestros socios.`,
    cityFaqQ: (c) => `¿En qué parte de ${c} se celebran las experiencias?`,
    cityFaqA: (c, area) => `Cada ficha muestra su zona general (por ejemplo, «${area}»). La dirección exacta llega en el email de confirmación — los locales de nuestros socios son negocios en activo, así que solo compartimos la ubicación precisa con reservas confirmadas.`,
    catAboutH: (cat) => `Sobre las experiencias de ${cat.toLowerCase()}`,
    catAbout: "Estas experiencias las acogen personas que se dedican a ello, no presentadores, con grupos pensados para que puedan dedicarte atención de verdad. Cada página indica quién te atiende en inglés — el anfitrión, un guía o un intérprete — y los precios se muestran «desde ¥» para el tamaño de grupo indicado, con pago seguro en yenes.",
    catFaqQ: "¿Necesito experiencia previa para participar?",
    catFaqA: "Normalmente no. La mayoría de las experiencias están pensadas para principiantes y se adaptan a ti sobre la marcha. Si hay alguna condición, como una edad mínima, aparece en la página de la experiencia.",
    toursLead: "Un día completo en Tokio o Kioto con un guía privado titulado, planificado según tus intereses. Cualquiera de nuestras clases magistrales puede ser el corazón de la ruta — el tour resuelve todo lo demás: horarios, transporte, mesas y las historias entre medias.",
    toursAboutH: "Sobre nuestros tours privados",
    toursAbout: "Los tours se operan con nuestro socio operador titulado. Tu guía cuenta con licencia nacional, el día se planifica solo para tu grupo y la ruta se adapta sobre la marcha — quédate donde algo te absorba, sáltate lo que ya conozcas. Combina un tour con una clase magistral y convierte una reserva en un día completo.",
    toursFaqQ: "¿Puede un tour incluir una de las clases magistrales?",
    toursFaqA: "Sí — es la forma recomendada de reservar. Dinos qué experiencia quieres en el centro del día y construimos la ruta alrededor de su horario.",
    allLead: "De tradiciones centenarias a la cultura que da forma al Japón de hoy. Explora experiencias cuidadosamente seleccionadas — comida, oficio, arte, belleza, deporte y accesos especiales que no encontrarás en un itinerario turístico al uso. Elige por ciudad, por interés o simplemente por lo que suene inolvidable.",
    allAboutH: "Sobre las experiencias de KAMEHAME JAPAN",
    allAbout: "Trabajamos directamente con un número reducido de anfitriones y maestros, y mantenemos cada grupo lo bastante pequeño para sentarte a su lado. Nos envías una fecha, la confirmamos con el lugar y solo entonces pagas — online, en yenes. Los datos del local llegan con tu confirmación.",
    allFaqQ: "¿Cómo elijo?",
    allFaqA: "Cada página de experiencia muestra qué incluye, el precio para tu grupo, cuándo se celebra y cómo funciona la reserva. Si dudas de si encaja en tu viaje, envíanos una consulta con tus fechas y te lo diremos con franqueza.",
    faqGuideQ: "¿Está incluido el guía intérprete?",
    faqGuideA: "Sí. Cada experiencia y tour incluye un guía intérprete privado que te acompaña en todo momento, para que nada de lo que diga el maestro — ni nada de lo que quieras preguntar — se pierda.",
    faqBookQ: "¿Cómo reservo y pago?",
    faqBookA: "Envía una solicitud con tu fecha preferida y el tamaño del grupo. Confirmamos la fecha con el lugar — normalmente en 24 horas — y te enviamos un enlace de pago seguro en yenes (tarjeta o transferencia). La reserva es firme cuando llega el pago, y el punto de encuentro te llega por email.",
    faqCancelQ: "¿Cuál es la política de cancelación?",
    cityStreet: (c) => `Escena urbana de ${c}`,
    toursHeroAlt: "Sendero del bosque de bambú de Arashiyama",
    allHeroAlt: "Anfitriona de la ceremonia del té sirviendo un cuenco",
  },
  ja: {
    cityH1: (c) => `${c}の体験`,
    catH1: (cat, where) => `${where}の${cat}体験`,
    toursH1: "プライベートガイドツアー",
    allH1: "日本の体験",
    toursCrumb: "ガイド付きツアー",
    allCrumb: "体験一覧",
    guidedTours: "ガイド付きツアー",
    allExperiences: "すべての体験",
    privateTag: "貸切", smallGroupTag: "少人数", tourTag: "ツアー",
    cityAboutH: (c) => `${c}の体験について`,
    cityAbout: (c) => `${c}の体験はいずれも、その道の方が実際に仕事をしている場所で行います。団体客向けに設えた舞台ではありません。人数は少なく保ち、英語での案内を誰が担うか(本人・ガイド・通訳)は各ページに記載しています。受け入れ先の日々の営みに配慮し、店名と正確な住所はご予約確定後にお伝えしています。`,
    cityFaqQ: (c) => `${c}のどのあたりで行われますか。`,
    cityFaqA: (c, area) => `各ページにおおよその地域を記載しています(例:「${area}」)。正確な住所は確定メールでお送りします。受け入れ先はいずれも営業中の事業者のため、詳しい場所はご予約が確定した方にのみお伝えしています。`,
    catAboutH: (cat) => `${cat}の体験について`,
    catAbout: "いずれも、説明役ではなく、その道を仕事にしている方が直接もてなします。人数は、一人ひとりに目が届く規模に抑えています。英語での案内を誰が担うか(本人・ガイド・通訳)は各ページに記載し、料金は記載の人数での「¥〜」表示、日本円でのお支払いです。",
    catFaqQ: "経験がなくても参加できますか。",
    catFaqA: "多くの体験は初めての方を前提に組み立てており、当日その方に合わせて進めます。年齢などの条件がある場合は、各ページに記載しています。",
    toursLead: "東京または京都を、専属の全国通訳案内士と一日かけて巡ります。マスタークラスを一日の中心に据えることもでき、その周りの時間割・移動・食事はすべてツアー側で整えます。",
    toursAboutH: "プライベートツアーについて",
    toursAbout: "ツアーは旅行手配の提携先とともに運行します。ガイドは国家資格を持ち、その日はお客様のグループだけのために組み立てます。ルートは当日も調整可能です。マスタークラスと組み合わせれば、一度のご予約で一日が完結します。",
    toursFaqQ: "ツアーにマスタークラスを組み込めますか。",
    toursFaqA: "はい。むしろその形をおすすめしています。一日の中心に据えたい体験をお知らせいただければ、その時間割に合わせてルートを組み立てます。",
    allLead: "何百年も続く伝統から、いまの日本をかたちづくる文化まで。食、工芸、芸術、美容、スポーツ、そして通常は入れない場所へ——一般的な観光行程にはない、厳選した体験をご覧ください。都市から、関心から、あるいは「忘れられなさそう」という直感から選んでください。",
    allAboutH: "KAMEHAME JAPAN の体験について",
    allAbout: "限られた数の受け入れ先と直接お付き合いし、隣に座って過ごせる人数を保っています。ご希望日をお送りいただき、受け入れ先に確認が取れてからお支払い(オンライン・日本円)。会場の詳細は確定後にお送りします。",
    allFaqQ: "どう選べばよいですか。",
    allFaqA: "各体験ページに、含まれるもの、人数ごとの料金、開催日時、予約の流れを載せています。ご旅程に合うか迷われたら、日程を添えてお問い合わせください。率直にお答えします。",
    faqGuideQ: "通訳ガイドは含まれますか。",
    faqGuideA: "はい。すべての体験とツアーに通訳ガイドが同行し、最後までご一緒します。師の言葉も、お客様が尋ねたいことも、取りこぼしません。",
    faqBookQ: "予約と支払いはどうすればよいですか。",
    faqBookA: "ご希望日と人数を添えてリクエストをお送りください。受け入れ先に確認のうえ(通常24時間以内)、日本円の安全な決済リンク(カードまたは銀行振込)をお送りします。ご入金をもって予約確定となり、集合場所のご案内をメールでお送りします。",
    faqCancelQ: "キャンセル規定を教えてください。",
    cityStreet: (c) => `${c}の街並み`,
    toursHeroAlt: "嵐山の竹林の小径",
    allHeroAlt: "茶碗を差し出す茶道の亭主",
  },
  fr: {
    cityH1: (c) => `Expériences à ${c}`,
    catH1: (cat, where) => `${cat} à ${where}`,
    toursH1: "Journées privées avec guide",
    allH1: "Expériences au Japon",
    toursCrumb: "Journées guidées",
    allCrumb: "Expériences",
    guidedTours: "Journées guidées",
    allExperiences: "Toutes les expériences",
    privateTag: "Privé", smallGroupTag: "Petit groupe", tourTag: "Journée",
    cityAboutH: (c) => `À propos de nos expériences à ${c}`,
    cityAbout: (c) => `Chaque expérience à ${c} est menée par ceux qui en font réellement leur métier, dans de vrais lieux de travail — jamais un décor conçu pour les groupes de touristes. Les groupes restent petits, chaque page indique qui vous accompagne en anglais (l'hôte, un guide ou un interprète), et les noms des lieux et adresses exactes sont communiqués une fois votre réservation confirmée, par respect pour le travail quotidien de nos partenaires.`,
    cityFaqQ: (c) => `Où se déroulent les expériences à ${c} ?`,
    cityFaqA: (c, area) => `Chaque fiche indique son secteur général (par exemple « ${area} »). L'adresse exacte suit dans votre e-mail de confirmation — les lieux de nos partenaires sont des commerces en activité, nous ne partageons donc les adresses précises qu'avec les voyageurs confirmés.`,
    catAboutH: (cat) => `À propos des expériences ${cat.toLowerCase()}`,
    catAbout: "Ces expériences sont accueillies par des personnes dont c'est le métier, pas par des présentateurs, et dimensionnées pour qu'elles puissent réellement s'occuper de vous. Chaque page indique qui vous accompagne en anglais — l'hôte, un guide ou un interprète — et les prix sont indiqués « dès ¥ » pour la taille de groupe précisée, réglés en toute sécurité en yens.",
    catFaqQ: "Faut-il de l'expérience pour participer ?",
    catFaqA: "En général, non. La plupart des expériences sont conçues pour les débutants et adaptées à vous le jour même. Toute condition, comme un âge minimum, est indiquée sur la page de l'expérience.",
    toursLead: "Une journée entière à Tokyo ou Kyoto avec un guide privé agréé, planifiée autour de vos centres d'intérêt. N'importe laquelle de nos masterclasses peut être au cœur du parcours — la journée s'occupe de tout le reste : horaires, trajets, tables et histoires entre deux.",
    toursAboutH: "À propos de nos journées privées",
    toursAbout: "Les journées sont exploitées avec notre partenaire agréé. Votre guide est agréé au niveau national, la journée est planifiée pour votre groupe seul, et le parcours s'adapte sur place. Associez une journée à une masterclass pour faire d'une réservation une journée complète.",
    toursFaqQ: "Une journée peut-elle inclure une masterclass ?",
    toursFaqA: "Oui — c'est la façon recommandée de réserver. Dites-nous quelle expérience vous voulez au centre de la journée et le parcours est construit autour de son horaire.",
    allLead: "Des traditions séculaires à la culture qui façonne le Japon d'aujourd'hui. Explorez des expériences soigneusement sélectionnées — cuisine, artisanat, art, beauté, sport et accès privilégiés que vous ne trouverez pas dans un itinéraire touristique classique. Choisissez par ville, par envie, ou simplement ce qui vous semble inoubliable.",
    allAboutH: "À propos des expériences KAMEHAME JAPAN",
    allAbout: "Nous travaillons directement avec un petit nombre d'hôtes et de maîtres, et gardons chaque groupe assez petit pour s'asseoir à leurs côtés. Vous nous envoyez une date, nous la confirmons avec le lieu, et vous ne payez qu'ensuite — en ligne, en yens. Les coordonnées du lieu suivent votre confirmation.",
    allFaqQ: "Comment choisir ?",
    allFaqA: "Chaque page d'expérience indique ce qui est inclus, le prix pour votre groupe, quand elle a lieu et comment fonctionne la réservation. Si vous hésitez, envoyez-nous une demande avec vos dates et nous vous répondrons franchement.",
    faqGuideQ: "Un guide-interprète est-il inclus ?",
    faqGuideA: "Oui. Chaque expérience inclut un guide-interprète privé qui vous accompagne d'un bout à l'autre, pour que rien de ce que dit le maître — ni de ce que vous voulez demander — ne se perde.",
    faqBookQ: "Comment réserver et payer ?",
    faqBookA: "Envoyez une demande avec votre date souhaitée et la taille du groupe. Nous confirmons la date avec le lieu — généralement sous 24 heures — puis vous envoyons un lien de paiement sécurisé en yens (carte ou virement). La réservation est ferme à réception du paiement, et les détails du rendez-vous suivent par e-mail.",
    faqCancelQ: "Quelle est la politique d'annulation ?",
    cityStreet: (c) => `Scène de rue à ${c}`,
    toursHeroAlt: "Allée dans la bambouseraie d'Arashiyama",
    allHeroAlt: "Hôtesse de cérémonie du thé servant un bol",
  },
  "zh-tw": {
    cityH1: (c) => `${c}的體驗`,
    catH1: (cat, where) => `${where}的${cat}體驗`,
    toursH1: "私人導覽一日遊",
    allH1: "日本的體驗",
    toursCrumb: "導覽行程",
    allCrumb: "體驗",
    guidedTours: "導覽行程",
    allExperiences: "所有體驗",
    privateTag: "包場", smallGroupTag: "小團", tourTag: "行程",
    cityAboutH: (c) => `關於我們的${c}體驗`,
    cityAbout: (c) => `每一項${c}體驗都由真正以此為業的人主持，在實際工作的場所進行——絕非為觀光團佈置的舞台。團體人數保持精簡，由誰以英語陪同（主持人本人、導遊或口譯）會標示在各體驗頁面，場地名稱與確切地址於預約確認後告知，以尊重合作夥伴的日常工作。`,
    cityFaqQ: (c) => `體驗在${c}的哪裡進行？`,
    cityFaqA: (c, area) => `每個頁面都標示大致區域（例如「${area}」）。確切地址將隨確認信寄出——合作場地都是營業中的店家，因此只向已確認的旅客提供詳細位置。`,
    catAboutH: (cat) => `關於${cat}體驗`,
    catAbout: "這些體驗由以此為業的人親自接待，而非解說員，人數也控制在他們真的能照顧到每位客人的規模。由誰以英語陪同（主持人本人、導遊或口譯）會標示在各體驗頁面，價格以所示人數的「¥ 起」標示，以日圓安全付款。",
    catFaqQ: "沒有經驗也能參加嗎？",
    catFaqA: "通常不需要。多數體驗為初學者設計，並在當天依您調整。若有年齡下限等條件，會標示在體驗頁面。",
    toursLead: "與私人持證導遊在東京或京都度過完整的一天，依您的興趣規劃。任何一堂大師課都可以是路線的核心——其餘的時間、交通、餐廳與沿途故事都由行程安排。",
    toursAboutH: "關於私人一日遊",
    toursAbout: "行程與我們的持證合作夥伴共同執行。導遊具全國資格，一天只為您的團體規劃，路線可於當日調整。將一日遊與大師課搭配，一次預約即成完整的一天。",
    toursFaqQ: "一日遊可以包含大師課嗎？",
    toursFaqA: "可以——這正是我們推薦的預約方式。告訴我們您想以哪項體驗為一天的核心，路線就會依它的時間安排。",
    allLead: "從數百年的傳統，到形塑今日日本的文化。探索精心挑選的體驗——美食、工藝、藝術、美容、運動與一般觀光行程找不到的特別通道。依城市、依興趣，或單純憑「聽起來會難忘」來選。",
    allAboutH: "關於 KAMEHAME JAPAN 的體驗",
    allAbout: "我們直接與少數幾位接待方與師傅合作，並將每個團體保持在能坐在他們身旁的規模。您先告訴我們日期，我們與場地確認後，您才需要付款——線上、以日圓。場地資訊於確認後寄出。",
    allFaqQ: "該怎麼選？",
    allFaqA: "每個體驗頁面都列出包含內容、您人數的價格、舉辦時間與預約流程。若不確定是否適合您的行程，請附上日期向我們詢問，我們會誠實回答。",
    faqGuideQ: "是否包含口譯導遊？",
    faqGuideA: "是。每項體驗都包含全程陪同的專屬口譯導遊，師傅說的話、您想問的問題，一句都不會漏掉。",
    faqBookQ: "如何預約與付款？",
    faqBookA: "請附上希望日期與人數送出申請。我們與場地確認日期（通常 24 小時內）後，寄給您日圓的安全付款連結（信用卡或銀行轉帳）。收到款項即預約確定，集合資訊將以電子郵件寄出。",
    faqCancelQ: "取消政策是什麼？",
    cityStreet: (c) => `${c}街景`,
    toursHeroAlt: "嵐山竹林小徑",
    allHeroAlt: "遞上茶碗的茶道主人",
  },
};

export function getCollection(slug: string, lang: Lang = "en"): Collection | undefined {
  const S = STR[lang];
  const { cities, categories, experiences, tours } = catalogFor(lang);
  const p = (path: string) => `/${lang}${path}`;

  const cityTitle = (citySlug: string) => cityBySlug(citySlug, lang)?.title ?? citySlug;
  const catBySlug = (c: string) => categories.find((x) => x.slug === c);

  const expItem = (e: Experience): ListingItem => {
    const lp = listPrice(e, lang);
    const isPrivate = /^priv/i.test(e.group) || /貸切|privado|privé|私人|包場/i.test(e.group);
    const agg = aggregateFor(e.slug);
    return {
      kind: "experience", slug: e.slug, live: isLive(e), unit: lp.unit, href: p(`/${e.city}/${e.slug}/`), img: e.thumb ?? e.img, alt: e.alt,
      tags: [catBySlug(e.category)?.tag ?? "", isPrivate ? S.privateTag : S.smallGroupTag].filter(Boolean),
      title: e.title, line: e.tagline,
      meta: `${cityTitle(e.city)} · ${e.duration}`, price: e.consultationOnly ? "" : lp.price, priceNote: e.consultationOnly ? t(lang).detail.consultOnlyShort : lp.note,
      photos: photosOf(e.thumb ?? e.img, [{ img: e.img }, ...(e.gallery ?? [])]), city: e.city, cityLabel: cityTitle(e.city), category: e.category, categoryLabel: catBySlug(e.category)?.title ?? e.category,
      durationLabel: e.duration, minutes: parseMinutes(e.duration), priceYen: e.consultationOnly ? null : parseYen(lp.price), isPrivate, bookingType: e.bookingType === "instant" ? "instant" : "request",
      rating: agg ? { average: agg.average, count: agg.count } : null,
    };
  };
  // The Ofukuro Dinner campaign (published 2026-10-23, English page): a card at
  // the top of the Tokyo, Osaka, food and all-experiences listings.
  const cc = OFUKURO_CAMPAIGN[lang];
  // The campaign card sits at the top of a listing, except under the golf
  // day, which leads every listing it appears in (the best-selling product).
  const withCampaign = (items: ListingItem[]): ListingItem[] =>
    items[0]?.slug === "mt-fuji-golf-day" ? [items[0], campaignItem, ...items.slice(1)] : [campaignItem, ...items];
  const campaignItem: ListingItem = {
    kind: "experience", slug: "ofukuro-dinner", live: true, unit: "group", href: OFUKURO_FOUNDING.path,
    img: "/images/ofukuro-hero-table.webp", alt: cc.alt, tags: [cc.tag, S.privateTag],
    title: cc.title, line: cc.line, meta: cc.meta,
    price: yenOf(ofukuroFoundingRows[1].founding), priceNote: cc.priceNote,
    photos: ["/images/ofukuro-hero-table.webp"], city: "tokyo", cityLabel: cc.meta, category: "food", categoryLabel: cc.tag,
    durationLabel: "", minutes: 120, priceYen: parseYen(yenOf(ofukuroFoundingRows[1].founding)), isPrivate: true, bookingType: "request", rating: null,
  };
  const tourItem = (tr: Tour): ListingItem => ({
    kind: "tour", slug: tr.slug, live: false, unit: "group", href: p(`/tours/${tr.slug}/`), img: tr.img, alt: tr.alt,
    tags: [S.tourTag, S.privateTag],
    title: tr.title, line: tr.tagline,
    meta: `${cityTitle(tr.city)} · ${tr.duration}`, price: tr.price,
    photos: [tr.img], city: tr.city, cityLabel: cityTitle(tr.city), category: "tours", categoryLabel: S.tourTag, durationLabel: tr.duration, minutes: parseMinutes(tr.duration), priceYen: parseYen(tr.price), isPrivate: true, bookingType: tr.bookingType === "instant" ? "instant" : "request", rating: null,
  });

  const FAQ_GUIDE: Faq = { q: S.faqGuideQ, a: BOOKING_GUIDANCE[lang].language };
  const FAQ_BOOK: Faq = { q: S.faqBookQ, a: S.faqBookA };
  const FAQ_CANCEL: Faq = { q: S.faqCancelQ, a: BOOKING_GUIDANCE[lang].cancellation };

  const city = cities.find((c) => c.slug === slug);
  if (city) {
    const exps = experiences.filter((e) => e.city === city.slug);
    const cityTours = tours.filter((tr) => tr.city === city.slug);
    const catLinks = [...new Set(exps.map((e) => e.category))]
      .map((c) => catBySlug(c)!)
      .map((c) => ({ label: c.title, href: p(`/${c.slug}/`) }));
    const other = cities.find((c) => c.slug !== city.slug);
    return {
      slug, crumb: city.title, h1: S.cityH1(city.title),
      heroImg: city.img, heroAlt: S.cityStreet(city.title), lead: city.lead,
      items: (city.slug === "tokyo" || city.slug === "osaka" ? withCampaign : (x: ListingItem[]) => x)([...exps.map(expItem), ...cityTours.map(tourItem)]),
      refine: catLinks,
      about: { heading: S.cityAboutH(city.title), body: S.cityAbout(city.title) },
      faq: [{ q: S.cityFaqQ(city.title), a: S.cityFaqA(city.title, exps[0]?.area ?? "") }, FAQ_GUIDE, FAQ_CANCEL],
      explore: [
        ...(other ? [{ label: other.title, href: p(`/${other.slug}/`) }] : []),
        ...catLinks.slice(0, 3),
        ...(TOURS_PUBLISHED ? [{ label: S.guidedTours, href: p("/tours/") }] : []),
      ],
    };
  }

  const cat = catBySlug(slug);
  if (cat) {
    const exps = experiences.filter((e) => e.category === cat.slug);
    const cityLinks = [...new Set(exps.map((e) => e.city))].map((c) => ({ label: cityTitle(c), href: p(`/${c}/`) }));
    const others = categories.filter((c) => c.slug !== cat.slug).slice(0, 3)
      .map((c) => ({ label: c.title, href: p(`/${c.slug}/`) }));
    // "Tokyo, Osaka & Kyoto": commas between, the language's "and" before the last.
    const names = cityLinks.map((c) => c.label);
    const and = { en: " & ",
  ko: " & ", es: " y ", fr: " et ", ja: "・", "zh-tw": "與" }[lang];
    const comma = lang === "ja" ? "・" : lang === "zh-tw" ? "、" : ", ";
    const where = names.length > 1 ? names.slice(0, -1).join(comma) + and + names[names.length - 1] : names[0] ?? "";
    return {
      slug, crumb: cat.title, h1: S.catH1(cat.title, where),
      heroImg: cat.img, heroAlt: cat.title, lead: cat.lead,
      items: exps.map(expItem),
      refine: cityLinks,
      about: { heading: S.catAboutH(cat.title), body: S.catAbout },
      faq: [{ q: S.catFaqQ, a: S.catFaqA }, FAQ_GUIDE, FAQ_BOOK],
      explore: [...cityLinks, ...others, ...(TOURS_PUBLISHED ? [{ label: S.guidedTours, href: p("/tours/") }] : [])],
    };
  }

  // A theme (home-page tile): every published experience in its categories,
  // with the categories as the refine chips.
  const theme = themeBySlug(slug);
  if (theme) {
    const cats = themeCategories(theme, categories);
    if (cats.length === 0) return undefined;
    const catSlugs = new Set(cats.map((c) => c.slug));
    const exps = experiences.filter((e) => catSlugs.has(e.category));
    const copy = theme.copy[lang];
    const catLinks = cats.map((c) => ({ label: c.title, href: p(`/${c.slug}/`) }));
    const cityLinks = [...new Set(exps.map((e) => e.city))].map((c) => ({ label: cityTitle(c), href: p(`/${c}/`) }));
    const otherThemes = THEMES.filter((th) => th.slug !== slug && themeCategories(th, categories).length > 0)
      .map((th) => ({ label: th.copy[lang].title, href: p(`/${th.slug}/`) }));
    return {
      slug, crumb: copy.title, h1: copy.h1,
      heroImg: copy.heroImg ?? theme.img, heroAlt: copy.heroAlt, lead: copy.lead,
      items: (theme.slug === "food" ? withCampaign : (x: ListingItem[]) => x)(exps.map(expItem)),
      refine: [...catLinks, ...cityLinks],
      about: { heading: S.catAboutH(copy.title), body: S.catAbout },
      faq: [{ q: S.catFaqQ, a: S.catFaqA }, FAQ_GUIDE, FAQ_BOOK],
      explore: [...otherThemes, { label: S.allExperiences, href: p("/experiences/") }],
    };
  }

  if (slug === "tours" && TOURS_PUBLISHED) {
    return {
      slug, crumb: S.toursCrumb, h1: S.toursH1,
      heroImg: "/images/cat-tours.jpg", heroAlt: S.toursHeroAlt,
      lead: S.toursLead,
      items: [...tours.map(tourItem), ...experiences.slice(0, 3).map(expItem)],
      refine: cities.map((c) => ({ label: c.title, href: p(`/${c.slug}/`) })),
      about: { heading: S.toursAboutH, body: S.toursAbout },
      faq: [{ q: S.toursFaqQ, a: S.toursFaqA }, FAQ_GUIDE, FAQ_CANCEL],
      explore: [
        ...cities.map((c) => ({ label: c.title, href: p(`/${c.slug}/`) })),
        { label: S.allExperiences, href: p("/experiences/") },
      ],
    };
  }

  if (slug === "experiences") {
    return {
      slug, crumb: S.allCrumb, h1: S.allH1,
      heroImg: "/images/craft-hands.jpg", heroAlt: S.allHeroAlt,
      lead: S.allLead,
      items: withCampaign([...experiences.map(expItem), ...tours.map(tourItem)]),
      refine: [
        ...cities.map((c) => ({ label: c.title, href: p(`/${c.slug}/`) })),
        ...categories.map((c) => ({ label: c.title, href: p(`/${c.slug}/`) })),
      ],
      about: { heading: S.allAboutH, body: S.allAbout },
      faq: [{ q: S.allFaqQ, a: S.allFaqA }, FAQ_GUIDE, FAQ_CANCEL],
      explore: [
        ...cities.map((c) => ({ label: c.title, href: p(`/${c.slug}/`) })),
        ...(TOURS_PUBLISHED ? [{ label: S.guidedTours, href: p("/tours/") }] : []),
      ],
    };
  }

  return undefined;
}

// Only cities and categories with something to list get a page; the catalog
// already drops the rest while placeholders are unpublished (lib/catalog.ts).
const { cities: listedCities, categories: listedCategories } = catalogFor("en");
export const collectionSlugs = [
  ...listedCities.map((c) => c.slug),
  ...listedCategories.map((c) => c.slug),
  ...THEMES.filter((th) => themeCategories(th, listedCategories).length > 0).map((th) => th.slug),
  ...(TOURS_PUBLISHED ? ["tours"] : []),
  "experiences",
];
