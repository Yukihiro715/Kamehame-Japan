"use client";
import { portalLang, tx } from "../i18n";
import { PDF_LANGS, PDF_LANG_NAME, asPdfLang, type PdfLang } from "@/lib/portal/lang-pick";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, errorText } from "../client";
import { PortalDialog } from "../help";
import type { HotelInfo, Me } from "../shell";
import { Button, CopyLink, Field, Loading, Notice } from "../ui";
import { brochureBrandReady, brochureContacts } from "@/lib/portal/brochure-contact";
import { emptyBrochurePrice, brochurePriceReady, sameBrochurePrice, type BrochureBrand, type BrochureConfig, type BrochurePrice } from "@/lib/portal/brochure-types";
import type { BrochureInput } from "@/lib/portal/brochure-render";
import { prepareBrochure, downloadBrochure } from "./brochure-media";
import { BrochurePreview } from "./brochure-preview";

export interface ShareLink { qr: string; qrId: string; url: string }
export interface ShareTarget { slug: string; title: string; titleEn: string; area: string; areaEn: string; basePrice: string; priceUnit: "person" | "group" }

/** One place for everything a partner hands to a guest about an experience:
 *  the referral link and QR, and (for agencies) the branded PDF with their own
 *  price shown, hidden or quoted on request. Booking relay stays on the card. */
export function ShareDialog({ x, hotel, me, en, canRefer, canBrochure, link, onLink, onClose }: {
  x: ShareTarget; hotel: HotelInfo; me: Me; en: boolean; canRefer: boolean; canBrochure: boolean;
  link: ShareLink | undefined; onLink: (slug: string, link: ShareLink) => void; onClose: () => void;
}) {
  const title = en ? x.titleEn : x.title;
  return <PortalDialog title={canBrochure ? (tx("パンフレットを作成する", "Create a brochure", "Crear un folleto")) : (tx("紹介用リンク・QRを取得", "Referral link & QR", "Enlace de recomendación y QR"))} subtitle={`${title} · ${en ? x.areaEn : x.area} · ${x.basePrice}`} className={canBrochure ? "pt-case-modal pt-share-modal" : "pt-case-modal pt-share-modal pt-share-link-only"} closeInFooter={false} onClose={onClose}>
    <div className="pt-share-sections">
      {canRefer && <ReferralSection slug={x.slug} hotel={hotel} me={me} en={en} link={link} onLink={onLink} />}
      {canBrochure && <BrochureSection x={x} hotel={hotel} en={en} />}
      {!canRefer && !canBrochure && <Notice>{tx("このサイトでは紹介リンクの機能が有効になっていません。", "Referral links are not enabled for this site.", "Los enlaces de recomendación no están habilitados para este sitio.")}</Notice>}
    </div>
  </PortalDialog>;
}

