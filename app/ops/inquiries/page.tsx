"use client";
import {usePortal} from "@/components/portal/shell";
import {useEffect,useState} from "react";
import "./inquiries.css";
const statuses={new:"未対応",active:"対応中",done:"対応済み"};
type Lead={stage?:string;id:number;facility:string;contact:string;email:string;phone:string;message:string;topic:string;created:string;status:keyof typeof statuses;revision:number;note:string;updated:string|null};
const jst=(v:string)=>new Date(v.replace(" ","T")+"Z").toLocaleString("ja-JP",{timeZone:"Asia/Tokyo",dateStyle:"short",timeStyle:"short"});
async function api(action:string,data:object){
 const res=await fetch("/api/creator-office",{method:"POST",headers:{"Content-Type":"application/json","x-kh-portal":"1"},body:JSON.stringify({action,...data})});
 if(!res.ok)throw Error(res.status===409?"ほかの担当者が更新しています。メモを控えて再読み込みしてください。":res.status===403?"運営管理者で再ログインしてください。":"処理に失敗しました。再度お試しください。");
 return res.json();
}
export default function Page(){
 const {me}=usePortal();
 return !me.demo&&me.roles?.includes("ops_admin")?<Inbox/>:<p>運営管理者のみ閲覧できます。</p>
}
function OfferPhoto({id}:{id:number}){
 const [photo,setPhoto]=useState<string[]>([]),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false);
 if(photo.length)return <div>{photo.map((v,i)=><img key={i} src={v} alt="申請されたメイン写真" style={{maxWidth:"100%",width:520,height:"auto",borderRadius:10}}/>)}</div>;
 return <button type="button" disabled={busy} onClick={async()=>{setBusy(true);try{
 const a=await api("inquiries",{id,listing:"host-photo"});
 if(typeof a.photo!=="string"||!a.photo.startsWith("data:image/jpeg;base64,"))throw Error();
 setPhoto([a.photo,...(a.more||[])])
 }catch{setFailed(true)}finally{setBusy(false)}}}>{busy?"読み込み中…":failed?"写真を再読み込み":"申請写真を表示"}</button>
}
const fields:Record<string,string>={facility:"施設名",title:"案件名",area:"エリア",body:"体験内容",gift:"無料提供内容",note:"補足",rights:"利用条件",appeal:"伝えてほしい魅力",avoid:"撮影禁止事項",cancel:"キャンセル条件"};
type Texts=Record<string,string>;
function EnglishReview({lead,approve,disabled}:{lead:Lead;approve:(version:number)=>void;disabled:boolean}){
 const [source,setSource]=useState<Texts>(),[copy,setCopy]=useState<Texts>({}),[version,setVersion]=useState(0),[dirty,mark]=useState(false),[pending,setPending]=useState(""),[notice,say]=useState("");
 const review=lead.stage==="review", busy=!!pending||disabled;
 const complete=!!source && Object.keys(source).every(k=>copy[k]?.trim());
 async function act(action:string){
  if(busy)return;
  if(action!=="translationSave" && (dirty||action==="translationGenerate"&&complete)&&!confirm("表示中の英訳を置き換えますか？"))return;
  if(action==="translationSave"&&!review&&!confirm("掲載済みの英訳を更新しますか？"))return;
  setPending(action);say("");
  try{
   const data=await api(action,{id:lead.id,revision:lead.revision,version,...(action==="translationSave"?{copy}:{})});
   if(action==="translationRead")setSource(data.source);
   if(action!=="translationGenerate")setVersion(data.version);
   setCopy(data.copy||{});mark(!data.copy||action==="translationGenerate");
   say(action==="translationSave"?"英訳を保存しました。":action==="translationGenerate"?"英訳案を作成しました。内容を確認して保存してください。":data.copy?"金額・人数・禁止事項などを原文と照合してください。":"英訳の準備中です。再読み込みするか、今すぐ生成または手入力できます。")
  }catch(e){say(action==="translationGenerate"?"生成できませんでした。最新の英訳を読み込むか、手入力してください。":e instanceof Error?e.message:"処理できませんでした。")}
  finally{setPending("")}
 }
 return <section style={{marginBlock:16,border:"1px solid #dedbd6",borderRadius:12,padding:16}}>
 <div className="kh-filters"><strong>英訳の確認・修正</strong>
 <button type="button" disabled={busy} onClick={()=>void act("translationRead")}>{source?"英訳を再読み込み":"原文と英訳を表示"}</button>
 {source&&<button type="button" disabled={busy} onClick={()=>void act("translationGenerate")}>AIで英訳を生成</button>}</div>
 <p role="status">{pending?"処理中…":notice}</p>
 {source&&Object.entries(source).map(([key,value])=><div key={key} style={{display:"grid",gap:12,gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,260px),1fr))",borderTop:"1px solid #eee",paddingBlock:12}}>
 <div><strong>{fields[key]}（原文）</strong><div style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",marginTop:8}}>{value}</div></div>
 <label>{fields[key]}（英語）<textarea lang="en" style={{display:"block",width:"100%",minHeight:64,marginTop:8}} disabled={busy} maxLength={Math.min(6500,Math.max(300,value.length*8))} rows={Math.min(12,Math.max(2,Math.ceil((copy[key]||"").length/44)))} value={copy[key]||""} onChange={e=>{setCopy({...copy,[key]:e.target.value});mark(true);say("未保存の変更があります。")}}/></label></div>)}
 <div className="kh-filters">{source&&<button type="button" disabled={busy||!dirty||!complete} onClick={()=>void act("translationSave")}>{review?"英訳を保存":"英訳を保存して反映"}</button>}
 {review&&<button type="button" className="primary" disabled={busy||dirty||!complete} onClick={()=>approve(version)}>承認して掲載</button>}</div>
 {review&&(!source||dirty)&&<small>掲載には英訳の確認が必要です。修正した場合は先に英訳を保存してください。</small>}
 </section>
}

