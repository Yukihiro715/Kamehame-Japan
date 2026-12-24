import type { Lang } from "./i18n";

// Only the Kyoto private geiko/maiko enquiry: individually agreed conditions before payment.
export const GEIKO_CANCELLATION_COPY: Record<Lang, { booking: string; title: string; flow: string }> = {
  "en": {
    "booking": "We reply within 24 hours with room availability, a price and the cancellation conditions, including when charges begin and their amounts or rates. That reply is not yet a booking. Once you accept the conditions and pay, the house begins formal room and performer arrangements at the agreed timing. The performer is confirmed separately. If we cannot provide the agreed experience and no suitable alternative is agreed, you receive a full refund.",
    "title": "Agree the conditions and pay — then formal arrangements begin",
    "flow": "Before payment, we confirm when cancellation charges may begin and the amounts or rates. Once you accept the conditions and pay, the house begins formal room and performer arrangements at the agreed timing. If we cannot provide the agreed experience and no suitable alternative is agreed, you receive a full refund."
  },
  "ja": {
    "booking": "24時間以内にお部屋の空き・料金・取消条件（発生時期、金額または割合）をご返信します。この時点ではまだ予約は成立しません。条件にご同意いただき、ご入金を確認した後、合意した時期にお部屋や出演者の正式手配を開始し、出演者の確保は別途ご案内します。合意した体験を提供できず、代替案にもご同意いただけない場合は全額返金します。",
    "title": "条件に同意してお支払い → 正式手配",
    "flow": "お支払い前に取消料が発生する時期と金額または割合をご案内します。条件へのご同意とご入金の確認後、合意した時期にお部屋・出演者の正式手配を開始します。合意した体験を提供できず、代替案にもご同意いただけない場合は全額返金します。"
  },
  "ko": {
    "booking": "24시간 이내에 방의 예약 가능 여부, 가격, 취소 조건(발생 시점 및 금액 또는 비율)을 안내합니다. 이 답변은 아직 예약이 아닙니다. 조건에 동의하고 결제가 확인되면 합의한 시점에 방과 출연자의 정식 수배를 시작하며, 출연자 확정은 별도로 안내합니다. 합의한 체험을 제공하지 못하고 적절한 대안에도 동의하지 않으시면 전액 환불해 드립니다.",
    "title": "조건에 동의하고 결제한 후 정식 수배 시작",
    "flow": "결제 전에 취소 수수료 발생 시점과 금액 또는 비율을 안내합니다. 조건에 동의하고 결제가 확인되면 합의한 시점에 방과 출연자의 정식 수배를 시작합니다. 합의한 체험을 제공하지 못하고 적절한 대안에도 동의하지 않으시면 전액 환불해 드립니다."
  },
  "es": {
    "booking": "Respondemos en 24 horas con la disponibilidad de la sala, el precio y las condiciones de cancelación, incluido cuándo empiezan los gastos y sus importes o porcentajes. Esa respuesta aún no constituye una reserva. Una vez aceptadas las condiciones y recibido el pago, la casa inicia la gestión formal de la sala y las artistas en el momento acordado; la confirmación de las artistas se comunica por separado. Si no podemos prestar la experiencia acordada y no se acepta una alternativa adecuada, recibirá un reembolso íntegro.",
    "title": "Acepte las condiciones y pague — comienza la gestión formal",
    "flow": "Antes del pago confirmamos cuándo pueden empezar los gastos de cancelación y los importes o porcentajes. Una vez aceptadas las condiciones y recibido el pago, la casa inicia la gestión formal de la sala y las artistas en el momento acordado. Si no podemos prestar la experiencia acordada y no se acepta una alternativa adecuada, recibirá un reembolso íntegro."
  },
  "fr": {
    "booking": "Nous répondons sous 24 heures avec la disponibilité de la salle, le prix et les conditions d’annulation, notamment le début des frais et leurs montants ou pourcentages. Cette réponse ne constitue pas encore une réservation. Après votre accord et votre paiement, la maison commence les démarches formelles pour la salle et les artistes au moment convenu ; la confirmation des artistes est communiquée séparément. Si nous ne pouvons pas assurer l’expérience convenue et qu’aucune solution adaptée n’est acceptée, vous serez intégralement remboursé.",
    "title": "Acceptez les conditions et payez — les démarches formelles commencent",
    "flow": "Avant le paiement, nous confirmons le début éventuel des frais d’annulation et leurs montants ou pourcentages. Après votre accord et votre paiement, la maison commence les démarches formelles pour la salle et les artistes au moment convenu. Si nous ne pouvons pas assurer l’expérience convenue et qu’aucune solution adaptée n’est acceptée, vous serez intégralement remboursé."
  },
  "zh-tw": {
    "booking": "我們會在24小時內回覆包廂空位、價格及取消條件，包括費用起算時點與金額或比例。此時尚未成立預約。您同意條件並付款後，店家將於約定的時點開始正式安排包廂及表演者，表演者的確認另行通知。若無法提供約定的體驗，且未能取得您對合適替代方案的同意，將全額退款。",
    "title": "同意條件並付款，再進行正式安排",
    "flow": "付款前，我們會確認可能產生取消費用的起算時點與金額或比例。您同意條件並確認付款後，店家將於約定時點開始正式安排包廂與表演者。若無法提供約定的體驗，且未能取得您對合適替代方案的同意，將全額退款。"
  }
};
