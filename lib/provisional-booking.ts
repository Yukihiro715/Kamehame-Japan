import type { Lang } from "@/lib/i18n";
import { privateTeaCheckoutConfigured } from "@/lib/private-tea-checkout-prices";

export const EXPERIENCE_POLICY_VERSION = "2026-10-22";
interface CheckoutProduct {
  price?: string;
  amount?: number;
  min: number;
  max: number;
  minCharge: number;
  adultOnly?: boolean;
  eligibilityRequired?: boolean;
  minimumAge?: number;
  timeOnConfirmation?: boolean;
  groupPricing?: boolean;
  privateTeaPricing?: boolean;
  catalogRates?: Record<number, string>;
  chargeByGroup?: boolean;
  ticketPrices?: Record<string, { price: string; amount: number }>;
}

export const EXPERIENCE_PRODUCTS: Record<string, CheckoutProduct> = {
  "asakusa-english-rakugo-walk": {
    min: 1, max: 10, minCharge: 1, minimumAge: 6,
    catalogRates: { 21500: "price_1UhrYoDpZ5Y8WoJ2KAKXuTLV" },
  },
  "tokyo-ninja-zen-night-walk": {
    min: 1, max: 10, minCharge: 1, minimumAge: 18,
    catalogRates: { 23500: "price_1UhrYwDpZ5Y8WoJ2wuBIEqY1" },
  },
  "tokyo-english-rakugo-edo-tokyo-museum": {
    min: 1, max: 20, minCharge: 1, minimumAge: 6,
    catalogRates: { 16500: "price_1UhrZ7DpZ5Y8WoJ2RHUHegZC" },
  },
  "tokyo-matcha-cultural-experience": {
    min: 1, max: 8, minCharge: 1,
    catalogRates: { 27000: "price_1UhrZGDpZ5Y8WoJ2Jv17DrID" },
  },
  "setagaya-omotesenke-tea-ceremony": {
    min: 2, max: 6, minCharge: 2, minimumAge: 18,
    catalogRates: { 25000: "price_1UgDSFDpZ5Y8WoJ2hs8gIZNA" },
  },
  "nerima-herbal-bath-private-spa": {
    min: 1, max: 3, minCharge: 1, minimumAge: 18, chargeByGroup: true,
    catalogRates: { 24000: "price_1UkF6cDpZ5Y8WoJ2fJ24g0G9", 42000: "price_1UgDPJDpZ5Y8WoJ29AtVqXN9", 60000: "price_1UgDOIDpZ5Y8WoJ2rjcgaDNJ" },
  },
  "yotsuya-tea-ceremony": {
    min: 1, max: 10, minCharge: 1, minimumAge: 19, timeOnConfirmation: true,
    catalogRates: { 16000: "price_1UgDOZDpZ5Y8WoJ23CGwcOw4", 17500: "price_1UgDO5DpZ5Y8WoJ2jhEdkPBx" },
  },
  "nihonbashi-japanese-dance-salon": {
    min: 1, max: 12, minCharge: 1, minimumAge: 6,
    catalogRates: { 21500: "price_1UgDOMDpZ5Y8WoJ2D9eVvVav" },
  },
  "nihonbashi-english-rakugo-salon": {
    min: 1, max: 12, minCharge: 1, minimumAge: 6,
    catalogRates: { 21500: "price_1UgDOXDpZ5Y8WoJ2NhKt8pQk" },
  },
  "nihonbashi-shamisen-salon": {
    min: 1, max: 12, minCharge: 1, minimumAge: 6,
    catalogRates: { 21500: "price_1UgDNmDpZ5Y8WoJ2EweEsIKm" },
  },
  "kyoto-garden-teahouse-tea-ceremony": {
    min: 1, max: 10, minCharge: 1, minimumAge: 4,
    catalogRates: { 25000: "price_1UgDO0DpZ5Y8WoJ2SSrYk4BX", 29000: "price_1UgDO4DpZ5Y8WoJ2BMKwjIlt", 37500: "price_1UgDOODpZ5Y8WoJ2W9rPNHk7", 44000: "price_1UgDOJDpZ5Y8WoJ2YMnCh21R" },
  },
  "kyoto-higashiyama-shared-tea-ceremony": {
    min: 1, max: 8, minCharge: 1, minimumAge: 13,
    catalogRates: { 11500: "price_1UgDPFDpZ5Y8WoJ2qmg9WDBX", 12500: "price_1UgDPJDpZ5Y8WoJ2iC2JlBZw" },
  },
  "kyoto-higashiyama-annex-tea-ceremony": {
    min: 2, max: 5, minCharge: 1, minimumAge: 4,
    catalogRates: { 19000: "price_1UgDNrDpZ5Y8WoJ2rJ8B6BA5", 21500: "price_1UgDNzDpZ5Y8WoJ2vwv7nkE2" },
  },
  "arashiyama-ninja-experience": { price: "price_1UgCZvDpZ5Y8WoJ2XYwldRuM", amount: 17500, min: 1, max: 12, minCharge: 1 },
  "arashiyama-japanese-knife-workshop": { price: "price_1UgCZqDpZ5Y8WoJ2ihYXKRqe", amount: 27000, min: 1, max: 19, minCharge: 1, eligibilityRequired: true },
  "arashiyama-shuriken-casting": { price: "price_1UgCr9DpZ5Y8WoJ2LZlJ5yQw", amount: 20000, min: 1, max: 12, minCharge: 1, eligibilityRequired: true },
  "tokyo-idol-live-night": {
    price: "price_1UgCa0DpZ5Y8WoJ2bS41kTPt", amount: 12000, min: 1, max: 8, minCharge: 1,
    ticketPrices: {
      standard: { price: "price_1UgCa0DpZ5Y8WoJ2bS41kTPt", amount: 12000 },
      front: { price: "price_1UgCa6DpZ5Y8WoJ2cjI7cedy", amount: 19000 },
    },
  },
  "kyoto-higashiyama-private-tea-ceremony": { price: "", amount: 16500, min: 1, max: 5, minCharge: 1, eligibilityRequired: true, privateTeaPricing: true },
  "osaka-kendo-experience-tour": { price: "price_1UbZ5JDpZ5Y8WoJ2MzJXExjV", amount: 27500, min: 2, max: 13, minCharge: 2, adultOnly: true },
  "kyoto-kendo-experience-tour": { price: "price_1UbZ5QDpZ5Y8WoJ2sAFlZBh4", amount: 27500, min: 2, max: 13, minCharge: 2, adultOnly: true },
  "nagoya-kendo-experience-tour": { price: "price_1UbZ5lDpZ5Y8WoJ2DdsG1Oxk", amount: 27500, min: 2, max: 13, minCharge: 2, adultOnly: true },
  "okinawa-kendo-experience-tour": { price: "price_1UbZ5sDpZ5Y8WoJ2SBhwqCZp", amount: 27500, min: 2, max: 13, minCharge: 2, adultOnly: true },
  "kanazawa-kendo-experience-tour": { price: "price_1UbZ5zDpZ5Y8WoJ2YW6CZEMR", amount: 27500, min: 2, max: 13, minCharge: 2, adultOnly: true },
  "himeji-kendo-experience-tour": { price: "price_1UbZ67DpZ5Y8WoJ26bZ15AHl", amount: 27500, min: 2, max: 13, minCharge: 2, adultOnly: true },
  "dotonbori-ramen-class": { price: "price_1UTESxDpZ5Y8WoJ22NGPt3xy", amount: 26500, min: 1, max: 16, minCharge: 1 },
  "tokyo-kendo-experience-tour": { price: "price_1UbZ5DDpZ5Y8WoJ2WS6iraQf", amount: 27500, min: 2, max: 13, minCharge: 2, adultOnly: true },
  "shibuya-ramen-class": { price: "price_1USyuLDpZ5Y8WoJ2Er2OtMAL", amount: 26500, min: 1, max: 16, minCharge: 1 },
  "nihonbashi-kendo-experience": { price: "price_1UbYxmDpZ5Y8WoJ2OBTFjIUZ", amount: 26500, min: 1, max: 8, minCharge: 1, eligibilityRequired: true, timeOnConfirmation: true },
  "nihonbashi-bushido-experience": { price: "price_1UbYy4DpZ5Y8WoJ2DrRDcGXv", amount: 16500, min: 2, max: 8, minCharge: 2, eligibilityRequired: true, timeOnConfirmation: true },
  "kanji-name-calligraphy": { price: "price_1UbZREDpZ5Y8WoJ2yQP9RmS2", amount: 21500, min: 2, max: 4, minCharge: 2 },
};

