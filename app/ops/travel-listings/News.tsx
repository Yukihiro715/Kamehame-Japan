"use client"
import {useState} from "react"
export default function News({api}:{api:(a:string,b?:object)=>Promise<unknown>}){
 const [news,set]=useState<{body:string;english:string;version:number}>(),[busy,lock]=useState(false),[message,say]=useState('')
 async function run(save=false){
  if(busy)return
  if(save&&!confirm(news?.body.trim()?'全施設のホームにこのお知らせを掲載しますか？':'お知らせを取り下げますか？'))return
  lock(true);say('')
  try{
   if(save)await api('newsSave',news)
   const data=await api('newsRead') as NonNullable<typeof news>
   set(data)
   if(save)say('施設ホームを更新しました。')
  }catch(e){say((e as Error).message)}finally{lock(false)}
 }
 return <details className="kh-travel panel" onToggle={e=>{if(e.currentTarget.open&&!news)void run()}}>
 <summary>施設ホームのお知らせを管理</summary>
 <p>全施設に最新の1件を表示します。両方を空にして保存すると標準の案内に戻ります。</p>
 {news&&<fieldset disabled={busy}>
 <label>日本語<textarea rows={4} maxLength={800} value={news.body} onChange={e=>set({...news,body:e.target.value})}/></label>
 <label>英語（省略時は日本語）<textarea rows={4} maxLength={1200} value={news.english} onChange={e=>set({...news,english:e.target.value})}/></label>
 <button disabled={!news.body.trim()&&!!news.english.trim()} onClick={()=>run(true)}>お知らせを保存</button>
 </fieldset>}
 <button disabled={busy} onClick={()=>run()}>現在の内容を読み込む</button>
 <p role="status">{busy?'処理中…':message}</p></details>
}
