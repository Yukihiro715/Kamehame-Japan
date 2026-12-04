"use client";
import { portalLang, tx } from "../i18n";
import { PDF_LANGS, PDF_LANG_NAME } from "@/lib/portal/lang-pick";

import { useEffect, useRef, useState } from 'react';
import { api, errorText } from '../client';
import { PortalDialog } from '../help';
import { Button, Card, Field, Loading, Notice } from '../ui';
import type { OfficialBrochureCatalog, OfficialBrochureInput, OfficialBrochureLanguage } from '@/lib/portal/official-brochure-types';
import { TRIFOLD_PRINT } from '@/lib/portal/official-trifold-render';
import { downloadOfficialBrochure, prepareOfficialBrochure, type OfficialBrochurePage } from './official-brochure-media';

export function OfficialBrochures({hotelId,demo,onIssued}:{hotelId:string;en?:boolean;demo:boolean;onIssued:()=>void}) {
  const [catalog,setCatalog]=useState<OfficialBrochureCatalog|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0);
  const [lang,setLang]=useState<OfficialBrochureLanguage>(portalLang()),[slug,setSlug]=useState(''),[pending,setPending]=useState(false);
  const [preview,setPreview]=useState<{input:OfficialBrochureInput;pages:OfficialBrochurePage[]}|null>(null);
  const experiences=catalog?.experiences[lang].map(e=>({slug:e.slug,title:catalog.experiences[portalLang()].find(t=>t.slug===e.slug)?.title??e.title}))??[];
  const live=useRef(true);
  useEffect(()=>{live.current=true;return()=>{live.current=false;};},[]);
  useEffect(()=>{let active=true;api<OfficialBrochureCatalog>('GET',`hotel/official-brochures?hotel=${encodeURIComponent(hotelId)}`).then(c=>{if(active){setCatalog(c);setError('');}}).catch(e=>{if(active)setError(errorText(e));});return()=>{active=false;};},[hotelId,retry]);
  const create=async(download:boolean)=>{
    setPending(true);setError('');
    try {
      const result=demo
        ?await api<{input:OfficialBrochureInput}>('GET',`hotel/official-brochures/demo?hotel=${encodeURIComponent(hotelId)}&lang=${lang}&experience=${encodeURIComponent(slug)}`)
        :await api<{input:OfficialBrochureInput}>('POST','hotel/official-brochures/prepare',{hotel:hotelId,lang,experience:slug||null});
      if(!live.current)return;
      if(!demo)onIssued();
      const pages=await prepareOfficialBrochure(result.input);
      if(!live.current)return;
      if(download)downloadOfficialBrochure(pages,result.input);
      else setPreview({input:result.input,pages});
    }catch(e){if(live.current)setError(errorText(e));}finally{if(live.current)setPending(false);}
  };
  return <Card title={tx("KAMEHAME JAPAN公式パンフレット", "KAMEHAME JAPAN official brochures", "Folletos oficiales de KAMEHAME JAPAN")}>
    <p className="pt-small pt-muted">{tx("フロントや客室でご案内するパンフレットです。ホテル専用の紹介QRから、お客様自身がKAMEHAME JAPANで予約できます。会社情報や独自価格の設定は不要です。", "For your front desk or guest rooms. Guests scan your hotel’s referral QR and book directly on KAMEHAME JAPAN. Company branding and marked-up prices are not needed.", "Para su recepción o las habitaciones. Los huéspedes escanean el QR de recomendación de su hotel y reservan directamente en KAMEHAME JAPAN. No hace falta marca propia ni precios con recargo.")}</p>
    {demo&&<Notice>{tx("デモのPDFにはサンプルQRが入ります。実際の予約・紹介実績には使えません。", "Demo PDFs contain a sample QR that cannot be used for bookings or referral credit.", "Los PDF de demostración incluyen un QR de muestra que no sirve para reservar ni para acreditar recomendaciones.")}</Notice>}
    {error&&<Notice tone="bad">{error}</Notice>}
    {!catalog?(error?<Button onClick={()=>setRetry(n=>n+1)}>{tx("再読み込み", "Retry", "Reintentar")}</Button>:<Loading/>):<>
      <div className="pt-official-brochure-options">
        <Field label={tx("パンフレットの種類", "Brochure", "Folleto")}><select value={slug} disabled={pending} onChange={e=>setSlug(e.target.value)}><option value="">{tx("総合案内（三つ折り・A4両面）", "Overview - A4 trifold", "Resumen - tríptico A4")}</option>{experiences.map(e=><option key={e.slug} value={e.slug}>{e.title}</option>)}</select></Field>
        <Field label={tx("PDFの言語", "PDF language", "Idioma del PDF")}><select value={lang} disabled={pending} onChange={e=>{const next=e.target.value as OfficialBrochureLanguage;setLang(next);if(slug&&!catalog.experiences[next].some(x=>x.slug===slug))setSlug('');}}>{PDF_LANGS.map(l=><option key={l} value={l}>{PDF_LANG_NAME[l]}</option>)}</select></Field>
      </div>
      <p className="pt-small pt-muted">{slug?(tx("体験別はA4縦・1ページ。掲載料金の目安を表示します。", "A4 portrait, one page with published starting prices.", "A4 vertical, una página con los precios de salida publicados.")):(tx("総合案内はA4三つ折り。食・文化・アクティブな体験を紹介し、裏表紙に利用の流れとホテル専用QRを掲載します。最新の商品・料金はサイトへ案内します。", "An A4 trifold introducing food, culture and active experiences. The back cover includes booking steps and your referral QR. See the website for the latest experiences and prices.", "Un tríptico A4 que presenta experiencias gastronómicas, culturales y activas. La contraportada incluye los pasos de reserva y su QR de recomendación. Consulte el sitio web para ver las experiencias y precios más recientes."))}</p>
      {!slug&&<details className="pt-trifold-print"><summary>{tx("印刷設定・折り方", "Printing & folding", "Impresión y plegado")}</summary><p className="pt-small">{TRIFOLD_PRINT[lang]}</p><p className="pt-small">{tx("フチなし印刷向けです。A4フチなし非対応のプリンターでは、紙の端に白い余白が出る場合があります。", "For borderless printing. A printer without borderless A4 support may leave white edges.", "Para impresión sin bordes. Una impresora sin soporte A4 sin bordes puede dejar márgenes blancos.")}</p></details>}
      <p className="pt-small pt-muted">{tx("初回のプレビュー・ダウンロード時に紹介QRを発行します。同じ言語・種類では、次回以降も同じQRを使用します。", "Your first preview or download creates a referral QR. Later downloads reuse the same QR for this language and brochure.", "La primera vista previa o descarga crea un QR de recomendación. Las siguientes descargas reutilizan el mismo QR para este idioma y folleto.")}</p>
      <div className="pt-official-brochure-actions"><Button kind="secondary" disabled={pending} onClick={()=>void create(false)}>{tx("プレビュー", "Preview", "Vista previa")}</Button><Button disabled={pending} onClick={()=>void create(true)}>{pending?(tx("作成中…", "Preparing…", "Preparando…")):(tx("PDFをダウンロード", "Download PDF", "Descargar PDF"))}</Button></div>
    </>}
    {preview&&<PortalDialog title={`${tx("公式パンフレットのプレビュー", "Official brochure preview", "Vista previa del folleto oficial")} · ${PDF_LANG_NAME[preview.input.lang]}`} className="pt-brochure-dialog" onClose={()=>setPreview(null)}>
      <Button onClick={()=>{try{downloadOfficialBrochure(preview.pages,preview.input);}catch(e){setError(errorText(e));setPreview(null);}}}>{tx("このPDFをダウンロード", "Download this PDF", "Descargar este PDF")}</Button>
      {!preview.input.experience&&<p className="pt-note-box pt-small">{TRIFOLD_PRINT[lang]}</p>}
      {preview.pages.map(page=><figure className="pt-trifold-page" key={page.side}>
        {page.side!=='single'&&<figcaption><b>{page.side==='outside'?(tx("外面", "Outside", "Exterior")):(tx("中面", "Inside", "Interior"))}</b><span className="pt-small pt-muted">{page.side==='outside'?(tx("左：折り込み面 ／ 中央：裏表紙 ／ 右：表紙", "Left: fold-in flap · Middle: back cover · Right: front cover", "Izquierda: solapa interior · Centro: contraportada · Derecha: portada")):(tx("食 ／ 文化・創作 ／ アクティブな体験", "Food · Culture · Active experiences", "Gastronomía · Cultura · Experiencias activas"))}</span></figcaption>}
        <div className="pt-brochure-preview"><img src={page.canvas.toDataURL('image/png')} alt={page.side==='outside'?(tx("三つ折りパンフレット外面・ホテル専用QRと利用の流れ", "Trifold outside with hotel referral QR and booking steps", "Exterior del tríptico con el QR de recomendación del hotel y los pasos de reserva")):page.side==='inside'?(tx("三つ折りパンフレット中面・体験ジャンル紹介", "Trifold inside introducing experience themes", "Interior del tríptico con los temas de las experiencias")):(tx("公式体験パンフレット", "Official experience brochure", "Folleto oficial de experiencias"))}/></div>
      </figure>)}
    </PortalDialog>}
  </Card>;
}