export function checkoutProductConfigured(slug: string) {
  const product = EXPERIENCE_PRODUCTS[slug];
  if (!product) return false;
  if (product.privateTeaPricing) return privateTeaCheckoutConfigured();
  return !product.catalogRates || Object.values(product.catalogRates).every(price => /^price_[A-Za-z0-9]+$/.test(price));
}

export function checkoutRequiresEligibility(slug: string) {
  const product = EXPERIENCE_PRODUCTS[slug];
  return !!(product?.adultOnly || product?.eligibilityRequired || product?.groupPricing || product?.minimumAge);
}

const copy = {
  ko: {
    verify: "이 페이지에서 아직 결제를 확인할 수 없습니다. 이미 결제하셨다면 다시 결제하지 마시고 hello@kamehame-japan.com으로 문의하세요. 결제만으로 예약이 확정되지는 않습니다.",
    cta: "결제하기", heading: "희망일 신청 및 결제", paid: "결제 완료 · 예약 확정 대기 중",
    pending: "결제가 완료되었습니다. 시설에 예약 가능 여부를 확인하는 동안은 가예약 상태입니다. 별도의 예약 확정 안내를 받은 후 방문해 주세요.",
    note: "결제하면 가예약이 접수됩니다. 표시된 날짜와 시간은 희망 일정으로, 실시간 예약 가능 여부와 다릅니다. 시설에 확인한 후 별도로 예약 확정 안내를 드립니다.",
    refund: "희망 일정에 예약할 수 없는 경우 다른 일정을 제안합니다. 대체 일정에 합의하지 못하면 원래 결제 수단으로 전액 환불해 드립니다.",
    consent: "결제만으로 예약이 확정되지 않음을 이해하며 아래 취소 조건과 이용약관에 동의합니다.",
    cancellation: "고객이 취소하는 경우 결제 시점부터 표시된 취소 조건이 적용됩니다. 예약이 불가능하고 대체 일정에 합의하지 못하면 전액 환불됩니다.",
    adult: "참가자 전원이 만 14세 이상입니다. 만 9~13세 어린이는 결제 전에 견적을 요청하세요.",
    standard: "기본 체험 요금입니다. 할랄 추가 요금, 특별 요청 또는 어린이 요금은 결제 전에 문의하세요.",
    processing: "결제 처리 중입니다. 결제가 확인되면 이메일로 알려 드립니다. 다시 결제하지 마세요.",
    retry: "결제 화면을 열 수 없습니다. 이 양식만으로는 카드 결제가 이루어지지 않습니다. 이미 결제하셨다면 재시도 전에 문의하세요.",
    receipt: "결제 확인 안내와 가예약 번호를 이메일로 보내 드립니다.",
    flow: [{ title: "희망일 선택", body: "시간과 인원을 선택한 후 연락처를 입력하세요." }, { title: "안전하게 결제", body: "Stripe에서 표시된 총액을 결제하세요. 아직 가예약 상태입니다." }, { title: "예약 확정 안내", body: "시설에 확인한 후 확정 내용을 이메일로 보내 드립니다. 예약이 불가능하면 다른 일정을 제안하거나 전액 환불해 드립니다." }],
  },
  en: {
    verify: "We cannot yet verify your payment on this page. If you have paid, please do not pay again. Contact hello@kamehame-japan.com; payment alone does not confirm a provisional booking.",
    cta: "Continue to payment", heading: "Request your date & pay", paid: "Payment received — confirmation pending",
    pending: "Your payment has been received. Your booking is provisional while we check availability with the host. Please wait for our separate booking confirmation before travelling to the venue.",
    note: "Pay now to submit a provisional booking. Dates and times shown are request options, not live availability. We confirm your booking separately after checking with the host.",
    refund: "If your requested slot is unavailable, we will offer alternatives. If no suitable alternative is agreed, we will refund your payment in full to the original payment method.",
    consent: "I understand that payment does not confirm availability. I agree to the cancellation conditions below and the terms of service.",
    cancellation: "Customer cancellations are subject to the displayed cancellation conditions from payment. The full-refund guarantee applies if we cannot arrange your booking and no suitable alternative is agreed.",
    adult: "All participants are aged 14 or over. For children aged 9–13, contact us for a quote before paying.",
    standard: "This payment covers the standard experience. Please contact us before paying for halal supplements, special arrangements or a child-price quote.",
    processing: "Your payment is processing. We will email you when payment is confirmed. Please do not pay again.",
    retry: "We could not open checkout. Please try again; this form does not charge your card. If you already paid, contact us before retrying.",
    receipt: "We will email your payment acknowledgement and provisional booking reference.",
    flow: [{ title: "Choose your preferred date", body: "Select a time and number of guests, then enter your contact details." }, { title: "Pay securely", body: "Pay the displayed total through Stripe. Your booking remains provisional." }, { title: "Receive your booking confirmation", body: "We check with the host and email your confirmed arrangements. If unavailable, we offer alternatives or a full refund." }],
  },
  ja: {
    verify: "この画面ではまだお支払いを確認できていません。既に決済した場合は重ねて支払わず、hello@kamehame-japan.comへお問い合わせください。仮予約商品は決済だけでは予約確定になりません。",
    cta: "決済へ進む", heading: "希望日時を選んで仮予約・決済", paid: "お支払い完了・予約確定待ち",
    pending: "お支払いを確認しました。現在は仮予約で、施設に空き状況を確認しています。別途お送りする予約確定メールをお待ちいただき、確定前には会場へお越しにならないでください。",
    note: "仮予約として先にお支払いいただきます。表示日時はリクエスト可能な候補で、実際の空き枠ではありません。施設への確認後、別途予約確定をご案内します。",
    refund: "ご希望枠が満席の場合は代替日時をご提案します。合意できる代替案がなければ、お支払いと同じ方法で全額返金します。",
    consent: "決済時点では空き枠・予約が確定しないことを理解し、以下のキャンセル条件と利用規約に同意します。",
    cancellation: "お客様都合のお取消しには、お支払い時点から表示のキャンセル条件が適用されます。手配できず、合意できる代替案がない場合は全額返金します。",
    adult: "参加者全員が14歳以上です。9〜13歳のお子様がいる場合は、決済前に個別見積もりをご依頼ください。",
    standard: "通常プランの料金です。ハラールの追加料金・特別手配・子供料金のお見積もりは、決済前にお問い合わせください。",
    processing: "お支払いを処理中です。入金確認後にメールでご案内します。重ねてお支払いしないでください。",
    retry: "決済画面を開けませんでした。もう一度お試しください。このフォームだけでは請求は発生しません。既に決済した場合は、再操作せずお問い合わせください。",
    receipt: "お支払い受付メールと仮予約番号をお送りします。",
    flow: [{ title: "希望日時を選択", body: "ご希望日時・人数・連絡先を入力します。" }, { title: "仮予約として決済", body: "Stripeで表示の総額をお支払いいただきます。この時点では仮予約です。" }, { title: "施設確認後に予約確定", body: "空き状況を確認して予約確定メールをお送りします。満席の場合は代替案をご提案し、調整できなければ全額返金します。" }],
  },
  es: {
    verify: "Todavía no podemos verificar el pago en esta página. Si ya pagaste, no vuelvas a pagar. Contacta con hello@kamehame-japan.com. El pago por sí solo no confirma una reserva provisional.",
    cta: "Continuar al pago", heading: "Solicita tu fecha y paga", paid: "Pago recibido — pendiente de confirmación",
    pending: "Hemos recibido tu pago. La reserva es provisional mientras comprobamos la disponibilidad con el anfitrión. Espera nuestro correo de confirmación antes de acudir al lugar.",
    note: "Paga ahora para solicitar una reserva provisional. Las fechas y horas son opciones de solicitud, no disponibilidad en tiempo real. Confirmaremos la reserva por separado.",
    refund: "Si no hay disponibilidad, ofreceremos alternativas. Si no acordamos una alternativa adecuada, reembolsaremos el importe íntegro al método de pago original.",
    consent: "Entiendo que el pago no confirma la disponibilidad y acepto las condiciones de cancelación indicadas y los términos del servicio.",
    cancellation: "Las condiciones de cancelación indicadas se aplican desde el pago. Si no podemos organizar la reserva y no acordamos una alternativa adecuada, recibirás un reembolso íntegro.",
    adult: "Todos los participantes tienen al menos 14 años. Para niños de 9 a 13 años, solicita un presupuesto antes de pagar.",
    standard: "El pago cubre la experiencia estándar. Consúltanos antes de pagar por suplementos halal, servicios especiales o tarifas infantiles.",
    processing: "Tu pago se está procesando. Te avisaremos por correo cuando se confirme. No vuelvas a pagar.",
    retry: "No hemos podido abrir la página de pago. Inténtalo de nuevo; este formulario no cobra tu tarjeta. Si ya pagaste, contáctanos antes de repetir.",
    receipt: "Te enviaremos por correo el acuse de pago y la referencia de reserva provisional.",
    flow: [{ title: "Elige tu fecha", body: "Selecciona la hora, el número de participantes y tus datos de contacto." }, { title: "Paga de forma segura", body: "Paga el total indicado a través de Stripe. La reserva sigue siendo provisional." }, { title: "Recibe la confirmación", body: "Comprobamos la disponibilidad y confirmamos por correo. Si no es posible, ofrecemos alternativas o un reembolso íntegro." }],
  },
  fr: {
    verify: "Nous ne pouvons pas encore vérifier votre paiement sur cette page. Si vous avez payé, ne payez pas à nouveau. Contactez hello@kamehame-japan.com. Le paiement seul ne confirme pas une réservation provisoire.",
    cta: "Continuer vers le paiement", heading: "Demandez votre date et payez", paid: "Paiement reçu — confirmation en attente",
    pending: "Nous avons reçu votre paiement. Votre réservation reste provisoire pendant la vérification auprès de l’hôte. Attendez notre e-mail de confirmation avant de vous rendre sur place.",
    note: "Payez maintenant pour soumettre une réservation provisoire. Les dates et horaires sont des choix de demande, pas des disponibilités en temps réel. Nous confirmerons séparément votre réservation.",
    refund: "Si le créneau est indisponible, nous proposerons des alternatives. Si aucune alternative convenable n’est convenue, le paiement sera intégralement remboursé par le moyen de paiement initial.",
    consent: "Je comprends que le paiement ne confirme pas la disponibilité et j’accepte les conditions d’annulation indiquées et les conditions générales.",
    cancellation: "Les conditions d’annulation indiquées s’appliquent dès le paiement. Si nous ne pouvons pas organiser votre réservation et qu’aucune alternative ne convient, vous serez intégralement remboursé.",
    adult: "Tous les participants ont au moins 14 ans. Pour les enfants de 9 à 13 ans, demandez un devis avant de payer.",
    standard: "Ce paiement couvre l’expérience standard. Contactez-nous avant de payer pour un supplément halal, une prestation particulière ou un tarif enfant.",
    processing: "Votre paiement est en cours de traitement. Nous vous informerons par e-mail dès sa confirmation. Ne payez pas une seconde fois.",
    retry: "Impossible d’ouvrir la page de paiement. Réessayez ; ce formulaire ne débite pas votre carte. Si vous avez déjà payé, contactez-nous avant de recommencer.",
    receipt: "Vous recevrez par e-mail l’accusé de paiement et la référence de réservation provisoire.",
    flow: [{ title: "Choisissez votre date", body: "Indiquez l’horaire, le nombre de participants et vos coordonnées." }, { title: "Payez en toute sécurité", body: "Payez le total indiqué via Stripe. Votre réservation reste provisoire." }, { title: "Recevez la confirmation", body: "Nous vérifions auprès de l’hôte puis confirmons par e-mail. En cas d’indisponibilité, nous proposons des alternatives ou un remboursement intégral." }],
  },
  "zh-tw": {
    verify: "此頁面尚無法確認付款。如您已付款，請勿重複付款，請聯絡hello@kamehame-japan.com。暫訂方案不會僅因付款而確認預約。",
    cta: "前往付款", heading: "選擇日期並付款暫訂", paid: "付款完成・等候預約確認",
    pending: "已收到您的付款。目前為暫訂，我們正在向主辦單位確認名額。請等候另行寄出的預約確認郵件，確認前請勿前往會場。",
    note: "請先付款提交暫訂。顯示的日期與時間為可提出申請的選項，並非即時空位。我們確認後會另行通知預約結果。",
    refund: "若所選時段已滿，我們會提供替代方案。若無法達成合適的替代安排，將以原付款方式全額退款。",
    consent: "我理解付款不代表名額或預約已確認，並同意下方取消條款與服務條款。",
    cancellation: "付款後，旅客自行取消適用所列取消條款。若我們無法安排，且未能達成合適替代方案，將全額退款。",
    adult: "所有參加者皆年滿14歲。如有9至13歲兒童，請於付款前聯絡我們取得報價。",
    standard: "此費用適用一般方案。清真附加費、特殊安排或兒童報價，請於付款前聯絡我們。",
    processing: "付款處理中。我們確認入帳後會寄出郵件，請勿重複付款。",
    retry: "無法開啟付款頁面，請再試一次。此表單本身不會扣款。如已付款，請先聯絡我們。",
    receipt: "我們將寄出付款收訖郵件與暫訂編號。",
    flow: [{ title: "選擇希望日期", body: "選擇時間、人數並輸入聯絡資料。" }, { title: "付款暫訂", body: "透過Stripe支付顯示的總額。此時仍為暫訂。" }, { title: "等候預約確認", body: "向主辦單位確認後寄出確認郵件。如已滿，將提出替代方案，無法協調則全額退款。" }],
  },
};
export const provisionalCopy = (lang: Lang) => copy[lang];

