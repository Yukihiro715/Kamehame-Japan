"use client";
import { portalLang, tx } from "../i18n";
import { PDF_LANGS, PDF_LANG_NAME, asPdfLang, type PdfLang } from "@/lib/portal/lang-pick";

import { brochureBrandReady as brandReady, brochureContactError, brochureContacts } from "@/lib/portal/brochure-contact";
import { BrochureContactSettings } from "./brochure-contact-settings";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { api, errorText } from "../client";
import { usePortal } from "../shell";
import { partnerAccess } from "../partner-access";
import { Badge, Button, Card, Field, Loading, Notice } from "../ui";
import { emptyBrochurePrice, brochurePriceReady, sameBrochurePrice, type BrochureBrand, type BrochureConfig, type BrochurePrice, type BrochureExperience } from "@/lib/portal/brochure-types";
import type { BrochureInput } from "@/lib/portal/brochure-render";
import { logoPng, prepareBrochure, downloadBrochure } from "./brochure-media";
import { BrochurePreview } from "./brochure-preview";

export function HotelBrochures() {
  const {hotel,lang,me}=usePortal();
  return hotel?<BrochureLibrary key={hotel.id} hotelId={hotel.id} en={lang!=='ja'} canBook={partnerAccess(hotel,me.memberships).cases}/>:null;
}
function BrochureLibrary({hotelId,en,canBook}:{hotelId:string;en:boolean;canBook:boolean}) {
  const [data,setData]=useState<BrochureConfig|null>(null),[brand,setBrand]=useState<BrochureBrand|null>(null),[prices,setPrices]=useState<Record<string,BrochurePrice>>({});
  const [pdfLang,setPdfLang]=useState<PdfLang>(portalLang()),[search,setSearch]=useState(''),[filter,setFilter]=useState('all');
  const [brandOpen,setBrandOpen]=useState(false),[expanded,setExpanded]=useState<string|null>(null),[preview,setPreview]=useState<{input:BrochureInput;canDownload:boolean}|null>(null);
  const [error,setError]=useState(''),[notice,setNotice]=useState(''),[pending,setPending]=useState(''),[retry,setRetry]=useState(0);
  const busy=!!pending;
  useEffect(()=>{let live=true;api<BrochureConfig>('GET',`hotel/brochures?hotel=${encodeURIComponent(hotelId)}`).then(d=>{
    if(!live)return;const loadedBrand={...d.brand,contactOptions:brochureContacts(d.brand)};setData({...d,brand:loadedBrand});setBrand(loadedBrand);setPrices(d.prices);setBrandOpen(window.location.hash === "#brand-settings");setError('');
    const requested=new URLSearchParams(window.location.search).get('experience');if(d.experiences.ja.some(x=>x.slug===requested))setSearch(requested!);
  }).catch(e=>{if(live)setError(errorText(e));});return()=>{live=false;};},[hotelId,retry]);
  const brandDirty=!!data&&JSON.stringify(brand)!==JSON.stringify(data.brand);
  const unsaved=brandDirty||Object.entries(prices).some(([slug,p])=>!sameBrochurePrice(p,data?.prices[slug]??emptyBrochurePrice(p.priceUnit)));
  useEffect(()=>{if(!unsaved)return;const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[unsaved]);
  if(!data||!brand)return error?<><Notice tone="bad">{error}</Notice><Button onClick={()=>setRetry(n=>n+1)}>{tx("再読み込み", "Retry", "Reintentar")}</Button></>:<Loading/>;
  const canBrand=data.canManage||data.demo,canPrice=data.canPrice||data.demo;
  const saved=(e:BrochureExperience)=>data.prices[e.slug]??emptyBrochurePrice(e.priceUnit);
  const draft=(e:BrochureExperience)=>prices[e.slug]??emptyBrochurePrice(e.priceUnit);
  const dirty=(e:BrochureExperience)=>!sameBrochurePrice(saved(e),draft(e));
  const editBrand=(key:keyof BrochureBrand,value:string|null)=>{setBrand({...brand,[key]:value});setNotice('');};
  const editPrice=(e:BrochureExperience,value:Partial<BrochurePrice>)=>{setPrices(p=>({...p,[e.slug]:{...(p[e.slug]??emptyBrochurePrice(e.priceUnit)),...value}}));setNotice('');};
  const saveBrand=async()=>{
    setPending('brand');setError('');setNotice('');
    try {const result=data.demo?{brand}:await api<{brand:BrochureBrand}>('POST','hotel/brochures/brand',{hotel:hotelId,...brand});setData(d=>d?{...d,brand:result.brand}:d);setBrand(result.brand);setBrandOpen(false);setNotice(tx("会社設定を保存しました。", "Company settings saved.", "Datos de la empresa guardados."));}
    catch(e){setError(errorText(e));}finally{setPending('');}
  };
  const savePrice=async(e:BrochureExperience)=>{
    const value=draft(e);setPending(e.slug);setError('');setNotice('');
    try {const result=data.demo?{price:value}:await api<{price:BrochurePrice}>('POST','hotel/brochures/price',{hotel:hotelId,slug:e.slug,...value});setData(d=>d?{...d,prices:{...d.prices,[e.slug]:result.price}}:d);setPrices(p=>({...p,[e.slug]:result.price}));setNotice(`${e.title}: ${data.demo?(tx("このデモ内に反映しました。", "Applied in this demo session.", "Aplicado en esta sesión de demostración.")):(tx("保存しました。", "Saved.", "Guardado."))}`);}
    catch(err){setError(errorText(err));}finally{setPending('');}
  };
  const makeInput=(e:BrochureExperience):BrochureInput=>({brand,experience:data.experiences[pdfLang].find(x=>x.slug===e.slug)!,price:draft(e),lang:pdfLang,demo:data.demo});
  const ready=(e:BrochureExperience)=>brandReady(brand)&&!brandDirty&&!dirty(e)&&brochurePriceReady(saved(e));
  const download=async(e:BrochureExperience)=>{
    if(!ready(e))return;const input=makeInput(e);setPending(`pdf:${e.slug}`);setError('');
    try {const canvas=await prepareBrochure(input);downloadBrochure(canvas,input);}catch(err){setError(err instanceof Error?err.message:String(err));}finally{setPending('');}
  };
  const query=search.trim().toLocaleLowerCase(),options=data.experiences[portalLang()];
  const filtered=options.filter(e=>{
    const configured=brochurePriceReady(saved(e));
    const other=data.experiences[portalLang()==="ja"?"en":"ja"].find(x=>x.slug===e.slug);
    return (!query||`${e.slug} ${e.title} ${other?.title??''}`.toLocaleLowerCase().includes(query))&&(filter==='all'||(filter==='configured'?configured:!configured));
  });
  return <>
    <p className="pt-page-description">{tx("体験ごとの案内価格を保存し、いつでも紹介PDFを再発行できます。お客様の希望が決まったら「代理予約」へ進めます。", "Save your prices once, download your sales PDFs whenever needed, then submit a booking request when your guest is ready.", "Guarde sus precios una vez, descargue sus PDF de venta cuando los necesite y envíe una solicitud de reserva cuando su huésped esté listo.")}</p>
    {data.demo&&<Notice>{tx("デモの変更はこの画面内のみ有効です。PDFにはサンプル表記が入ります。", "Demo: settings apply only until you leave this page. Downloads are marked as samples.", "Demo: la configuración solo se mantiene hasta que salga de esta página. Las descargas se marcan como muestras.")}</Notice>}
    {error&&<Notice tone="bad">{error}</Notice>}{notice&&<Notice tone="ok">{notice}</Notice>}
    <details id="brand-settings" className="pt-brand-settings" open={brandOpen} onToggle={e=>setBrandOpen(e.currentTarget.open)}>
      <summary><span>{tx("会社・ブランド設定", "Company & brand settings", "Datos de la empresa y marca")}</span><small>{brand.companyName} · {brandDirty?(tx("未保存の変更あり", "Unsaved changes", "Cambios sin guardar")):brandReady(brand)?(tx("設定済み", "Configured", "Configurado")):(tx("問い合わせ先を設定", "Contact details needed", "Faltan datos de contacto"))}</small></summary>
      <Card>
          {!canBrand&&<p className="pt-small pt-muted">{tx("会社情報の編集はパートナー管理者が行えます。", "Only a partner manager can edit company settings.", "Solo un administrador del socio puede editar los datos de la empresa.")}</p>}
          <Field label={tx("会社名・表示名", "Company name", "Nombre de la empresa")}><input value={brand.companyName} maxLength={80} disabled={!canBrand||busy} onChange={e=>editBrand('companyName',e.target.value)}/></Field>
          <Field label={tx("ロゴ（PNG・JPEG・WebP）", "Logo (PNG / JPEG / WebP)", "Logotipo (PNG / JPEG / WebP)")} hint={tx("任意。画像は自動で縮小します。", "Optional. The image is resized automatically.", "Opcional. La imagen se redimensiona automáticamente.")}><input type="file" accept="image/png,image/jpeg,image/webp" disabled={!canBrand||busy} onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;setPending('logo');setError('');try{editBrand('logoDataUrl',await logoPng(file));}catch(err){setError(err instanceof Error?err.message:String(err));}finally{setPending('');}}}/></Field>
          {brand.logoDataUrl&&<div className="pt-row"><img className="pt-brochure-logo" src={brand.logoDataUrl} alt={tx("会社ロゴ", "Company logo", "Logotipo de la empresa")}/>{canBrand&&<Button kind="link" disabled={busy} onClick={()=>editBrand('logoDataUrl',null)}>{tx("ロゴを削除", "Remove logo", "Quitar logotipo")}</Button>}</div>}
          <Field label={tx("テーマカラー", "Theme color", "Color de la marca")}><input type="color" value={brand.accentColor} disabled={!canBrand||busy} onChange={e=>editBrand('accentColor',e.target.value)}/></Field>
          <BrochureContactSettings brand={brand} en={en} disabled={!canBrand||busy} onChange={value=>{setBrand(value);setNotice('');}}/>
          <Button disabled={!canBrand||busy||!brandDirty||!!brochureContactError(brand)||!brand.companyName.trim()} onClick={()=>void saveBrand()}>{data.demo?(tx("デモに反映", "Apply in demo", "Aplicar en la demo")):(tx("会社設定を保存", "Save company settings", "Guardar datos de la empresa"))}</Button>
      </Card>
    </details>
    {!brandReady(brand)&&<Notice>{tx("PDF出力には、掲載する連絡先を1つ以上選ぶか、有効なQRを設定してください。", "Choose at least one visible contact detail or a valid QR code to enable PDF downloads.", "Elija al menos un dato de contacto visible o un código QR válido para poder descargar PDF.")}</Notice>}
    {brandDirty&&<Notice>{tx("会社情報に未保存の変更があります。保存するとPDFをダウンロードできます。", "Save the company changes to enable downloads.", "Guarde los cambios de la empresa para habilitar las descargas.")}</Notice>}
    <Card title={tx("体験別の紹介資料", "Saved experience brochures", "Folletos de experiencias guardados")}>
      <div className="pt-brochure-toolbar">
        <Field label={tx("体験名で検索", "Search experiences", "Buscar experiencias")}><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={tx("体験名", "Experience name", "Nombre de la experiencia")}/></Field>
        <Field label={tx("設定状態", "Configuration", "Configuración")}><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">{tx("すべて", "All experiences", "Todas las experiencias")}</option><option value="configured">{tx("設定済みのみ", "Configured", "Configurado")}</option><option value="unset">{tx("未設定のみ", "Not configured", "Sin configurar")}</option></select></Field>
        <Field label={tx("ダウンロードするPDFの言語", "Download PDF in", "Descargar PDF en")}><select value={pdfLang} onChange={e=>setPdfLang(asPdfLang(e.target.value))}>{PDF_LANGS.map(l=><option key={l} value={l}>{PDF_LANG_NAME[l]}</option>)}</select></Field>
        {(search||filter!=='all')&&<Button kind="link" onClick={()=>{setSearch('');setFilter('all');}}>{tx("条件を消す", "Clear filters", "Quitar filtros")}</Button>}
      </div>
      <p className="pt-small pt-muted">{tx("案内価格は紹介資料用です。KAMEHAMEへの予約・決済額やコミッションとは別に保存します。入力忘れを防ぐため、価格を載せない場合は「料金を非表示」を選択してください。", "Prices are for sales materials only, separate from KAMEHAME booking, payment and commission amounts. Blank prices cannot be downloaded; select “Hide price” when you intentionally omit a price.", "Los precios son solo para material de venta y son independientes de los importes de reserva, pago y comisión de KAMEHAME. No se puede descargar con el precio en blanco; elija «Ocultar precio» cuando omita el precio a propósito.")}</p>
      <p className="pt-small" role="status">{filtered.length}{tx("件", " experiences", " experiencias")} · {tx("PDF出力言語", "PDF language", "Idioma del PDF")}：{PDF_LANG_NAME[pdfLang]}</p>
      <div className="pt-brochure-table-wrap" role="region" aria-label={tx("体験別の紹介資料設定", "Experience brochure settings", "Configuración de folletos por experiencia")} tabIndex={0}>
        <table className="pt-table pt-brochure-table"><thead><tr><th>{tx("体験", "Experience", "Experiencia")}</th><th>{tx("案内価格（税込）", "Your price (tax incl.)", "Su precio (impuestos incl.)")}</th><th>{tx("単位", "Unit", "Unidad")}</th><th>{tx("設定状態", "Status", "Estado")}</th><th>{tx("資料・補足", "PDF & details", "PDF y detalles")}</th><th>{tx("予約", "Booking", "Reserva")}</th></tr></thead><tbody>
          {filtered.map(e=>{const p=draft(e),changed=dirty(e),valid=brochurePriceReady(p),isUnset=p.priceMode==='unset';return <Fragment key={e.slug}>
            <tr><th scope="row"><span className="pt-brochure-title">{e.title}</span><small>{tx("掲載基本料金", "Listed base price", "Precio base publicado")} {e.basePrice} / {e.priceUnit==='group'?(tx("1組", "group", "grupo")):(tx("1名", "person", "persona"))}</small></th>
              <td><div className="pt-brochure-price-input"><select aria-label={`${e.title}: ${tx("価格表示", "Price display", "Mostrar precio")}`} value={p.priceMode} disabled={!canPrice||busy} onChange={event=>{const mode=event.target.value as BrochurePrice['priceMode'];editPrice(e,{priceMode:mode,priceJpy:mode==='fixed'?p.priceJpy:null});}}><option value="unset">{tx("未設定", "Not configured", "Sin configurar")}</option><option value="fixed">{tx("金額を設定", "Set price", "Fijar precio")}</option><option value="inquiry">{tx("料金を非表示", "Hide price", "Ocultar precio")}</option></select>
                {p.priceMode==='fixed'&&<input aria-label={`${e.title}: ${tx("案内価格・円", "Quoted price JPY", "Precio ofrecido (JPY)")}`} type="number" min="1" max="100000000" step="1" inputMode="numeric" value={p.priceJpy??''} placeholder={tx("金額を入力", "Enter price", "Introduzca el precio")} disabled={!canPrice||busy} onChange={event=>editPrice(e,{priceJpy:event.target.value===''?null:Number(event.target.value)})}/>}
                {p.priceMode==='fixed'&&!valid&&<small className="pt-brochure-invalid">{tx("1円以上の整数を入力", "Enter a whole-yen amount", "Introduzca un importe entero en yenes")}</small>}
              </div></td>
              <td><select aria-label={`${e.title}: ${tx("料金単位", "Unit", "Unidad")}`} value={p.priceUnit} disabled={!canPrice||busy} onChange={event=>editPrice(e,{priceUnit:event.target.value as 'person'|'group'})}><option value="person">{tx("1名", "Per person", "Por persona")}</option><option value="group">{tx("1組", "Per group", "Por grupo")}</option></select></td>
              <td><div className="pt-brochure-row-status"><Badge tone={changed?'warn':valid?'ok':'neutral'}>{changed?(tx("未保存", "Unsaved", "Sin guardar")):valid?(p.priceMode==='inquiry'?(tx("料金非表示", "Price hidden", "Precio oculto")):(tx("設定済み", "Configured", "Configurado"))):(tx("未設定", "Not configured", "Sin configurar"))}</Badge>
                {changed&&canPrice&&<><Button small disabled={busy||(!valid&&!isUnset)} onClick={()=>void savePrice(e)}>{pending===e.slug?(tx("保存中…", "Saving…", "Guardando…")):data.demo?(tx("反映", "Apply", "Aplicar")):(tx("保存", "Save", "Guardar"))}</Button><Button small kind="link" disabled={busy} onClick={()=>setPrices(old=>({...old,[e.slug]:saved(e)}))}>{tx("戻す", "Revert", "Deshacer")}</Button></>}
              </div></td>
              <td><div className="pt-brochure-row-actions"><Button small kind="secondary" disabled={busy||!valid} onClick={()=>setPreview({input:makeInput(e),canDownload:ready(e)})}>{tx("プレビュー", "Preview", "Vista previa")}</Button><Button small disabled={busy||!ready(e)} onClick={()=>void download(e)}>{pending===`pdf:${e.slug}`?(tx("作成中…", "Creating…", "Creando…")):"PDF"}</Button>{!ready(e) && <small className="pt-muted">{!brandReady(brand) || brandDirty ? <button className="pt-inline-link" onClick={()=>{setBrandOpen(true);document.getElementById("brand-settings")?.scrollIntoView();}}>{tx("会社設定を完了","Complete company settings","Complete los datos de empresa")}</button> : dirty(e) ? tx("料金設定を保存してください","Save pricing first","Guarde el precio") : tx("価格の表示方法を選択してください","Choose a price display","Seleccione cómo mostrar el precio")}</small>}<button type="button" className="pt-btn pt-btn-link pt-btn-small" aria-expanded={expanded===e.slug} aria-controls={`notes-${e.slug}`} onClick={()=>setExpanded(expanded===e.slug?null:e.slug)}>{tx("料金の補足", "Price notes", "Notas sobre el precio")}</button></div></td>
              <td>{canBook?<Link className="pt-btn pt-btn-secondary pt-btn-small" href={`/partner/cases/new/?experience=${encodeURIComponent(e.slug)}`}>{tx("代理予約", "Request booking", "Solicitar reserva")}</Link>:<span className="pt-muted">—</span>}</td>
            </tr>
            {expanded===e.slug&&<tr id={`notes-${e.slug}`} className="pt-brochure-notes-row"><td colSpan={6}><div className="pt-brochure-notes"><b>{e.title}</b><p className="pt-small pt-muted">{tx("料金補足は日本語・英語を別々に保存します。自動翻訳は行いません。", "Notes are saved separately for each PDF language. They are not automatically translated.", "Las notas se guardan por separado para cada idioma del PDF. No se traducen automáticamente.")}</p><Field label="料金補足（日本語）"><input value={p.priceNote} maxLength={180} disabled={!canPrice||busy} placeholder="含まれる内容・人数条件・有効期限など" onChange={event=>editPrice(e,{priceNote:event.target.value})}/></Field><Field label="Price note (English)"><input value={p.priceNoteEn} maxLength={180} disabled={!canPrice||busy} placeholder="Inclusions, party size or validity" onChange={event=>editPrice(e,{priceNoteEn:event.target.value})}/></Field>{changed&&canPrice&&<Button small disabled={busy||(!valid&&!isUnset)} onClick={()=>void savePrice(e)}>{data.demo?(tx("変更を反映", "Apply changes", "Aplicar cambios")):(tx("この行を保存", "Save this row", "Guardar esta fila"))}</Button>}</div></td></tr>}
          </Fragment>;})}
          {!filtered.length&&<tr><td colSpan={6} className="pt-empty">{tx("該当する体験がありません。", "No matching experiences.", "No hay experiencias que coincidan.")}</td></tr>}
        </tbody></table>
      </div>
      <p className="pt-small pt-muted">{tx("左右にスクロールして操作できます。保存した設定を次回も使えます。体験内容・会社情報の更新は、再ダウンロード時に反映されます。", "Scroll sideways for more columns. Saved settings are reused for future PDFs; catalogue and company updates are reflected when you download again.", "Desplácese lateralmente para ver más columnas. La configuración guardada se reutiliza en los próximos PDF; los cambios del catálogo y de la empresa se reflejan al volver a descargar.")}</p>
    </Card>
    {preview&&<BrochurePreview input={preview.input} canDownload={preview.canDownload} en={en} onClose={()=>setPreview(null)}/>}
  </>;
}
