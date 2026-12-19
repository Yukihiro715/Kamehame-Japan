"use client"
import {usePortal} from "@/components/portal/shell"
import {useState,useEffect} from "react"
import "./accounts.css"
type Account={id:number,email:string,facility:string,activated:number|null,enabled:number,version:number}
async function api(action:string,args:object={}){
 const r=await fetch("/api/creator-office",{method:"POST",headers:{"Content-Type":"application/json","x-kh-portal":"1"},body:JSON.stringify({...args,action})})
 if(!r.ok)throw Error(r.status===409?"登録済みのメールアドレスです。下の一覧から招待を再送できます。":r.status===400?"施設名とメールアドレスを確認してください。":"通信に失敗しました。一覧を再読み込みして状態を確認してください。")
 return r.json()
}
export default function Page(){
 const {me}=usePortal()
 return !me.demo&&me.roles?.includes('ops_admin')?<Accounts/>:<p>運営管理者のみ閲覧できます。</p>
}
function Accounts(){
 const [list,A]=useState<Account[]>([]),[name,N]=useState(''),[email,E]=useState(''),[query,Q]=useState(''),[busy,B]=useState(false),[info,M]=useState(''),[profile,P]=useState<{id:number,data:Record<string,string>}|null>(null)
 async function run(action:string,id?:number){
 if(busy)return
 const row=list.find(r=>r.id===id)
 if(action==='hostIssue'&&!confirm(name+' 宛てのアカウントを発行し、'+email+' に招待を送信しますか？'))return
 if(action==='hostResend'&&!confirm(row?.email+' に招待を再送しますか？'))return
 if(action==='hostToggle'&&!confirm(row?.facility+' の利用を'+(row?.enabled?'停止':'再開')+'しますか？'))return
 B(true);M('')
 try{
 if(action==='hostProfile'){P(profile?.id===id?null:{id:id!,data:await api(action,{id})});return}
 if(action!=='hostAccounts'){
 const r=await api(action,{id,owner:email.trim(),note:name.trim(),status:row?.enabled?'disable':'enable'})
 if(action==='hostIssue'){E('');N('')}
 M(action==='hostToggle'?'利用状態を更新しました。':r.mail==='sent'?'招待メールの送信を受け付けました。':'アカウントは発行済みです。メールを送信できなかったため、再送してください。')
 }
 const all:Account[]=[];let cursor=0
 for(;;){const {rows}=await api('hostAccounts',{cursor});all.push(...rows);if(rows.length<100)break;cursor=rows[rows.length-1].id}
 A(all)
 }catch(e){M((e as Error).message)}finally{B(false)}
 }
 useEffect(()=>{void run('hostAccounts')},[])
 const shown=list.filter(x=>(x.facility+x.email).toLowerCase().includes(query.trim().toLowerCase()))
 return <div className="kh-hosts"><form className="panel" onSubmit={e=>{e.preventDefault();void run('hostIssue')}}>
 <h2>施設アカウントの発行</h2><p>契約施設の担当者へ招待メールを送ります。1施設につき専用のメールアドレスを指定してください。</p>
 <label>店舗・施設名<input value={name} required maxLength={80} onChange={e=>N(e.target.value)}/></label>
 <label>担当者のメールアドレス<input type="email" required maxLength={254} value={email} onChange={e=>E(e.target.value)}/></label>
 <button className="ha-primary" disabled={busy||!name.trim()}>発行して招待メールを送る</button></form>
 <div className="panel"><h2>施設一覧（{list.length}）</h2><input type="search" aria-label="施設検索" placeholder="施設名・メールで検索" value={query} onChange={e=>Q(e.target.value)}/><button disabled={busy} onClick={()=>run('hostAccounts')}>更新</button></div>
 <p role="status">{busy?'処理中…':info}</p>
 {shown.map(r=><div className="panel" key={r.id}><b>{r.facility}</b>　{!r.enabled?'利用停止中':r.version?'登録済み':r.activated?'初期設定中':'招待中'}<p>{r.email}</p>
 {!!r.version&&<button disabled={busy} onClick={()=>run('hostProfile',r.id)}>{profile?.id===r.id?'閉じる':'施設情報'}</button>}
 {!!r.enabled&&<button disabled={busy} onClick={()=>run('hostResend',r.id)}>招待を再送</button>}
 <button disabled={busy} onClick={()=>run('hostToggle',r.id)}>{r.enabled?'利用停止':'利用再開'}</button>
 {profile?.id===r.id&&<div>{Object.entries({facility:'施設名',company:'法人名',contact:'担当者',phone:'電話番号',area:'エリア',address:'所在地',map:'地図',web:'サイト',social:'SNS',hours:'営業時間',closed:'定休日',languages:'対応言語'}).map(([k,n])=>profile.data[k]&&<p key={k}>{n}　{profile.data[k]}</p>)}{['logo','cover'].map(k=>profile.data[k]&&<img key={k} alt={k} src={profile.data[k]} width={160}/>)}</div>}</div>)}</div>
}
