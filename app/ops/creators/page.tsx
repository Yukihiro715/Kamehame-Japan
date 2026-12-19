"use client";
import { usePortal } from "@/components/portal/shell";
import { useState,useEffect } from "react";
import "./creators.css";
const labels:Record<string,string>={pending:"審査待ち",approved:"承認済み",suspended:"利用停止",post:"投稿記録"};
type Person={seq:number;owner:string;name:string;email:string;platform:string;profile:string;followers:number;residence:string;region:string;language:string;referral:string;campaign:string;experience:string;status:string;note:string;revision:number;created:string;applications:number;posts:number;sent:string|null};
type Detail={person:Person;names:Record<string,string>;applications:{listing:string;visit:string;guests:number;message:string;withdrawn:string|null;created:string}[];socials:{provider:string;username:string;followers:number}[];posts:{id:number;listing:string;url:string;posted:string}[];history:{actor:string;created:string;action:string;note:string}[]};
async function api<T>(action:string,params:object={}):Promise<T>{
 const r=await fetch("/api/creator-office",{method:"POST",headers:{"Content-Type":"application/json","x-kh-portal":"1"},body:JSON.stringify({action,...params})});
 if(!r.ok)throw Error(r.status===403?"管理者アカウントで再ログインしてください。":r.status===409?"登録済みの投稿、または審査内容の競合です。詳細を開き直してください。":r.status===400?"入力した日付やSNSのURLを確認してください。":"データを取得できません。再読み込みしてください。");
 return r.json();
}
const area=(p:Person)=>p.residence==="resident"?"日本在住・"+p.region:"訪日予定・"+p.region;
const source=(p:Person)=>[p.referral,p.campaign].filter(Boolean).join(" / ")||"未計測";
const date=(s:string)=>new Date(s.replace(" ","T")+(s.includes("T")?"":"Z")).toLocaleString("ja-JP",{timeZone:"Asia/Tokyo",dateStyle:"short",timeStyle:"short"});
function link(url:string,label:string){return /^https:\/\//i.test(url)?<a href={url} target="_blank" rel="noopener noreferrer">{label}</a>:label}
function download(rows:Person[]){
 const data=[["登録日時（日本時間）","審査","名前","メール","SNS","URL","フォロワー","居住地","言語","紹介元","キャンペーン","応募中","投稿"],...rows.map(p=>[date(p.created),labels[p.status],p.name,p.email,p.platform,p.profile,p.followers,area(p),p.language,p.referral,p.campaign,p.applications,p.posts])];
 const csv=data.map(row=>row.map(x=>'"'+String(x??"").replace(/^([\s\u0000-\u001f]*[=+@－\-＝＋＠])/,"'$1").replace(/"/g,'""')+'"').join(",")).join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));a.download="creators.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
export default function Creators(){
 const {me}=usePortal();
 return me.roles?.includes("ops_admin")&&!me.demo?<Directory/>:<p>運営管理者のみ閲覧できます。</p>
}
function Directory(){
 const [rows,setRows]=useState<Person[]>([]),[detail,setDetail]=useState<Detail|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState(""),[filter,setFilter]=useState<Record<string,string>>({}),[limit,setLimit]=useState(50);
 async function run(fn:()=>Promise<void>){setBusy(true);setError("");try{await fn()}catch(e){setError(e instanceof Error?e.message:"通信に失敗しました。")}finally{setBusy(false)}}
 async function refresh(){
 let cursor=0;const all:Person[]=[];
 for(;;){const {rows:part}=await api<{rows:Person[]}>("list",{cursor});all.push(...part);if(part.length<200)break;cursor=part[part.length-1].seq}
 setRows(all.reverse());
 }
 useEffect(()=>{void run(refresh)},[]);
 async function open(owner:string){const d=await api<Detail>("detail",{owner});setDetail(d);setRows(prev=>prev.map(p=>p.owner===owner?d.person:p));window.scrollTo(0,0)}
 const input=(key:string)=>({value:filter[key]||"",onChange:(e:{target:{value:string}})=>{setFilter({...filter,[key]:e.target.value});setLimit(50)}});
 const match=(s:string,k:string)=>!filter[k]||s.toLowerCase().includes(filter[k].trim().toLowerCase());
 const list=rows.filter(p=>(!filter.status||filter.status===p.status)&&(!filter.residence||filter.residence===p.residence)&&(!filter.platform||filter.platform===p.platform)&&match([p.name,p.email,p.profile].join(" "),"q")&&match(source(p),"source")&&match(area(p),"region")&&match(p.language||"","language")&&p.followers>=Number(filter.min||0)&&(!filter.max||p.followers<=Number(filter.max)));
 const p=detail?.person;
 return <div className="khcr" aria-busy={busy}>
 {error&&<p role="alert">{error}</p>}
 {busy&&<p role="status">処理中…</p>}
 {detail&&p?<><button disabled={busy} onClick={()=>{setDetail(null);setError("")}}>一覧に戻る</button>
 <section className="panel"><h2>{p.name}　<small data-status={p.status}>{labels[p.status]}</small></h2>
 <p>{p.email}　{area(p)}　投稿言語 {p.language}</p>
 <p>{link(p.profile,p.platform+" プロフィール")}　{p.followers.toLocaleString()}人（申告）</p>
 {detail.socials.map(s=><p key={s.provider}>連携済み　{s.provider}　{s.username}　{s.followers?.toLocaleString()}人</p>)}
 <p>登録日時 {date(p.created)}（日本時間）　登録経路 {source(p)}　活動経験 {p.experience||"未回答"}</p>
 <p>Slack通知　{p.sent?date(p.sent)+" 送信済み":"送信記録なし"}</p></section>
 <section className="panel"><h3>審査</h3><p>審査待ちでも応募できます。利用停止にするとログアウトし、再ログインと新規応募を制限します。既存の応募は残ります。</p>
 <form key={p.revision} onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);if(!confirm(String(p.name)+" さんを「"+labels[String(data.get("status"))]+"」に更新しますか？"))return;void run(async()=>{await api("review",{owner:p.owner,revision:p.revision,status:data.get("status"),note:data.get("note")});await open(p.owner)})}}>
 <label>状態<select name="status" defaultValue={p.status}>{["pending","approved","suspended"].map(v=><option value={v} key={v}>{labels[v]}</option>)}</select></label>
 <label>審査メモ（社内用）<input name="note" required maxLength={500} placeholder="判断理由を入力"/></label><button className="primary" disabled={busy}>審査を保存</button></form></section>
 <section className="panel"><h3>応募履歴（{detail.applications.length}件）</h3>{detail.applications.map((a,i)=><article key={i}><b>{detail.names[a.listing]||a.listing}</b>　{a.withdrawn?"取消済み "+date(a.withdrawn):"応募中"}<p>応募 {date(a.created)}　希望日 {a.visit}　{a.guests}名</p>{a.message}</article>)}</section>
 <section className="panel"><h3>投稿実績（{p.posts}件）</h3>{detail.posts.map(a=><article key={a.id}>{a.posted}　{link(a.url,detail.names[a.listing]||a.listing)}</article>)}
 <form key={p.posts} onSubmit={e=>{e.preventDefault();const fields=Object.fromEntries(new FormData(e.currentTarget));void run(async()=>{await api("post",{owner:p.owner,...fields});await open(p.owner)})}}>
 <label>案件<select name="listing" required defaultValue=""><option value="">選択してください</option>{Object.entries(detail.names).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><label>投稿日<input type="date" required name="posted"/></label><label>投稿URL<input type="url" required name="url" placeholder="https://" maxLength={700}/></label><button className="primary" disabled={busy}>投稿を記録</button></form></section>
 <section className="panel"><h3>操作履歴（直近100件）</h3>{detail.history.map((a,i)=><article key={i}>{date(a.created)}　{labels[a.action]}　{a.actor}<p>{a.note}</p></article>)}</section></>:
 <><section className="panel"><div className="crbar"><h2>本登録 {rows.length}人</h2><button disabled={busy} onClick={()=>void run(refresh)}>更新</button><button disabled={!list.length||busy} className="primary" onClick={()=>download(list)}>CSV出力（{list.length}人）</button></div>
 <div className="crfilter"><label>名前・メール・SNS URL<input {...input("q")} type="search"/></label><label>居住区分<select {...input("residence")}><option value="">すべて</option><option value="resident">日本在住</option><option value="visitor">訪日予定</option></select></label>
 <label>国・地域<input {...input("region")} placeholder="Taiwan、Tokyo など"/></label><label>投稿言語<input {...input("language")}/></label>
 <label>SNS<select {...input("platform")}><option value="">すべて</option>{Array.from(new Set(rows.map(p=>p.platform))).map(v=><option key={v}>{v}</option>)}</select></label>
 <label>フォロワー下限<input type="number" min="0" {...input("min")}/></label><label>フォロワー上限<input type="number" min="0" {...input("max")}/></label>
 <label>登録経路<input {...input("source")}/></label></div>
 <div className="crbar">{["","pending","approved","suspended"].map(s=><button key={s} aria-pressed={(filter.status||"")===s} onClick={()=>setFilter({...filter,status:s})}>{labels[s]||"全員"} {rows.filter(p=>!s||p.status===s).length}</button>)}<button onClick={()=>setFilter({})}>条件をクリア</button></div></section>
 <section className="panel"><h3>検索結果 {list.length}人</h3>
 {!busy&&!error&&!list.length&&<p>{rows.length?"条件に一致するクリエイターはいません。":"本登録が完了したクリエイターはまだいません。"}</p>}
 {list.slice(0,limit).map(p=><article key={p.owner} className="crrow"><div><button className="crname" disabled={busy} onClick={()=>void run(()=>open(p.owner))}>{p.name}</button><small>{date(p.created)} 登録</small></div>
 <div>{link(p.profile,p.platform)}<small>{p.followers.toLocaleString()}人（申告）</small></div><div>{area(p)}<small>{p.language}</small></div><div>{source(p)}<small>応募中 {p.applications}件　投稿 {p.posts}件</small></div><div><small data-status={p.status}>{labels[p.status]}</small><button disabled={busy} onClick={()=>void run(()=>open(p.owner))}>詳細・審査</button></div></article>)}
 {list.length>limit&&<button onClick={()=>setLimit(limit+50)}>さらに表示</button>}</section></>}
 </div>
}