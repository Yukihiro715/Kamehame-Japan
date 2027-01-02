import { koreanCopy } from "./korean";
import { arrangementPolicy } from "@/lib/golf-arrangement-policy";
// Legal notice (特定商取引法に基づく表記) and terms of service. The legal notice
// is a Japanese-law disclosure, so Japanese is its binding text; the terms
// bind English-reading guests, so English is theirs. Other locales show the
// English until a native review exists. Prices, cancellation and
// payment mechanics here must match the experience pages and the partner
// sheet — change both together.

import type { Lang } from "@/lib/i18n";
import { isArrangement } from "@/lib/golf-prices";
import { golfProcessCopy } from "@/lib/golf-booking-copy";
import { provisionalCopy } from "@/lib/provisional-booking";

export interface LegalCopy {
  title: string;
  metaDescription: string;
  lead: string;
  rows: [string, string][];
  note?: string;
}

export interface TermsCopy {
  title: string;
  metaDescription: string;
  lead: string;
  updated: string;
  sections: { heading: string; body: string[] }[];
}

export const LEGAL_UPDATED = "2026-12-24";

const OPERATOR = { ja: "Prosent Inc.", en: "Prosent Inc." };
const ADDRESS_JA = "〒104-0054 東京都中央区勝どき1-3-1 43F";
const ADDRESS_EN = "Kachidoki 1-3-1, 43F, Chuo-ku, Tokyo 104-0054, Japan";
const REP = { ja: "伊藤 千央", en: "Chihiro Ito" };
const CORPORATE_NUMBER = "7010001232139";
const OPERATOR_SITE = "https://prosent.co.jp/";
const EMAIL = "hello@kamehame-japan.com";
/** The operator's public details, for pages that restate them (the About page's facts). One source, so they cannot drift from this notice. */
export const OPERATOR_DETAILS = { addressJa: ADDRESS_JA, addressEn: ADDRESS_EN, corporateNumber: CORPORATE_NUMBER, site: OPERATOR_SITE, email: EMAIL } as const;

const LEGAL_JA: LegalCopy = {
  title: "特定商取引法に基づく表記",
  metaDescription: "KAMEHAME JAPANの販売業者情報、販売価格、支払方法、役務の提供時期、キャンセルに関する特定商取引法に基づく表記。",
  lead: "特定商取引に関する法律第11条に基づき、以下のとおり表示します。",
  rows: [
    ["販売業者", OPERATOR.ja],
    ["運営統括責任者", REP.ja],
    ["所在地", ADDRESS_JA],
    ["法人番号", CORPORATE_NUMBER],
    ["電話番号", "ご請求があれば遅滞なく開示します。まずは下記メールアドレスまでご連絡ください。"],
    ["メールアドレス", EMAIL],
    ["サイトURL", "https://kamehame-japan.com/"],
    ["運営会社サイト", OPERATOR_SITE],
    ["販売価格", "各体験ページに表示する金額(消費税・サービス料込み、日本円)。人数・時期により異なります。"],
    ["商品代金以外に必要な料金", "銀行振込の場合の振込手数料、およびインターネット接続にかかる通信料はお客様のご負担です。上位プラン(三味線の生演奏、出演者2名など)の料金は各体験ページに記載しています。"],
    ["お支払方法", "クレジットカード(メールでご案内するStripeの決済ページ book.stripe.com でのお支払い。カード情報を当サイトやメールでお尋ねすることはありません)、または銀行振込"],
    ["お支払時期", "空き状況のご案内に記載の期限内に、ご案内の決済リンクからお支払いください。お支払いをもって条件に同意いただいたものとし、予約が確定します。期限までにお支払いが確認できない場合、お申込みは失効し、費用は発生しません。"],
    ["役務の提供時期", "ご予約確定時に定めた開催日時に、各体験ページ記載の会場にて提供します。"],
    ["申込みの有効期限", "空き状況のお問い合わせは予約の成立ではありません。当社は24時間以内に空き状況・料金・条件をご案内し、ご案内に記載の期限内にお支払いいただいた時点で予約が確定します。芸妓・舞妓の夕べでは、お支払い前に正式手配の開始時期と取消条件（発生時期および金額または割合）を個別に明示し、お客様の同意と入金確認後、合意した時期に正式手配を行います。"],
    ["キャンセル・返金", "予約確定(お支払い)の時点から、各体験ページに記載のキャンセル規定に基づく取消料を申し受けます。芸妓・舞妓の夕べでは、正式手配開始後、開催14日より前でも取消料が発生する場合があります。お支払い前に個別に提示し、お客様が同意した取消条件（日本時間での発生時期・金額または割合）が一般の規定に優先します。既に個別に合意した取消条件は変更しません。法令上のお客様の権利は妨げません。取消料を差し引いた残額は、お支払い時と同じ方法で返金します。受け入れ先の事情(芸妓・舞妓を手配できなかった場合など)により提供できないときは、全額を返金します。"],
    ["最少催行人数・その他の条件", "各体験ページに記載しています(例:2名以上、開催曜日、予約締切)。"],
    ["旅行手配について", "移動・宿泊を伴う手配は、当社の旅行手配パートナーである株式会社ELNX TRAVEL(旅行サービス手配業 東京都知事登録第20922号)が担当します。体験はいずれも現地集合・現地解散で、送迎は含まれません。"],
  ],
};