const geikoAdultCopy: Record<Lang, string> = {
  en: "All participants are aged 12 or over. For children aged 11 or under, contact us for a quote before paying.",
  ko: "모든 참가자가 만 12세 이상입니다. 만 11세 이하는 결제 전 견적을 요청하세요.",
  ja: "参加者全員が12歳以上です。11歳以下のお子様がいる場合は、決済前に個別見積もりをご依頼ください。",
  es: "Todos los participantes tienen al menos 12 años. Para menores de 12 años, solicita un presupuesto antes de pagar.",
  fr: "Tous les participants ont au moins 12 ans. Pour les moins de 12 ans, demandez un devis avant de payer.",
  "zh-tw": "所有參加者皆年滿12歲。如有11歲以下兒童，請於付款前聯絡我們取得報價。",
};
const nihonbashiEligibility: Record<Lang, { kendo: string; bushido: string; time: string }> = {
  en: { kendo: "All participants are aged 16–64. For ages 6–15 or 65+, request a quote before paying so we can apply the correct rate.", bushido: "All participants are aged 15 or over.", time: "The start time will be arranged with the dojo after payment. Add your preferred time of day in the notes. If no suitable time is agreed, you receive a full refund." },
  ko: { kendo: "모든 참가자가 만 16~64세입니다. 만 6~15세 또는 만 65세 이상은 결제 전 견적을 요청하세요.", bushido: "모든 참가자가 만 15세 이상입니다.", time: "결제 후 도장과 시작 시간을 조율합니다. 희망 시간대를 메모에 남겨 주세요. 적합한 시간에 합의하지 못하면 전액 환불해 드립니다." },
  ja: { kendo: "参加者全員が16〜64歳です。6〜15歳または65歳以上の方がいる場合は、適切な料金をご案内するため決済前に個別見積もりをご依頼ください。", bushido: "参加者全員が15歳以上です。", time: "開始時刻は決済後に道場と調整します。ご希望の時間帯を備考欄にご記入ください。合意できる時刻がなければ全額返金します。" },
  es: { kendo: "Todos los participantes tienen entre 16 y 64 años. Para edades de 6–15 o 65+, solicita un presupuesto antes de pagar para aplicar la tarifa correcta.", bushido: "Todos los participantes tienen al menos 15 años.", time: "La hora se coordina con el dojo después del pago. Indica tu horario preferido en las notas. Si no acordamos una hora adecuada, recibirás un reembolso íntegro." },
  fr: { kendo: "Tous les participants ont entre 16 et 64 ans. Pour les 6–15 ans ou les 65 ans et plus, demandez un devis avant de payer afin d’appliquer le bon tarif.", bushido: "Tous les participants ont au moins 15 ans.", time: "L’heure sera convenue avec le dojo après le paiement. Indiquez votre préférence dans les notes. Si aucun horaire ne convient, vous serez intégralement remboursé." },
  "zh-tw": { kendo: "所有參加者皆為16至64歲。如有6至15歲或65歲以上參加者，請先取得適用報價再付款。", bushido: "所有參加者皆年滿15歲。", time: "開始時間將於付款後與道場協調。請在備註填寫希望時段。若無法達成合適時間，將全額退款。" },
};
export const checkoutTimeCopy = (lang: Lang, slug: string) =>
  slug === "yotsuya-tea-ceremony" ? catalogCopy[lang].yotsuyaTime : nihonbashiEligibility[lang].time;
