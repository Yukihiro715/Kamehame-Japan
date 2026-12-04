"use client";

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
  return <PortalDialog title={canBrochure ? (en ? "Referral link & PDF" : "紹介用リンク・PDFを作成する") : (en ? "Referral link & QR" : "紹介用リンク・QRを取得")} subtitle={`${title} · ${en ? x.areaEn : x.area} · ${x.basePrice}`} className="pt-case-modal pt-share-modal" closeInFooter={false} onClose={onClose}>
    <div className="pt-share-sections">
      {canRefer && <ReferralSection slug={x.slug} hotel={hotel} me={me} en={en} link={link} onLink={onLink} />}
      {canBrochure && <BrochureSection x={x} hotel={hotel} en={en} />}
      {!canRefer && !canBrochure && <Notice>{en ? "Referral links are not enabled for this site." : "このサイトでは紹介リンクの機能が有効になっていません。"}</Notice>}
    </div>
  </PortalDialog>;
}

function ReferralSection({ slug, hotel, me, en, link, onLink }: { slug: string; hotel: HotelInfo; me: Me; en: boolean; link: ShareLink | undefined; onLink: (slug: string, link: ShareLink) => void }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const issue = async () => {
    if (busy) return; setBusy(true); setError("");
    try {
      const r = await api<{ qr: { id: string; url: string }; url: { id: string; url: string } }>(me.demo ? "GET" : "POST", me.demo ? `hotel/demo-material?hotel=${hotel.id}&experience=${encodeURIComponent(slug)}` : "hotel/materials", me.demo ? undefined : { hotel: hotel.id, experience: slug });
      onLink(slug, { qr: r.qr.url, qrId: r.qr.id, url: r.url.url });
    } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  return <section className="pt-share-section">
    <h3>{en ? "Referral link & QR code" : "紹介リンク・QRコード"}</h3>
    <p className="pt-small pt-muted">{en ? "Guests who open this link or scan the QR book on KAMEHAME JAPAN themselves; the booking is credited to your site." : "お客様がこのリンクを開くかQRを読み取ると、KAMEHAME JAPANでご自身で予約でき、予約は貴サイトの実績になります。"}</p>
    {error && <Notice tone="bad">{error}</Notice>}
    {!link ? <Button disabled={busy} onClick={() => void issue()}>{busy ? (en ? "Creating…" : "発行中…") : (en ? "Create link & QR" : "リンク・QRを発行する")}</Button> : <div className="pt-generated-link">
      <a href={link.url} target="_blank" rel="noreferrer">{link.url}</a>
      <CopyLink url={link.url} />
      <div className="pt-share-qr"><img className="pt-qr" src={`/api/portal/hotel/qr?link=${link.qrId}`} alt={en ? "Referral QR code" : "紹介用QRコード"} /><div className="pt-row"><a className="pt-btn pt-btn-secondary pt-btn-small" href={`/api/portal/hotel/qr?link=${link.qrId}&format=png`} download>{en ? "Download QR (PNG)" : "QR画像を保存 (PNG)"}</a><a className="pt-btn pt-btn-secondary pt-btn-small" href={`/api/portal/hotel/qr?link=${link.qrId}&format=svg&download=1`} download>SVG</a></div></div>
    </div>}
  </section>;
}

function BrochureSection({ x, hotel, en }: { x: ShareTarget; hotel: HotelInfo; en: boolean }) {
  const [data, setData] = useState<BrochureConfig | null>(null), [brand, setBrand] = useState<BrochureBrand | null>(null);
  const [price, setPrice] = useState<BrochurePrice | null>(null), [saved, setSaved] = useState<BrochurePrice | null>(null);
  const [pdfLang, setPdfLang] = useState<"ja" | "en">(en ? "en" : "ja"), [notes, setNotes] = useState(false);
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
  if (!data || !brand || !price || !saved) return <section className="pt-share-section"><h3>{en ? "Branded PDF with your price" : "自社価格の紹介PDF"}</h3>{error ? <><Notice tone="bad">{error}</Notice><Button kind="secondary" onClick={() => setRetry((n) => n + 1)}>{en ? "Retry" : "再読み込み"}</Button></> : <Loading />}</section>;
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
      setNotice(data.demo ? (en ? "Applied in this demo session." : "このデモ内に反映しました。") : (en ? "Price saved." : "案内価格を保存しました。"));
    } catch (e) { setError(errorText(e)); } finally { setPending(""); }
  };
  const download = async () => {
    if (!ready) return; const input = makeInput(); setPending("pdf"); setError("");
    try { const canvas = await prepareBrochure(input); downloadBrochure(canvas, input); } catch (e) { setError(e instanceof Error ? e.message : String(e)); } finally { setPending(""); }
  };
  const modeLabel = { unset: en ? "Not set" : "未設定", fixed: en ? "Show my price" : "案内価格を表示", inquiry: en ? "Hide the price (on request)" : "料金を非表示(要問い合わせ)" };
  return <section className="pt-share-section">
    <h3>{en ? "Branded PDF with your price" : "自社価格の紹介PDF"}</h3>
    <p className="pt-small pt-muted">{en ? "An A4 sheet in your company's name. Choose whether to print your own price, hide it, or leave it unset. The price is for this material only and never changes KAMEHAME bookings or commissions." : "貴社名義のA4紹介資料です。案内価格を表示するか、非表示にするかを選べます。ここで設定する価格は資料専用で、KAMEHAMEへの予約・決済額やコミッションには影響しません。"}</p>
    {data.demo && <Notice>{en ? "Demo: settings apply only until you leave this page; PDFs are marked as samples." : "デモの変更はこの画面内のみ有効です。PDFにはサンプル表記が入ります。"}</Notice>}
    {!brandReady && <Notice tone="warn">{en ? "Company name, logo and a contact detail or QR must be saved before a PDF can be made. " : "PDFを作るには、会社名・ロゴ・連絡先(またはQR)の設定が必要です。"}<Link href="/partner/brochures/">{en ? "Open company & brand settings" : "会社・ブランド設定を開く"}</Link></Notice>}
    {!canPrice && <p className="pt-small pt-muted">{en ? "Only partner managers and agents can change the price." : "案内価格の変更はパートナー管理者・担当者が行えます。"}</p>}
    {error && <Notice tone="bad">{error}</Notice>}{notice && <Notice tone="ok">{notice}</Notice>}
    <div className="pt-share-price">
      <Field label={en ? "Price display" : "価格の表示方法"}><select value={price.priceMode} disabled={!canPrice || busy} onChange={(e) => { const mode = e.target.value as BrochurePrice["priceMode"]; edit({ priceMode: mode, priceJpy: mode === "fixed" ? price.priceJpy : null }); }}>{(["unset", "fixed", "inquiry"] as const).map((m) => <option key={m} value={m}>{modeLabel[m]}</option>)}</select></Field>
      {price.priceMode === "fixed" && <>
        <Field label={en ? "Your price (JPY, tax incl.)" : "案内価格(円・税込)"} hint={`${en ? "Listed base price" : "掲載基本料金"} ${x.basePrice} / ${x.priceUnit === "group" ? (en ? "group" : "1組") : (en ? "person" : "1名")}`}><input type="number" min="1" max="100000000" step="1" inputMode="numeric" value={price.priceJpy ?? ""} placeholder={en ? "Enter price" : "金額を入力"} disabled={!canPrice || busy} onChange={(e) => edit({ priceJpy: e.target.value === "" ? null : Number(e.target.value) })} />{!valid && <small className="pt-brochure-invalid">{en ? "Enter a whole-yen amount" : "1円以上の整数を入力"}</small>}</Field>
        <Field label={en ? "Unit" : "料金単位"}><select value={price.priceUnit} disabled={!canPrice || busy} onChange={(e) => edit({ priceUnit: e.target.value as "person" | "group" })}><option value="person">{en ? "Per person" : "1名あたり"}</option><option value="group">{en ? "Per group" : "1組あたり"}</option></select></Field>
      </>}
      <Field label={en ? "PDF language" : "PDFの言語"}><select value={pdfLang} disabled={busy} onChange={(e) => setPdfLang(e.target.value as "ja" | "en")}><option value="ja">日本語</option><option value="en">English</option></select></Field>
    </div>
    <button type="button" className="pt-btn pt-btn-link pt-btn-small" aria-expanded={notes} onClick={() => setNotes(!notes)}>{en ? "Price notes (optional)" : "料金の補足(任意)"}</button>
    {notes && <div className="pt-share-notes"><Field label="料金補足（日本語）"><input value={price.priceNote} maxLength={180} disabled={!canPrice || busy} placeholder="含まれる内容・人数条件・有効期限など" onChange={(e) => edit({ priceNote: e.target.value })} /></Field><Field label="Price note (English)"><input value={price.priceNoteEn} maxLength={180} disabled={!canPrice || busy} placeholder="Inclusions, party size or validity" onChange={(e) => edit({ priceNoteEn: e.target.value })} /></Field></div>}
    <div className="pt-share-actions">
      {canPrice && <Button disabled={busy || !dirty || (!valid && !isUnset)} onClick={() => void save()}>{pending === "save" ? (en ? "Saving…" : "保存中…") : data.demo ? (en ? "Apply" : "反映") : (en ? "Save price" : "価格を保存")}</Button>}
      <Button kind="secondary" disabled={busy || !valid || !experience} onClick={() => setPreview({ input: makeInput(), canDownload: ready })}>{en ? "Preview" : "プレビュー"}</Button>
      <Button disabled={busy || !ready} onClick={() => void download()}>{pending === "pdf" ? (en ? "Creating…" : "作成中…") : (en ? "Download PDF" : "PDFをダウンロード")}</Button>
    </div>
    {dirty && <p className="pt-small pt-muted">{en ? "Save the price to enable the download. The preview shows the unsaved draft." : "ダウンロードには価格の保存が必要です。プレビューは未保存の内容で表示します。"}</p>}
    {preview && <BrochurePreview input={preview.input} canDownload={preview.canDownload} en={en} onClose={() => setPreview(null)} />}
  </section>;
}