const LEGAL_EN: LegalCopy = {
  title: "Legal notice",
  metaDescription: "Operator details, prices, payment, timing of service and cancellation, as required under Japan's Act on Specified Commercial Transactions.",
  lead: "Disclosed under Article 11 of Japan's Act on Specified Commercial Transactions. The Japanese version is the binding one.",
  rows: [
    ["Seller", OPERATOR.en],
    ["Person in charge", REP.en],
    ["Address", ADDRESS_EN],
    ["Corporate number", `${CORPORATE_NUMBER} (Japan National Tax Agency corporate number)`],
    ["Telephone", "Disclosed without delay on request. Please write to the address below first."],
    ["Email", EMAIL],
    ["Website", "https://kamehame-japan.com/"],
    ["Operator's website", OPERATOR_SITE],
    ["Prices", "As shown on each experience page, in Japanese yen, including consumption tax and service charge. Prices vary by party size and season."],
    ["Costs beyond the price", "Bank transfer fees and your own internet connection costs. Plan upgrades (live shamisen, a second host) are priced on each experience page."],
    ["Payment methods", "Credit card, paid on a Stripe-hosted payment page (book.stripe.com) that we send by email — we never ask for card details on this site or by email — or bank transfer."],
    ["When to pay", "Within the time stated in our availability reply, through the payment link in that reply. Paying is how you accept the conditions and confirm the booking. If payment has not arrived by then, the request lapses and nothing is charged."],
    ["When the service is provided", "At the date and time fixed when the booking was confirmed, at the venue described on the experience page."],
    ["When a booking exists", "An availability request is not a booking. We reply within 24 hours with whether the date is free, the price and the conditions. A booking exists when you accept those conditions by paying through the link we send, within the time stated. For the private geisha evening, before payment we individually disclose the timing of formal arrangements and the cancellation conditions, including when charges begin and their amounts or rates. Formal arrangements begin at the agreed timing only after your agreement and payment."],
    ["Cancellation and refunds", "Cancellation fees apply from the moment the booking is confirmed (your payment), as stated on each experience page. For the private geisha evening, fees may begin once formal arrangements start, including more than 14 days before the experience. The specific cancellation conditions disclosed and accepted before payment (when charges begin in Japan time and their amounts or rates) take precedence over the general terms. Existing individually agreed cancellation conditions remain valid. Statutory consumer rights are unaffected. The balance after fees is refunded by the same method you paid. If the host cannot provide the experience (for example, no geiko or maiko can be secured for your date), you receive a full refund."],
    ["Minimum party and other conditions", "Stated on each experience page (for example: two guests or more, days of operation, booking cutoff)."],
    ["Travel arrangements", "Arrangements involving transport or accommodation are handled by our travel-arrangement partner, ELNX TRAVEL Co., Ltd. (registered travel service arranger, Tokyo Governor No. 20922). Every experience meets and ends on site; transfers are not included."],
  ],
};