const privateTeaCopy: Record<Lang, { eligibility: string; standard: string }> = {
  en: { eligibility: "All participants are aged 4 or over. Children pay the same rate as adults.", standard: "This payment covers the private tea ceremony only. Kimono rental and special arrangements require a separate quote before payment." },
  ko: { eligibility: "모든 참가자는 4세 이상이어야 합니다. 어린이들은 성인과 동일한 요금을 지불합니다.", standard: "이 결제는 사적 차 의식만을 다룹니다. 기모노 대여 및 특별安排에는 결제 전 별도의 인용이 필요합니다." },
  ja: { eligibility: "参加者全員が4歳以上です。お子様も大人と同料金です。", standard: "貸切茶道体験のみの料金です。着物レンタル・特別手配は、決済前に個別見積もりをご依頼ください。" },
  es: { eligibility: "Todos los participantes tienen al menos 4 años. Los niños pagan la misma tarifa que los adultos.", standard: "El pago cubre solo la ceremonia privada del té. El alquiler de kimono y los servicios especiales requieren un presupuesto antes de pagar." },
  fr: { eligibility: "Tous les participants ont au moins 4 ans. Le tarif enfant est identique au tarif adulte.", standard: "Ce paiement couvre uniquement la cérémonie privée du thé. La location de kimono et les prestations particulières nécessitent un devis avant le paiement." },
  "zh-tw": { eligibility: "所有參加者皆年滿4歲。兒童與成人同價。", standard: "此費用僅包含私人茶道體驗。和服租借與特殊安排請先取得個別報價再付款。" },
};
const workshopCopy: Record<Lang, { ninja: string; knife: string; age: string }> = {
  en: { ninja: "This payment covers the regular session. For costumes or a private session, request a quote before paying.", knife: "This payment covers the regular workshop. For private groups or special arrangements, request a quote before paying.", age: "All participants are aged 6 or over." },
  ko: { ninja: "이 결제는 정규 세션을 커버합니다. 의상 또는 개인 세션의 경우, 결제 전에 견적을 요청하세요.", knife: "이 결제는 정식 워크샵을 다루는 것입니다. 사적 그룹이나 특별한 준비를 위해선 결제하기 전에 견적을 요청하세요.", age: "모든 참가자는 6세 이상입니다." },
  ja: { ninja: "通常体験の料金です。衣装や貸切をご希望の場合は、決済前に個別見積もりをご依頼ください。", knife: "通常体験の料金です。貸切や特別手配をご希望の場合は、決済前に個別見積もりをご依頼ください。", age: "参加者全員が6歳以上です。" },
  es: { ninja: "El pago cubre la sesión regular. Si deseas un traje o una sesión privada, solicita un presupuesto antes de pagar.", knife: "El pago cubre el taller regular. Para grupos privados o peticiones especiales, solicita un presupuesto antes de pagar.", age: "Todos los participantes tienen al menos 6 años." },
  fr: { ninja: "Le paiement couvre la séance standard. Pour un costume ou une séance privée, demandez un devis avant de payer.", knife: "Le paiement couvre l’atelier standard. Pour un groupe privé ou une demande particulière, demandez un devis avant de payer.", age: "Tous les participants ont au moins 6 ans." },
  "zh-tw": { ninja: "此費用適用於一般場次。如需忍者服裝或包場，請先詢價再付款。", knife: "此費用適用於一般工作坊。如需包場或特別安排，請先詢價再付款。", age: "所有參加者皆年滿6歲。" },
};
const decorativeCastingCopy: Record<Lang, string> = {
  en: "This payment covers the regular workshop for a decorative piece, in standard or mini size. Enter your preferred sizes in the notes. Private sessions require a separate quote.",
  ko: "이 결제는 표준 또는 미니 사이즈의 장식용 작품을 위한 정기 워크샵을 커버합니다. 원하는 사이즈를 노트에 입력하세요. 개인 세션의 경우 별도의 견적이 필요합니다.",
  ja: "装飾用の作品を作る通常体験の料金です。標準・ミニの希望は備考欄にご記入ください。貸切は個別見積もりです。",
  es: "Este pago cubre el taller regular de una pieza decorativa en tamaño estándar o mini. Indica los tamaños que prefieres en las notas. Las sesiones privadas requieren un presupuesto aparte.",
  fr: "Ce paiement couvre l’atelier standard pour une pièce décorative, en taille standard ou mini. Indiquez vos tailles préférées dans les remarques. Les séances privées font l’objet d’un devis.",
  "zh-tw": "此費用適用於製作裝飾品的一般場次，可選標準或迷你尺寸。請在備註中填寫希望的尺寸。包場另行報價。",
};
const idolCopy: Record<Lang, { standard: string; cancellation: string }> = {
  en: { standard: "This payment covers the selected ticket type. Each guest pays the ¥700 drink charge at the venue.", cancellation: "Once the booking is confirmed, tickets cannot be changed, cancelled or refunded. If the organiser cancels the performance, you receive a full refund." },
  ko: { standard: "이 결제는 선택한 티켓 유형을 커버합니다. 각 게스트는 장소에서 700엔의 음료료를 지불합니다.", cancellation: "예약이 확정되면 티켓을 변경, 취소 또는 환불할 수 없습니다. 주최자가 공연을 취소하는 경우 전액 환불됩니다." },
  ja: { standard: "選択した券種のチケット代です。ドリンク代700円／人は会場でお支払いください。", cancellation: "予約確定後は変更・キャンセル・返金ができません。主催者が公演を中止した場合は全額返金します。" },
  es: { standard: "El pago cubre la entrada seleccionada. Cada persona paga ¥700 por la bebida en la sala.", cancellation: "Tras confirmarse la reserva, las entradas no admiten cambios, cancelaciones ni reembolsos. Si la organización cancela la función, se reembolsa el importe íntegro." },
  fr: { standard: "Le paiement couvre le billet sélectionné. Chaque personne règle la boisson de 700 ¥ à la salle.", cancellation: "Une fois la réservation confirmée, les billets ne peuvent être ni modifiés, ni annulés, ni remboursés. Si l’organisateur annule le spectacle, vous recevez un remboursement intégral." },
  "zh-tw": { standard: "此費用是所選票種的票價。每位參加者須在現場另付700日圓飲品費。", cancellation: "預訂確認後，門票無法變更、取消或退款。主辦方取消演出時將全額退款。" },
};
const catalogCopy: Record<Lang, { minimumAge: (age: number) => string; standard: string; tea: string; spa: string; yotsuyaTime: string; salons: string }> = {
  en: {
    minimumAge: age => `All participants are aged ${age} or over.`,
    standard: "This payment covers the standard experience. Request a quote for special arrangements or any separate child or youth rates.",
    tea: "This payment covers the tea ceremony. Request a quote for kimono rental, applicable child rates or special arrangements.",
    spa: "This payment covers the private spa experience at the adult group rate. Request a quote if a child is joining.",
    yotsuyaTime: "The host confirms the start time after payment. Enter your preferred afternoon time in the notes.",
    salons: "This payment covers the regular shared performance. The organiser confirms whether the day will go ahead once at least three guests are booked across its sessions. Private sessions are quoted separately.",
  },
  ko: {
    minimumAge: age => `모든 참가자가 만 ${age}세 이상입니다.`,
    standard: "기본 체험 요금입니다. 특별 요청 및 어린이·청소년 요금은 별도로 견적을 요청하세요.",
    tea: "다도 체험 요금입니다. 기모노 대여, 어린이 요금 및 특별 요청은 별도로 견적을 요청하세요.",
    spa: "성인 그룹의 전용 스파 이용 요금입니다. 어린이를 동반하는 경우 견적을 요청하세요.",
    yotsuyaTime: "결제 후 주최자가 시작 시간을 확인합니다. 오후 희망 시간을 메모에 남겨 주세요.",
    salons: "이 결제는 다른 관객과 함께 보는 일반 공연에 해당합니다. 당일 여러 회차에 걸쳐 총 3명 이상이 예약하면 주최 측에서 진행 여부를 확정합니다. 단독 공연은 별도 견적입니다.",
  },
  ja: {
    minimumAge: age => `参加者全員が${age}歳以上です。`,
    standard: "通常体験の料金です。子供・青少年料金や特別手配は、個別見積もりをご利用ください。",
    tea: "茶道体験の料金です。着物レンタル、適用される子供料金、特別手配は個別見積もりをご利用ください。",
    spa: "大人のグループ向け貸切スパ料金です。お子様が参加する場合は、個別見積もりをご利用ください。",
    yotsuyaTime: "開始時刻はお支払い後に主催者と調整します。ご希望の午後の時間帯を備考欄にご記入ください。",
    salons: "通常の相席公演の料金です。主催者は、当日の全公演を合わせて3名以上の予約を条件に開催を判断します。貸切は個別見積もりです。",
  },
  es: {
    minimumAge: age => `Todos los participantes tienen al menos ${age} años.`,
    standard: "El pago cubre la experiencia estándar. Solicita un presupuesto para tarifas infantiles o juveniles y servicios especiales.",
    tea: "El pago cubre la ceremonia del té. Solicita un presupuesto para alquilar un kimono, aplicar tarifas infantiles o gestionar peticiones especiales.",
    spa: "El pago cubre el spa privado con la tarifa de grupo de adultos. Solicita un presupuesto si participa un menor.",
    yotsuyaTime: "El anfitrión confirma la hora de inicio tras el pago. Indica en las notas qué hora de la tarde prefieres.",
    salons: "El pago cubre la función compartida. El organizador confirma si se celebra al alcanzar tres reservas en total para las funciones del día. Las funciones privadas se cotizan por separado.",
  },
  fr: {
    minimumAge: age => `Tous les participants sont âgés de ${age} ans ou plus.`,
    standard: "Le paiement couvre l’expérience standard. Demandez un devis pour les tarifs enfant ou jeune et les prestations particulières.",
    tea: "Le paiement couvre la cérémonie du thé. Demandez un devis pour la location de kimono, les tarifs enfant applicables ou les prestations particulières.",
    spa: "Le paiement couvre le spa privatif au tarif de groupe adulte. Demandez un devis si un enfant participe.",
    yotsuyaTime: "L’hôte confirme l’heure après le paiement. Indiquez votre préférence pour l’après-midi dans les remarques.",
    salons: "Le paiement couvre la représentation partagée. L’organisateur confirme la séance si trois personnes au moins réservent pour l’ensemble de la journée. Les séances privées font l’objet d’un devis.",
  },
  "zh-tw": {
    minimumAge: age => `所有參加者皆年滿${age}歲。`,
    standard: "此費用適用於一般體驗。兒童、青少年優惠與特殊安排請另行詢價。",
    tea: "此費用適用於茶道體驗。和服租借、適用的兒童優惠與特殊安排請另行詢價。",
    spa: "此費用適用於成人團體的私人水療體驗。如有兒童參與，請另行詢價。",
    yotsuyaTime: "主辦方將於付款後確認開始時間。請在備註填寫希望的下午時段。",
    salons: "此費用適用於一般共席演出。當日各場次合計至少有三位觀眾預訂，主辦方才會確認是否演出。包場費用另議。",
  },
};

