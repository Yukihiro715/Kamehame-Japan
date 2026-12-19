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
function Inbox(){
 const [rows,R]=useState<Lead[]>([]),[query,Q]=useState(""),[status,S]=useState(""),[busy,B]=useState(true),[err,E]=useState(""),[notice,N]=useState("");
 async function load(){
 B(true);E("");try{let cursor=0;const all:Lead[]=[];
 for(;;){const part=(await api("inquiries",{cursor})).rows as Lead[];all.push(...part);if(part.length<50)break;cursor=part[part.length-1].id}
 R(all)
 }catch(e){E(e instanceof Error?e.message:"読み込みに失敗しました。")}finally{B(false)}
 }
 useEffect(()=>{void load()},[]);
 async function decide(l:Lead,decision:"approve"|"fix",note:string){
 if(busy||!confirm(l.facility+(decision==="approve"?" の案件を承認し、クリエイター向けサイトに公開しますか？":" の案件を要修正に戻しますか？社内メモは施設に送信されません。")))return;
 B(true);E("");N("");
 try{
 const res=await api("inquiryUpdate",{id:l.id,revision:l.revision,status:"done",note,decision});
 if(!res.decided)throw Error("公開状態を確認できません。再読み込みしてください。");
 N(l.facility+(decision==="approve"?" の案件を公開しました。":" の案件を要修正にしました。"));
 await load()
 }catch(e){E(e instanceof Error?e.message:"再読み込みしてください。")}finally{B(false)}
 }
 const list=rows.filter(l=>(!status||status===l.status)&&[l.facility,l.contact,l.email,l.phone,l.topic,l.message,l.note].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <div className="kh-inquiries">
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
 <form key={l.revision} onSubmit={async e=>{
 e.preventDefault();if(busy)return;
 const form=new FormData(e.currentTarget),status=form.get("status") as Lead["status"],note=String(form.get("note"));
 B(true);E("");N("");try{
 await api("inquiryUpdate",{id:l.id,revision:l.revision,status,note});
 R(prev=>prev.map(x=>x.id===l.id?{...x,status,note,revision:x.revision+1,updated:new Date().toISOString().slice(0,19)}:x));N(l.facility+" の対応状況を保存しました。")
 }catch(reason){E(reason instanceof Error?reason.message:"保存できませんでした。")}finally{B(false)}
 }}>
 <label>社内メモ<textarea name="note" rows={3} maxLength={1000} defaultValue={l.note}/></label>
 {l.stage==="review"&&<div className="kh-filters">
 <button type="button" className="primary" disabled={busy} onClick={e=>void decide(l,"approve",String(new FormData(e.currentTarget.form!).get("note")))}>承認して掲載</button>
 <button type="button" disabled={busy} onClick={e=>void decide(l,"fix",String(new FormData(e.currentTarget.form!).get("note")))}>要修正に戻す</button>
 </div>}
 <div className="kh-filters"><select aria-label="対応状況" defaultValue={l.status} name="status">{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><button disabled={busy} className="primary">保存する</button>{l.updated&&<small>更新 {jst(l.updated)}</small>}</div></form>
 </details>)}</div>
}