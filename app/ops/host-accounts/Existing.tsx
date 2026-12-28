'use client'
import {useState} from 'react'
type Props={api:(action:string,args?:object)=>Promise<{imported:number}>;reload:()=>void}
const options:string[][][]=[[["mt-fuji-golf-day","日本のゴルフ場予約手配サービス"]],[["nerima-herbal-bath-private-spa","練馬で薬草入浴剤作りと貸切温泉スパ"]],[["kyoto-ryokan-beauty-clinic","京都・若冲庵美容クリニックで過ごす1日"]],[["kanji-name-calligraphy","名前を漢字で。東京の筆文字(書道)体験"]],[["shibuya-ramen-class","渋谷近くのラーメン作り教室(東京)"],["dotonbori-ramen-class","道頓堀のラーメン作り教室(大阪)"],["arashiyama-ninja-experience","嵐山の忍者体験(京都):吹き矢・手裏剣・印"],["arashiyama-japanese-knife-workshop","嵐山の和包丁作り・研ぎ体験(京都)"],["arashiyama-shuriken-casting","自分だけの金属手裏剣作り(京都・嵐山)"]],[["tokyo-idol-live-night","東京・アイドルライブの夜"]],[["nihonbashi-kendo-experience","日本橋の道場で剣道体験(東京)"],["nihonbashi-bushido-experience","日本剣道形で学ぶ武士道体験(東京)"]],[["yotsuya-tea-ceremony","四谷の茶室で茶道体験(東京)"]],[["tokyo-kendo-experience-tour","有段者の講師と剣道体験ツアー(東京)"],["osaka-kendo-experience-tour","有段者の講師と剣道体験ツアー(大阪)"],["kyoto-kendo-experience-tour","有段者の講師と剣道体験ツアー(京都)"],["nagoya-kendo-experience-tour","有段者の講師と剣道体験ツアー(名古屋)"],["okinawa-kendo-experience-tour","有段者の講師と剣道体験ツアー(沖縄)"],["kanazawa-kendo-experience-tour","有段者の講師と剣道体験ツアー(金沢)"],["himeji-kendo-experience-tour","有段者の講師と剣道体験ツアー(姫路)"]],[["samurai-street-walk-kitasenju","侍の装いで歩く北千住と武士道体験(東京)"],["tokyo-tate-samurai-sword-experience","貸切の侍体験(東京):本格殺陣ワークショップ"],["kichijoji-japanese-cuisine-class","プロの料理人に学ぶ日本料理セミナー(東京・吉祥寺)"],["asakusa-english-rakugo-walk","英語落語と浅草文化散歩(東京)"],["tokyo-english-rakugo-edo-tokyo-museum","英語落語の公演と江戸東京博物館(2027年3月21日)"]],[["nihonbashi-japanese-dance-salon","Kabuki Dance｜日本橋で日本舞踊の鑑賞と体験"],["nihonbashi-english-rakugo-salon","英語落語を目の前で(東京・日本橋のサロン)"],["nihonbashi-shamisen-salon","三味線を目の前で(東京・日本橋のサロン)"]],[["kyoto-garden-teahouse-tea-ceremony","Private Tea Ceremony in a Garden Teahouse, West Kyoto"],["kyoto-higashiyama-shared-tea-ceremony","Tea Ceremony in a Higashiyama Teahouse, Kyoto"],["kyoto-higashiyama-private-tea-ceremony","Private Tea Ceremony in a Higashiyama Teahouse, Kyoto"],["kyoto-higashiyama-annex-tea-ceremony","Private Tea Ceremony at an Annex Tearoom in Higashiyama, Kyoto"]],[["setagaya-omotesenke-tea-ceremony","世田谷の茶室で表千家の茶道体験(東京)"]],[["matsuyama-tobe-pottery-full-course","砥部焼の窯元で陶芸フルコース(松山)"]],[["yakushima-jomonsugi-trekking","屋久島・縄文杉トレッキング(1日)"],["yakushima-shiratani-moss-forest","屋久島・白谷雲水峡 苔むす森トレッキング(半日)"],["yakushima-shiratani-taikoiwa","屋久島・白谷雲水峡 太鼓岩トレッキング(1日)"],["yakushima-shiratani-taikoiwa-old-growth","屋久島・白谷雲水峡 太鼓岩トレッキング 原生林歩道コース(1日)"],["yakushima-sea-turtle-snorkeling","屋久島・ウミガメと泳ぐシュノーケリング(半日)"],["yakushima-discover-scuba-one-dive","屋久島・体験ダイビング 1ダイブコース"],["yakushima-discover-scuba-extended-dive","屋久島・体験ダイビング スペシャル1ダイブコース(潜水60分)"],["yakushima-discover-scuba-two-dives","屋久島・体験ダイビング 2ダイブコース"]],[["tokyo-ninja-zen-night-walk","東京・忍者禅ナイトウォーク(東京タワー周辺)"]],[["tokyo-matcha-cultural-experience","四ツ谷・着物で抹茶と茶道体験(東京)"]],[["hiroshima-yuki-konnyaku-making","広島・湯来のこんにゃく作り(名人に習う2時間、通訳付き)"],["hiroshima-yuki-salamander-konnyaku-making","広島・湯来のオオサンショウウオこんにゃく作り(通訳付き・2時間)"]],[["kohgen-ueno-incense","上野・香源で楽しむ日本のお香体験"]],[["evening-with-geiko","舞妓・芸妓とのお座敷"]]]
export function BindContact({api,id,reload}:Props&{id:number}){
 const [email,E]=useState(''),[msg,M]=useState('')
 return <form onSubmit={async e=>{
  e.preventDefault()
  if(!confirm(email+' の本人が掲載内容・集計を閲覧できます。担当者として登録しますか？メールは送りません。'))return
  try{await api('catalogBind',{id,owner:email});reload()}catch(err){M((err as Error).message)}
 }}><label>担当者のメールを設定<input type="email" required value={email} onChange={e=>E(e.target.value)}/></label>
 <button>送信せずに設定</button><p role="status">{msg}</p></form>
}
export default function Existing({api,reload}:Props){
 const [rows,R]=useState<Record<number,{name:string;email:string;slugs:string[]}>>({}),[busy,B]=useState(false),[msg,M]=useState('')
 const selected=Object.entries(rows).filter(([,r])=>r.slugs.length)
 async function run(){
  if(busy||!selected.length||!confirm(selected.map(([,r])=>r.name+'（'+(r.email||'運営のみ')+'） '+r.slugs.length+'件').join('\n')+'\n担当者本人が掲載内容と集計を閲覧できます。招待せずに登録しますか？'))return
  B(true);let done=0;const errors:string[]=[]
  for(const [key,r] of selected){
   M(r.name+' を登録中…')
   try{
    const res=await api('catalogImport',{owner:r.email.trim(),note:r.name.trim(),slugs:r.slugs,batch:true})
    done+=res.imported
    R(old=>{const next={...old};delete next[Number(key)];return next})
   }catch(e){errors.push(r.name+' '+(e as Error).message)}
  }
  reload()
  try{await api('catalogSync')}catch{errors.push('集計を再実行してください。')}
  B(false);M(done+'件登録。招待メール送信なし。'+errors.join(' ／ '))
 }
 return <details className="panel"><summary>公開済み商品を施設に紐付ける</summary>
 <p>同じ運営元の商品をまとめています。追加分だけ選んでください。担当者が未確定の場合、メールを空欄にすると運営のみ利用できます。既存の商品は上書きしません。</p>
 <form onSubmit={e=>{e.preventDefault();void run()}}>
 <fieldset disabled={busy} style={{minWidth:0,border:0,padding:0}}>
 {options.map((items,i)=>{
  const r=rows[i]||{name:'',email:'',slugs:[]}
  const set=(patch:Partial<typeof r>)=>R(old=>({...old,[i]:{...r,...patch}}))
  return <details key={i} style={{borderBottom:'1px solid #ddd',paddingBlock:12,overflowWrap:'anywhere'}}>
  <summary style={{cursor:'pointer'}}>{items[0][1]}（{r.slugs.length}/{items.length}）</summary>
  <label>取引先名<input required={!!r.slugs.length} value={r.name} maxLength={80} onChange={e=>set({name:e.target.value})}/></label>
  <label>施設のログイン用メール<input type="email" value={r.email} onChange={e=>set({email:e.target.value})}/></label>
  {items.length>1&&<button type="button" onClick={()=>set({slugs:items.map(([k])=>k)})}>このグループを全選択</button>}
  {items.map(([k,v])=><label key={k} style={{display:'flex',gap:8,alignItems:'center',minHeight:44}}><input type="checkbox" style={{width:20,minHeight:20,flexShrink:0}} checked={r.slugs.includes(k)} onChange={e=>set({slugs:e.target.checked?[...r.slugs,k]:r.slugs.filter(s=>s!==k)})}/> {v}</label>)}
  </details>
 })}
 <button className="ha-primary" disabled={!selected.length||selected.some(([,r])=>!r.name.trim())}>招待せずに紐付ける（{selected.length}施設）</button>
 </fieldset></form>
 <button disabled={busy} onClick={async()=>{B(true);try{await api('catalogSync');M('集計を更新しました。')}catch{M('再集計できませんでした。')}finally{B(false)}}}>閲覧数・予約数を再集計</button>
 <p role="status">{msg}</p></details>
}