export function checkoutStandardCopy(lang: Lang, slug: string) {
  if (slug === "tokyo-idol-live-night") return idolCopy[lang].standard;
  if (slug === "arashiyama-ninja-experience") return workshopCopy[lang].ninja;
  if (slug === "arashiyama-shuriken-casting") return decorativeCastingCopy[lang];
  if (slug === "arashiyama-japanese-knife-workshop") return workshopCopy[lang].knife;
  if (EXPERIENCE_PRODUCTS[slug]?.privateTeaPricing) return privateTeaCopy[lang].standard;
  if (!EXPERIENCE_PRODUCTS[slug]?.catalogRates) return copy[lang].standard;
  const c = catalogCopy[lang];
  if (slug === "nerima-herbal-bath-private-spa") return c.spa;
  if (slug.startsWith("nihonbashi-")) return c.salons;
  if (slug === "kyoto-higashiyama-shared-tea-ceremony" || slug === "kyoto-higashiyama-annex-tea-ceremony") return c.tea;
  return c.standard;
}
export const checkoutCancellationCopy = (lang: Lang, slug: string) => slug === "tokyo-idol-live-night" ? idolCopy[lang].cancellation : copy[lang].cancellation;
export function checkoutAdultCopy(lang: Lang, slug: string) {
  const minimumAge = EXPERIENCE_PRODUCTS[slug]?.minimumAge;
  if (minimumAge) return catalogCopy[lang].minimumAge(minimumAge);
  return (slug === "arashiyama-japanese-knife-workshop" || slug === "arashiyama-shuriken-casting") ? workshopCopy[lang].age : EXPERIENCE_PRODUCTS[slug]?.privateTeaPricing ? privateTeaCopy[lang].eligibility : slug === "nihonbashi-kendo-experience" ? nihonbashiEligibility[lang].kendo : slug === "nihonbashi-bushido-experience" ? nihonbashiEligibility[lang].bushido : slug === "evening-with-geiko" ? geikoAdultCopy[lang] : copy[lang].adult;
}
