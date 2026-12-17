/** Copy for the golf landing page (/golf-tours/: the two options compared) and
 *  the Shared Bus Golf Tours page (/golf-bus/). English is the reference;
 *  Japanese is translated; other languages read the English page.
 *  Facts about the bus tours come from the partner's published guide pages
 *  (meeting points, how a day runs, what the price covers);
 *  the partner is never named to the visitor. */
import type { Lang } from "@/lib/i18n";

export interface BusCopy {
  // Landing: the two ways compared
  landTitle: string; landLede: string; landFeatures: string[]; landCta: string;
  twoWaysH: string; sharedH: string; sharedBody: string; sharedCta: string; customH: string; customBody: string; customCta: string;
  compareH: string; compareLede: string; compareCols: [string, string]; compare: { label: string; shared: string; custom: string }[];
  chooseH: string; chooseShared: string; chooseCustom: string;
  /** The two cards inside the landing hero: custom first, with who each one suits and a price line. "{price}" = lowest bus price. */
  heroCustomTag: string; heroCustomWho: string; heroCustomPrice: string; heroCustomItems: { ok: boolean; text: string }[]; heroBusWho: string; heroBusPrice: string; heroBusItems: { ok: boolean; text: string }[]; heroIncludedH: string; heroOptionalH: string; heroCardsNote: string;
  /** Per-person estimate for a party of four with custom booking (fee + club fees, with and without the private transfer). */
  estimateH: string; estimateLede: string; estimateCols: [string, string]; estimateRows: { label: string; feeOnly: string; withTransfer: string }[]; estimateNote: string;
  // Bus page hero and the tour explained
  heroTitle: string; heroLede: string; features: string[]; heroCta: string;
  aboutH: string; aboutLede: string;
  meetH: string; meetLede: string; meetPoints: { name: string; where: string; access: string }[]; meetNote: string;
  dayH: string; day: { time: string; title: string; body: string }[]; dayNote: string;
  playH: string; play: { title: string; body: string }[];
  costH: string; costLede: string; costIncludedH: string; costIncluded: { item: string; note: string }[]; costExtraH: string; costExtra: { item: string; note: string }[]; costNote: string;
  cancelH: string; cancelLede: string; cancel: string[]; cancelNote: string;
  /** The short strip above the calendar; the full sections sit below the list. */
  glanceH: string; glance: { title: string; body: string }[]; glanceMore: string; detailsH: string;
  // Calendar and list
  toursH: string; toursLede: string; updated: string; unavailable: string; noMatch: string; filterGolfers: string; filterDeparture: string; allDepartures: string;
  calH: string; calAny: string; calLegendOpen: string; calLegendSold: string; calPrev: string; calNext: string; weekdays: string[]; calShowing: string;
  /** "{n}" = number of tours; "|" separates singular and plural. */ calShow: string; calNone: string; calHint: string; /** The floating button back to the calendar. */ fabCalendar: string;
  /** Under each date: "{n}" tours in all, "{open}" with seats; "|" separates singular and plural. */ dayCount: string;
  /** Departure points and via-stops as the feed names them (English keys), in the page language. */ areaNames: Record<string, string>; viaNames: Record<string, string>;
  perPerson: string; includesLine: string; /** "{n}" is replaced by the number; "|" separates the singular and plural forms. */ seatsLeft: string; soldOut: string; enquireBtn: string; noPayment: string;
  howH: string; howBody: string; howAvailability: string;
  stepsH: string; steps: { n: string; title: string; body: string }[];
  includedH: string; included: string[]; notIncludedH: string; notIncluded: string[];
  goodH: string; good: { title: string; body: string }[];
  faqH: string; faq: { q: string; a: string }[];
  formH: string; golfers: string; golfersMax: string; rentalLabel: string; rentalCount: string; rentalCountHint: string;
  partyH: string; partyLede: string; golferN: string; golferName: string; golferLead: string; golferClubs: string; golferHand: string; handRight: string; handLeft: string; golferShoes: string; golferShoeSize: string; shoeSizeHint: string; shoesNote: string; name: string; email: string; phone: string; hotel: string; hotelHint: string; notes: string; notesHint: string; consent: string; send: string; sending: string;
  summaryPerPerson: string; summaryRental: string; summaryShoes: string; summaryTotal: string; taxIncluded: string;
  doneH: string; doneLines: string[]; doneRef: string; doneAgain: string;
  errors: Record<string, string>;
  departure: string; departs: string; lunchIncluded: string; lunchSubsidy: string; lunchNot: string; throughPlay: string; throughPlayShort: string; cartIncluded: string; scheduleH: string; highlightsH: string; notesH: string; back: string; details: string;
  /** The details sheet: confirmed facts, then the partner's text in the page's language when we have it. */
  close: string; sheetDate: string; sheetPlay: string; selfPlay: string; sheetLunch: string; sheetLunchExtra: string; sheetLunchThrough: string; sheetCart: string; cartNot: string; sheetSeats: string; sheetPrice: string; enPending: string;
  departureNotes: Record<"separate_groups" | "sunset" | "west" | "east", string>;
  customLinkH: string; customLinkBtn: string; compareBtn: string;
}

type CancellationCopy = Pick<BusCopy, "cancelH" | "cancelLede" | "cancel" | "cancelNote">;
type BusPageCopy = Omit<BusCopy, keyof CancellationCopy>;

