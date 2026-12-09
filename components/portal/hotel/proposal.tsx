"use client";
import { tx } from "../i18n";
import { useState } from "react";
import { Button, Card, Field, Notice } from "../ui";
import type { CaseView, QuoteView } from "../case-common";

export function AgencyProposal({
  c,
  q,
}: {
  c: CaseView;
  q: QuoteView;
  en: boolean;
}) {
  const [language, setLanguage] = useState(tx("ja", "en", "es")),
    [amount, setAmount] = useState(""),
    [show, setShow] = useState(false),
    [error, setError] = useState("");
  function print() {
    const win = window.open("", "_blank");
    if (!win) {
      setError(
        tx("ポップアップを許可してください。", "Allow pop-ups to open the proposal.", "Permita las ventanas emergentes para abrir la propuesta."),
      );
      return;
    }
    win.opener = null;
    const doc = win.document,
      isEn = language !== "ja";
    doc.documentElement.lang = language;
    doc.title = tx("体験のご提案", "Experience proposal", "Propuesta de experiencia");
    const style = doc.createElement("style");
    style.textContent =
      "body{max-width:680px;margin:56px auto;padding:24px;color:#222;font:16px/1.7 sans-serif}h1{border-bottom:3px solid #ee7c18}p{white-space:pre-wrap}h3{margin-bottom:0}";
    doc.head.append(style);
    function line(tag: string, value: string) {
      const node = doc.createElement(tag);
      node.textContent = value;
      doc.body.append(node);
    }
    line("p", c.siteName);
    line("h1", doc.title);
    line("h2", isEn ? c.experienceTitleEn : c.experienceTitle);
    line(
      "p",
      [
        c.customer_name,
        c.preferred_date,
        c.time_pref,
        c.guests ? (isEn ? c.guests + " guests" : c.guests + "名") : "",
      ]
        .filter(Boolean)
        .join(" · "),
    );
    if (show)
      line(
        "h3",
        (tx("ご提案総額　", "Total price  ", "Precio total  ")) +
          "JPY " +
          Number(amount).toLocaleString(),
      );
    for (const [title, value] of [
      [tx("含まれるもの", "Includes", "Incluye"), q.includes],
      [tx("含まれないもの", "Excludes", "No incluye"), q.excludes],
      [
        tx("現地でのお支払い", "Pay locally", "Pago en el lugar"),
        q.onsiteJpy ? "JPY " + q.onsiteJpy.toLocaleString() : "",
      ],
      [tx("現地払いの詳細", "Local payment details", "Detalles del pago en el lugar"), q.onsiteNote],
      [tx("キャンセル条件", "Cancellation", "Cancelación"), q.cancelTerms],
      [tx("予約条件", "Booking conditions", "Condiciones de reserva"), q.confirmationNote],
      [tx("回答期限", "Offer valid through", "Oferta válida hasta"), q.validUntil],
    ]) {
      if (title && value) {
        line("h3", title);
        line("p", value);
      }
    }
    win.focus();
    win.print();
  }
  return (
    <Card title={tx("顧客向け提案書", "Customer proposal", "Propuesta para el cliente")}>
      <form
        className="pt-form"
        onSubmit={(e) => {
          e.preventDefault();
          print();
        }}
      >
        <Field label={tx("PDFの見出し言語", "PDF language", "Idioma del PDF")}>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="ja">日本語</option>
            <option value="en">English</option>
          </select>
        </Field>
        <label className="pt-proposal-check">
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
          />
          {tx("販売総額を掲載する", "Include selling price", "Incluir el precio de venta")}
        </label>
        {show && (
          <Field label={tx("販売総額（円）", "Selling price (JPY)", "Precio de venta (JPY)")}>
            <input
              type="number"
              required
              min={1}
              step={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </Field>
        )}
        <Button type="submit">
          {tx("印刷・PDF保存", "Print / save PDF", "Imprimir / guardar PDF")}
        </Button>
        {error && <Notice>{error}</Notice>}
      </form>
    </Card>
  );
}