const TERMS_JA: TermsCopy = {
  title: "利用規約",
  metaDescription: "KAMEHAME JAPANの体験のお申込み、予約の成立、お支払い、キャンセル、責任の範囲について定めた利用規約。",
  lead: "この規約は、KAMEHAME JAPAN(以下「当サイト」)を通じて体験をお申込みいただく際の条件を定めるものです。お申込みをもって、この規約に同意いただいたものとします。正文は英語版で、この日本語版は参考訳です。",
  updated: "最終更新",
  sections: [
    { heading: "1. 当サイトの役割", body: [
      "当サイトはProsent Inc.(以下「当社」)が運営します。当社は、京都・東京の受け入れ先(料理屋、工房、師匠など。以下「受け入れ先」)が提供する体験を、お客様に代わって手配し、通訳ガイドを同行させます。体験そのものは受け入れ先が提供します。",
      "移動・宿泊を伴う手配は、当社の旅行手配パートナーである株式会社ELNX TRAVELが担当します。体験はいずれも現地集合・現地解散です。",
    ]},
    { heading: "2. お申込みと予約の成立", body: [
      "各体験ページの「空き状況を問い合わせる」からお送りいただく内容は、予約の申込みではなく空き状況の確認依頼です。当社は24時間以内に、空き状況・料金・条件・お支払期限をメールでご案内します。このご案内はまだ予約ではありません。",
      "ご案内に記載の期限内に、ご案内の決済リンクからお支払いいただいた時点で条件に同意したものとして予約が確定し、その時点からキャンセル規定が適用されます。芸妓・舞妓の夕べでは、お支払い前に正式手配の開始時期と取消条件（発生時期および金額または割合）を個別に明示し、お客様の同意と入金確認後、合意した時期に正式手配を行います。当日の出演者を確保できなかった場合は全額を返金します。",
    ]},
    { heading: "3. 料金とお支払い", body: [
      "料金は各体験ページに表示する日本円の金額で、消費税・サービス料を含みます。人数・時期により異なります。ご案内した金額以外を当日に請求することはありません。",
      "お支払いはクレジットカードまたは銀行振込により、ご案内する期限までにお願いします。お支払いをもって予約が確定します。期限までにお支払いが確認できない場合、お申込みは失効し、費用は発生しません。振込手数料はお客様のご負担です。",
    ]},
    { heading: "4. 変更とキャンセル", body: [
      "予約確定後のお取消し・日程変更・人数の減少には、各体験ページに記載のキャンセル規定に基づく取消料を申し受けます。芸妓・舞妓の夕べでは、正式手配開始後、開催14日より前でも取消料が発生する場合があります。お支払い前に個別に提示し、お客様が同意した取消条件（日本時間での発生時期・金額または割合）が、無連絡不参加を含め、本規約の一般規定に優先します。既に個別に合意した条件は変更しません。法令上のお客様の権利は妨げません。返金は取消料を差し引いた残額を、お支払い時と同じ方法で行います。",
      "受け入れ先の事情(出演者を手配できない、休業など)や天災・交通機関の運休などにより体験を提供できない場合、当社は代替日程をご提案するか、全額を返金します。それ以上の損害(航空券・宿泊費など)は補償の対象外です。",
    ]},
    { heading: "5. 当日について", body: [
      "集合場所・時刻は予約確定時にご案内します。集合時刻に遅れた場合、体験時間が短縮されることがあり、返金はできません。連絡なく不参加の場合は取消料100%です。",
      "受け入れ先の指示(撮影の可否、飲食、施設内での振る舞いなど)に従ってください。他のお客様や受け入れ先に著しい迷惑を及ぼす行為があった場合、体験を中止することがあり、その場合の返金はありません。",
      "アレルギー・食事制限・移動の制約などは、お申込み時にお知らせください。事前にお知らせのない事項について、当日対応できない場合があります。",
    ]},
    { heading: "6. 責任の範囲", body: [
      "当社は、体験の手配および通訳ガイドの同行について責任を負います。体験中の事故・怪我・物品の破損については、当社または受け入れ先に故意または過失がある場合を除き、責任を負いません。海外旅行保険への加入をおすすめします。",
      "当社の責任は、いかなる場合もお客様が当社に支払った該当体験の料金の額を上限とします。",
    ]},
    { heading: "7. 個人情報", body: [
      "お客様の情報の取り扱いは、当サイトの「プライバシーとCookie」に定めます。",
    ]},
    { heading: "8. 準拠法・管轄", body: [
      "この規約は日本法に準拠します。この規約または体験に関する紛争は、東京地方裁判所を第一審の専属的合意管轄裁判所とします。",
      "この規約は英語版を正文とし、日本語版を含む他の言語版は参考訳です。内容に相違がある場合は英語版が優先します。",
    ]},
    { heading: "9. 改定", body: [
      "当社はこの規約を改定することがあります。改定後の規約は当サイトに掲載した時点から適用され、下記の日付を更新します。既に確定した予約には、確定時点の規約が適用されます。",
    ]},
  ],
};

