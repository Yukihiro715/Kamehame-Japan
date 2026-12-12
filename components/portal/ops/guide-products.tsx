"use client";
import Link from "next/link";
import { useEffect,useState } from "react";
import { guideLanguages, validRules, type GuideRules } from "@/lib/portal/guide-rules";
import { api,errorText } from "../client";
import { Button,Card,Field,Loading,Notice } from "../ui";

export function GuideProducts(){
  const [items,setItems]=useState<{slug:string;title:string}[]|null>(null);
  const [error,setError]=useState("");
  useEffect(()=>{api<{products:NonNullable<typeof items>}>("GET","ops/products").then(r=>setItems(r.products)).catch(e=>setError(errorText(e)))},[]);
  if(error)return <Notice tone="bad">{error}</Notice>;
  if(!items)return <Loading/>;
  return <Card title="掲載商品一覧"><ul>{items.map(x=><li key={x.slug}><Link href={'/ops/products/'+x.slug+'/'}>{x.title}</Link></li>)}</ul></Card>;
}
export function GuideProductDetail({slug}:{slug:string}){
  const path="ops/products/"+encodeURIComponent(slug);
  const [rules,setRules]=useState<GuideRules|null>(null),[title,setTitle]=useState("");
  const [error,setError]=useState(""),[saved,setSaved]=useState(false),[busy,setBusy]=useState(false);
  useEffect(()=>{let active=true;api<{title:string;rules:GuideRules}>("GET",path).then(r=>{
    if(active){setTitle(r.title);setRules(r.rules)}
  }).catch(e=>{if(active)setError(errorText(e))});return()=>{active=false}},[path]);
  if(!rules)return error?<Notice tone="bad">{error}</Notice>:<Loading/>;
  const change=(next:GuideRules)=>{setRules(next);setSaved(false)};
  const save=async()=>{setBusy(true);setError("");try{await api("POST",path,rules);setSaved(true)}catch(e){setError(errorText(e))}finally{setBusy(false)}};
  return <><Link href="/ops/products/">掲載商品一覧へ</Link><h2>{title}</h2><Card title="対応言語・ガイド条件">
    <fieldset disabled={busy} className="pt-stack"><fieldset><legend>体験先の対応言語</legend><p>当日、口頭でご案内できる言語を選んでください。未確認の場合は空欄にします。</p>
      <div className="pt-row">{Object.entries(guideLanguages).map(([key,[name]])=><label key={key}><input type="checkbox" checked={rules.languages.includes(key)} onChange={e=>change({...rules,languages:e.target.checked?[...rules.languages,key]:rules.languages.filter(l=>l!==key)})}/> {name}</label>)}</div></fieldset>
      <Field label="対応言語の補足"><textarea maxLength={500} value={rules.languageNote ?? ""} onChange={e=>change({...rules,languageNote:e.target.value})}/></Field>
      <Field label="ガイドの同行条件"><select value={rules.required?"required":"optional"} onChange={e=>change({...rules,required:e.target.value==="required"})}><option value="optional">任意</option><option value="required">必須</option></select></Field>
      <fieldset><legend>ガイドの手配元（1つ以上）</legend>{(["kamehame","partner"] as const).map(v=><label key={v}><input type="checkbox" checked={rules.sources.includes(v)} onChange={e=>change({...rules,sources:e.target.checked?[...rules.sources,v]:rules.sources.filter(s=>s!==v)})}/> {v==="partner"?"パートナー":"KAMEHAME"}　</label>)}</fieldset>
      {rules.sources.includes("kamehame")&&<Field label="KAMEHAME手配時の料金"><select value={rules.fee} onChange={e=>change({...rules,fee:e.target.value as GuideRules["fee"]})}><option value="included">基本料金に含む</option><option value="quote">別途見積もり</option><option value="fixed">1組あたりの固定料金</option></select></Field>}
      {rules.sources.includes("kamehame") && rules.fee==="fixed" && <Field label="1組あたりの料金（円）"><input type="number" min="1" step="1" value={rules.feeJpy ?? ""} onChange={e=>change({...rules,feeJpy:e.target.value ? Number(e.target.value) : undefined})}/></Field>}
      <Button small disabled={busy||!validRules(rules)} onClick={save}>保存</Button>
    </fieldset>{error&&<Notice tone="bad">{error}</Notice>}{saved&&<Notice tone="ok">保存しました。</Notice>}</Card></>;
}
