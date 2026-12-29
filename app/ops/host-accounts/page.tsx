"use client"
import {usePortal} from "@/components/portal/shell"
import {useState,useEffect} from "react"
import "./accounts.css"
import Existing,{BindContact} from './Existing'
type Account={id:number,email:string,facility:string,activated:number|null,enabled:number,version:number;matching?:number;source?:string;drafts?:number}
async function api(action:string,args:object={}){
 const r=await fetch("/api/creator-office",{method:"POST",headers:{"Content-Type":"application/json","x-kh-portal":"1"},body:JSON.stringify({...args,action})})
 if(!r.ok)throw Error(r.status===409?"商品の重複・登録メール・施設名・利用状態を確認してください。":r.status===400?"施設名とメールアドレスを確認してください。":"通信に失敗しました。一覧を再読み込みして状態を確認してください。")
 return r.json()
}
export default function Page(){
 const {me}=usePortal()
 return !me.demo&&me.roles?.includes('ops_admin')?<Accounts/>:<p>運営管理者のみ閲覧できます。</p>
}
type EventRow={created:number;actor:string;action:string;status:number|null;target?:string}
const labels:Record<string,string>={issueSetup:'仮パスワード発行',setupStarted:'初回設定開始',issueLaunch:'代理ログイン準備',start:'代理ログイン開始',exit:'代理ログイン終了',profile:'施設情報保存',list:'施設・募集一覧',home:'ホーム',travelList:'掲載一覧',travelGet:'掲載詳細',travelSave:'掲載下書き保存',get:'募集詳細',save:'募集下書き保存',denied:'許可対象外'}
function Accounts(){
 const [secret,show]=useState<{email:string;code:string}|null>(null)
 const [history,log]=useState<{id:number;rows:EventRow[]}|null>(null)
 useEffect(()=>{if(!secret)return;const t=setTimeout(()=>show(null),120000);return()=>clearTimeout(t)},[secret])
 const [list,A]=useState<Account[]>([]),[name,N]=useState(''),[email,E]=useState(''),[query,Q]=useState(''),[busy,B]=useState(false),[info,M]=useState(''),[profile,P]=useState<{id:number,data:Record<string,string>}|null>(null)
 async function run(action:string,id?:number){
 if(busy)return
 const row=list.find(r=>r.id===id)
 if(action==='hostIssue'&&!confirm(name+' 宛てのアカウントを発行し、'+email+' に招待を送信しますか？'))return
 if(action==='hostResend'&&!confirm(row?.email+' に新しい仮パスワード付きの招待を送信しますか？以前の仮パスワードは無効になります。'))return
 if(action==='plan'&&!confirm(row?.facility+(row?.matching?' の募集申請を停止して無料に戻しますか？':' の契約を確認し、募集申請を許可しますか？')+' 自動課金や請求は行いません。'))return
 if(action==='hostToggle'&&!confirm(row?.facility+' の利用を'+(row?.enabled?'停止':'再開')+'しますか？'))return
 if(action==='hostSetup'&&!confirm(row?.facility+'（'+row?.email+'）用の初回設定専用の仮パスワードを発行しますか？48時間以内に1度だけ使用できます。再発行すると前のものは無効になります。'))return
 if(action==='hostLaunch'&&!confirm(row?.facility+' に代理ログインしますか？施設情報と下書きの編集のみ可能です。操作を記録し、20分で終了します。'))return
 B(true);M('');show(null)
 try{
 if(action==='hostAudit'){log(history?.id===id?null:{id:id!,rows:(await api(action,{id})).rows});return}
 if(action==='hostSetup'&&row){const {code}=await api(action,{id});show({email:row.email,code});return}
 if(action==='hostLaunch'&&row){
   const {code}=await api(action,{id})
   const start=await fetch('https://admin.kamehame-japan.com/api/venue-access',{method:'POST',credentials:'include',redirect:'error',body:new URLSearchParams({code})})
   if(!start.ok)throw Error('代理ログインを開始できませんでした。施設の利用状態をご確認ください。')
   const {key}=await start.json()
   if(typeof key!=='string'||!(/^[a-f0-9]{32}$/).test(key))throw Error('代理セッションを取得できませんでした。')
   location.assign('https://admin.kamehame-japan.com/?support='+key);return
 }
 if(action==='hostProfile'){P(profile?.id===id?null:{id:id!,data:await api(action,{id})});return}
 if(action!=='hostAccounts'){
 const r=await api(action==='plan'?'hostToggle':action,{id,owner:email.trim(),note:name.trim(),status:action==='plan'?(row?.matching?'free':'contract'):row?.enabled?'disable':'enable'})
 if(action==='hostIssue'){E('');N('')}
 M(action==='plan'?'募集申請の権限を更新しました。':action==='hostToggle'?'利用状態を更新しました。':r.mail==='sent'?'招待メールの送信を受け付けました。':'アカウントは発行済みです。メールを送信できなかったため、再送してください。')
 }
 const all:Account[]=[];let cursor=0
 for(;;){const {rows}=await api('hostAccounts',{cursor});all.push(...rows);if(rows.length<100)break;cursor=rows[rows.length-1].id}
 A(all)
 }catch(e){M((e as Error).message)}finally{B(false)}
 }
 useEffect(()=>{void run('hostAccounts')},[])
 const shown=list.filter(x=>(x.facility+x.email+(x.source==='self'?'自己登録':'招待')+(x.matching?'契約中':'無料')).toLowerCase().includes(query.trim().toLowerCase()))
 return <div className="kh-hosts"><form className="panel" onSubmit={e=>{e.preventDefault();void run('hostIssue')}}>
 <h2>施設を招待</h2><p>施設は自分でも無料登録できます。招待メールにはログインIDと48時間有効の仮パスワードが入ります。再送すると以前の仮パスワードは無効になります。契約確認後に施設一覧で募集申請を許可してください。</p>
 <label>店舗・施設名<input value={name} required maxLength={80} onChange={e=>N(e.target.value)}/></label>
 <label>担当者のメールアドレス<input type="email" required maxLength={254} value={email} onChange={e=>E(e.target.value)}/></label>
 <button className="ha-primary" disabled={busy||!name.trim()}>発行して招待メールを送る</button></form>
 <Existing api={api} reload={()=>void run('hostAccounts')}/>
 <div className="panel"><h2>施設一覧（{list.length}）</h2><input type="search" aria-label="施設検索" placeholder="施設名・メール・自己登録・契約中で検索" value={query} onChange={e=>Q(e.target.value)}/><button disabled={busy} onClick={()=>run('hostAccounts')}>更新</button></div>
 {secret&&<div className="panel" role="status" style={{position:'fixed',zIndex:9999,left:'50%',top:'35%',transform:'translateX(-50%)',width:'min(440px,92vw)',background:'white',padding:24,boxShadow:'0 6px 48px #0003',overflowWrap:'anywhere'}}><h2>初回設定専用 · 48時間有効</h2><p>ID　{secret.email}</p><p>仮パスワード</p><code style={{userSelect:'all'}}>{secret.code}</code><p>担当者に別経路でお渡しください。メール送信はありません。2分後または閉じると再表示できません。</p><button onClick={()=>show(null)}>閉じる</button></div>}
 <p role="status">{busy?'処理中…':info}</p>
 {shown.map(r=><div className="panel" key={r.id}><b>{r.facility}</b>　{!r.enabled?'利用停止中':r.version?'登録済み':r.activated?'初期設定中':r.email.startsWith('pending:')?'担当者未設定':'初回ログイン待ち'}<p>{r.email.startsWith('pending:')?'運営のみ':r.email}</p>
 {r.email.startsWith('pending:')&&!!r.enabled&&<BindContact api={api} id={r.id} reload={()=>void run('hostAccounts')}/>}
 <p>{r.source==='self'?'自己登録':'運営登録'}　{r.matching?'マッチング契約中':'無料'}　下書き {r.drafts??0}件</p>
 {!!r.enabled&&<button disabled={busy} onClick={()=>run('hostLaunch',r.id)}>代理ログイン</button>}
 {!!r.enabled&&!r.email.startsWith("pending:")&&!r.activated&&r.source==='invite'&&<button disabled={busy} onClick={()=>run('hostSetup',r.id)}>仮パスワード発行</button>}
 <button disabled={busy} onClick={()=>run('hostAudit',r.id)}>{history?.id===r.id?'履歴を閉じる':'操作履歴'}</button>
 {history?.id===r.id&&<div><b>代理操作と初回設定（直近50件）</b>{!history.rows.length&&<p>操作履歴はありません。</p>}{history.rows.map((event,i)=><p key={i}>{new Date(event.created*1000).toLocaleString('ja-JP')}　{event.actor}　{labels[event.action]||event.action}　{event.status===200?'完了':event.status?'失敗':'未完了'} {event.target}</p>)}</div>}
 {!!r.enabled&&r.matching!=null&&<button disabled={busy} onClick={()=>run('plan',r.id)}>{r.matching?'無料に戻す':'契約確認・募集を許可'}</button>}
 {!!r.version&&<button disabled={busy} onClick={()=>run('hostProfile',r.id)}>{profile?.id===r.id?'閉じる':'施設情報'}</button>}
 {!!r.enabled&&!r.email.startsWith("pending:")&&!r.activated&&r.source!=="self"&&<button disabled={busy} onClick={()=>run('hostResend',r.id)}>招待を再送</button>}
 <button disabled={busy} onClick={()=>run('hostToggle',r.id)}>{r.enabled?'利用停止':'利用再開'}</button>
 {profile?.id===r.id&&<div>{Object.entries({facility:'施設名',company:'法人名',contact:'担当者',phone:'電話番号',area:'エリア',address:'所在地',map:'地図',web:'サイト',social:'SNS',hours:'営業時間',closed:'定休日',languages:'対応言語'}).map(([k,n])=>profile.data[k]&&<p key={k}>{n}　{profile.data[k]}</p>)}{['logo','cover'].map(k=>profile.data[k]&&<img key={k} alt={k} src={profile.data[k]} width={160}/>)}</div>}</div>)}</div>
}