const cancellation: Record<Lang, CancellationCopy & { question: string }> = {
  "en": {
    cancelH: "Cancellation",
    cancelLede: "For new KAMEHAME JAPAN shared bus bookings, fees are based on the total paid for the cancelled tour, including rentals. Dates are in Japan time. Existing bookings keep the terms agreed at purchase.",
    cancel: [
      "7 or more days before departure – free",
      "3–6 days before – 20%",
      "1–2 days before – 50%",
      "On the day or no-show – 100%",
      "Changing the date counts as a cancellation.",
      "Cancellations are accepted by phone only during the operator’s business hours, until 8 pm Japan time.",
    ],
    cancelNote: "Tours run in rain. If the course closes, the tour price is refunded. Bank and card fees on refunds are deducted. If a tour cannot be secured after you pay, you are offered another date or a full refund of that purchase.",
    question: "Can I cancel?",
  },
  "ja": {
    cancelH: "キャンセル",
    cancelLede: "KAMEHAME JAPANの乗合ゴルフバスの新規予約には、対象ツアーのレンタル代を含むお支払総額に以下の料率を適用します。日付は日本時間で計算します。予約済みの方には購入時の条件が適用されます。",
    cancel: [
      "7日前まで　無料",
      "3〜6日前　20%",
      "前日・前々日　50%",
      "当日・不参加　100%",
      "日程変更はキャンセル扱いです。",
      "キャンセルは運行会社の営業時間内に電話でのみ承ります（日本時間20時まで）。",
    ],
    cancelNote: "雨天決行です。ゴルフ場がクローズした場合はツアー代金が返金されます。返金時の銀行・カード手数料は差し引かれます。お支払い後にツアーを確保できなかった場合は、別日程のご案内または全額返金となります。",
    question: "キャンセルはできますか？",
  },
  "es": {
    cancelH: "Cancelación",
    cancelLede: "Para nuevas reservas de golf en autobús compartido con KAMEHAME JAPAN, los gastos se calculan sobre el total pagado por la excursión cancelada, incluidos los alquileres. Se aplica la hora de Japón. Las reservas anteriores conservan las condiciones de compra.",
    cancel: [
      "7 días o más antes de la salida – gratis",
      "De 3 a 6 días antes – 20%",
      "1 o 2 días antes – 50%",
      "El mismo día o si no te presentas – 100%",
      "Cambiar la fecha cuenta como cancelación.",
      "Solo se aceptan cancelaciones por teléfono en horario de atención del operador, hasta las 20 h de Japón.",
    ],
    cancelNote: "La excursión se realiza con lluvia. Si el campo cierra, se devuelve el precio de la excursión, descontando las comisiones bancarias o de tarjeta. Si no conseguimos plaza tras el pago, ofrecemos otra fecha o el reembolso completo.",
    question: "¿Puedo cancelar?",
  },
  "fr": {
    cancelH: "Annulation",
    cancelLede: "Pour les nouvelles réservations de golf en bus partagé avec KAMEHAME JAPAN, les frais sont calculés sur le montant total payé pour la sortie annulée, locations comprises. L’heure du Japon fait foi. Les réservations existantes conservent les conditions d’achat.",
    cancel: [
      "7 jours ou plus avant le départ – sans frais",
      "3 à 6 jours avant – 20 %",
      "1 ou 2 jours avant – 50 %",
      "Le jour même ou en cas d’absence – 100 %",
      "Un changement de date compte comme une annulation.",
      "Les annulations sont acceptées uniquement par téléphone pendant les heures d’ouverture de l’opérateur, jusqu’à 20 h au Japon.",
    ],
    cancelNote: "La sortie est maintenue en cas de pluie. Si le parcours ferme, le prix de la sortie est remboursé, déduction faite des frais bancaires ou de carte. Si nous ne pouvons pas confirmer la place après paiement, nous proposons une autre date ou un remboursement intégral.",
    question: "Puis-je annuler ?",
  },
  "zh-tw": {
    cancelH: "取消規定",
    cancelLede: "透過 KAMEHAME JAPAN 新預訂的高爾夫共乘巴士行程，取消費按該行程實付總額（含租借費）計算。日期以日本時間為準。已預訂的行程沿用購買時的條款。",
    cancel: [
      "出發前 7 天或更早　免費",
      "出發前 3 至 6 天　20%",
      "出發前 1 至 2 天　50%",
      "出發當天或未到場　100%",
      "更改日期視同取消。",
      "僅接受電話取消，請於營運商服務時間內來電，每天至日本時間 20 時。",
    ],
    cancelNote: "雨天照常出發。若球場關閉，將退還行程費用，並扣除銀行或信用卡退款手續費。若付款後無法安排，將提供其他日期或全額退款。",
    question: "可以取消嗎？",
  },
};

