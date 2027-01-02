import type { Lang } from "./i18n";

export const teaPath = (lang: Lang) => `/${lang}/kyoto-private-tea/`;
export const garden = "kyoto-garden-teahouse-tea-ceremony";
export const privateRoom = "kyoto-higashiyama-private-tea-ceremony";
export const annex = "kyoto-higashiyama-annex-tea-ceremony";
export const shared = "kyoto-higashiyama-shared-tea-ceremony";
export const geiko = "evening-with-geiko";
export const teaOptions = [privateRoom, garden, annex, shared];
export const teaCopy = {
  en: {
    title: "Private tea ceremonies in Kyoto for couples, families and groups",
    intro: "Whisk your own matcha by Yasaka Pagoda or take tea overlooking a garden near Ryoan-ji. Your host explains each step in English. For other languages, tell us what you need and we’ll check interpreter availability and cost.",
    pair: "Two in Higashiyama", eight: "Eight in a garden teahouse", twelve: "Twelve at tables in the annex",
    guide: "Choose by party size", choose: "Compare tea rooms", compare: "Compare experiences",
    lead: "Start with an example below. You can change the number of guests and the date before sending your request.",
    quote: "Request a quote", total: "Standard season, group total", note: "No payment today. We’ll check your date and email a quote. Sending a request does not reserve a place.",
    add: "Please also quote a private tea ceremony in Kyoto. It’s optional and priced separately.",
    more: "Explore tea before dinner", together: "An afternoon with matcha and an evening with a geiko or maiko",
    story: "Inside the experience", see: "Check dates and prices",
    flow: "Tell us your date, group size and any children’s ages. We’ll confirm availability and price before you pay.",
  },
  ja: {
    title: "京都の貸切茶道。おふたりから団体まで",
    intro: "八坂の塔の近くで抹茶を点てるひととき。龍安寺の近くなら庭を望む茶室も選べます。亭主の解説は英語です。ほかの言語をご希望の方には、通訳の空きと費用を確認します。",
    pair: "2名で東山の茶室を貸切", eight: "8名で庭を望む茶室へ", twelve: "12名で別館のテーブル席へ",
    guide: "人数から選ぶ", choose: "京都の茶室を比較する", compare: "体験を比べる",
    lead: "人数に近い例を選んでください。日付と人数は次の画面で変更できます。",
    quote: "見積もりを依頼する", total: "通常期の合計料金", note: "今のお支払いは不要です。空き状況とお見積もりをメールでお送りします。お問い合わせだけで予約は確定しません。",
    add: "京都の貸切茶道も別料金で見積もりを希望します（任意）。",
    more: "夕食前の茶道を検討する", together: "昼は茶室で抹茶を点て、夜は芸妓または舞妓とお座敷で夕食を",
    story: "体験の様子", see: "空き状況と料金を確認",
    flow: "希望日、人数、お子様の年齢をお知らせください。空き状況と料金をご案内してからのお支払いです。",
  },
  es: {
    title: "Ceremonias de té privadas en Kioto para parejas, familias y grupos",
    intro: "Prepara tu propio matcha cerca de la pagoda Yasaka o disfruta de un jardín junto a Ryoan-ji. La ceremonia se explica en inglés. Si prefieres otro idioma, consulta la disponibilidad y el precio de un intérprete.",
    pair: "Dos en Higashiyama", eight: "Ocho en la casa de té con jardín", twelve: "Doce en el anexo con mesas",
    guide: "Elige según tu grupo", choose: "Comparar salas de té", compare: "Comparar experiencias",
    lead: "Elige un ejemplo. Puedes cambiar la fecha y el número de personas antes de enviar la consulta.",
    quote: "Pedir presupuesto", total: "Total del grupo en temporada normal", note: "No pagas ahora. Comprobaremos la disponibilidad y te enviaremos un presupuesto por correo. La consulta no confirma la reserva.",
    add: "También quiero un presupuesto por separado para una ceremonia de té privada en Kioto (opcional).",
    more: "Ver opciones de té antes de cenar", together: "Una tarde de matcha y una cena con una geiko o maiko",
    story: "La experiencia en imágenes", see: "Consultar fechas y precios",
    flow: "Indícanos la fecha, el tamaño del grupo y la edad de los niños. Confirmaremos disponibilidad y precio antes del pago.",
  },
  fr: {
    title: "Cérémonie du thé privée à Kyoto en couple, en famille ou en groupe",
    intro: "Préparez votre matcha près de la pagode Yasaka ou dégustez-le face à un jardin près de Ryoan-ji. Les explications sont en anglais. Pour une autre langue, nous vérifierons la disponibilité et le tarif d’un interprète.",
    pair: "À deux à Higashiyama", eight: "À huit face au jardin", twelve: "À douze à table dans l’annexe",
    guide: "Selon la taille du groupe", choose: "Comparer les salons de thé", compare: "Comparer les expériences",
    lead: "Choisissez un exemple. Vous pourrez modifier la date et le nombre de personnes avant l’envoi.",
    quote: "Demander un devis", total: "Total du groupe en saison normale", note: "Aucun paiement aujourd’hui. Nous vérifierons les disponibilités et enverrons un devis par e-mail. La demande ne vaut pas réservation.",
    add: "Je souhaite aussi un devis séparé pour une cérémonie du thé privée à Kyoto (facultatif).",
    more: "Découvrir le thé avant le dîner", together: "Matcha dans l’après-midi et dîner avec une geiko ou une maiko",
    story: "L’expérience en images", see: "Voir les dates et les tarifs",
    flow: "Précisez la date, le nombre de personnes et l’âge des enfants. Nous vérifierons les disponibilités et le prix avant le paiement.",
  },
  "zh-tw": {
    title: "京都包場茶道，從兩人到家庭與團體",
    intro: "在八坂塔附近親手刷抹茶，或在龍安寺附近的茶室欣賞庭園。主人會用英語逐步解說。若需要其他語言，請告知我們，我們會確認口譯安排和費用。",
    pair: "2 人包場東山茶室", eight: "8 人在庭園茶室品茶", twelve: "12 人在別館入座桌椅席",
    guide: "依人數選擇", choose: "比較京都茶室", compare: "比較體驗",
    lead: "請先選擇接近您人數的範例。送出前可調整日期和人數。",
    quote: "索取報價", total: "一般期間團體總價", note: "現在無需付款。我們會確認空位並以電子郵件提供報價。送出詢問並不代表預訂成立。",
    add: "我也想索取京都包場茶道的獨立報價（選填，另計費用）。",
    more: "看看晚餐前的茶道體驗", together: "午後品抹茶，晚上與藝妓或舞妓共進晚餐",
    story: "體驗實景", see: "查詢日期與費用",
    flow: "請告知日期、人數及兒童年齡。確認空位及報價後再付款。",
  },
  ko: {
    title: "연인과 가족, 단체를 위한 교토 프라이빗 다도",
    intro: "야사카 탑 근처에서 직접 말차를 만들거나 료안지 근처 정원이 보이는 다실에서 차를 즐겨 보세요. 진행 언어는 영어입니다. 다른 언어가 필요하시면 통역 가능 여부와 비용을 확인해 드립니다.",
    pair: "2명은 히가시야마 다실", eight: "8명은 정원이 보이는 다실", twelve: "12명은 별관 테이블석",
    guide: "인원에 따라 선택하기", choose: "교토 다실 비교하기", compare: "체험 비교하기",
    lead: "원하는 인원에 가까운 예시를 선택하세요. 문의 전 날짜와 인원을 변경할 수 있습니다.",
    quote: "견적 요청", total: "일반 시즌 일행 총액", note: "지금은 결제가 필요 없습니다. 예약 가능 여부와 견적을 이메일로 안내해 드립니다. 문의만으로 예약이 확정되지는 않습니다.",
    add: "교토 프라이빗 다도도 별도 견적을 받고 싶습니다 (선택, 별도 요금).",
    more: "저녁 식사 전 다도 알아보기", together: "오후에는 말차를, 저녁에는 게이코 또는 마이코와 식사를",
    story: "체험 현장", see: "일정 및 금액 확인",
    flow: "희망일과 인원, 어린이 나이를 알려 주세요. 예약 가능 여부와 금액을 안내받은 뒤 결제하시면 됩니다.",
  },
};
