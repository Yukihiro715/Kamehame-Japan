"use client";

import Link from "next/link";
import { useState } from "react";
import { api, errorText, jst, PortalError, yen } from "../client";
import { tx } from "../i18n";
import { Button, Notice } from "../ui";
import type { QuoteView } from "../case-common";

export function WholesaleCardPayment({ caseId, quote, manual, enabled, reload }: {
  caseId: string; quote: QuoteView; manual: boolean; enabled: boolean; reload: () => Promise<unknown>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [needsCard, setNeedsCard] = useState(false);
  const status = quote.authorization?.status;
  const deadline = quote.authorization?.captureBefore;

  async function authorize() {
    setBusy(true);
    setError("");
    setNeedsCard(false);
    try {
      const path = `hotel/cases/${caseId}`;
      const body = { quoteId: quote.id, agreedAmountJpy: quote.payOnAgreement ? quote.totalJpy : undefined };
      const result = await api<{ url?: string; publishableKey?: string; clientSecret?: string }>("POST", `${path}/pay-wholesale`, body);
      if (result.url) { window.location.assign(result.url); return; }
      if (result.clientSecret && result.publishableKey) {
        const { loadStripe } = await import("@stripe/stripe-js/pure");
        const stripe = await loadStripe(result.publishableKey);
        if (!stripe) throw new Error(tx("Stripeに接続できませんでした。", "Could not connect to Stripe.", "Error de conexión con Stripe."));
        const confirmed = await stripe.confirmCardPayment(result.clientSecret);
        if (confirmed.error) throw new Error(confirmed.error.message || tx("カードの手続きに失敗しました。", "Card payment could not be completed.", "No se pudo completar el pago con tarjeta."));
      }
      await api("POST", `${path}/refresh-authorization`, body);
      await reload();
    } catch (e) {
      if (e instanceof PortalError && e.code === "partner_card_required") setNeedsCard(true);
      else if (e instanceof PortalError && ["partner_authorization_closed", "partner_authorization_new_quote"].includes(e.code)) {
        setError(tx("運営に見積もりの再発行をご依頼ください。", "Ask KAMEHAME JAPAN to issue a new quote.", "Pida a KAMEHAME JAPAN un nuevo presupuesto."));
      } else setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  if (status === "requires_capture" && deadline && !quote.authorization?.expired) return <Notice tone="ok">
    {tx(`仮予約（カード与信済み）。予約確定時に ${yen(quote.totalJpy)} を請求します。売上確定期限 ${jst(deadline)}（日本時間）`,
      `Provisional booking. ${yen(quote.totalJpy)} is authorized and will be charged on confirmation. Authorization expires ${jst(deadline)} Japan time.`,
      `Reserva provisional. Se cobrarán ${yen(quote.totalJpy)} al confirmar. La autorización vence el ${jst(deadline)}, hora de Japón.`)}
  </Notice>;
  if (status === "canceled" || status === "closed" || quote.authorization?.expired) return <Notice>
    {tx("カード与信が失効しました。運営に見積もりの再発行をご依頼ください。", "The authorization expired. Ask KAMEHAME JAPAN to issue a new quote.", "La autorización caducó. Pida a KAMEHAME JAPAN un nuevo presupuesto.")}
  </Notice>;
  if (!enabled) return <Notice>{tx("カード決済は準備中です。", "Card payments are being set up.", "El pago con tarjeta está en preparación.")}</Notice>;
  return <div>
    {quote.payOnAgreement && <p className="pt-small">{tx(`合意すると登録済みのカードに税込 ${yen(quote.totalJpy)} を請求します。決済後は「手配確定待ち」となり、体験先の手配が確定するとサポートからご連絡します。`, `Accepting charges ${yen(quote.totalJpy)} including tax to the registered card. Support will notify you when the venue confirms.`, `Al aceptar se cobrarán ${yen(quote.totalJpy)} con impuestos a la tarjeta registrada. Soporte avisará cuando el proveedor confirme.`)}</p>}
    {manual && !quote.payOnAgreement && <p className="pt-small pt-muted">{tx("登録済みカードで見積金額の利用枠を確保します。運営が予約を確定した時点でカードに請求します。", "We will hold the quoted amount on the registered card and charge it when the booking is confirmed.", "Retendremos el importe en la tarjeta registrada y lo cobraremos al confirmar la reserva.")}</p>}
    <Button disabled={busy} onClick={authorize}>
      {quote.payOnAgreement ? tx("見積もりに合意して予約を確定する", "Accept quote and confirm booking", "Aceptar presupuesto y confirmar la reserva") : manual ? tx(`${yen(quote.totalJpy)} の与信を確保して仮予約`, `Authorize ${yen(quote.totalJpy)} and reserve`, `Autorizar ${yen(quote.totalJpy)} y reservar`)
        : tx("卸値をカードで支払う", "Pay wholesale amount", "Pagar el importe mayorista")}
    </Button>
    {needsCard && <Notice tone="bad">
      {tx("拠点の管理者が先にカードを登録してください。", "A site manager must register a card first.", "El administrador de la sede debe registrar una tarjeta primero.")}{" "}
      <Link href="/partner/account/">{tx("アカウント設定", "Account settings", "Configuración de la cuenta")}</Link>
    </Notice>}
    {error && <Notice tone="bad">{error}</Notice>}
  </div>;
}
