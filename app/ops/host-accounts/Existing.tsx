'use client'
import {useState} from 'react'
type Props={api:(action:string,args?:object)=>Promise<any>;reload:()=>void}
export default function Existing({api,reload}:Props){
 const [name,N]=useState(''),[email,E]=useState(''),[busy,B]=useState(false),[msg,M]=useState('')
 const [chosen,C]=useState<string[]>([])
 const options=[['shibuya-ramen-class','東京・渋谷'],['dotonbori-ramen-class','大阪・道頓堀']]
 async function run(sync:boolean){
  if(busy)return
  if(!sync&&!confirm(name+'（'+email+'）に'+options.filter(([k])=>chosen.includes(k)).map(([,v])=>v).join('・')+'を紐付けます。登録メールの本人が掲載情報と集計を閲覧できます。招待は送りません。よろしいですか？'))return
  B(true);M('')
  try{
   const r=sync?await api('catalogSync'):await api('catalogImport',{owner:email.trim(),note:name.trim(),slugs:chosen})
   if(!sync){C([]);N('');E('');reload()}
   M(sync?'掲載商品の集計を更新しました。':r.imported+'件を登録しました。招待メールは送信していません。'+(r.synced?'集計を更新しました。':'集計を再実行してください。'))
  }catch(e){M((e as Error).message)}finally{B(false)}
 }
 return <details className="panel"><summary>公開済み商品を施設に紐付ける</summary>
 <p>ラーメン作り教室の公開情報と写真を取り込みます。未登録の場合は施設アカウントを作成します。公開ページと予約条件は変更しません。</p>
 <form onSubmit={e=>{e.preventDefault();void run(false)}}>
 <label>取引先名<input required value={name} maxLength={80} onChange={e=>N(e.target.value)}/></label>
 <label>施設のログイン用メール<input type="email" required value={email} onChange={e=>E(e.target.value)}/></label>
 {options.map(([k,v])=><label key={k}><input type="checkbox" style={{width:20,minHeight:20,verticalAlign:'middle'}} checked={chosen.includes(k)} onChange={e=>C(e.target.checked?[...chosen,k]:chosen.filter(s=>s!==k))}/> {v} ラーメン作り教室</label>)}
 <button className="ha-primary" disabled={busy||!chosen.length}>招待せずに紐付ける</button>
 </form><button disabled={busy} onClick={()=>run(true)}>閲覧数・予約数を再集計</button><p role="status">{busy?'処理中…':msg}</p></details>
}