const en: BusPageCopy = {
  landTitle: "Golf in Japan, Made Easy.",
  landLede: "Two ways to play a round near Tokyo: join a shared bus tour on a published date, or let us book a course and tee time just for your group.",
  landFeatures: ["18-Hole Golf Experiences", "Solo Golfers Welcome", "English Booking Support", "No Payment to Enquire"],
  landCta: "Compare the two options",
  twoWaysH: "Two ways to play golf in Japan",
  sharedH: "Shared Bus Golf Tours", sharedBody: "Published dates, a shared bus from Tokyo and 18 holes of self-play golf at courses in Chiba, Ibaraki and Tochigi. One all-in price per person. Ideal for solo golfers, pairs and small groups who want a simple, well-priced day out.", sharedCta: "See dates & prices",
  customH: "Custom Golf Booking", customBody: "Your course, your date, your group, including the Mt. Fuji area. We choose the course with you, reserve the tee time in your name, brief you on the club's customs and can introduce a private transfer. Our arrangement fee plus the club's own green fees.", customCta: "Plan a custom round",
  compareH: "Which one is for you?",
  compareLede: "Same 18 holes. Different way to get there, to set the date, and to pay.",
  compareCols: ["Shared Bus Tour", "Custom Booking"],
  compare: [
    { label: "Best for", shared: "Solo, pairs, groups up to 8", custom: "Groups, families, a specific course" },
    { label: "Dates", shared: "Published dates, ~3 months ahead", custom: "Any day with a tee time" },
    { label: "Getting there", shared: "Shared bus from Shinjuku / Oimachi", custom: "Train, car, or private transfer" },
    { label: "Courses", shared: "Chiba, Ibaraki, Tochigi", custom: "Your choice, incl. Mt. Fuji" },
    { label: "Price", shared: "¥28,000–¥38,000 /person, all-in", custom: "Booking fee: ¥15,000 solo or ¥7,500 each for four. Pay green fees and cart fees at the club." },
    { label: "On the day", shared: "Self-play, paired with other golfers", custom: "Solo players may be paired with others, depending on the course." },
    { label: "Booking", shared: "Free enquiry → partner emails purchase details", custom: "Agree on your needs → pay the booking fee → review our proposal → approve before we book" },
  ],
  chooseH: "Not sure which to choose?",
  chooseShared: "Travelling light, happy to share a bus and a group? Bus tour.",
  chooseCustom: "A course or date in mind, or playing as your own group? Custom booking.",
  heroCustomTag: "Who this suits", heroCustomWho: "3+ golfers or anyone arranging their own transport", heroCustomPrice: "About ¥24,500 /person (4 golfers)",
  heroCustomItems: [{ ok: true, text: "Our arrangement fee" }, { ok: true, text: "Green fee & cart (paid at the club)" }, { ok: false, text: "Private transfer to Mt. Fuji: approx. ¥100,000–¥120,000 per vehicle, round trip" }, { ok: false, text: "Lunch at the clubhouse" }, { ok: false, text: "Rental clubs" }],
  heroBusWho: "1–2 golfers · solo welcome · fixed dates from Tokyo", heroBusPrice: "From {price} /person",
  heroBusItems: [{ ok: true, text: "Booking fee" }, { ok: true, text: "Green fee & cart" }, { ok: true, text: "Round-trip bus from Tokyo" }, { ok: true, text: "Tax" }, { ok: false, text: "Lunch at the clubhouse" }, { ok: false, text: "Rental clubs (+¥5,500) and shoes (+¥2,200) /person" }],
  heroIncludedH: "Included", heroOptionalH: "Optional, extra",
  heroCardsNote: "Both: 18 holes on a well-kept Japanese course, English support, nothing to pay to enquire.",
  estimateH: "What custom booking costs, for four golfers",
  estimateLede: "Per person, tax included, with typical club fees.",
  estimateCols: ["Arrangement fee only", "With private transfer"],
  estimateRows: [
    { label: "Our fee", feeOnly: "¥7,500", withTransfer: "¥7,500" },
    { label: "Green fee & cart (Tokyo area)", feeOnly: "~¥17,000", withTransfer: "~¥17,000" },
    { label: "Private transfer, hotel ↔ course", feeOnly: "—", withTransfer: "~¥22,500" },
    { label: "Total, Tokyo area", feeOnly: "~¥24,500", withTransfer: "~¥47,000" },
    { label: "Total, Mt. Fuji area", feeOnly: "~¥30,500", withTransfer: "~¥53,000" },
  ],
  estimateNote: "Green fees vary by course and day. Lunch and rental clubs are extra. Fewer golfers means more per person.",

  heroTitle: "Shared Bus Golf Tours from Tokyo",
  heroLede: "A bus from Shinjuku or Oimachi, 18 holes of self-play golf at a country club in the Kanto hills, and a seat back to Tokyo the same evening. One price per person, tax included.",
  features: ["Round-trip Bus from Tokyo", "Solo Golfers Welcome", "18 Holes, Self-play in a Cart", "Free Enquiry, No Payment Here"],
  heroCta: "See Dates & Prices",
  aboutH: "How the tour works",
  aboutLede: "Everything below comes from the tour operator's published rules, written up in English. The exact meeting point and times for your date are confirmed with your booking.",
  meetH: "Where you meet the bus",
  meetLede: "Each tour departs from one of two points in Tokyo; the card shows which, and the departure time. Some Shinjuku tours also call at Ikebukuro, Oji or Tokyo Station on the way out.",
  meetPoints: [
    { name: "Shinjuku (Shinjuku-sanchome)", where: "On Meiji-dori in Shinjuku 4-chome, between Isetan and Takashimaya, in front of the operator's golf studio.", access: "Shinjuku Station South-East exit 3 min · Shinjuku-sanchome Station exit E7 0 min · Busta Shinjuku 3 min. The tour also ends here." },
    { name: "Oimachi (Shinagawa)", where: "Oimachi Station Central exit, 2 minutes on foot, by the car-rental office opposite the estate agent on the wide street.", access: "JR Keihin-Tohoku Line · Tokyu Oimachi Line · Rinkai Line. The return drop-off may be the station's East exit." },
  ],
  meetNote: "The bus arrives about 10 minutes before the meeting time and leaves on the dot. If you miss it, you would have to reach the course on your own, so please be there 10 minutes early.",
  dayH: "Your day, step by step",
  day: [
    { time: "06:30–07:00", title: "Depart Tokyo", body: "Board the bus at the meeting point. Clubs go in the luggage hold. Most courses are 1.5 to 2.5 hours away; the bus stops once on the way." },
    { time: "08:30–09:30", title: "Arrive and check in", body: "The tour leader checks everyone in at the clubhouse. Change in the locker room, collect your cart and head to the first tee." },
    { time: "Morning", title: "Front nine", body: "Self-play in a riding cart, in groups of three or four formed by the tour leader. No caddie; the course's own rules apply." },
    { time: "Midday", title: "Lunch at the clubhouse", body: "Most tours break for lunch at the clubhouse restaurant, paid on the day, unless the card says lunch is included or the tour is through play." },
    { time: "Afternoon", title: "Back nine", body: "Finish your round, then a bath or shower at the clubhouse if you like, before the bus leaves." },
    { time: "17:30–19:30", title: "Back in Tokyo", body: "The bus returns to the same meeting point. Arrival times depend on the course and the traffic." },
  ],
  dayNote: "Times vary by tour; the departure time for each date is on its card and confirmed with your booking.",
  playH: "How you play",
  play: [
    { title: "Self-play, in a cart", body: "You drive a shared riding cart and keep your own score. There is no caddie, which is how most Japanese golfers play." },
    { title: "Paired with other golfers", body: "The tour is shared. The tour leader forms groups of three or four on the day, so a solo golfer is never alone and a pair may play with two others." },
    { title: "Japanese-speaking tour staff", body: "A tour leader rides on the bus, handles check-in and the course. Course staff speak Japanese; we send you an English guide to the day and the clubhouse etiquette with your confirmation." },
    { title: "Rain or shine", body: "Tours run in the rain. If the course itself closes, the tour price is refunded." },
    { title: "Dress and etiquette", body: "Collared shirt, golf shoes and a cap are the norm; many clubs ask for a jacket or smart clothes when entering the clubhouse. Our guide covers the details." },
  ],
  costH: "What the price covers",
  costLede: "The price on each card is per person, tax included. It is the only amount we quote.",
  costIncludedH: "Included in the price",
  costIncluded: [
    { item: "Booking fee", note: "Already included in the displayed price" },
    { item: "18 holes of golf", note: "The green fee for a full round on the scheduled course" },
    { item: "Riding cart", note: "Shared with your group, where the course provides one (almost all do)" },
    { item: "Round-trip bus", note: "From the Tokyo meeting point to the course and back" },
    { item: "Tour leader", note: "Check-in, grouping and the day's logistics on the Japanese side" },
    { item: "Consumption tax", note: "Nothing is added on top" },
  ],
  costExtraH: "Paid separately",
  costExtra: [
    { item: "Lunch and drinks", note: "At the clubhouse restaurant, roughly ¥1,500–¥2,500, unless the card says lunch is included" },
    { item: "Rental clubs", note: "¥5,500 per person through our enquiry form, or ask us about the course's own sets" },
    { item: "Rental shoes", note: "¥2,200 per person through our enquiry form, in your size; bring your own glove and balls" },
    { item: "Locker and bath", note: "Most courses include them; a few charge a small locker fee" },
    { item: "Travel to the meeting point", note: "Your own transport to Shinjuku or Oimachi" },
    { item: "Travel insurance", note: "Recommended, as for any day out" },
  ],
  costNote: "",
  glanceH: "The tour at a glance",
  glance: [
    { title: "Meet in Tokyo", body: "Shinjuku (Shinjuku-sanchome) or Oimachi, around 06:30–07:00. Back at the same spot by about 18:00–19:30." },
    { title: "18 holes, self-play", body: "Riding cart, groups of 3–4 formed by the tour leader. No caddie." },
    { title: "One price, tax included", body: "Booking fee, golf, cart and the round-trip bus included. Clubs and shoes are extra; lunch depends on the tour." },
    { title: "Free to enquire", body: "No payment here. Our travel partner emails you the purchase details; cancellation terms come with them." },
  ],
  glanceMore: "Full details: meeting points, the day, costs and cancellation",
  detailsH: "How the tour works, in detail",

  toursH: "Available Golf Tours", toursLede: "Dates and prices come from the tour operator's published schedule and are refreshed through the day. Pick a date on the calendar, tell us how many golfers, and send a free enquiry.",
  updated: "Schedule updated", unavailable: "The live schedule is temporarily unavailable. Please try again shortly or contact us and we will send you the upcoming dates.", noMatch: "No tours match these filters. Try another date, departure point or group size.",
  filterGolfers: "Golfers", filterDeparture: "Departure", allDepartures: "All departures",
  calH: "Pick a date", calAny: "Show all dates", calLegendOpen: "Seats available", calLegendSold: "Sold out", calPrev: "Previous month", calNext: "Next month", weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"], calShowing: "Showing tours on",
  dayCount: "1 tour · {open} with seats|{n} tours · {open} with seats", areaNames: {}, viaNames: {}, calShow: "Show 1 tour on {d}|Show {n} tours on {d}", calNone: "Tap a date to see its tours", calHint: "Green dates have seats; the number is how many seats are left that day for your party size.", fabCalendar: "Calendar",
  perPerson: "/person", includesLine: "Booking fee, golf, cart and round-trip bus included · tax included", seatsLeft: "1 seat left|{n} seats left", soldOut: "Sold out", enquireBtn: "Enquire About This Tour", noPayment: "No payment is required to enquire.",
  howH: "How booking works", howBody: "After submitting your enquiry, our travel partner will email you the purchase details and payment instructions. No payment is collected on this website.", howAvailability: "Availability is subject to final confirmation.",
  stepsH: "How It Works",
  steps: [
    { n: "01", title: "Find Your Tour", body: "Browse available dates and golf courses." },
    { n: "02", title: "Send an Enquiry", body: "Select your tour and submit your details. It’s free." },
    { n: "03", title: "Receive Purchase Instructions", body: "Our travel partner will email you the booking details and payment instructions." },
    { n: "04", title: "Complete Your Purchase", body: "Review the terms and complete your purchase with the travel partner." },
    { n: "05", title: "Receive Confirmation", body: "Once your booking is confirmed, receive the meeting details and golf guide." },
  ],
  includedH: "What’s Included",
  included: ["Round-trip shared bus from the departure point in Tokyo", "18 holes of self-play golf (green fee)", "Riding cart where the course provides one", "Tour leader on the day (Japanese-speaking)", "Our English guide with the meeting details after confirmation", "Rental clubs, when you add them to your enquiry (+¥5,500 per person)"],
  notIncludedH: "Not included",
  notIncluded: ["Lunch and drinks at the clubhouse, unless the tour says lunch is included", "Golf shoes (rental ¥2,200 per person) and gloves", "Hotel pick-up and a private guide (see Custom Golf Booking)"],
  goodH: "Good to Know",
  good: [
    { title: "Shared rounds", body: "You may be paired with other golfers on the tour. Groups are formed by the tour leader on the day." },
    { title: "Rental clubs", body: "Tick “Add Rental Clubs” in the enquiry and tell us how many golfers need a set. Right- and left-handed sets can be requested in the notes." },
    { title: "English support", body: "The tour staff and golf course staff speak Japanese. We send you an English guide with the meeting point, the day’s timing and clubhouse etiquette once your booking is confirmed, and you can email us any time." },
    { title: "Combine with a trip", body: "Tours depart early from Tokyo and return in the evening. Tell us your hotel area in the notes and we will mention the nearest departure point." },
  ],
  faqH: "FAQ",
  faq: [
    { q: "Is my tour booked when I send the enquiry?", a: "No. An enquiry is free and takes no payment. Our travel partner emails you the purchase details; your booking is confirmed only after you complete the purchase with them and receive a confirmation." },
    { q: "Who do I pay?", a: "The travel partner named in the purchase instructions. KAMEHAME JAPAN does not collect payment for shared bus tours." },
    { q: "What does the price include?", a: "The round of golf, the cart and the round-trip bus, tax included. Rental clubs (¥5,500) and rental shoes (¥2,200) are options per person. Lunch is extra unless the tour says it is included." },
    { q: "What if the tour is full after I pay?", a: "Seats shown on this site can change before your purchase is processed. If a tour cannot be secured after payment, you will be offered an alternative date or a full refund of that purchase." },
    { q: "Can beginners join?", a: "Tours are for golfers who have played a round before. The pace is relaxed, but you should be comfortable playing 18 holes." },
    { q: "Can I bring my own clubs?", a: "Yes. Clubs travel in the bus's luggage hold. If you would rather not carry them, add rental clubs to your enquiry." },
  ],
  formH: "Enquire about this tour", golfers: "Golfers", golfersMax: "up to {n} seats left on this tour", rentalLabel: "Add Rental Clubs (+¥5,500 per person)", rentalCount: "How many golfers need rental clubs?", rentalCountHint: "Add which hand (right/left) and your heights in the notes.",
  partyH: "Your party", partyLede: "One line per golfer. Rental clubs are ¥5,500 and rental shoes ¥2,200 per person, both added to the total. Give the shoe size in cm, US or EU.",
  golferN: "Golfer {n}", golferName: "Name", golferLead: "Lead golfer (you)", golferClubs: "Rental clubs (+¥5,500)", golferHand: "Hand", handRight: "Right", handLeft: "Left", golferShoes: "Rental shoes (+¥2,200)", golferShoeSize: "Shoe size", shoeSizeHint: "e.g. 26.5 cm, US 9, EU 42", shoesNote: "Rental shoes are arranged in the size you give; availability is confirmed with your booking.",
  name: "Your name", email: "Email", phone: "Phone or WhatsApp (optional)", hotel: "Hotel in Japan (optional)", hotelHint: "Where you are staying, so the travel partner can advise on getting to the departure point", notes: "Notes (optional)", notesHint: "Height for rental clubs, dietary needs, anything else.",
  consent: "I understand that this is a free enquiry, not a booking, and that KAMEHAME JAPAN will share these details with its travel partner so they can email me the purchase instructions.",
  send: "Send Enquiry", sending: "Sending…",
  summaryPerPerson: "Tour price", summaryRental: "Rental clubs", summaryShoes: "Rental shoes", summaryTotal: "Total", taxIncluded: "tax included",
  doneH: "Thank you for your enquiry!",
  doneLines: ["We have received your request.", "Our travel partner will contact you by email with the purchase details and next steps.", "Your booking is not yet confirmed, and no payment has been taken."],
  doneRef: "Your enquiry reference", doneAgain: "Enquire about another tour",
  errors: { availability_changed: "This tour no longer has enough seats for your group. Please choose another date.", availability_unavailable: "The live schedule is temporarily unavailable. Please try again in a few minutes.", invalid: "Please check the form and try again.", default: "We could not send your enquiry. Please try again or email hello@kamehame-japan.com." },
  departure: "Departure", departs: "departs", lunchIncluded: "Lunch included", lunchSubsidy: "Lunch voucher included", lunchNot: "Lunch available · pay at the clubhouse", throughPlay: "No lunch break (through play)", throughPlayShort: "Through play", cartIncluded: "Cart included", scheduleH: "The day", highlightsH: "About the course", notesH: "Conditions", back: "Back to tours", details: "Details",
  close: "Close", sheetDate: "Date", sheetPlay: "Play", selfPlay: "18 holes, self-play with a riding cart", sheetLunch: "Lunch", sheetLunchExtra: "Available at the clubhouse, paid on the day (about ¥1,500–¥2,500)", sheetLunchThrough: "No lunch break; food and drinks at the clubhouse are at your own cost", sheetCart: "Cart", cartNot: "No cart on this course", sheetSeats: "Seats", sheetPrice: "Price",
  enPending: "The English description of this course is being prepared. The details above are confirmed.",
  departureNotes: { separate_groups: "Golfers from the other departure point play in separate groups", sunset: "Late start: the round may finish near sunset", west: "WEST course", east: "EAST course" },
  customLinkH: "Prefer your own course and date?", customLinkBtn: "See Custom Golf Booking", compareBtn: "Compare both options",
};