const TERMS_EN: TermsCopy = {
  title: "Terms of service",
  metaDescription: "The conditions for requesting and booking an experience through KAMEHAME JAPAN: how a booking comes into being, payment, cancellation and the limits of our responsibility.",
  lead: "These terms govern requests and bookings made through KAMEHAME JAPAN. By sending a request you accept them. This English text is the binding version; other languages are provided for reference.",
  updated: "Last updated",
  sections: [
    { heading: "1. What we do", body: [
      "KAMEHAME JAPAN is operated by Prosent Inc. (\"we\"). We arrange, on your behalf, experiences provided by hosts in Kyoto and Tokyo — dining houses, workshops, masters — and place an interpreter guide at your side. The experience itself is provided by the host.",
      "Arrangements involving transport or accommodation are handled by our travel-arrangement partner, ELNX TRAVEL Co., Ltd. Every experience meets and ends on site.",
    ]},
    { heading: "2. Requests and bookings", body: [
      "What you send through \"Request availability\" is a request to check a date, not a booking. We reply within 24 hours with whether the date is free, the price, the conditions and a payment deadline. That reply is not yet a booking.",
      "A booking exists when you accept those conditions by paying through the link we send, within the time stated, and the cancellation terms apply from that moment. For the private geisha evening, before payment we individually disclose the timing of formal arrangements and the cancellation conditions, including when charges begin and their amounts or rates. Formal arrangements begin at the agreed timing only after your agreement and payment. If none can be secured for your date, you receive a full refund.",
    ]},
    { heading: "3. Prices and payment", body: [
      "Prices are those shown on each experience page, in Japanese yen, including consumption tax and service charge; they vary by party size and season. Nothing beyond the amount we confirm is charged on the day.",
      "Payment is by credit card or bank transfer, by the deadline we give you. Your payment is what confirms the booking. If payment has not arrived by then, the request lapses and nothing is charged. Bank transfer fees are yours.",
    ]},
    { heading: "4. Changes and cancellation", body: [
      "After confirmation, cancellations, date changes and reductions in party size incur the cancellation fees stated on the experience page. For the private geisha evening, fees may begin once formal arrangements start, including more than 14 days before the experience. The specific cancellation conditions disclosed and accepted before payment (when charges begin in Japan time and their amounts or rates) take precedence over these general terms, including for no-shows. Existing individually agreed cancellation conditions remain valid. Statutory consumer rights are unaffected. Refunds are made by the same method you paid, less those fees.",
      "If the host cannot provide the experience (no performer available, closure) or it cannot go ahead because of natural disaster or transport suspension, we offer an alternative date or refund you in full. Further losses such as flights or hotels are not covered.",
    ]},
    { heading: "5. On the day", body: [
      "The meeting point and time are given when the booking is confirmed. Arriving late may shorten the experience without refund; not arriving at all, without notice, is a 100% cancellation.",
      "Please follow the host's guidance on photography, food and drink, and conduct in their premises. Behaviour that seriously disturbs other guests or the host may end the experience without refund.",
      "Tell us about allergies, dietary needs and mobility when you request your date; what we do not know in advance may not be accommodated on the day.",
    ]},
    { heading: "6. Our responsibility", body: [
      "We are responsible for arranging the experience and for the interpreter guide. We are not liable for accidents, injury or damage to property during the experience unless caused by our or the host's intent or negligence. Travel insurance is recommended.",
      "In every case our liability is limited to the amount you paid us for the experience concerned.",
    ]},
    { heading: "7. Personal data", body: [
      "How we handle your details is set out in Privacy & cookies on this site.",
    ]},
    { heading: "8. Governing law", body: [
      "These terms are governed by the laws of Japan. The Tokyo District Court has exclusive jurisdiction in the first instance over any dispute arising from them or from an experience.",
      "This English text is authoritative; the Japanese and other language versions are provided for convenience and the English prevails where they differ.",
    ]},
    { heading: "9. Changes to these terms", body: [
      "We may revise these terms. The revised version applies from the moment it is published here, and the date below moves with it. A booking already confirmed stays under the terms in force when it was confirmed.",
    ]},
  ],
};

const TITLES: Record<Lang, { legal: string; terms: string }> = {
  en: { legal: "Legal notice", terms: "Terms of service" },
  ko: { legal: "일본 특정상거래법에 따른 표기", terms: "이용약관" },
  ja: { legal: "特定商取引法に基づく表記", terms: "利用規約" },
  es: { legal: "Aviso legal", terms: "Condiciones del servicio" },
  fr: { legal: "Mentions légales", terms: "Conditions d'utilisation" },
  "zh-tw": { legal: "法律聲明", terms: "使用條款" },
};

/** Japanese and English are written; the other locales show the English
 *  text under their own title until a native review exists. */
