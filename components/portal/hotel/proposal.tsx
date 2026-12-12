"use client";
import { api, errorText } from "../client";
import { asPdfLang, pick } from "@/lib/portal/lang-pick";
import type { BrochureConfig } from "@/lib/portal/brochure-types";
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
  async function print() {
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
    const label = (ja:string,en:string,es:string) => pick(language,ja,en,es);
    let config: BrochureConfig;
    try {
      config = await api<BrochureConfig>("GET", "hotel/brochures?hotel=" + encodeURIComponent(c.site_id));
    } catch (e) { win.close(); setError(errorText(e)); return; }
    const experience = config.experiences[asPdfLang(language)]?.find(x => x.slug === c.experience_slug);
    doc.documentElement.lang = language;
    doc.title = label("体験のご提案", "Experience proposal", "Propuesta de experiencia");
    const style = doc.createElement("style");
    style.textContent =
      `@page{size:A4;margin:12mm}
      @font-face{font-family:Editorial;src:url("${location.origin}/fonts/brochure-editorial-${asPdfLang(language)}.woff")}
      body{--accent:#b74908;margin:0 auto;padding:6mm;max-width:186mm;background:#fcfaf6;color:#26231f;font:11pt/1.5 Arial,sans-serif;print-color-adjust:exact;-webkit-print-color-adjust:exact}
      header,h2,h3{font-family:Editorial,Georgia,serif;font-weight:400}header{font-size:19pt;border-bottom:1px solid var(--accent);padding-bottom:4mm}
      h1{font:600 10pt sans-serif;color:var(--accent);margin:5mm 0 2mm}h2{font-size:27pt;margin:0 0 4mm}h3{break-after:avoid;margin:4mm 0 1mm}
      p{white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 2mm}.hero{width:100%;height:55mm;object-fit:cover}.logo{max-height:12mm;max-width:28mm;vertical-align:middle;margin-right:4mm}`;
    doc.body.style.setProperty("--accent",config.brand.accentColor);
    doc.head.append(style);
    function line(tag: string, value: string) {
      const node = doc.createElement(tag);
      node.textContent = value;
      doc.body.append(node);
    }
    line("header", config.brand.companyName || c.siteName);
    if (config.brand.logoDataUrl) {
      const logo = doc.createElement("img");
      logo.src = config.brand.logoDataUrl;
      logo.className = "logo";
      doc.querySelector("header")?.prepend(logo);
    }
    line("h1", doc.title);
    line("h2", experience?.title || (isEn ? c.experienceTitleEn : c.experienceTitle));
    if (experience?.img) {
      const photo = doc.createElement("img");
      photo.src = new URL(experience.img, location.origin).href;
      photo.className = "hero";
      doc.body.append(photo);
    }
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
        (label("ご提案総額　", "Total price  ", "Precio total  ")) +
          "JPY " +
          Number(amount).toLocaleString(),
      );
    for (const [title, value] of [
      [label("含まれるもの", "Includes", "Incluye"), q.includes],
      [label("含まれないもの", "Excludes", "No incluye"), q.excludes],
      [
        label("現地でのお支払い", "Pay locally", "Pago en el lugar"),
        q.onsiteJpy ? "JPY " + q.onsiteJpy.toLocaleString() : "",
      ],
      [label("現地払いの詳細", "Local payment details", "Detalles del pago en el lugar"), q.onsiteNote],
      [label("キャンセル条件", "Cancellation", "Cancelación"), q.cancelTerms],
      [label("予約条件", "Booking conditions", "Condiciones de reserva"), q.confirmationNote],
      [label("回答期限", "Offer valid through", "Oferta válida hasta"), q.validUntil],
    ]) {
      if (title && value) {
        line("h3", title);
        line("p", value);
      }
    }
    await Promise.allSettled([...Array.from(doc.images, image => image.decode()), doc.fonts.ready]);
    if (win.closed) return;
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
            <option value="en">English</option><option value="es">Español</option>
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