const ja: BusPageCopy = {
  landTitle: "日本でゴルフを、もっと手軽に。",
  landLede: "東京近郊でラウンドする2つの方法。決まった日程の乗合バスツアーに参加するか、グループだけのコース・ティータイムを私たちが手配するか。",
  landFeatures: ["18ホールのラウンド", "おひとり様歓迎", "英語での予約サポート", "お問い合わせは無料"],
  landCta: "2つの方法を比べる",
  twoWaysH: "日本でゴルフを楽しむ2つの方法",
  sharedH: "乗合バスゴルフツアー", sharedBody: "決まった日程に、東京発の乗合バスで千葉・茨城・栃木のゴルフ場へ。18ホールのセルフプレー。1人あたりの総額表示。おひとり様・お二人・少人数に。", sharedCta: "日程と料金を見る",
  customH: "カスタムゴルフ手配", customBody: "ご希望のコース・日程・人数で。富士山エリアも。コース選びからお名前でのティータイム予約、ゴルフ場のしきたりのご案内、送迎のご紹介まで。手配料＋ゴルフ場のプレー代。", customCta: "個別に手配する",
  compareH: "どちらが合っていますか？",
  compareLede: "同じ18ホール。違うのは行き方・日程・料金の組み立て。",
  compareCols: ["乗合バスツアー", "カスタム手配"],
  compare: [
    { label: "向いている方", shared: "1〜2名、8名までのグループ", custom: "グループ、家族、コース指定" },
    { label: "日程", shared: "公開日程（約3か月先まで）", custom: "ティータイムが取れる日ならいつでも" },
    { label: "行き方", shared: "新宿／大井町発の乗合バス", custom: "電車・車・送迎" },
    { label: "コース", shared: "千葉・茨城・栃木", custom: "ご希望のコース、富士山も" },
    { label: "料金", shared: "1人 ¥28,000〜¥38,000（総額）", custom: "手配料は1名で¥15,000、4名なら1人¥7,500です。プレー代とカート代は現地精算です。" },
    { label: "当日", shared: "セルフプレー、他の参加者と同組", custom: "1名の場合、コースによっては他の方と同組になります。" },
    { label: "予約", shared: "無料問い合わせ → 提携先から購入案内", custom: "希望条件の確認 → 手配料のお支払い → コースのご提案 → ご了承後に予約" },
  ],
  chooseH: "迷ったら",
  chooseShared: "身軽に、同組でもOKならバスツアー。",
  chooseCustom: "コースや日程を決めたい、自分たちだけで回りたいならカスタム手配。",
  heroCustomTag: "こんな方におすすめ", heroCustomWho: "3名以上、または自分で移動したい方", heroCustomPrice: "1人 約 ¥24,500（4名の場合）",
  heroCustomItems: [{ ok: true, text: "手配料" }, { ok: true, text: "プレー代・カート（ゴルフ場で精算）" }, { ok: false, text: "富士エリアの往復送迎：1台約¥100,000〜¥120,000" }, { ok: false, text: "クラブハウスでの昼食" }, { ok: false, text: "レンタルクラブ" }],
  heroBusWho: "1〜2名・おひとり様歓迎・東京発の決まった日程", heroBusPrice: "1人 {price}〜",
  heroBusItems: [{ ok: true, text: "手配料" }, { ok: true, text: "プレー代・カート" }, { ok: true, text: "東京発着の往復バス" }, { ok: true, text: "税" }, { ok: false, text: "クラブハウスでの昼食" }, { ok: false, text: "レンタルクラブ（1人 +¥5,500）" }],
  heroIncludedH: "含まれる", heroOptionalH: "追加で選べる（別料金）",
  heroCardsNote: "どちらも手入れの行き届いた日本のコースで18ホール。英語サポートつき、問い合わせは無料です。",
  estimateH: "カスタム手配の費用の目安（4名の場合）",
  estimateLede: "1人あたり・税込、よくあるプレー代で試算。",
  estimateCols: ["手配料のみ", "送迎つき"],
  estimateRows: [
    { label: "手配料", feeOnly: "¥7,500", withTransfer: "¥7,500" },
    { label: "プレー代・カート（東京近郊）", feeOnly: "約¥17,000", withTransfer: "約¥17,000" },
    { label: "ホテル往復の送迎", feeOnly: "—", withTransfer: "約¥22,500" },
    { label: "合計（東京近郊）", feeOnly: "約¥24,500", withTransfer: "約¥47,000" },
    { label: "合計（富士山エリア）", feeOnly: "約¥30,500", withTransfer: "約¥53,000" },
  ],
  estimateNote: "プレー代はコース・曜日で変動。昼食とレンタルクラブは別途。人数が少ないと1人あたりは高くなります。",

  heroTitle: "東京発・乗合バスゴルフツアー",
  heroLede: "新宿または大井町からバスで関東のカントリークラブへ。18ホールのセルフプレーのあと、同じ日の夕方に東京へ戻ります。1人あたりの総額表示（税込）。",
  features: ["東京発着の往復バス", "おひとり様歓迎", "カートでセルフプレー18ホール", "問い合わせ無料・当サイトでの支払いなし"],
  heroCta: "日程と料金を見る",
  aboutH: "ツアーのしくみ",
  aboutLede: "以下はツアー運行会社の公開ルールを英語圏のお客様向けにまとめたものです。日程ごとの正確な集合場所・時刻はご予約時に確定します。",
  meetH: "集合場所",
  meetLede: "各ツアーは東京の2か所のどちらかから出発します。カードに出発地と出発時刻を表示しています。新宿発の一部は池袋・王子・東京駅を経由します。",
  meetPoints: [
    { name: "新宿（新宿三丁目）", where: "新宿4丁目の明治通り沿い、伊勢丹と高島屋の間、運行会社のゴルフスタジオ前。", access: "新宿駅東南口 徒歩3分 · 新宿三丁目駅E7出口 徒歩0分 · バスタ新宿 徒歩3分。解散も同じ場所です。" },
    { name: "大井町（品川区）", where: "大井町駅中央口から徒歩2分、広い通りのレンタカー店付近、不動産店の向かい。", access: "JR京浜東北線 · 東急大井町線 · りんかい線。帰りは駅東口での解散になる場合があります。" },
  ],
  meetNote: "バスは集合時刻の約10分前に到着し、定刻に出発します。乗り遅れた場合はご自身でゴルフ場へ向かうことになるため、10分前にはお越しください。",
  dayH: "1日の流れ",
  day: [
    { time: "06:30〜07:00", title: "東京を出発", body: "集合場所でバスに乗車。クラブは荷物室へ。ゴルフ場までは1.5〜2.5時間、途中1回休憩します。" },
    { time: "08:30〜09:30", title: "到着・チェックイン", body: "添乗員がクラブハウスでまとめて受付。ロッカーで着替え、カートを受け取って1番ティーへ。" },
    { time: "午前", title: "前半9ホール", body: "添乗員が組み分けした3〜4名の組で、乗用カートのセルフプレー。キャディはつきません。コースのルールに従います。" },
    { time: "昼", title: "クラブハウスで昼食", body: "多くのツアーは昼食休憩あり（当日精算）。カードに「昼食つき」とある場合や、スループレーの場合を除きます。" },
    { time: "午後", title: "後半9ホール", body: "ラウンド終了後、ご希望でクラブハウスの浴場・シャワーを利用してからバスへ。" },
    { time: "17:30〜19:30", title: "東京へ", body: "バスは集合場所まで戻ります。到着時刻はコースと交通状況によります。" },
  ],
  dayNote: "時刻はツアーによって異なります。各日程の出発時刻はカードに表示し、ご予約時に確定します。",
  playH: "プレーのスタイル",
  play: [
    { title: "カートでセルフプレー", body: "乗用カートを組で使い、スコアはご自身で。キャディなしは日本の一般的なスタイルです。" },
    { title: "他の参加者と同組", body: "乗合ツアーのため、当日添乗員が3〜4名の組を作ります。おひとりでも組に入れます。" },
    { title: "日本語の添乗スタッフ", body: "添乗員がバスに同乗し、受付とコースでの進行を担当。ゴルフ場スタッフは日本語です。予約確定後に当日の流れとクラブハウスのマナーをまとめた英語ガイドをお送りします。" },
    { title: "雨天決行", body: "雨でも催行します。ゴルフ場がクローズした場合はツアー代金が返金されます。" },
    { title: "服装とマナー", body: "襟付きシャツ・ゴルフシューズ・帽子が基本。クラブハウス入館時にジャケットや整った服装を求めるコースもあります。ガイドで詳しくご案内します。" },
  ],
  costH: "料金に含まれるもの",
  costLede: "カードの料金は1人あたり・税込です。当サイトでご案内する金額はこれだけです。",
  costIncludedH: "料金に含まれる",
  costIncluded: [
    { item: "手配料", note: "表示料金に含まれています" },
    { item: "18ホールのゴルフ", note: "当該コースのプレー代（グリーンフィー）" },
    { item: "乗用カート", note: "組で共用。ほぼすべてのコースで提供" },
    { item: "往復バス", note: "東京の集合場所とゴルフ場の往復" },
    { item: "添乗員", note: "受付・組み分け・当日の進行（日本語）" },
    { item: "消費税", note: "追加はありません" },
  ],
  costExtraH: "別途お支払い",
  costExtra: [
    { item: "昼食・飲み物", note: "クラブハウスのレストランで目安 ¥1,500〜¥2,500。「昼食つき」のツアーを除く" },
    { item: "レンタルクラブ", note: "お問い合わせフォームで1人 ¥5,500。コースのレンタルについてもご相談ください" },
    { item: "レンタルシューズ", note: "お問い合わせフォームで1人 ¥2,200、サイズ指定で手配。グローブ・ボールはご持参ください" },
    { item: "ロッカー・浴場", note: "多くのコースは無料。少額のロッカー代がかかるコースもあります" },
    { item: "集合場所までの交通費", note: "新宿または大井町までご自身で" },
    { item: "旅行保険", note: "任意ですが加入をおすすめします" },
  ],
  costNote: "",
  glanceH: "ツアーの概要",
  glance: [
    { title: "東京集合", body: "新宿（新宿三丁目）または大井町に6:30〜7:00ごろ集合。18:00〜19:30ごろ同じ場所に戻ります。" },
    { title: "18ホール・セルフプレー", body: "乗用カート、添乗員が3〜4名の組を編成。キャディなし。" },
    { title: "総額表示（税込）", body: "手配料・プレー代・カート・往復バス込み。クラブ・シューズは別途、昼食はプランによります。" },
    { title: "問い合わせは無料", body: "当サイトでの支払いなし。提携旅行会社から購入案内が届き、キャンセル規定もそこに記載されます。" },
  ],
  glanceMore: "詳しく見る：集合場所・1日の流れ・費用・キャンセル",
  detailsH: "ツアーのしくみ（詳細）",

  toursH: "ツアー日程", toursLede: "日程と料金は運行会社の公開スケジュールから取得し、随時更新しています。カレンダーで日付を選び、人数を指定して、無料でお問い合わせください。",
  updated: "日程更新", unavailable: "ただいま日程を表示できません。しばらくしてからもう一度お試しいただくか、お問い合わせください。直近の日程をお送りします。", noMatch: "条件に合うツアーがありません。日付・出発地・人数を変えてお試しください。",
  filterGolfers: "人数", filterDeparture: "出発地", allDepartures: "すべての出発地",
  calH: "日付を選ぶ", calAny: "すべての日程を表示", calLegendOpen: "空きあり", calLegendSold: "完売", calPrev: "前の月", calNext: "次の月", weekdays: ["月", "火", "水", "木", "金", "土", "日"], calShowing: "表示中の日付",
  dayCount: "{n}本・空き {open}本|{n}本・空き {open}本", areaNames: { "Shinjuku (Tokyo)": "新宿（東京）", "Oimachi (Tokyo)": "大井町（東京）", "Tokyo": "東京" }, viaNames: { "via Tokyo Station": "東京駅経由", "via Ikebukuro": "池袋経由", "via Oji": "王子経由" }, calShow: "{d}のツアー {n}件を表示|{d}のツアー {n}件を表示", calNone: "日付をタップするとその日のツアーを表示します", calHint: "緑の日は空きあり。数字は、選んだ人数で参加できるその日の残席数です。", fabCalendar: "カレンダー",
  perPerson: "/人", includesLine: "手配料・プレー代・カート・往復バス込み・税込", seatsLeft: "残り{n}席", soldOut: "完売", enquireBtn: "このツアーについて問い合わせる", noPayment: "お問い合わせにお支払いは不要です。",
  howH: "ご予約の流れ", howBody: "お問い合わせ完了後、提携旅行会社より購入方法とお支払いについてメールでご案内します。当サイトでのお支払いは不要です。", howAvailability: "お問い合わせのみでは予約は確定しません。",
  stepsH: "ご利用の流れ",
  steps: [
    { n: "01", title: "ツアーを探す", body: "日程とゴルフ場を一覧から選びます。" },
    { n: "02", title: "問い合わせを送る", body: "ツアーを選んで必要事項を送信。無料です。" },
    { n: "03", title: "購入案内を受け取る", body: "提携旅行会社から予約内容とお支払い方法をメールでご案内します。" },
    { n: "04", title: "購入を完了する", body: "条件を確認のうえ、提携旅行会社と購入手続きを行います。" },
    { n: "05", title: "確定のご連絡", body: "予約確定後、集合場所の詳細とゴルフガイドをお届けします。" },
  ],
  includedH: "含まれるもの",
  included: ["東京の出発地からの往復乗合バス", "18ホールのセルフプレー（グリーンフィー）", "乗用カート（コースが提供する場合）", "当日の添乗員（日本語）", "予約確定後の英語ガイド（集合場所の詳細つき）", "レンタルクラブ（お問い合わせで追加した場合、1人 +¥5,500）"],
  notIncludedH: "含まれないもの",
  notIncluded: ["クラブハウスでの昼食・飲み物（「昼食つき」のツアーを除く）", "ゴルフシューズ（レンタル1人 ¥2,200）・グローブ", "ホテル送迎・専属ガイド（カスタムゴルフ手配をご覧ください）"],
  goodH: "知っておきたいこと",
  good: [
    { title: "同組について", body: "ツアーの他の参加者と同じ組になることがあります。組み分けは当日添乗員が行います。" },
    { title: "レンタルクラブ", body: "お問い合わせで「レンタルクラブを追加」にチェックし、必要な人数をお選びください。右利き・左利きは備考欄へ。" },
    { title: "英語サポート", body: "バスとゴルフ場のスタッフは日本語です。予約確定後に集合場所・当日の時間・クラブハウスのマナーをまとめた英語ガイドをお送りします。メールでのご質問はいつでもどうぞ。" },
    { title: "旅程との組み合わせ", body: "朝早く東京を出て夕方に戻ります。備考欄に滞在ホテルのエリアをお書きいただければ、近い出発地をご案内します。" },
  ],
  faqH: "よくある質問",
  faq: [
    { q: "問い合わせを送ると予約になりますか？", a: "いいえ。お問い合わせは無料で、お支払いも発生しません。提携旅行会社から購入案内が届き、購入手続きと確定のご連絡をもって予約成立です。" },
    { q: "支払先はどこですか？", a: "購入案内に記載の提携旅行会社です。乗合バスツアーの代金をKAMEHAME JAPANが受け取ることはありません。" },
    { q: "料金には何が含まれますか？", a: "ラウンド、カート、往復バス（税込）。レンタルクラブ（1人 ¥5,500）とレンタルシューズ（1人 ¥2,200）はオプション。昼食は「昼食つき」のツアーを除き別途です。" },
    { q: "支払い後に満席だったら？", a: "表示の残席は購入手続きの前に変わることがあります。お支払い後にツアーを確保できなかった場合は、別日程のご案内またはその購入分の全額返金となります。" },
    { q: "初心者でも参加できますか？", a: "ラウンド経験のある方向けです。のんびりしたペースですが、18ホールを回れることが前提です。" },
    { q: "自分のクラブを持ち込めますか？", a: "はい。クラブはバスの荷物室に積みます。持ち運びを避けたい場合はお問い合わせでレンタルクラブを追加してください。" },
  ],
  formH: "このツアーについて問い合わせる", golfers: "人数", golfersMax: "このツアーの残席は{n}席です", rentalLabel: "レンタルクラブを追加（1人 +¥5,500）", rentalCount: "レンタルクラブが必要な人数", rentalCountHint: "右利き・左利きと身長を備考欄にお書きください。",
  partyH: "参加者", partyLede: "参加者ごとに1行ずつ。レンタルクラブは1人 ¥5,500、レンタルシューズは1人 ¥2,200 で、いずれも合計に加算します。シューズサイズはcmでご記入ください。",
  golferN: "参加者 {n}", golferName: "お名前", golferLead: "代表者（あなた）", golferClubs: "レンタルクラブ（+¥5,500）", golferHand: "利き手", handRight: "右", handLeft: "左", golferShoes: "レンタルシューズ（+¥2,200）", golferShoeSize: "シューズサイズ", shoeSizeHint: "例: 26.5 cm", shoesNote: "レンタルシューズはご記入のサイズで手配します。ご用意の可否は予約時にご案内します。",
  name: "お名前", email: "メールアドレス", phone: "電話番号またはWhatsApp（任意）", hotel: "ご滞在ホテル（任意）", hotelHint: "集合場所までの行き方をご案内するため", notes: "備考（任意）", notesHint: "レンタルクラブの身長、食事のご要望など。",
  consent: "これは無料のお問い合わせであり予約ではないこと、また購入案内をメールでお送りするためにKAMEHAME JAPANがこの内容を提携旅行会社と共有することを理解しました。",
  send: "問い合わせを送る", sending: "送信中…",
  summaryPerPerson: "ツアー料金", summaryRental: "レンタルクラブ", summaryShoes: "レンタルシューズ", summaryTotal: "合計", taxIncluded: "税込",
  doneH: "お問い合わせありがとうございます。",
  doneLines: ["お問い合わせを受け付けました。", "お問い合わせ完了後、提携旅行会社より購入方法とお支払いについてメールでご案内します。当サイトでのお支払いは不要です。", "お問い合わせのみでは予約は確定しません。"],
  doneRef: "受付番号", doneAgain: "別のツアーについて問い合わせる",
  errors: { availability_changed: "このツアーはご希望の人数分の空きがなくなりました。別の日程をお選びください。", availability_unavailable: "ただいま日程を表示できません。数分後にもう一度お試しください。", invalid: "入力内容をご確認のうえ、もう一度お試しください。", default: "送信できませんでした。もう一度お試しいただくか、hello@kamehame-japan.com までご連絡ください。" },
  departure: "出発", departs: "出発", lunchIncluded: "昼食つき", lunchSubsidy: "昼食補助つき", lunchNot: "昼食はクラブハウスで当日払い", throughPlay: "昼食休憩なし（スループレー）", throughPlayShort: "スループレー", cartIncluded: "カート込み", scheduleH: "当日の流れ", highlightsH: "コースについて", notesH: "条件", back: "ツアー一覧へ戻る", details: "詳細",
  close: "閉じる", sheetDate: "日程", sheetPlay: "プレー", selfPlay: "18ホール・セルフプレー（乗用カート）", sheetLunch: "昼食", sheetLunchExtra: "クラブハウスで当日払い（目安 ¥1,500〜2,500）", sheetLunchThrough: "昼食休憩なし。クラブハウスでの飲食は各自負担", sheetCart: "カート", cartNot: "カートなし", sheetSeats: "残席", sheetPrice: "料金",
  enPending: "コース紹介は準備中です。上記の内容は確定情報です。",
  departureNotes: { separate_groups: "別の出発地の参加者とは別組になります", sunset: "遅めのスタートのため日没近くまでかかる場合があります", west: "WESTコース", east: "EASTコース" },
  customLinkH: "コースや日程を自分で決めたい方は", customLinkBtn: "カスタムゴルフ手配を見る", compareBtn: "2つの方法を比べる",
};