export function legalFor(lang: Lang): LegalCopy {
  if (lang === "ko") {
    const english = legalFor("en");
    const translated = koreanCopy(english);
    // These rows combine the base disclosure with dynamic golf and paid-booking
    // terms. Translate the changed geisha paragraphs separately to preserve
    // their Korean wording without changing the other booking products.
    const golf = koreanCopy(golfTerms("en"));
    const c = provisionalCopy("ko");
    const paid = `유료 가예약으로 명시된 체험은 위의 일반 조건보다 다음 조건이 우선합니다. ${c.note} ${c.cancellation} ${c.refund}`;
    for (const i of [13, 14]) {
      const body = LEGAL_EN.rows[i][1];
      translated.rows[i][1] = `${koreanCopy(body)} ${golf} ${paid}`;
    }
    return translated;
  }
  const base = lang === "ja" ? LEGAL_JA : LEGAL_EN;
  const golf = golfTerms(lang);
  return { ...base, title: TITLES[lang].legal, rows: base.rows.map(([label, body], i) => [label,
    [11, 13, 14].includes(i) ? `${body} ${golf} ${experienceTerms(lang)}` : i === 10 ? `${body} ${lang === "ja" ? "サイト上の決済ボタンからStripeの決済画面に進む場合もあります。" : "Some experiences also offer payment through a Stripe checkout opened directly from the website."}` : i === 16 ? transportCopy(body, lang) : body,
  ]) };
}
export function termsFor(lang: Lang): TermsCopy {
  if (lang === "ko") return koreanCopy(termsFor("en"));
  const base = lang === "ja" ? TERMS_JA : TERMS_EN;
  return { ...base, title: TITLES[lang].terms, sections: base.sections.map((s, i) => ({ ...s,
    body: i === 0 ? s.body.map(b => transportCopy(b, lang)) : [1,2,3].includes(i) ? [...s.body, golfTerms(lang), experienceTerms(lang)] : s.body,
  })) };
}

function experienceTerms(lang: Lang) {
  const c = provisionalCopy(lang === "ja" ? "ja" : "en");
  return (lang === "ja" ? "「仮予約として決済」と表示された体験には、上記に優先して以下が適用されます。" : "For experiences explicitly offered as a paid provisional booking, the following takes precedence: ") + `${c.note} ${c.cancellation} ${c.refund}`;
}

function golfTerms(lang: Lang) {
  const c = golfProcessCopy(lang === "ja" ? "ja" : "en");
  if (isArrangement()) return lang === "ja"
    ? `ゴルフ予約手配サービスには、上記に優先して次の条件が適用されます。${c.proposal} ${c.arrange} ${arrangementPolicy.ja.terms} 当社への支払いは予約手配料のみです。プレー代・カート・レンタル・昼食・キャディ代等はゴルフ場に直接お支払いいただきます。任意の英語アシスタントは別見積もりです。`
    : `For the golf course booking service, these specific conditions take precedence: ${c.proposal} ${c.arrange} ${arrangementPolicy.en.terms} Payment to us covers the booking service fee only. Green fees, cart, rentals, lunch and any course caddie are paid directly to the club. An optional English-speaking assistant is quoted separately.`;
  return lang === "ja"
    ? `プライベートゴルフは上記と異なり、次の条件が適用されます。${c.arrange} ${c.protection} お支払い時点から、ゴルフの体験ページおよび決済案内に記載した取消条件が適用されます。手配不可の場合は全額返金、天候によるコース閉鎖の場合は既発生費用を差し引いて返金します。`
    : `For private golf, the following specific conditions apply instead: ${c.arrange} ${c.protection} The cancellation conditions on the golf page and in the payment proposal apply from payment. Failure to arrange a suitable course results in a full refund; weather-related course closure is refunded less costs already incurred.`;
}
function transportCopy(body: string, lang: Lang) {
  if (isArrangement() && body.includes("ELNX TRAVEL")) return lang === "ja"
    ? "ゴルフ予約手配サービスは現地集合・現地解散で、送迎・宿泊は含みません。送迎をご希望の場合は許可を持つ運送会社をご紹介し、お客様がその会社と直接予約・契約・お支払いします。当社は送迎の予約・契約の代理や料金の回収を行いません。他の体験も、個別に記載がない限り現地集合・現地解散です。"
    : "The golf course booking service meets and ends at the course; transport and accommodation are not included. If requested, we introduce a licensed transport provider for you to book, contract and pay directly. We do not act as agent for the transport reservation or contract, or collect its fare. Other experiences meet and end on site unless specifically stated otherwise.";
  return lang === "ja" ? body.replace(/体験はいずれも現地集合・現地解散(?:で、送迎は含まれません|です)。/, "プライベートゴルフは体験ページに記載のホテル送迎を含みます。他の体験は、個別に記載がない限り現地集合・現地解散です。")
    : body.replace(/Every experience meets and ends on site(?:; transfers are not included)?\./, "Private golf includes the hotel transfers stated on its experience page. Other experiences meet and end on site unless specifically stated otherwise.");
}
