"use client";
import { tx } from "../i18n";
import { PDF_LANG_NAME } from "@/lib/portal/lang-pick";
import { useEffect, useRef, useState } from "react";
import { PortalDialog } from "../help";
import { Button, Loading, Notice } from "../ui";
import type { BrochureInput } from "@/lib/portal/brochure-render";
import { downloadBrochure, prepareBrochure } from "./brochure-media";

export function BrochurePreview({input,canDownload,onClose}:{input:BrochureInput;canDownload:boolean;en?:boolean;onClose:()=>void}) {
  const [url,setUrl]=useState(''),[error,setError]=useState(''),[retry,setRetry]=useState(0);
  const canvas=useRef<HTMLCanvasElement|null>(null);
  useEffect(()=>{let live=true;void prepareBrochure(input).then(c=>{if(live){canvas.current=c;setUrl(c.toDataURL('image/png'));setError('');}}).catch(e=>{if(live)setError(e instanceof Error?e.message:String(e));});return()=>{live=false;};},[input,retry]);
  return <PortalDialog title={`${tx("PDFプレビュー", "PDF preview", "Vista previa del PDF")} · ${PDF_LANG_NAME[input.lang]}`} className="pt-brochure-dialog" onClose={onClose}>
    {!canDownload&&<Notice>{tx("未保存のプレビューです。価格・会社設定を保存してからダウンロードしてください。", "Draft preview. Save the price and company settings before downloading.", "Vista previa del borrador. Guarde el precio y los datos de la empresa antes de descargar.")}</Notice>}
    {error?<><Notice tone="bad">{error}</Notice><Button onClick={()=>setRetry(v=>v+1)}>{tx("再試行", "Retry", "Reintentar")}</Button></>:!url?<Loading/>:<>
      <Button disabled={!canDownload} onClick={()=>{try{if(canvas.current)downloadBrochure(canvas.current,input);}catch(e){setError(e instanceof Error?e.message:String(e));}}}>{tx("PDFをダウンロード", "Download PDF", "Descargar PDF")}</Button>
      <div className="pt-brochure-preview"><img src={url} alt={`${input.experience.title} / ${input.brand.companyName} / ${input.price.priceJpy??(tx("料金非表示", "Price hidden", "Precio oculto"))}`}/></div>
    </>}
  </PortalDialog>;
}