const zhTW: BusPageCopy = {
  ...en,
  landTitle: "在日本打高爾夫，從這裡開始",
  landLede: "選擇從東京出發的共乘巴士行程，或告訴我們球場、日期和人數，由專人協助預訂開球時段。",
  landFeatures: ["18 洞球場", "歡迎單人參加", "英文訂場服務", "免費查詢"],
  twoWaysH: "選擇適合你的高爾夫行程",
  customH: "客製化球場預訂", sharedH: "高爾夫共乘巴士一日遊",
  customCta: "查詢球場與時段", sharedCta: "查看日期與費用",
  heroCustomTag: "適合對象", heroCustomWho: "三人以上，或想自行安排交通的球友",
  heroCustomPrice: "四人同行每人約 ¥24,500",
  heroCustomItems: [{ ok: true, text: "預訂手續費" }, { ok: true, text: "果嶺費及球車費（於球場支付）" }, { ok: false, text: "富士山地區專車來回接送，每車約 ¥100,000–¥120,000" }, { ok: false, text: "會館午餐" }, { ok: false, text: "球具租借" }],
  heroBusWho: "適合一至二人，東京出發，依公布日期報名", heroBusPrice: "每人 {price} 起",
  heroBusItems: [{ ok: true, text: "預訂手續費" }, { ok: true, text: "果嶺費及球車費" }, { ok: true, text: "東京來回巴士" }, { ok: true, text: "稅金" }, { ok: false, text: "會館午餐（依行程而定）" }, { ok: false, text: "每人球桿租借 ¥5,500、球鞋租借 ¥2,200" }],
  heroIncludedH: "費用包含", heroOptionalH: "另計費用", heroCardsNote: "兩種方案皆為 18 洞，提供英文預訂協助，查詢時無須付款。",
  compareH: "兩種方案有何不同？", compareLede: "依同行人數、交通方式和希望日期選擇。", compareCols: ["共乘巴士", "客製化預訂"],
  compare: [
    { label: "適合對象", shared: "單人、雙人或最多八人的團體", custom: "家庭、團體或已選定球場的人" },
    { label: "日期", shared: "約提前三個月公布", custom: "依球場可預訂時段" },
    { label: "交通", shared: "新宿或大井町集合，巴士來回", custom: "電車、自駕或另行預約專車" },
    { label: "地區", shared: "千葉、茨城、栃木", custom: "可指定地區，包含富士山周邊" },
    { label: "費用", shared: "請查看各出發日的每人費用", custom: "預訂手續費為單人 ¥15,000，四人同行時每人 ¥7,500。果嶺費和球車費於球場支付。" },
    { label: "分組", shared: "自行擊球，可能與其他球友併組", custom: "單人預訂時，依球場規定可能與其他球友併組。" },
    { label: "預訂流程", shared: "免費查詢後，由合作旅行社寄送購買說明", custom: "確認需求 → 支付預訂手續費 → 收到球場方案 → 您同意後再訂場" },
  ],
  chooseH: "哪個方案適合你？", chooseShared: "想輕鬆出發，也願意與其他球友共乘或併組？查看巴士行程。", chooseCustom: "已有偏好的日期、地區或球場？讓我們協助訂場。",
  features: ["東京來回巴士", "歡迎單人參加", "18 洞・自助擊球與球車", "免費查詢"],
  toursH: "出發日期與剩餘名額", toursLede: "選擇日期、人數和集合地點，查看可報名的行程。",
  updated: "更新時間", unavailable: "目前尚無可顯示的行程，請稍後再試。", noMatch: "沒有符合條件的行程，請調整日期或人數。",
  filterGolfers: "參加人數", filterDeparture: "集合地點", allDepartures: "所有集合地點", calH: "出發日曆", calAny: "所有日期",
  calLegendOpen: "可報名", calLegendSold: "已額滿", calPrev: "上個月", calNext: "下個月", weekdays: ["一","二","三","四","五","六","日"],
  calShowing: "目前日期", calShow: "查看 {d} 的 {n} 個行程", calNone: "當天沒有符合條件的行程", calHint: "點選日期查看行程", fabCalendar: "返回日曆",
  dayCount: "{n} 個行程，{open} 個可報名", perPerson: "每人", includesLine: "含果嶺費、球車與來回巴士", seatsLeft: "剩餘 {n} 位", soldOut: "已額滿",
  enquireBtn: "查詢此行程", noPayment: "查詢時無須付款", howH: "如何預訂？", howBody: "送出查詢後，合作旅行社將以電子郵件提供購買方式。", howAvailability: "剩餘名額可能變動，請以最終確認為準。",
  details: "行程詳情", close: "關閉", back: "返回行程", formH: "查詢此行程", golfers: "參加人數", golfersMax: "此行程尚有 {n} 個名額",
  partyH: "參加者資料", partyLede: "請逐一填寫。球桿每人 ¥5,500，球鞋每人 ¥2,200，選取後會加入合計。鞋碼請使用公分。",
  golferN: "參加者 {n}", golferName: "姓名", golferLead: "主要聯絡人", golferClubs: "租借球桿（+¥5,500）", golferHand: "慣用手", handRight: "右手", handLeft: "左手",
  golferShoes: "租借球鞋（+¥2,200）", golferShoeSize: "鞋碼（公分）", shoeSizeHint: "例：26.5 cm", shoesNote: "我們會依填寫的鞋碼查詢，實際供應狀況將於預訂時確認。",
  name: "姓名", email: "電子郵件", phone: "電話或 WhatsApp（選填）", hotel: "住宿飯店（選填）", hotelHint: "方便我們說明如何前往集合地點", notes: "備註（選填）", notesHint: "例如身高、球具或餐食需求。",
  consent: "我了解這是免費查詢，送出後尚未完成預訂。我同意 KAMEHAME JAPAN 將上述資料提供給合作旅行社，以便透過電子郵件寄送購買說明。",
  send: "送出查詢", sending: "傳送中…", summaryPerPerson: "每人團費", summaryRental: "租借球桿", summaryShoes: "租借球鞋", summaryTotal: "合計", taxIncluded: "含稅",
  doneH: "已收到你的查詢", doneLines: ["合作旅行社會透過電子郵件提供購買與付款方式。", "送出查詢後尚未完成預訂。"], doneRef: "查詢編號", doneAgain: "查詢其他行程",
  errors: { availability_changed: "當天剩餘名額不足，請選擇其他日期。", availability_unavailable: "暫時無法查詢名額，請稍後再試。", invalid: "請檢查填寫的資料。", default: "傳送失敗，請重試或來信 hello@kamehame-japan.com。" },
};

export function busCopy(lang: Lang): BusCopy {
  const page = lang === "ja" ? ja : lang === "zh-tw" ? zhTW : en;
  const { question, ...policy } = cancellation[lang];
  const rates = policy.cancel.slice(0, 4).join(" / ");
  const answer = `${policy.cancelLede} ${rates}`;
  return { ...page, ...policy, faq: [...page.faq, { q: question, a: answer }] };
}