type Brochure={reference:string;company:string|null;created_at:number;first_clicked_at:number|null;last_clicked_at:number|null;clicks:number};
const when=(n:number|null)=>n?new Date(n*1000).toLocaleString("ja-JP",{timeZone:"Asia/Tokyo",dateStyle:"short",timeStyle:"short"}):"—";
function Brochures(){
 const [q,Q]=useState(""),[filter,F]=useState(""),[offset,O]=useState(0),[refresh,U]=useState(0);
 const [result,R]=useState<{rows:Brochure[];more:boolean}>(),[error,E]=useState(false);
 useEffect(()=>{
   let active=true;R(undefined);E(false);
   const timer=setTimeout(()=>{api("brochureStats",{query:q,filter,offset}).then(v=>{if(active)R(v)}).catch(()=>{if(active)E(true)})},250);
   return ()=>{active=false;clearTimeout(timer)};
 },[q,filter,offset,refresh]);
 return <section className="panel" id="brochures">
  <div className="kh-filters"><strong>資料請求・PDFクリック履歴</strong><button onClick={()=>U(refresh+1)}>再読み込み</button></div>
  <div className="kh-filters"><input type="search" aria-label="資料請求の検索" placeholder="施設名・受付番号で検索" maxLength={160} value={q} onChange={e=>{Q(e.target.value);O(0)}}/>
   <select aria-label="クリック状況" value={filter} onChange={e=>{F(e.target.value);O(0)}}><option value="">すべて</option><option value="clicked">クリック済み</option><option value="pending">未クリック</option></select></div>
  <small>日本時間で表示。自動チェックを含む場合があります。受付番号からGmailで請求メールを検索できます。</small>
  {error?<p role="alert">履歴を取得できませんでした。再読み込みしてください。</p>:!result?<p role="status">読み込み中…</p>:!result.rows.length?<p>該当する資料請求はありません。</p>:result.rows.map(r=>
   <div key={r.reference} style={{borderTop:"1px solid var(--line)",padding:"12px 0",marginTop:10}}>
    <div className="kh-filters"><strong>{r.company||"施設名は受付メールで確認"}</strong><span data-state={r.clicks?"done":"new"}>{r.clicks?"クリック済み　"+r.clicks+"回":"未クリック"}</span></div>
    <div className="kh-filters"><span>請求　{when(r.created_at)}</span><span>初回　{when(r.first_clicked_at)}</span><span>最終　{when(r.last_clicked_at)}</span></div>
    <small><a href={"https://mail.google.com/mail/u/0/#search/"+encodeURIComponent('subject:"'+r.reference+'" subject:施設向け資料請求')} target="_blank" rel="noopener noreferrer">{r.reference} ↗</a></small>
   </div>)}
  <div className="kh-filters">{offset>0&&<button onClick={()=>O(offset-30)}>前の30件</button>}{result?.more&&<button onClick={()=>O(offset+30)}>次の30件</button>}</div>
 </section>
}
function Inbox(){
 const [rows,R]=useState<Lead[]>([]),[query,Q]=useState(""),[status,S]=useState(""),[busy,B]=useState(true),[err,E]=useState(""),[notice,N]=useState("");
 async function load(){
 B(true);E("");try{let cursor=0;const all:Lead[]=[];
 for(;;){const part=(await api("inquiries",{cursor})).rows as Lead[];all.push(...part);if(part.length<50)break;cursor=part[part.length-1].id}
 R(all)
 }catch(e){E(e instanceof Error?e.message:"読み込みに失敗しました。")}finally{B(false)}
 }
 useEffect(()=>{void load()},[]);
 async function decide(l:Lead,decision:"approve"|"fix",note:string,version?:number){
 if(busy||!confirm(l.facility+(decision==="approve"?" の案件を承認し、クリエイター向けサイトに公開しますか？":" の案件を要修正に戻しますか？社内メモは施設に送信されません。")))return;
 B(true);E("");N("");
 try{
 const res=await api("inquiryUpdate",{id:l.id,revision:l.revision,status:"done",note,decision,version});
 if(!res.decided)throw Error("公開状態を確認できません。再読み込みしてください。");
 N(l.facility+(decision==="approve"?" の案件を公開しました。":" の案件を要修正にしました。"));
 await load()
 }catch(e){E(e instanceof Error?e.message:"再読み込みしてください。")}finally{B(false)}
 }
 const list=rows.filter(l=>(!status||status===l.status)&&[l.facility,l.contact,l.email,l.phone,l.topic,l.message,l.note].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <div className="kh-inquiries">
 <Brochures/>
 <section className="panel"><div className="kh-filters"><strong>施設からの相談・掲載申請　{rows.length}件</strong><button disabled={busy} onClick={()=>{N("");void load()}}>再読み込み</button></div>
 <div className="kh-filters"><input aria-label="問い合わせ検索" type="search" value={query} onChange={e=>Q(e.target.value)} placeholder="施設名・担当者・メール・相談内容などで検索"/>
 <select aria-label="対応状況で絞り込み" value={status} onChange={e=>S(e.target.value)}><option value="">すべての状態</option>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}（{rows.filter(l=>l.status===k).length}）</option>)}</select></div>
 <p role="status">{busy?"処理中…":notice||(!err&&list.length===0?(rows.length?"該当する相談はありません。":"新しい相談はまだありません。"):"")}</p>
 {err&&<p role="alert">{err}</p>}</section>
 {list.map(l=><details className="panel" key={l.id}>
 <summary><span data-state={l.status}>{statuses[l.status]}</span> <b>{l.facility}</b>　{l.contact} 様<small>{jst(l.created)}　{l.topic}</small></summary>
 <p><a href={"mailto:"+encodeURIComponent(l.email).replace("%40","@")}>{l.email}</a>　{l.phone}</p>
 <p className="kh-content">{l.message||"ご相談内容の記入なし"}</p>
 {l.topic==="案件掲載申請"&&<><p>{l.stage==="review"?"審査中 · 承認するとすぐに公開されます。":l.stage==="fix"?"要修正":l.stage==="live"?"承認済み":"審査対象外"}</p>{l.stage&&["review","live","paused","full"].includes(l.stage)&&<OfferPhoto id={l.id}/>}</>}
 {l.topic==="案件掲載申請"&&l.stage&&["review","live","paused","full"].includes(l.stage)&&<EnglishReview key={l.revision} lead={l} disabled={busy} approve={version=>void decide(l,"approve",String(new FormData(document.getElementById("inquiry-"+l.id) as HTMLFormElement).get("note")),version)}/>}
 <form id={"inquiry-"+l.id} key={l.revision} onSubmit={async e=>{
 e.preventDefault();if(busy)return;
 const form=new FormData(e.currentTarget),status=form.get("status") as Lead["status"],note=String(form.get("note"));
 B(true);E("");N("");try{
 await api("inquiryUpdate",{id:l.id,revision:l.revision,status,note});
 R(prev=>prev.map(x=>x.id===l.id?{...x,status,note,revision:x.revision+1,updated:new Date().toISOString().slice(0,19)}:x));N(l.facility+" の対応状況を保存しました。")
 }catch(reason){E(reason instanceof Error?reason.message:"保存できませんでした。")}finally{B(false)}
 }}>
 <label>社内メモ<textarea name="note" rows={3} maxLength={1000} defaultValue={l.note}/></label>
 {l.stage==="review"&&<div className="kh-filters">

 <button type="button" disabled={busy} onClick={e=>void decide(l,"fix",String(new FormData(e.currentTarget.form!).get("note")))}>要修正に戻す</button>
 </div>}
 <div className="kh-filters"><select aria-label="対応状況" defaultValue={l.status} name="status">{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><button disabled={busy} className="primary">保存する</button>{l.updated&&<small>更新 {jst(l.updated)}</small>}</div></form>
 </details>)}</div>
}