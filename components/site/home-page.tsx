import { GuideStrip, listedGuides } from "./guide-links";
import { guideKinds } from "@/lib/guide-paths";
import {applyListing,bySlug,cards,publications} from "@/lib/venue-publications"
import Link from "next/link";
import { ArrowDownRight, ArrowRight, CalendarDays, Clock3, Flame, MapPin, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site/site-header";
import { ListingCard } from "@/components/site/listing-card";
import { getCollection } from "@/lib/collections";
import { SiteFooter } from "@/components/site/site-footer";
import { articleDate, latestArticles } from "@/lib/articles";
import { PRIVATE_GOLF_EXPERIENCE, verifiedGolfAggregate, verifiedPrivateGolfReviews, withPrivateGolfRating } from "@/lib/site-golf-reviews-context";
import { featuredReviews, type Aggregate } from "@/lib/reviews";
import { RatingSummary, Stars } from "@/components/site/reviews";
import { themeIsLive } from "@/lib/themes";
import { catalogFor, isLive, TOURS_PUBLISHED, type Experience } from "@/lib/catalog";
import { listPrice, pricingFor, yen } from "@/lib/pricing";
import { OFUKURO_CAMPAIGN, OFUKURO_FOUNDING, ofukuroFoundingRows, yenOf } from "@/lib/ofukuro-dinner";
import { SupportCard } from "@/components/site/support-card";
import { SUPPORT_SERVICES, supportCopy } from "@/lib/support";
import { Fx } from "@/components/site/money";
import { t, type Lang } from "@/lib/i18n";
import type { PopularItem } from "@/lib/popular";
import { responsive, responsiveUrl } from "@/lib/responsive-image";

/** The shared-bus golf tours as a "Popular right now" card (app/[lang]/golf-bus/; ranked apart from the course booking service). */
const BUS_CARD: Record<Lang, { title: string; meta: string; alt: string }> = {
  en: { title: "Shared Bus Golf Tours from Tokyo", meta: "18 holes, round-trip bus", alt: "The blue shared bus that takes golfers from Tokyo to the course" },
  ko: { title: "도쿄 출발 골프 버스 투어", meta: "18홀, 왕복 버스 포함", alt: "도쿄에서 골프장까지 운행하는 파란색 셔틀버스" },
  ja: { title: "東京発・乗合バスゴルフツアー", meta: "18ホール・往復バス", alt: "東京からゴルフ場へ向かう青い乗合バス" },
  es: { title: "Golf en autobús compartido desde Tokio", meta: "18 hoyos, autobús de ida y vuelta", alt: "El autobús azul compartido que lleva a los golfistas de Tokio al campo" },
  fr: { title: "Golf en bus partagé au départ de Tokyo", meta: "18 trous, bus aller-retour", alt: "Le bus bleu partagé qui emmène les golfeurs de Tokyo au parcours" },
  "zh-tw": { title: "東京出發・高爾夫共乘巴士一日遊", meta: "18洞・來回巴士", alt: "從東京載球友前往球場的藍色共乘巴士" },
};

/** The manga sound effect on each city card and the place its photo shows. */
const CITY_SFX: Record<string, { text: string; quiet?: boolean }> = { tokyo: { text: "ドドンッ" }, kyoto: { text: "しん…", quiet: true }, osaka: { text: "ワイワイ" }, nagoya: { text: "ドン" }, okinawa: { text: "ざざーん", quiet: true }, kanazawa: { text: "しとしと", quiet: true }, himeji: { text: "どーん" }, matsuyama: { text: "ほかほか", quiet: true }, yakushima: { text: "ざわ…", quiet: true }, hiroshima: { text: "ゆらり", quiet: true }, hakuba: { text: "しんしん", quiet: true }, shiga: { text: "コトン", quiet: true }, niigata: { text: "カンッ" }, tokushima: { text: "つるつる", quiet: true }, yamaguchi: { text: "ちゃぷん", quiet: true }, saijo: { text: "すいすい", quiet: true } };
const CITY_PLACE: Record<string, string> = { tokyo: "Sensō-ji · Asakusa", kyoto: "Yasaka-dōri · Higashiyama", osaka: "Dōtonbori · Namba", nagoya: "Nagoya Castle · Naka-ku", okinawa: "Cape Manzamo · Onna", kanazawa: "Higashi Chaya · Kanazawa", himeji: "Himeji Castle · Himeji", matsuyama: "Dōgo Onsen · Matsuyama", yakushima: "Shiratani Unsuikyō · Yakushima", hiroshima: "Itsukushima torii · Miyajima", hakuba: "Northern Alps · Hakuba", shiga: "Shigaraki · Koka", niigata: "The forge · Sanjo", tokushima: "Handa valley · Tsurugi", yamaguchi: "Tonomi coast · Hofu", saijo: "Ishizuchi foothills · Saijo" };
const CITY_PLACE_KO: Record<string, string> = { tokyo: "센소지 · 아사쿠사", kyoto: "야사카도리 · 히가시야마", osaka: "도톤보리 · 난바", nagoya: "나고야성 · 나카구", okinawa: "만자모 · 온나", kanazawa: "히가시차야 거리 · 가나자와", himeji: "히메지성 · 히메지", matsuyama: "도고 온천 · 마쓰야마", yakushima: "시라타니 운스이쿄 · 야쿠시마", hiroshima: "이쓰쿠시마 신사 도리이 · 미야지마", hakuba: "북알프스 · 하쿠바", shiga: "시가라키 · 고카", niigata: "대장간 · 산조", tokushima: "한다 계곡 · 쓰루기", yamaguchi: "도노미 해안 · 호후", saijo: "이시즈치 산기슭 · 사이조" };

const COPY = {
  en: {
    heroEyebrow: "Curated experiences in Japan",
    themesH: "Find your Japan.",
    themes: [
      { t: "Food & Drink", s: "Ramen / Sushi / Sake", img: "/images/ramen-noodle-machine.jpg", mark: "食", href: "food" },
      { t: "Arts & Crafts", s: "Calligraphy / Craftsmanship", img: "/images/kanji-works-table.jpg", mark: "書", href: "arts-crafts" },
      { t: "Tradition & Culture", s: "Geiko / Tea Ceremony / Kimono", img: "/images/geiko-dance.webp", mark: "芸", href: "tradition" },
      { t: "Wellness & Beauty", s: "Herbal bath / Nail art", img: "/images/clinic-courtyard.webp", mark: "湯", href: "wellness-beauty" },
      { t: "Sports & Outdoors", s: "Golf / Sumo", img: "/images/cat-sumo.jpg", mark: "武", href: "sports" },
    ], comingSoon: "Coming soon",
    heroTitle: ["Find your","reason to","visit Japan."],
    heroLede: "Whisk matcha in Tokyo, make ramen in Osaka or hike through ancient cedars on Yakushima. Find and book experiences with local hosts across Japan.",
    heroCta: "Explore experiences", heroLink: "Browse by city",
    heroBubble: "Not a demonstration —\nthis seat is yours.", heroSpeaker: "— your host",
    trustEyebrow: "Why KAMEHAME", trustTitle: ["The curated way", "to experience Japan."],
    trust: [
      { h: "Selected, not endless.", p: "We don't list everything. We choose experiences we believe are genuinely worth your time in Japan." },
      { h: "Closer to the real thing.", p: "Meet the people behind the culture, craft, food, art and places you came to Japan for — from working professionals to local specialists." },
      { h: "Easy to book. Easy to understand.", p: "Clear pricing, clear inclusions and clear meeting details. English support is available throughout, with interpreter guides included where the experience calls for one." },
    ],
    trustSeal: "Small groups · Local hosts · Thoughtfully selected",
    craftQuote: "Not a demonstration — this seat is yours.", craftSpeaker: "— your host",
    craftAlt: "Tea ceremony host in kimono placing a tea bowl on tatami before seated guests",
    cityEyebrow: "Choose your city", cityTitle: (n: number) => [`${["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][n] ?? n} cities.`, "Countless stories."],
    cityLead: "Begin with where you'll be, then discover the people and practices that give each place its character.",
    cityTaglines: { tokyo: ["Modern rhythm.", "Enduring craft."], kyoto: ["Quiet rituals.", "Living heritage."], osaka: ["Loud kitchens.", "Open hearts."], nagoya: ["Castle town.", "Working city."], okinawa: ["Island time.", "Another Japan."], kanazawa: ["Gold leaf.", "Garden calm."], himeji: ["The white castle.", "Still standing."], matsuyama: ["Old hot springs.", "Blue and white."], yakushima: ["Ancient cedars.", "Moss and sea."], hiroshima: ["A floating gate.", "Hills and hot springs."], hakuba: ["Deep snow.", "Silent forest."], shiga: ["Ancient kilns.", "Patient hands."], niigata: ["Glowing iron.", "Four centuries of blades."], tokushima: ["Mountain valleys.", "Noodles pulled by hand."], yamaguchi: ["Inland Sea blue.", "Indigo dyed by hand."], saijo: ["Spring water.", "Mountain to sea by bike."] },
    cityAlts: {
      tokyo: "Five-storied pagoda of Senso-ji temple illuminated at night, Asakusa, Tokyo",
      kyoto: "Lantern-lined Yasaka-dori street at dawn with the Yasaka pagoda, Higashiyama, Kyoto",
      osaka: "Dotonbori canal at night with its lanterns, boats and neon signs, Osaka",
      nagoya: "The main keep of Nagoya Castle lit up at night",
      okinawa: "The cliffs of Cape Manzamo above the East China Sea, Okinawa",
      kanazawa: "Wooden teahouses along a lane in the Higashi Chaya district, Kanazawa",
      himeji: "Himeji Castle above cherry blossoms and the red bridge over its moat",
      matsuyama: "The wooden Dogo Onsen Honkan bathhouse lit at night, Matsuyama",
      yakushima: "Moss-covered trees and boulders in Shiratani Unsuikyo, Yakushima",
      hiroshima: "The great torii of Itsukushima Shrine at sunset, Miyajima, Hiroshima",
      hakuba: "Snow-covered peaks of the Northern Alps above a ski slope at Hakuba Iwatake",
      shiga: "Shigaraki ware tanuki figures on a shop shelf in Shigaraki",
      niigata: "Tongs resting in the glowing coals of a blacksmith's forge in Sanjo",
      tokushima: "Houses and fields along a green mountain valley in Tsurugi, Tokushima",
      yamaguchi: "The blue Seto Inland Sea off Tonomi in Hofu, Yamaguchi, with a yellow local train on the shore",
      saijo: "Cyclists on a path through green rice fields in Saijo, Ehime, with the Ishizuchi range behind",
    },
    kicker: ["Explore by interest", (n: number) => `${n} ways into Japan`], catTitle: "Follow your curiosity.",
    catTypes: { incense: "Fragrance & craft", calligraphy: "Brush & ink", golf: "Sport & scenery", kendo: "Way of the sword", ramen: "Food culture", sushi: "Food culture", sumo: "Living tradition", "tea-ceremony": "Mindful ritual", kimono: "Craft & style", geisha: "Performing arts", swordsmith: "Heritage craft", "anime-nail-art": "Pop culture", idol: "Pop culture" } as Record<string, string>,
    toursCard: { title: "Private tours", type: "Made for you" },
    campaignLabel: "Campaign", popEyebrow: "Popular right now", popTitle: ["What guests", "book most."], expEyebrow: "Find your Japan.", expTitle: ["Eat. Make.", "Meet. Play."], expLink: "View all experiences",
    featureEyebrow: "Now booking", featureCta: "See the experience",
    tourEyebrow: "Private guided days", tourTitle: ["Let the experience", "become the journey."],
    tourBody: "Spend a full day with a private licensed guide in Tokyo or Kyoto. We can place any masterclass at the heart of a route shaped around your interests.",
    tourDetails: ["8 hours", "Private group", "Tokyo / Kyoto"], tourCta: "Explore private tours",
    tourAlt: "Vermilion torii gates and a stone lantern along a path at Fushimi Inari shrine",
    reviewEyebrow: "Guest confidence", reviewTitle: ["Book with clarity.", "Remember it for life."],
    reviewBody: "Every guest receives clear inclusions, meeting details, and cancellation terms before payment. After the experience, we invite every guest to review it — only confirmed bookings can, and reviews are published as written.",
    reviewPh: "Guest reviews, from confirmed bookings only", reviewPhSub: "The first reviews appear here as they come in.",
    closingP: "Travelling as a group, or dreaming of something one-of-a-kind?",
    closingTitle: ["We'll shape Japan", "around your story."], closingCta: "Plan a private experience",
  },
  ko: {
    heroEyebrow: "엄선한 일본 현지 체험",
    themesH: "나만의 일본을 발견하세요.",
    themes: [
      { t: "음식과 술", s: "라멘 / 스시 / 사케", img: "/images/ramen-noodle-machine.jpg", mark: "食", href: "food" },
      { t: "예술과 공예", s: "서예 / 장인의 기술", img: "/images/kanji-works-table.jpg", mark: "書", href: "arts-crafts" },
      { t: "전통과 문화", s: "게이코 / 다도 / 기모노", img: "/images/geiko-dance.webp", mark: "芸", href: "tradition" },
      { t: "웰니스와 뷰티", s: "약초 목욕 / 네일 아트", img: "/images/clinic-courtyard.webp", mark: "湯", href: "wellness-beauty" },
      { t: "스포츠와 야외 활동", s: "골프 / 스모", img: "/images/cat-sumo.jpg", mark: "武", href: "sports" },
    ], comingSoon: "공개 예정",
    heroTitle: ["일본으로","떠날 이유를","만나세요."],
    heroLede: "도쿄에서 말차를 직접 만들고, 오사카에서 라멘을 끓이고, 야쿠시마의 삼나무 숲을 걸어 보세요. 일본 각지의 현지 호스트와 함께하는 체험을 예약하세요.",
    heroCta: "체험 둘러보기", heroLink: "도시별로 보기",
    heroBubble: "시범을 지켜보기만 하지 마세요. 이 자리는 여러분의 자리입니다.", heroSpeaker: "— 체험 진행자",
    trustEyebrow: "KAMEHAME을 선택하는 이유", trustTitle: ["엄선한 체험으로", "일본을 만나세요."],
    trust: [
      { h: "좋은 체험을 직접 고릅니다.", p: "일본에서 보내는 소중한 시간을 들일 만하다고 생각하는 체험만 소개합니다." },
      { h: "현장에 한 걸음 더 가까이.", p: "현업 전문가부터 지역을 잘 아는 안내자까지, 여러분이 만나고 싶었던 일본의 문화와 공예, 음식과 예술, 그 장소를 만들어 가는 사람들을 만나세요." },
      { h: "알기 쉽게, 예약은 간편하게.", p: "가격, 포함 사항과 집합 장소를 명확하게 알려 드립니다. 전 과정에서 영어로 도움을 받으실 수 있고, 통역이 필요한 체험에는 통역 가이드가 포함됩니다." },
    ],
    trustSeal: "소규모 인원 · 현지 진행자 · 엄선한 체험",
    craftQuote: "시범을 지켜보기만 하지 마세요. 이 자리는 여러분의 자리입니다.", craftSpeaker: "— 체험 진행자",
    craftAlt: "기모노를 입은 다도 진행자가 손님 앞 다다미 위에 찻사발을 놓는 모습",
    cityEyebrow: "여행지 선택", cityTitle: (n: number) => [`${n}개의 도시,`, "수많은 이야기."],
    cityLead: "머무를 곳을 먼저 고른 뒤 그 지역만의 매력을 만들어 온 사람들과 문화를 찾아보세요.",
    cityTaglines: { tokyo: ["빠르게 움직이는 도시,", "오래 이어진 손기술."], kyoto: ["고요한 의식,", "살아 숨 쉬는 전통."], osaka: ["떠들썩한 주방,", "활짝 열린 마음."], nagoya: ["성곽을 품은 마을,", "오늘도 바쁜 산업 도시."], okinawa: ["섬의 시간으로 만나는", "또 다른 일본."], kanazawa: ["금박의 빛,", "정원의 고요함."], himeji: ["하얀 성은", "지금도 그 자리에."], matsuyama: ["오랜 온천과", "푸른빛과 흰빛의 도자기."], yakushima: ["오래된 삼나무,", "이끼와 바다."], hiroshima: ["물 위에 떠 있는 도리이,", "산과 온천."], hakuba: ["깊이 쌓인 눈.", "고요한 숲."], shiga: ["오래된 가마.", "장인의 손길."], niigata: ["달궈진 쇠.", "400년의 칼날."], tokushima: ["산골짜기.", "손으로 늘인 국수."], yamaguchi: ["세토 내해의 푸른빛.", "손으로 물들인 쪽빛."], saijo: ["솟아나는 샘물.", "산에서 바다까지 자전거로."] },
    cityAlts: {
      tokyo: "도쿄 아사쿠사 센소지의 야간 조명이 켜진 오층탑",
      kyoto: "새벽 교토 히가시야마의 등불이 늘어선 야사카도리와 야사카탑",
      osaka: "등불과 배, 네온사인이 어우러진 오사카 도톤보리 운하의 밤",
      nagoya: "밤에 조명이 켜진 나고야성 천수각",
      okinawa: "오키나와 동중국해가 내려다보이는 만자모 절벽",
      kanazawa: "가나자와 히가시차야 거리 골목에 늘어선 목조 찻집",
      himeji: "벚꽃과 해자를 가로지르는 붉은 다리 너머 히메지성",
      matsuyama: "밤에 불을 밝힌 마쓰야마 도고 온천 본관 목조 건물",
      yakushima: "야쿠시마 시라타니 운스이쿄의 이끼 덮인 나무와 바위",
      hiroshima: "히로시마 미야지마의 해 질 녘 이쓰쿠시마 신사 대형 도리이",
      hakuba: "하쿠바 이와타케 스키장 너머 눈 덮인 북알프스 봉우리",
      shiga: "시가라키 매장 선반에 놓인 도자기 너구리 인형",
      niigata: "산조 대장간의 달궈진 숯불에 놓인 집게",
      tokushima: "도쿠시마 쓰루기의 푸른 산골짜기에 자리한 집과 밭",
      yamaguchi: "야마구치 호후 도노미 앞바다의 푸른 세토 내해와 해안을 달리는 노란 열차",
      saijo: "에히메 사이조의 푸른 논 사이 길에 선 자전거 여행자들과 뒤편의 이시즈치 연봉",
    },
    kicker: ["관심사로 찾기", (n: number) => `${n}가지 일본 체험`], catTitle: "마음이 가는 대로 골라 보세요.",
    catTypes: { incense: "향과 공예", calligraphy: "붓과 먹", golf: "스포츠와 풍경", kendo: "검의 길", ramen: "음식 문화", sushi: "음식 문화", sumo: "살아 있는 전통", "tea-ceremony": "마음을 가다듬는 의식", kimono: "공예와 스타일", geisha: "공연 예술", swordsmith: "전통 공예", "anime-nail-art": "대중문화", idol: "대중문화" } as Record<string, string>,
    toursCard: { title: "프라이빗 투어", type: "나만을 위한 여행" },
    campaignLabel: "이벤트", popEyebrow: "요즘 인기 있는 체험", popTitle: ["여행객들이", "자주 예약하는 체험"], expEyebrow: "나만의 일본을 발견하세요.", expTitle: ["맛보고 만들고,", "만나고 즐기세요."], expLink: "모든 체험 보기",
    featureEyebrow: "예약 접수 중", featureCta: "체험 보기",
    tourEyebrow: "전용 가이드와 함께하는 하루", tourTitle: ["체험이 곧", "여행이 됩니다."],
    tourBody: "도쿄나 교토에서 자격을 갖춘 전담 가이드와 하루를 보내세요. 원하는 수업을 중심으로 관심사에 맞춰 여행 일정을 짜 드립니다.",
    tourDetails: ["8 hours", "개인 그룹", "도쿄 / 교토"], tourCta: "프라이빗 투어 보기",
    tourAlt: "후시미 이나리 신사 참배길의 붉은 도리이와 석등",
    reviewEyebrow: "안심하고 예약하세요", reviewTitle: ["꼼꼼히 확인하고 예약한 여행,", "평생 기억할 추억으로."],
    reviewBody: "결제 전에 포함 사항, 집합 장소와 취소 조건을 안내합니다. 체험이 끝나면 모든 참가자에게 후기를 요청합니다. 예약이 확인된 분만 작성할 수 있으며 내용은 원문 그대로 게시합니다.",
    reviewPh: "예약이 확인된 참가자의 후기", reviewPhSub: "후기가 등록되면 여기에 표시됩니다.",
    closingP: "단체 여행을 준비 중이신가요? 세상에 하나뿐인 체험을 찾으시나요?",
    closingTitle: ["여러분의 이야기에 맞춰", "일본 여행을 설계합니다."], closingCta: "단독 체험 계획하기",
  },
  es: {
    heroEyebrow: "Experiencias seleccionadas en Japón",
    themesH: "Encuentra tu Japón.",
    themes: [
      { t: "Comida y bebida", s: "Ramen / Sushi / Sake", img: "/images/ramen-noodle-machine.jpg", mark: "食", href: "food" },
      { t: "Arte y oficios", s: "Caligrafía / Artesanía", img: "/images/kanji-works-table.jpg", mark: "書", href: "arts-crafts" },
      { t: "Tradición y cultura", s: "Geiko / Ceremonia del té / Kimono", img: "/images/geiko-dance.webp", mark: "芸", href: "tradition" },
      { t: "Bienestar y belleza", s: "Baño de hierbas / Nail art", img: "/images/clinic-courtyard.webp", mark: "湯", href: "wellness-beauty" },
      { t: "Deporte y aire libre", s: "Golf / Sumo", img: "/images/cat-sumo.jpg", mark: "武", href: "sports" },
    ], comingSoon: "Próximamente",
    heroTitle: ["Encuentra tu motivo","para viajar a Japón."],
    heroLede: "Prepara matcha en Tokio, cocina ramen en Osaka o camina entre los cedros de Yakushima. Reserva experiencias con anfitriones locales en todo Japón.",
    heroCta: "Explora las experiencias", heroLink: "Ver por ciudad",
    heroBubble: "Esto no es una demostración —\neste asiento es tuyo.", heroSpeaker: "— tu anfitrión",
    trustEyebrow: "Por qué KAMEHAME", trustTitle: ["La forma seleccionada", "de vivir Japón."],
    trust: [
      { h: "Seleccionado, no infinito.", p: "No lo listamos todo. Elegimos experiencias que de verdad creemos que merecen tu tiempo en Japón." },
      { h: "Más cerca de lo auténtico.", p: "Conoce a las personas detrás de la cultura, el oficio, la comida, el arte y los lugares por los que viniste a Japón — de profesionales en activo a especialistas locales." },
      { h: "Fácil de reservar. Fácil de entender.", p: "Precios claros, inclusiones claras y punto de encuentro claro. Atención en inglés en todo momento, con guía intérprete incluido cuando la experiencia lo requiere." },
    ],
    trustSeal: "Grupos reducidos · Anfitriones locales · Selección cuidada",
    craftQuote: "Esto no es una demostración — este asiento es tuyo.", craftSpeaker: "— tu anfitrión",
    craftAlt: "Anfitriona de la ceremonia del té dejando un cuenco sobre el tatami ante sus invitados",
    cityEyebrow: "Elige tu ciudad", cityTitle: (n: number) => [`${["", "Una", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho", "Nueve", "Diez"][n] ?? n} ciudades.`, "Historias infinitas."],
    cityLead: "Empieza por donde vas a estar, y descubre a las personas y los oficios que dan carácter a cada lugar.",
    cityTaglines: { tokyo: ["Ritmo moderno.", "Oficio eterno."], kyoto: ["Rituales serenos.", "Herencia viva."], osaka: ["Cocinas ruidosas.", "Corazones abiertos."], nagoya: ["Ciudad castillo.", "Ciudad que trabaja."], okinawa: ["Hora isleña.", "Otro Japón."], kanazawa: ["Pan de oro.", "Calma de jardín."], himeji: ["El castillo blanco.", "Sigue en pie."], matsuyama: ["Aguas termales.", "Azul y blanco."], yakushima: ["Cedros milenarios.", "Musgo y mar."], hiroshima: ["Un torii flotante.", "Colinas y termas."], hakuba: ["Nieve profunda.", "Bosque en silencio."], shiga: ["Hornos antiguos.", "Manos pacientes."], niigata: ["Hierro al rojo.", "Cuatro siglos de filo."], tokushima: ["Valles de montaña.", "Fideos estirados a mano."], yamaguchi: ["Azul del mar Interior.", "Índigo teñido a mano."], saijo: ["Agua de manantial.", "Del monte al mar en bici."] },
    cityAlts: {
      tokyo: "Pagoda de cinco pisos del templo Senso-ji iluminada de noche, Asakusa, Tokio",
      kyoto: "Calle Yasaka-dori con farolillos y la pagoda de Yasaka al amanecer, Higashiyama, Kioto",
      osaka: "Canal de Dotonbori de noche con farolillos, barcos y neones, Osaka",
      nagoya: "El torreón del castillo de Nagoya iluminado de noche",
      okinawa: "Los acantilados del cabo Manzamo sobre el mar de la China Oriental, Okinawa",
      kanazawa: "Casas de té de madera en una calle del distrito de Higashi Chaya, Kanazawa",
      himeji: "El castillo de Himeji sobre los cerezos en flor y el puente rojo del foso",
      matsuyama: "La casa de baños de madera Dogo Onsen Honkan iluminada de noche, Matsuyama",
      yakushima: "Árboles y rocas cubiertos de musgo en Shiratani Unsuikyo, Yakushima",
      hiroshima: "El gran torii del santuario de Itsukushima al atardecer, Miyajima, Hiroshima",
      hakuba: "Cumbres nevadas de los Alpes japoneses sobre una pista en Hakuba Iwatake",
      shiga: "Figuras de tanuki de cerámica de Shigaraki en el estante de una tienda",
      niigata: "Tenazas sobre las brasas de una fragua en Sanjo",
      tokushima: "Casas y campos en un verde valle de montaña en Tsurugi, Tokushima",
      yamaguchi: "El azul mar Interior de Seto frente a Tonomi, en Hofu (Yamaguchi), con un tren amarillo junto a la orilla",
      saijo: "Ciclistas en un camino entre arrozales verdes en Saijo (Ehime), con la cordillera de Ishizuchi al fondo",
    },
    kicker: ["Explora por interés", (n: number) => `${n} puertas a Japón`], catTitle: "Sigue tu curiosidad.",
    catTypes: { incense: "Aroma y artesanía", calligraphy: "Pincel y tinta", golf: "Deporte y paisaje", kendo: "La vía de la espada", ramen: "Cultura gastronómica", sushi: "Cultura gastronómica", sumo: "Tradición viva", "tea-ceremony": "Ritual consciente", kimono: "Oficio y estilo", geisha: "Artes escénicas", swordsmith: "Oficio ancestral", "anime-nail-art": "Cultura pop", idol: "Cultura pop" } as Record<string, string>,
    toursCard: { title: "Tours privados", type: "A tu medida" },
    campaignLabel: "Campaña", popEyebrow: "Lo más popular ahora", popTitle: ["Lo que más", "se reserva."], expEyebrow: "Encuentra tu Japón.", expTitle: ["Come. Crea.", "Conoce. Juega."], expLink: "Ver todas las experiencias",
    featureEyebrow: "Reservas abiertas", featureCta: "Ver la experiencia",
    tourEyebrow: "Días privados con guía", tourTitle: ["Deja que la experiencia", "se vuelva el viaje."],
    tourBody: "Pasa un día completo con un guía privado titulado en Tokio o Kioto. Podemos poner cualquier clase magistral en el corazón de una ruta hecha a tu medida.",
    tourDetails: ["8 horas", "Grupo privado", "Tokio / Kioto"], tourCta: "Descubre los tours privados",
    tourAlt: "Torii bermellón y un farol de piedra en un sendero del santuario Fushimi Inari",
    reviewEyebrow: "Confianza del viajero", reviewTitle: ["Reserva con claridad.", "Recuérdalo toda la vida."],
    reviewBody: "Cada viajero recibe antes de pagar qué incluye la experiencia, el punto de encuentro y las condiciones de cancelación. Después, invitamos a cada huésped a valorarla — solo con reserva confirmada, y las opiniones se publican tal cual.",
    reviewPh: "Opiniones de huéspedes, solo con reserva confirmada", reviewPhSub: "Las primeras opiniones aparecerán aquí según lleguen.",
    closingP: "¿Viajáis en grupo, o soñáis con algo único?",
    closingTitle: ["Daremos forma a Japón", "alrededor de tu historia."], closingCta: "Planifica una experiencia privada",
  },
  ja: {
    heroEyebrow: "厳選した日本の体験",
    themesH: "あなたの日本を見つける。",
    themes: [
      { t: "食と酒", s: "ラーメン / 寿司 / 日本酒", img: "/images/ramen-noodle-machine.jpg", mark: "食", href: "food" },
      { t: "アート・工芸", s: "書道 / 職人の技", img: "/images/kanji-works-table.jpg", mark: "書", href: "arts-crafts" },
      { t: "伝統と文化", s: "芸妓・舞妓 / 茶道 / 着物", img: "/images/geiko-dance.webp", mark: "芸", href: "tradition" },
      { t: "ウェルネス・美容", s: "薬草風呂 / ネイルアート", img: "/images/clinic-courtyard.webp", mark: "湯", href: "wellness-beauty" },
      { t: "スポーツ・アウトドア", s: "ゴルフ / 相撲", img: "/images/cat-sumo.jpg", mark: "武", href: "sports" },
    ], comingSoon: "近日公開",
    heroTitle: ["日本を旅する理由が、","ここにある。"],
    heroLede: "東京で抹茶を点てる。大阪でラーメンを作る。屋久島で杉の森を歩く。地元の人に教わる、とっておきの体験を見つけて予約できます。",
    heroCta: "体験を見る", heroLink: "都市から探す",
    heroBubble: "これは実演ではありません。\nこの席は、あなたのものです。", heroSpeaker: "— お迎えする側より",
    trustEyebrow: "KAMEHAME を選ぶ理由", trustTitle: ["厳選という", "日本の楽しみ方。"],
    trust: [
      { h: "数ではなく、厳選。", p: "何でも載せることはしません。日本での時間を使う価値が本当にあると考える体験だけを選んでいます。" },
      { h: "本物に、もっと近く。", p: "あなたが日本に来た理由である文化・技・食・芸術・場所。その担い手——現役の専門職から地元の目利きまで——に会えます。" },
      { h: "予約も理解も、簡単に。", p: "料金、含まれるもの、集合場所を明確に。英語でのサポートは常にあり、通訳ガイドが必要な体験には含まれています。" },
    ],
    trustSeal: "少人数 · 地元のホスト · 厳選",
    craftQuote: "これは実演ではありません。この席は、あなたのものです。", craftSpeaker: "— お迎えする側より",
    craftAlt: "客の前の畳に茶碗を置く茶道の亭主",
    cityEyebrow: "都市を選ぶ", cityTitle: (n: number) => [`${["", "一つ", "二つ", "三つ", "四つ", "五つ", "六つ", "七つ", "八つ", "九つ", "十"][n] ?? n}の都市。`, "尽きない物語。"],
    cityLead: "滞在される街から始めてください。その土地の人と技が見えてきます。",
    cityTaglines: { tokyo: ["今日の速さ。", "変わらぬ手仕事。"], kyoto: ["静かな儀礼。", "生きた継承。"], osaka: ["にぎやかな台所。", "あけっぴろげな人情。"], nagoya: ["城下町。", "ものづくりの街。"], okinawa: ["島の時間。", "もう一つの日本。"], kanazawa: ["金箔。", "庭の静けさ。"], himeji: ["白い城。", "今も立つ。"], matsuyama: ["古い湯。", "青と白。"], yakushima: ["千年の杉。", "苔と海。"], hiroshima: ["海に浮かぶ鳥居。", "山と温泉。"], hakuba: ["深い雪。", "静かな森。"], shiga: ["古の窯。", "急がない手仕事。"], niigata: ["赤く焼けた鉄。", "400年の刃物。"], tokushima: ["山あいの谷。", "手で延ばす麺。"], yamaguchi: ["瀬戸内の青。", "手で染める藍。"], saijo: ["湧き水の町。", "山から海へ自転車で。"] },
    cityAlts: {
      tokyo: "夜間にライトアップされた浅草・浅草寺の五重塔",
      kyoto: "夜明けの東山、八坂通と八坂の塔",
      osaka: "夜の道頓堀。提灯と遊覧船、ネオン看板",
      nagoya: "夜にライトアップされた名古屋城の天守",
      okinawa: "東シナ海に突き出す万座毛の断崖、沖縄",
      kanazawa: "金沢・ひがし茶屋街の木造の茶屋が並ぶ通り",
      himeji: "桜と堀にかかる赤い橋の向こうにそびえる姫路城",
      matsuyama: "夜の明かりに浮かぶ道後温泉本館(松山)",
      yakushima: "苔に覆われた木と岩、白谷雲水峡(屋久島)",
      hiroshima: "夕暮れの厳島神社の大鳥居(宮島・広島)",
      hakuba: "白馬岩岳のゲレンデから望む雪の北アルプス",
      shiga: "信楽の店先に並ぶ信楽焼の狸",
      niigata: "三条の鍛冶場、赤く熾った炭に差したやっとこ",
      tokushima: "徳島・つるぎ町、緑の山あいの谷に並ぶ家々と畑",
      yamaguchi: "山口・防府、富海の青い瀬戸内海と海沿いを走る黄色い電車",
      saijo: "愛媛・西条、青々とした田んぼの中の道に立つサイクリストと石鎚連峰",
    },
    kicker: ["関心から探す", (n: number) => `日本への${n}つの扉`], catTitle: "気になるものから。",
    catTypes: { incense: "香りと手仕事", calligraphy: "筆と墨", golf: "スポーツと景色", kendo: "剣の道", ramen: "食文化", sushi: "食文化", sumo: "生きた伝統", "tea-ceremony": "静かな儀礼", kimono: "技と装い", geisha: "舞と芸", swordsmith: "古来の手仕事", "anime-nail-art": "ポップカルチャー", idol: "ポップカルチャー" } as Record<string, string>,
    toursCard: { title: "プライベートツアー", type: "ご要望に合わせて" },
    campaignLabel: "キャンペーン", popEyebrow: "いま人気の体験", popTitle: ["いちばん選ばれている", "体験。"], expEyebrow: "あなたの日本を見つける。", expTitle: ["食べる。つくる。", "会う。遊ぶ。"], expLink: "すべての体験を見る",
    featureEyebrow: "受付中の体験", featureCta: "体験の詳細を見る",
    tourEyebrow: "ガイドと過ごす一日", tourTitle: ["その体験が、", "旅そのものになる。"],
    tourBody: "東京または京都で、専属の全国通訳案内士と一日を過ごしていただけます。どのマスタークラスでも、一日の中心に据えて組み立てられます。",
    tourDetails: ["8時間", "貸切", "東京 / 京都"], tourCta: "プライベートツアーを見る",
    tourAlt: "伏見稲荷の参道に立つ朱塗りの鳥居と石灯籠",
    reviewEyebrow: "安心してお申し込みいただくために", reviewTitle: ["明快に予約する。", "一生おぼえている。"],
    reviewBody: "含まれるもの、集合場所、キャンセル規定は、お支払いの前にすべてお伝えします。体験後はすべてのお客様に投稿をお願いし、予約確認済みの方の声だけを、手を加えずに掲載します。",
    reviewPh: "ご参加者の声(予約確認済みの方のみ)", reviewPhSub: "届いた順にこちらへ掲載します。",
    closingP: "グループでのご旅行ですか。特別な一日をお考えですか。",
    closingTitle: ["あなたの物語に合わせて", "日本を組み立てます。"], closingCta: "貸切の体験を相談する",
  },
  fr: {
    heroEyebrow: "Expériences sélectionnées au Japon",
    themesH: "Trouvez votre Japon.",
    themes: [
      { t: "Cuisine et boissons", s: "Ramen / Sushi / Saké", img: "/images/ramen-noodle-machine.jpg", mark: "食", href: "food" },
      { t: "Arts et artisanat", s: "Calligraphie / Savoir-faire", img: "/images/kanji-works-table.jpg", mark: "書", href: "arts-crafts" },
      { t: "Tradition et culture", s: "Geiko / Cérémonie du thé / Kimono", img: "/images/geiko-dance.webp", mark: "芸", href: "tradition" },
      { t: "Bien-être et beauté", s: "Bain aux herbes / Nail art", img: "/images/clinic-courtyard.webp", mark: "湯", href: "wellness-beauty" },
      { t: "Sport et plein air", s: "Golf / Sumo", img: "/images/cat-sumo.jpg", mark: "武", href: "sports" },
    ], comingSoon: "Bientôt",
    heroTitle: ["Trouvez votre raison","de partir au Japon."],
    heroLede: "Préparez du matcha à Tokyo, cuisinez des ramen à Osaka ou explorez les forêts de cèdres de Yakushima. Réservez une expérience avec un hôte local.",
    heroCta: "Explorer les expériences", heroLink: "Parcourir par ville",
    heroBubble: "Ce n'est pas une démonstration —\ncette place est la vôtre.", heroSpeaker: "— votre hôte",
    trustEyebrow: "Pourquoi KAMEHAME", trustTitle: ["Le Japon,", "façon sélection."],
    trust: [
      { h: "Sélectionné, pas exhaustif.", p: "Nous ne listons pas tout. Nous choisissons des expériences qui valent vraiment votre temps au Japon." },
      { h: "Au plus près du vrai.", p: "Rencontrez les personnes derrière la culture, l'artisanat, la cuisine, l'art et les lieux qui vous ont fait venir au Japon — professionnels en activité ou spécialistes locaux." },
      { h: "Facile à réserver. Facile à comprendre.", p: "Prix clairs, inclusions claires, rendez-vous clair. Un accompagnement en anglais à chaque étape, avec guide-interprète inclus lorsque l'expérience le demande." },
    ],
    trustSeal: "Petits groupes · Hôtes locaux · Sélection soignée",
    craftQuote: "Ce n'est pas une démonstration — cette place est la vôtre.", craftSpeaker: "— votre hôte",
    craftAlt: "Hôtesse de cérémonie du thé posant un bol sur le tatami devant ses invités",
    cityEyebrow: "Choisissez votre ville", cityTitle: (n: number) => [`${["", "Une", "Deux", "Trois", "Quatre", "Cinq", "Six", "Sept", "Huit", "Neuf", "Dix"][n] ?? n} villes.`, "Des histoires sans fin."],
    cityLead: "Partez de là où vous serez, et découvrez les personnes et les métiers qui donnent son caractère à chaque lieu.",
    cityTaglines: { tokyo: ["Rythme moderne.", "Métier éternel."], kyoto: ["Rituels sereins.", "Héritage vivant."], osaka: ["Cuisines bruyantes.", "Cœurs ouverts."], nagoya: ["Ville-château.", "Ville qui travaille."], okinawa: ["Heure insulaire.", "Un autre Japon."], kanazawa: ["Feuille d'or.", "Calme des jardins."], himeji: ["Le château blanc.", "Toujours debout."], matsuyama: ["Vieilles sources.", "Bleu et blanc."], yakushima: ["Cèdres millénaires.", "Mousse et mer."], hiroshima: ["Un torii flottant.", "Collines et sources."], hakuba: ["Neige profonde.", "Forêt silencieuse."], shiga: ["Fours anciens.", "Mains patientes."], niigata: ["Fer rougi.", "Quatre siècles de lames."], tokushima: ["Vallées de montagne.", "Nouilles étirées à la main."], yamaguchi: ["Bleu de la mer intérieure.", "Indigo teint à la main."], saijo: ["Eau de source.", "De la montagne à la mer à vélo."] },
    cityAlts: {
      tokyo: "Pagode à cinq étages du temple Senso-ji illuminée la nuit, Asakusa, Tokyo",
      kyoto: "Rue Yasaka-dori bordée de lanternes avec la pagode de Yasaka à l'aube, Higashiyama, Kyoto",
      osaka: "Canal de Dotonbori la nuit avec ses lanternes, ses bateaux et ses néons, Osaka",
      nagoya: "Le donjon du château de Nagoya illuminé la nuit",
      okinawa: "Les falaises du cap Manzamo au-dessus de la mer de Chine orientale, Okinawa",
      kanazawa: "Maisons de thé en bois le long d'une ruelle du quartier Higashi Chaya, Kanazawa",
      himeji: "Le château de Himeji au-dessus des cerisiers en fleurs et du pont rouge des douves",
      matsuyama: "Le bain public en bois Dōgo Onsen Honkan illuminé la nuit, Matsuyama",
      yakushima: "Arbres et rochers couverts de mousse à Shiratani Unsuikyō, Yakushima",
      hiroshima: "Le grand torii du sanctuaire d'Itsukushima au coucher du soleil, Miyajima, Hiroshima",
      hakuba: "Sommets enneigés des Alpes japonaises au-dessus d'une piste à Hakuba Iwatake",
      shiga: "Figurines de tanuki en céramique de Shigaraki sur l'étagère d'une boutique",
      niigata: "Des pinces posées sur les braises d'une forge à Sanjo",
      tokushima: "Maisons et champs dans une verte vallée de montagne à Tsurugi, Tokushima",
      yamaguchi: "Le bleu de la mer intérieure de Seto au large de Tonomi, à Hofu (Yamaguchi), et un train jaune sur le rivage",
      saijo: "Des cyclistes sur un chemin entre des rizières vertes à Saijo (Ehime), la chaîne de l'Ishizuchi en arrière-plan",
    },
    kicker: ["Explorer par envie", (n: number) => `${n} portes sur le Japon`], catTitle: "Suivez votre curiosité.",
    catTypes: { incense: "Parfum et artisanat", calligraphy: "Pinceau et encre", golf: "Sport et paysage", kendo: "La voie du sabre", ramen: "Culture gastronomique", sushi: "Culture gastronomique", sumo: "Tradition vivante", "tea-ceremony": "Rituel attentif", kimono: "Métier et style", geisha: "Arts de la scène", swordsmith: "Métier ancestral", "anime-nail-art": "Pop culture", idol: "Pop culture" } as Record<string, string>,
    toursCard: { title: "Journées privées", type: "Sur mesure" },
    campaignLabel: "Campagne", popEyebrow: "Les plus demandées", popTitle: ["Ce que nos hôtes", "réservent le plus."], expEyebrow: "Trouvez votre Japon.", expTitle: ["Goûter. Créer.", "Rencontrer. Jouer."], expLink: "Voir toutes les expériences",
    featureEyebrow: "Réservations ouvertes", featureCta: "Voir l'expérience",
    tourEyebrow: "Journées privées avec guide", tourTitle: ["Laissez l'expérience", "devenir le voyage."],
    tourBody: "Passez une journée entière avec un guide privé agréé à Tokyo ou Kyoto. N'importe quelle masterclass peut être au cœur d'un parcours fait pour vous.",
    tourDetails: ["8 heures", "Groupe privé", "Tokyo / Kyoto"], tourCta: "Découvrir les journées privées",
    tourAlt: "Torii vermillon et lanterne de pierre sur une allée du sanctuaire Fushimi Inari",
    reviewEyebrow: "Confiance du voyageur", reviewTitle: ["Réservez en clarté.", "Souvenez-vous-en toute une vie."],
    reviewBody: "Chaque voyageur reçoit avant de payer ce que comprend l'expérience, le point de rendez-vous et les conditions d'annulation. Ensuite, chaque convive est invité à donner son avis — réservation confirmée uniquement, publié tel quel.",
    reviewPh: "Avis des convives, réservations confirmées uniquement", reviewPhSub: "Les premiers avis apparaîtront ici au fur et à mesure.",
    closingP: "Vous voyagez en groupe, ou vous rêvez de quelque chose d'unique ?",
    closingTitle: ["Nous façonnerons le Japon", "autour de votre histoire."], closingCta: "Planifier une expérience privée",
  },
  "zh-tw": {
    heroEyebrow: "精選的日本體驗",
    themesH: "找到你的日本。",
    themes: [
      { t: "美食與酒", s: "拉麵 / 壽司 / 日本酒", img: "/images/ramen-noodle-machine.jpg", mark: "食", href: "food" },
      { t: "藝術與工藝", s: "書道 / 職人技藝", img: "/images/kanji-works-table.jpg", mark: "書", href: "arts-crafts" },
      { t: "傳統與文化", s: "藝妓 / 茶道 / 和服", img: "/images/geiko-dance.webp", mark: "芸", href: "tradition" },
      { t: "療癒與美容", s: "藥草浴 / 美甲", img: "/images/clinic-courtyard.webp", mark: "湯", href: "wellness-beauty" },
      { t: "運動與戶外", s: "高爾夫 / 相撲", img: "/images/cat-sumo.jpg", mark: "武", href: "sports" },
    ], comingSoon: "即將推出",
    heroTitle: ["找到你出發去","日本的理由。"],
    heroLede: "在東京親手刷一碗抹茶、到大阪學做拉麵，或走進屋久島的杉木林。探索並預訂由日本各地達人帶領的體驗。",
    heroCta: "探索體驗", heroLink: "依城市瀏覽",
    heroBubble: "這不是示範——\n這個位子是您的。", heroSpeaker: "— 您的東道主",
    trustEyebrow: "為什麼選 KAMEHAME", trustTitle: ["精選，", "是體驗日本的方式。"],
    trust: [
      { h: "精選，而非無限。", p: "我們不會什麼都列。只挑選我們真心認為值得您在日本花時間的體驗。" },
      { h: "更貼近真實。", p: "認識文化、工藝、美食、藝術與場所背後的人——從現役專業人士到在地行家——正是您來日本的理由。" },
      { h: "好預約，也好懂。", p: "價格清楚、內容清楚、集合地點清楚。全程提供英語協助，需要口譯導遊的體驗皆已包含。" },
    ],
    trustSeal: "小團 · 在地接待 · 用心挑選",
    craftQuote: "這不是示範——這個位子是您的。", craftSpeaker: "— 您的東道主",
    craftAlt: "茶道主人在客人面前將茶碗放到榻榻米上",
    cityEyebrow: "選擇城市", cityTitle: (n: number) => [`${["", "一", "兩", "三", "四", "五", "六", "七", "八", "九", "十"][n] ?? n}座城市。`, "說不完的故事。"],
    cityLead: "從您將停留的地方開始，認識賦予每個地方性格的人與技藝。",
    cityTaglines: { tokyo: ["現代的節奏。", "不變的手藝。"], kyoto: ["寧靜的儀式。", "活著的傳承。"], osaka: ["熱鬧的廚房。", "敞開的心。"], nagoya: ["城下町。", "造物之城。"], okinawa: ["島嶼時間。", "另一個日本。"], kanazawa: ["金箔。", "庭園的靜。"], himeji: ["白色的城。", "依然矗立。"], matsuyama: ["古老溫泉。", "青與白。"], yakushima: ["千年杉木。", "苔蘚與海。"], hiroshima: ["海上鳥居。", "山與溫泉。"], hakuba: ["深雪。", "寂靜森林。"], shiga: ["古窯。", "不急的手藝。"], niigata: ["燒紅的鐵。", "四百年的刀刃。"], tokushima: ["山間谷地。", "手工拉出的麵。"], yamaguchi: ["瀨戶內的藍。", "親手染出的藍。"], saijo: ["湧泉之城。", "騎車從山到海。"] },
    cityAlts: {
      tokyo: "夜間點燈的淺草寺五重塔，東京淺草",
      kyoto: "黎明時分掛滿燈籠的八坂通與八坂塔，京都東山",
      osaka: "夜晚的道頓堀運河，燈籠、遊船與霓虹招牌，大阪",
      nagoya: "夜間點燈的名古屋城天守",
      okinawa: "沖繩萬座毛的懸崖與東海",
      kanazawa: "金澤東茶屋街巷弄裡的木造茶屋",
      himeji: "櫻花與護城河紅橋之上的姬路城",
      matsuyama: "夜色中亮燈的道後溫泉本館(松山)",
      yakushima: "白谷雲水峽苔蘚覆蓋的樹木與岩石(屋久島)",
      hiroshima: "夕陽下的嚴島神社大鳥居(宮島・廣島)",
      hakuba: "從白馬岩岳雪道眺望積雪的北阿爾卑斯山",
      shiga: "信樂店內架上的信樂燒狸貓",
      niigata: "三條鍛冶場中，置於炭火上的鐵鉗",
      tokushima: "德島劍町翠綠山谷間的房舍與田地",
      yamaguchi: "山口防府富海的湛藍瀨戶內海，與沿岸行駛的黃色電車",
      saijo: "愛媛西條翠綠稻田間小路上的自行車旅人，背景是石鎚連峰",
    },
    kicker: ["依興趣探索", (n: number) => `通往日本的 ${n} 扇門`], catTitle: "跟著好奇心走。",
    catTypes: { incense: "香氣與工藝", calligraphy: "筆與墨", golf: "運動與風景", kendo: "劍之道", ramen: "飲食文化", sushi: "飲食文化", sumo: "活的傳統", "tea-ceremony": "靜心儀式", kimono: "技藝與風格", geisha: "表演藝術", swordsmith: "古老技藝", "anime-nail-art": "流行文化", idol: "流行文化" } as Record<string, string>,
    toursCard: { title: "私人一日遊", type: "量身安排" },
    campaignLabel: "優惠活動", popEyebrow: "目前最受歡迎", popTitle: ["最多旅客", "選擇的體驗。"], expEyebrow: "找到你的日本。", expTitle: ["吃。做。", "見。玩。"], expLink: "查看所有體驗",
    featureEyebrow: "開放預約中", featureCta: "查看體驗",
    tourEyebrow: "與導遊共度的一天", tourTitle: ["讓體驗", "成為旅程本身。"],
    tourBody: "與私人持證導遊在東京或京都度過完整的一天。任何一堂大師課都可以成為專屬路線的核心。",
    tourDetails: ["8 小時", "私人團", "東京／京都"], tourCta: "探索私人一日遊",
    tourAlt: "伏見稻荷大社參道上的朱紅鳥居與石燈籠",
    reviewEyebrow: "旅客的信任", reviewTitle: ["清楚地預約。", "記住一輩子。"],
    reviewBody: "每位旅客在付款前都會收到體驗內容、集合地點與取消條款。體驗後我們邀請每位旅客評價——僅限已確認的預約，評價原文刊登。",
    reviewPh: "旅客評價，僅限已確認的預約", reviewPhSub: "最早的評價將依收到順序顯示於此。",
    closingP: "團體出遊，或想要獨一無二的一天？",
    closingTitle: ["我們依您的故事", "安排日本。"], closingCta: "洽詢私人體驗",
  },
} as const;

/** The home page's one-experience presentation: a full card with the facts a
 *  visitor decides on (where, how long, how many, from what price), used
 *  while the catalog holds a single bookable experience. */
function FeaturedExperience({ exp, lang, cityTitle, mark, eyebrow, cta, reviewAggregate }: {
  exp: Experience; lang: Lang; cityTitle?: string; mark: string; eyebrow: string; cta: string; reviewAggregate?: Aggregate;
}) {
  const T = t(lang);
  const D = T.detail;
  const pricing = pricingFor(exp, lang);
  const first = pricing.rows[0];
  const lp = listPrice(exp, lang);
  // Group-priced products headline the group total; products sold by party size headline the per-person figure.
  const perGroup = pricing.unit === "group" && !lp.note;
  const avail = exp.availability;
  return (
    <Link className="feature-card" href={`/${lang}/${exp.city}/${exp.slug}/`}>
      <div className="feature-art">
        <img src={exp.img} {...responsive(exp.img, "card")} alt={exp.alt} loading="lazy" />
        <span aria-hidden="true">{mark}</span>
        <small>{eyebrow}</small>
      </div>
      <div className="feature-copy">
        <p className="experience-city"><MapPin size={14} /> {cityTitle ?? exp.area} · {exp.langTag ?? T.interpreterIncluded}</p>
        <h3>{exp.title}</h3>
        <RatingSummary experience={exp.slug} lang={lang} size={13} aggregate={reviewAggregate} />
        <p>{exp.tagline}</p>
        <ul className="feature-facts">
          <li><Clock3 size={14} /> {exp.duration}</li>
          <li><Users size={14} /> {exp.group}</li>
          {avail && <li><CalendarDays size={14} /> {avail.daily ? D.availDaily : `${D.availStart} ${avail.startTimes[0]}–${avail.startTimes[avail.startTimes.length - 1]}`}</li>}
        </ul>
        <div className="feature-price">
          {perGroup ? (
            <b><small>{D.priceHeadline(first.party)[0]}</small><Fx>{yen(first.total)}</Fx><small>{D.priceHeadline(first.party)[1]}</small></b>
          ) : (
            <b><small>{T.from} </small><Fx>{lp.price}</Fx><small> {T.perPerson}</small></b>
          )}
          <p>{lp.note ? <><Fx>{lp.note}</Fx> · </> : ""}{exp.includedShort ?? D.priceTotalNote}{exp.taxIncluded && ` · ${D.taxIncluded}`}</p>
        </div>
        <span className="feature-cta">{cta} <ArrowRight size={15} /></span>
      </div>
    </Link>
  );
}

/** popular: the "Popular right now" cards (lib/popular.ts), golfLanding: send the golf category card to the golf landing page,
 *  busFromYen: the lowest open fare for the shared-bus golf card (null when none is published). */
export async function HomePage({ lang, popular = [], golfLanding = false, busFromYen = null }: { lang: Lang; popular?: PopularItem[]; golfLanding?: boolean; busFromYen?: number | null }) {
  const C = COPY[lang];
  const T = t(lang);
  const SP = supportCopy(lang);
  const changes=await publications()
  const { cities, categories, experiences:original } = catalogFor(lang);
  const experiences=original.filter(e=>!bySlug(changes,e.slug)?.paused).map(e=>applyListing(e,bySlug(changes,e.slug)))
  popular=popular.filter(e=>!bySlug(changes,e.slug)?.paused).map(e=>e.kind==="experience"?{...e,experience:applyListing(e.experience,bySlug(changes,e.slug))}:e)

  const p = (path: string) => `/${lang}${path}`;
  // catalogFor() already withholds placeholders; the filter only matters
  // once they are published again and cards must carry "Coming soon".
  const live = experiences.filter(isLive);
  // One bookable experience is presented in full rather than as a grid of
  // one, and the city / interest sections only appear once there is a choice.
  const solo = live.length === 1 ? live[0] : undefined;
  // The selected three avoid repeating the popular cards when there is enough choice.
  const popularSlugs = new Set(popular.map((e) => e.slug));
  const busShown = popular.some((e) => e.kind === "bus");
  const rest = live.filter((e) => !popularSlugs.has(e.slug));
  // The same compact cards as the listing pages (components/site/listing-card.tsx), six of them, skipping the popular row and the campaign card.
  const featuredCards = cards(getCollection("experiences", lang)?.items ?? [],changes,lang,true).filter((i) => i.slug !== "ofukuro-dinner" && !popularSlugs.has(i.slug)).slice(0, 6);
  const golfRating = solo?.slug === PRIVATE_GOLF_EXPERIENCE || featuredCards.some(i => i.slug === PRIVATE_GOLF_EXPERIENCE) ? verifiedGolfAggregate(await verifiedPrivateGolfReviews()) : null;
  const heroHref = p("/experiences/");
  const heroCta = C.heroCta;
  const markFor = (e: Experience) => categories.find((c) => c.slug === e.category)?.mark ?? "";
  const cityTitle = (slug: string) => cities.find((c) => c.slug === slug)?.title;
  const journal = latestArticles(lang, 3);
  // Only reviews of experiences listed on the site (not ones still in preview).
  const quotes = featuredReviews(3, experiences.map((e) => e.slug));

  return (
    <main id="top" lang={lang}>
      {/* The hero photo is a CSS background (app/globals.css .hero), which the browser finds only after the
          stylesheet. Preloading the address each width uses lets it start with the page. */}
      <link rel="preload" as="image" href={responsiveUrl("/images/hero-sushi-counter.jpg", 1080)} media="(max-width: 700px)" fetchPriority="high" />
      <link rel="preload" as="image" href="/images/hero-sushi-counter.jpg" media="(min-width: 701px)" fetchPriority="high" />
      <SiteHeader lang={lang} />

      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-grain" aria-hidden="true" />
        <div className="hero-copy">
          <p className="eyebrow"><span /> {C.heroEyebrow}</p>
          <h1 id="hero-heading">{C.heroTitle.map((part, i) => <span className="hl" key={i}>{part}{i < C.heroTitle.length - 1 ? " " : ""}</span>)}</h1>
          <p className="hero-lede">{C.heroLede}</p>
          <div className="hero-actions">
            <Button asChild size="lg"><Link href={heroHref}>{heroCta} <ArrowDownRight /></Link></Button>
          </div>
        </div>
      </section>

      {popular.length >= 2 && (
        <section className="popular-section" id="popular" aria-labelledby="popular-heading">
          <div className="section-heading horizontal">
            <div><p className="eyebrow"><span /> <Flame size={14} /> {C.popEyebrow}</p><h2 id="popular-heading">{C.popTitle[0]}<br />{C.popTitle[1]}</h2></div>
            <Link className="underlined-link" href={p("/experiences/")}>{C.expLink} <ArrowRight /></Link>
          </div>
          <div className="popular-row" role="list">
            {popular.map((entry, i) => {
              const rank = <span className="popular-rank">No.{i + 1}</span>, loading = i < 2 ? "eager" as const : "lazy" as const;
              // The shared-bus tours: their own card and page, apart from the course booking service.
              if (entry.kind === "bus") return (
                <Link role="listitem" className="popular-card" href={p("/golf-bus/")} key={entry.slug}>
                  <div className="popular-art"><img src="/images/golf-bus/bus-card.webp" {...responsive("/images/golf-bus/bus-card.webp", "fixed")} alt={BUS_CARD[lang].alt} loading={loading} />{rank}</div>
                  <div className="popular-copy">
                    <p className="experience-city"><MapPin size={13} /> {cityTitle("tokyo")} · {BUS_CARD[lang].meta}</p>
                    <h3>{BUS_CARD[lang].title}</h3>
                    {busFromYen !== null && <p className="listing-price"><span>{T.from} <b><Fx>{yen(busFromYen)}</Fx></b> {T.perPerson}</span></p>}
                  </div>
                </Link>
              );
              const item = entry.experience;
              // With the bus card beside it, the booking-service card opens its own page; alone, it opens the landing that offers both.
              const href = item.slug === "mt-fuji-golf-day" && golfLanding && !busShown ? "/golf-tours/" : `/${item.city}/${item.slug}/`;
              return (
                <Link role="listitem" className="popular-card" href={p(href)} key={item.slug}>
                  <div className="popular-art"><img src={item.img} {...responsive(item.img, "fixed")} alt={item.alt} loading={loading} />{rank}</div>
                  <div className="popular-copy">
                    <p className="experience-city"><MapPin size={13} /> {cityTitle(item.city)} · {item.duration}</p>
                    <h3>{item.title}</h3>
                    <p className="listing-price"><span>{T.from} <b><Fx>{listPrice(item, lang).price}</Fx></b> {listPrice(item, lang).unit === "group" ? T.perGroupShort : T.perPerson}</span></p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <GuideStrip kinds={listedGuides(guideKinds,changes)} lang={lang} spot="home"/>

      {/* The Ofukuro Dinner campaign (published 2026-10-23): a small "Campaign" card under the popular row, in every language, to the English page. */}
      <section className="campaign-band" aria-labelledby="campaign-heading">
        <p className="eyebrow campaign-label"><span /> {C.campaignLabel}</p>
        <Link href={OFUKURO_FOUNDING.path} className="campaign-card">
          <div className="campaign-art"><img src="/images/ofukuro-hero-table.webp" {...responsive("/images/ofukuro-hero-table.webp", "thumb")} alt={OFUKURO_CAMPAIGN[lang].alt} loading="lazy" /></div>
          <div className="campaign-copy">
            <span className="campaign-badge">{OFUKURO_CAMPAIGN[lang].badge}</span>
            <h2 id="campaign-heading">{OFUKURO_CAMPAIGN[lang].title}</h2>
            <p className="campaign-price"><b><Fx>{yenOf(ofukuroFoundingRows[1].founding)}</Fx></b> <s>{yenOf(ofukuroFoundingRows[1].regular)}</s> <small>{OFUKURO_CAMPAIGN[lang].priceNote}</small></p>
          </div>
          <span className="campaign-go" aria-hidden="true"><ArrowRight size={18} /></span>
        </Link>
      </section>

      <section className="themes-section" aria-labelledby="themes-heading">
        <h2 id="themes-heading">{C.themesH}</h2>
        <div className="themes-grid">
          {C.themes.map((th) => {
            // A tile is live once one published category sits in its theme (lib/themes.ts).
            const live = "href" in th && themeIsLive(th.href, categories);
            const inner = (
              <>
                <img src={th.img} {...responsive(th.img, "small")} alt="" loading="lazy" />
                <span className="theme-mark" aria-hidden="true">{th.mark}</span>
                <span className="theme-copy"><b>{th.t}</b><small>{th.s}</small></span>
                {!live && <span className="theme-soon">{C.comingSoon}</span>}
              </>
            );
            return live
              ? <Link key={th.t} className="theme-card live" href={p(`/${(th as { href: string }).href}/`)}>{inner}</Link>
              : <div key={th.t} className="theme-card">{inner}</div>;
          })}
        </div>
      </section>

      <section className="trust-strip" id="approach" aria-label="Why choose us">
        <div className="trust-intro">
          <p className="eyebrow dark"><span /> {C.trustEyebrow}</p>
          <h2>{C.trustTitle[0]}<br />{C.trustTitle[1]}</h2>
        </div>
        <div className="trust-grid">
          {C.trust.map((item, i) => (
            <article key={item.h}><span>{String(i + 1).padStart(2, "0")}</span><h3>{item.h}</h3><p>{item.p}</p></article>
          ))}
        </div>
        <div className="trust-seal"><ShieldCheck size={18} /> {C.trustSeal}</div>
        <figure className="craft-band">
          <img src="/images/craft-hands.jpg" {...responsive("/images/craft-hands.jpg", "full")} alt={C.craftAlt} loading="lazy" />
          <figcaption className="bubble tail-right craft-bubble">
            <p>&ldquo;{C.craftQuote}&rdquo;</p>
            <small>{C.craftSpeaker}</small>
          </figcaption>
        </figure>
      </section>

      {cities.length > 1 && (
        <section className="city-section" id="cities">
          <div className="section-heading">
            <p className="eyebrow dark"><span /> {C.cityEyebrow}</p>
            <h2>{C.cityTitle(cities.length)[0]}<br />{C.cityTitle(cities.length)[1]}</h2>
            <p>{C.cityLead}</p>
          </div>
          <div className="city-cards">
            {cities.map((city, i) => {
              const tag = C.cityTaglines[city.slug];
              return (
                <Link className={`city-card ${city.slug}`} href={p(`/${city.slug}/`)} key={city.slug} aria-label={city.title}>
                  <img className="city-photo" src={city.img} {...responsive(city.img, "small")} alt={C.cityAlts[city.slug]} loading="lazy" />
                  <span className="city-index">{String(i + 1).padStart(2, "0")} / {city.jp}</span>
                  <span className={`sfx ${CITY_SFX[city.slug].quiet ? "quiet" : ""}`} aria-hidden="true">{CITY_SFX[city.slug].text}</span>
                  <div>
                    <p>{tag[0]}<br />{tag[1]}</p><h3>{city.title}</h3>
                    <small className="city-place">{(lang === "ko" ? CITY_PLACE_KO : CITY_PLACE)[city.slug]}</small>
                  </div>
                  <span className="circle-arrow"><ArrowDownRight /></span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {categories.length > 1 && (
        <section className="category-section" aria-labelledby="category-heading">
          <div className="section-kicker"><span>{C.kicker[0]}</span><span>{C.kicker[1](categories.length + (TOURS_PUBLISHED ? 1 : 0))}</span></div>
          <h2 id="category-heading">{C.catTitle}</h2>
          <div className="category-grid">
            {categories.map((cat, index) => (
              <Link href={p(cat.slug === "golf" && golfLanding ? "/golf-tours/" : `/${cat.slug}/`)} className="category-card" key={cat.slug}>
                <img className="category-photo" src={cat.img} {...responsive(cat.img, "small")} alt={cat.title} loading="lazy" />
                <span className="category-no">{String(index + 1).padStart(2, "0")}</span>
                <span className="category-mark" aria-hidden="true">{cat.mark}</span>
                <span className="category-label"><b>{cat.title}</b><small>{C.catTypes[cat.slug]}</small></span>
                <ArrowDownRight size={18} />
              </Link>
            ))}
            {TOURS_PUBLISHED && (
              <Link href={p("/tours/")} className="category-card" key="tours">
                <img className="category-photo" src="/images/cat-tours.jpg" {...responsive("/images/cat-tours.jpg", "small")} alt={C.toursCard.title} loading="lazy" />
                <span className="category-no">{String(categories.length + 1).padStart(2, "0")}</span>
                <span className="category-mark" aria-hidden="true">旅</span>
                <span className="category-label"><b>{C.toursCard.title}</b><small>{C.toursCard.type}</small></span>
                <ArrowDownRight size={18} />
              </Link>
            )}
          </div>
        </section>
      )}

      <section className="experiences-section" id="experiences">
        <div className="section-heading horizontal">
          <div><p className="eyebrow dark"><span /> {solo ? C.featureEyebrow : C.expEyebrow}</p><h2>{C.expTitle[0]}<br />{C.expTitle[1]}</h2></div>
          {!solo && <Link className="underlined-link" href={p("/experiences/")}>{C.expLink} <ArrowRight /></Link>}
        </div>
        {solo ? (
          <FeaturedExperience exp={solo} lang={lang} cityTitle={cityTitle(solo.city)} mark={markFor(solo)} eyebrow={C.featureEyebrow} cta={C.featureCta} reviewAggregate={solo.slug === PRIVATE_GOLF_EXPERIENCE ? golfRating ?? undefined : undefined} />
        ) : (
          <div className="lg-items lg-items-grid home-cards">
            {featuredCards.map((item) => <ListingCard key={item.href} item={withPrivateGolfRating(item, golfRating)} lang={lang} />)}
          </div>
        )}
      </section>

      {/* Travel support (2026-11): babysitting at the hotel takes requests; transfers, an interpreter guide and a planner are listed as coming soon. */}
      <section className="support-section" id="support" aria-labelledby="support-heading">
        <div className="section-heading horizontal">
          <div><p className="eyebrow dark"><span /> {SP.eyebrow}</p><h2 id="support-heading">{SP.title[0]}<br />{SP.title[1]}</h2></div>
          <Link className="underlined-link" href={p("/support/")}>{SP.all} <ArrowRight /></Link>
        </div>
        <p className="support-lead">{SP.lead}</p>
        <div className="lg-items lg-items-grid home-cards support-cards">
          {SUPPORT_SERVICES.map((s) => <SupportCard key={s.slug} service={s} lang={lang} />)}
        </div>
      </section>

      {TOURS_PUBLISHED && (
      <section className="tour-section" id="tours">
        <div className="tour-monogram">
          <img src="/images/tour-journey.jpg" {...responsive("/images/tour-journey.jpg", "full")} alt={C.tourAlt} loading="lazy" />
          <span aria-hidden="true">旅</span>
        </div>
        <div className="tour-copy">
          <p className="eyebrow"><span /> {C.tourEyebrow}</p>
          <h2>{C.tourTitle[0]}<br />{C.tourTitle[1]}</h2>
          <p>{C.tourBody}</p>
          <div className="tour-details">{C.tourDetails.map((d) => <span key={d}>{d}</span>)}</div>
          <Button asChild variant="outline"><Link href={p("/tours/")}>{C.tourCta} <ArrowRight /></Link></Button>
        </div>
      </section>
      )}

      {journal.length > 0 && (
        <section className="journal-section">
          <div className="section-heading horizontal">
            <div>
              <p className="eyebrow"><span /> {T.journalHomeEyebrow}</p>
              <h2>{T.journalHomeTitle}</h2>
            </div>
            <Link className="underlined-link" href={p("/journal/")}>{T.journalAll} <ArrowRight /></Link>
          </div>
          <div className="journal-grid home">
            {journal.map((a) => (
              <Link className="journal-card" key={a.slug} href={p(`/journal/${a.slug}/`)}>
                <img src={a.img} {...responsive(a.img, "tile")} alt={a.alt} loading="lazy" />
                <div>
                  <p className="journal-meta">{articleDate(a.date, lang)} · {T.readMinutes(a.minutes)}</p>
                  <h3>{a.copy[lang]!.title}</h3>
                  <p>{a.copy[lang]!.standfirst}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="review-section">
        <p className="eyebrow dark"><span /> {C.reviewEyebrow}</p>
        <div className="review-layout">
          <h2>{C.reviewTitle[0]}<br />{C.reviewTitle[1]}</h2>
          <div className="review-copy">
            <p>{C.reviewBody}</p>
            {quotes.length > 0 ? (
              <div className="home-quotes">
                {quotes.map((r) => (
                  <blockquote key={r.id}>
                    <Stars rating={r.rating} size={13} />
                    <p>{r.body}</p>
                    <footer><b>{r.author}</b> · {r.country} · <span>{r.source === "venue" ? T.reviewVenueGuest : T.reviewVerified}</span></footer>
                  </blockquote>
                ))}
              </div>
            ) : (
              <div className="review-placeholder"><ShieldCheck /><span><b>{C.reviewPh}</b><small>{C.reviewPhSub}</small></span></div>
            )}
          </div>
        </div>
      </section>

      <section className="closing-section" id="contact">
        <p>{C.closingP}</p>
        <h2>{C.closingTitle[0]}<br />{C.closingTitle[1]}</h2>
        <Button asChild size="lg"><Link href={p("/contact/")}>{C.closingCta} <ArrowDownRight /></Link></Button>
      </section>

      <SiteFooter lang={lang} />
    </main>
  );
}