function ReferralSection({ slug, hotel, me, link, onLink }: { slug: string; hotel: HotelInfo; me: Me; en?: boolean; link: ShareLink | undefined; onLink: (slug: string, link: ShareLink) => void }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const issue = async () => {
    if (busy) return; setBusy(true); setError("");
    try {
      const r = await api<{ qr: { id: string; url: string }; url: { id: string; url: string } }>(me.demo ? "GET" : "POST", me.demo ? `hotel/demo-material?hotel=${hotel.id}&experience=${encodeURIComponent(slug)}` : "hotel/materials", me.demo ? undefined : { hotel: hotel.id, experience: slug });
      onLink(slug, { qr: r.qr.url, qrId: r.qr.id, url: r.url.url });
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  return <section className="pt-share-section">
    <h3>{tx("紹介リンク・QRコード", "Referral link & QR code", "Enlace de recomendación y código QR")}</h3>
    <p className="pt-small pt-muted">{tx("お客様がこのリンクを開くかQRを読み取ると、KAMEHAME JAPANでご自身で予約でき、予約は貴社の実績になります。", "Guests who open this link or scan the QR book on KAMEHAME JAPAN themselves; the booking is credited to your organization.", "Los huéspedes que abren este enlace o escanean el QR reservan por sí mismos en KAMEHAME JAPAN; la reserva se acredita a su sitio.")}</p>
    {error && <Notice tone="bad">{error}</Notice>}
    {!link ? <Button disabled={busy} onClick={() => void issue()}>{busy ? (tx("発行中…", "Creating…", "Creando…")) : (tx("リンク・QRを発行する", "Create link & QR", "Crear enlace y QR"))}</Button> : <div className="pt-generated-link">
      <a href={link.url} target="_blank" rel="noreferrer">{link.url}</a>
      <CopyLink url={link.url} />
      <div className="pt-share-qr"><img className="pt-qr" src={`/api/portal/hotel/qr?link=${link.qrId}`} alt={tx("紹介用QRコード", "Referral QR code", "Código QR de recomendación")} /><div className="pt-row"><a className="pt-btn pt-btn-secondary pt-btn-small" href={`/api/portal/hotel/qr?link=${link.qrId}&format=png`} download>{tx("QR画像を保存 (PNG)", "Download QR (PNG)", "Descargar QR (PNG)")}</a><a className="pt-btn pt-btn-secondary pt-btn-small" href={`/api/portal/hotel/qr?link=${link.qrId}&format=svg&download=1`} download>SVG</a></div></div>
    </div>}
  </section>;
}

function BrochureSection({ x, hotel, en }: { x: ShareTarget; hotel: HotelInfo; en: boolean }) {
  const [data, setData] = useState<BrochureConfig | null>(null), [brand, setBrand] = useState<BrochureBrand | null>(null);
  const [price, setPrice] = useState<BrochurePrice | null>(null), [saved, setSaved] = useState<BrochurePrice | null>(null);
  const [pdfLang, setPdfLang] = useState<PdfLang>(portalLang()), [notes, setNotes] = useState(false);
  const [error, setError] = useState(""), [notice, setNotice] = useState(""), [pending, setPending] = useState(""), [retry, setRetry] = useState(0);
  const [preview, setPreview] = useState<{ input: BrochureInput; canDownload: boolean } | null>(null);
  useEffect(() => {
    let live = true;
    api<BrochureConfig>("GET", `hotel/brochures?hotel=${encodeURIComponent(hotel.id)}`).then((d) => {
      if (!live) return;
      const loadedBrand = { ...d.brand, contactOptions: brochureContacts(d.brand) };
      const p = d.prices[x.slug] ?? emptyBrochurePrice(x.priceUnit);
      setData(d); setBrand(loadedBrand); setPrice(p); setSaved(p); setError("");
    }).catch((e) => { if (live) setError(errorText(e)); });
    return () => { live = false; };
  }, [hotel.id, x.slug, x.priceUnit, retry]);
  if (!data || !brand || !price || !saved) return <section className="pt-share-section"><h3>{tx("自社価格の紹介PDF", "Branded PDF with your price", "PDF con su marca y su precio")}</h3>{error ? <><Notice tone="bad">{error}</Notice><Button kind="secondary" onClick={() => setRetry((n) => n + 1)}>{tx("再読み込み", "Retry", "Reintentar")}</Button></> : <Loading />}</section>;
  const canPrice = data.canPrice || data.demo, busy = !!pending;
  const experience = data.experiences[pdfLang].find((e) => e.slug === x.slug);
  const brandReady = brochureBrandReady(brand);
  const dirty = !sameBrochurePrice(price, saved), valid = brochurePriceReady(price), isUnset = price.priceMode === "unset";
  const ready = brandReady && !dirty && brochurePriceReady(saved) && !!experience;
  const edit = (value: Partial<BrochurePrice>) => { setPrice({ ...price, ...value }); setNotice(""); };
  const makeInput = (): BrochureInput => ({ brand, experience: experience!, price, lang: pdfLang, demo: data.demo });
  const save = async () => {
    setPending("save"); setError(""); setNotice("");
    try {
      const result = data.demo ? { price } : await api<{ price: BrochurePrice }>("POST", "hotel/brochures/price", { hotel: hotel.id, slug: x.slug, ...price });
      setSaved(result.price); setPrice(result.price);
      setNotice(data.demo ? (tx("このデモ内に反映しました。", "Applied in this demo session.", "Aplicado en esta sesión de demostración.")) : (tx("案内価格を保存しました。", "Price saved.", "Precio guardado.")));
    } catch (e) { setError(errorText(e)); } finally { setPending(""); }
  };
  const download = async () => {
    if (!ready) return; const input = makeInput(); setPending("pdf"); setError("");
    try { const canvas = await prepareBrochure(input); downloadBrochure(canvas, input); } catch (e) { setError(e instanceof Error ? e.message : String(e)); } finally { setPending(""); }
  };
  const modeLabel = { unset: tx("未設定", "Not set", "Sin fijar"), fixed: tx("案内価格を表示", "Show my price", "Mostrar mi precio"), inquiry: tx("料金を非表示", "Hide the price", "Ocultar el precio") };
  return <section className="pt-share-section">
    <h3>{tx("自社価格の紹介PDF", "Branded PDF with your price", "PDF con su marca y su precio")}</h3>
    <p className="pt-small pt-muted">{tx("貴社名義のA4紹介資料です。案内価格を表示するか、非表示にするかを選べます。ここで設定する価格は資料専用で、KAMEHAMEへの予約・決済額やコミッションには影響しません。", "An A4 sheet in your company's name. Choose whether to print your own price, hide it, or leave it unset. The price is for this material only and never changes KAMEHAME bookings or commissions.", "Una hoja A4 a nombre de su empresa. Elija si imprimir su propio precio, ocultarlo o dejarlo sin fijar. El precio es solo para este material y nunca modifica las reservas ni las comisiones de KAMEHAME.")}</p>
    {data.demo && <Notice>{tx("デモの変更はこの画面内のみ有効です。PDFにはサンプル表記が入ります。", "Demo: settings apply only until you leave this page; PDFs are marked as samples.", "Demo: la configuración solo se mantiene hasta que salga de esta página; los PDF se marcan como muestras.")}</Notice>}
    {!brandReady && <Notice tone="warn">{tx("PDFを作るには、会社名・ロゴ・連絡先(またはQR)の設定が必要です。", "Company name, logo and a contact detail or QR must be saved before a PDF can be made. ", "Antes de crear un PDF hay que guardar el nombre de la empresa, el logotipo y un dato de contacto o un QR. ")}<Link href="/partner/brochures/">{tx("会社・ブランド設定を開く", "Open company & brand settings", "Abrir los datos de la empresa y marca")}</Link></Notice>}
    {!canPrice && <p className="pt-small pt-muted">{tx("案内価格の変更はパートナー管理者・担当者が行えます。", "Only partner managers and agents can change the price.", "Solo los administradores y agentes del socio pueden cambiar el precio.")}</p>}
    {error && <Notice tone="bad">{error}</Notice>}{notice && <Notice tone="ok">{notice}</Notice>}
    <div className="pt-share-price">
      <Field label={tx("価格の表示方法", "Price display", "Mostrar precio")}><select value={price.priceMode} disabled={!canPrice || busy} onChange={(e) => { const mode = e.target.value as BrochurePrice["priceMode"]; edit({ priceMode: mode, priceJpy: mode === "fixed" ? price.priceJpy : null }); }}>{(["unset", "fixed", "inquiry"] as const).map((m) => <option key={m} value={m}>{modeLabel[m]}</option>)}</select></Field>
      {price.priceMode === "fixed" && <>
        <Field label={tx("案内価格(円・税込)", "Your price (JPY, tax incl.)", "Su precio (JPY, impuestos incl.)")} hint={`${tx("掲載基本料金", "Listed base price", "Precio base publicado")} ${x.basePrice} / ${x.priceUnit === "group" ? (tx("1組", "group", "grupo")) : (tx("1名", "person", "persona"))}`}><input type="number" min="1" max="100000000" step="1" inputMode="numeric" value={price.priceJpy ?? ""} placeholder={tx("金額を入力", "Enter price", "Introduzca el precio")} disabled={!canPrice || busy} onChange={(e) => edit({ priceJpy: e.target.value === "" ? null : Number(e.target.value) })} />{!valid && <small className="pt-brochure-invalid">{tx("1円以上の整数を入力", "Enter a whole-yen amount", "Introduzca un importe entero en yenes")}</small>}</Field>
        <Field label={tx("料金単位", "Unit", "Unidad")}><select value={price.priceUnit} disabled={!canPrice || busy} onChange={(e) => edit({ priceUnit: e.target.value as "person" | "group" })}><option value="person">{tx("1名あたり", "Per person", "Por persona")}</option><option value="group">{tx("1組あたり", "Per group", "Por grupo")}</option></select></Field>
      </>}
      <Field label={tx("PDFの言語", "PDF language", "Idioma del PDF")}><select value={pdfLang} disabled={busy} onChange={(e) => setPdfLang(asPdfLang(e.target.value))}>{PDF_LANGS.map((l) => <option key={l} value={l}>{PDF_LANG_NAME[l]}</option>)}</select></Field>
    </div>
    <button type="button" className="pt-btn pt-btn-link pt-btn-small" aria-expanded={notes} onClick={() => setNotes(!notes)}>{tx("料金の補足(任意)", "Price notes (optional)", "Notas sobre el precio (opcional)")}</button>
    {notes && <div className="pt-share-notes"><Field label="料金補足（日本語）"><input value={price.priceNote} maxLength={180} disabled={!canPrice || busy} placeholder="含まれる内容・人数条件・有効期限など" onChange={(e) => edit({ priceNote: e.target.value })} /></Field><Field label="Price note (English)"><input value={price.priceNoteEn} maxLength={180} disabled={!canPrice || busy} placeholder="Inclusions, party size or validity" onChange={(e) => edit({ priceNoteEn: e.target.value })} /></Field></div>}
    <div className="pt-share-actions">
      {canPrice && <Button disabled={busy || !dirty || (!valid && !isUnset)} onClick={() => void save()}>{pending === "save" ? (tx("保存中…", "Saving…", "Guardando…")) : data.demo ? (tx("反映", "Apply", "Aplicar")) : (tx("価格を保存", "Save price", "Guardar precio"))}</Button>}
      <Button kind="secondary" disabled={busy || !valid || !experience} onClick={() => setPreview({ input: makeInput(), canDownload: ready })}>{tx("プレビュー", "Preview", "Vista previa")}</Button>
      <Button disabled={busy || !ready} onClick={() => void download()}>{pending === "pdf" ? (tx("作成中…", "Creating…", "Creando…")) : (tx("PDFをダウンロード", "Download PDF", "Descargar PDF"))}</Button>
    </div>
    {dirty && <p className="pt-small pt-muted">{tx("ダウンロードには価格の保存が必要です。プレビューは未保存の内容で表示します。", "Save the price to enable the download. The preview shows the unsaved draft.", "Guarde el precio para habilitar la descarga. La vista previa muestra el borrador sin guardar.")}</p>}
    {preview && <BrochurePreview input={preview.input} canDownload={preview.canDownload} en={en} onClose={() => setPreview(null)} />}
  </section>;
}
