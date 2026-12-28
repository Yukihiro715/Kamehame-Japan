'use client'
import {TextField,Questions} from './FormTools'
import {pairs} from '@/lib/venue-format'
import './form-tools.css'
import {useState,useLayoutEffect} from 'react'
import {Check,Eye,ImagePlus,MapPin,Clock,Users,Plus,Trash2,Save} from 'lucide-react'

type Fields=Record<string,string>
type Props={support?:boolean;current?:number;navigate?:(n:number)=>void;f:Fields;update:(patch:Fields)=>void;en:boolean;ops:boolean;locked:boolean;dirty:boolean;stage:string;save:()=>void;submit:()=>void;exit:()=>void}
type Translate=(ja:string,en:string)=>string
const yen=(s:string)=>s?'¥'+Number(s).toLocaleString('ja-JP'):'—'
const photos=(f:Fields)=>Array.from({length:15},(_,i)=>f['image'+i]).filter(Boolean)
const rates=(f:Fields)=>Array.from({length:5},(_,i)=>({label:f['label'+i]||'',amount:f['amount'+i]||'',unit:f['unit'+i]||'person'}))
async function resize(file:File){
 if(file.size>15*1024*1024||!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type))throw Error()
 const img=new Image(),url=URL.createObjectURL(file)
 try{
  img.src=url;await img.decode()
  const c=document.createElement('canvas'),ctx=c.getContext('2d')!
  for(const w of [1600,1280,1024,840,640,480]){
   const scale=Math.min(1,w/Math.max(img.width,img.height))
   c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
   ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
   for(const q of [.86,.73]){const s=c.toDataURL('image/jpeg',q);if(s.length<=145000)return s}
  }
  throw Error()
 }finally{URL.revokeObjectURL(url)}
}
export function ListingPreview({f,t}:{f:Fields;t:Translate}){
 const images=photos(f),[index,pick]=useState(0),lines=rates(f).filter(v=>v.amount)
 const facts=[
  [t('体験内容','About this experience'),f.description],
  [t('当日の流れ','Itinerary'),f.flow],
  [t('料金に含まれるもの','Included'),f.includes],
  [t('別途かかる費用','Additional costs'),f.excludes],
  [t('開催日時','Schedule'),f.schedule],
  [t('予約締切','Booking deadline'),f.cutoff],
  [t('参加条件','Requirements'),f.capacity],
  [t('対応言語','Languages'),f.languages],
  [t('集合場所・アクセス','Meeting point and access'),f.access],
  [t('持ち物・注意事項','What to bring'),f.notes],
  [t('体験の見どころ','Highlights'),f.highlights],
  [t('食事制限・アレルギー対応','Dietary options and allergens'),f.diet],
  [t('団体・貸切の受付条件','Groups and private bookings'),f.groups],
  [t('車椅子・ベビーカーの利用','Wheelchairs and strollers'),f.barrierFree],
  [t('予約から確定までの流れ','How to book'),f.bookingFlow],
  [t('よくある質問と回答','Frequently asked questions'),f.faq],
  [t('掲載写真の補足','Photo caption'),f.photoNote],
  [t('キャンセル条件','Cancellation policy'),f.cancellation]]
 return <div className="le-public">
 <div className="le-hero">{images.length?<img src={images[index]||images[0]} alt={f.title||t('体験写真','Experience')}/>:<span>{t('写真未登録','Photo pending')}</span>}{!!images.length&&<b>{index+1} / {images.length}</b>}</div>
 {images.length>1&&<div className="le-thumbs">{images.map((src,i)=><button key={i} aria-pressed={index===i} onClick={()=>pick(i)}><img src={src} alt={t('写真','Photo ')+(i+1)}/></button>)}</div>}
 <div className="le-body">
 <small><MapPin/>{f.area||'—'}　{f.category}</small>
 <h2>{f.title||t('体験名未入力','Untitled')}</h2>
 {f.tagline&&<p>{f.tagline}</p>}
 <div className="le-facts">{(f.durationText||f.duration)&&<span><Clock/>{f.durationText||f.duration+t('分',' min')}</span>}{f.min&&f.max&&<span><Users/>{f.min}–{f.max}{t('名',' guests')}</span>}{f.languages&&<span>{f.languages}</span>}</div>
 <h3>{t('料金（税込）','Prices including tax')}</h3>
 {f.quote==='yes'&&<p>{t('相談後に料金決定','Price after consultation')}</p>}
 {lines.map((l,i)=><div className="le-rate" key={i}><span>{l.label}</span><b>{yen(l.amount)} <small>{l.unit==='group'?t('/ 組','/ group'):t('/ 名','/ person')}</small></b></div>)}
 {f.price&&<p>{f.price}</p>}
 {facts.filter(([,v])=>v).map(([name,v])=><div key={name}><h3>{name}</h3> {name===t('よくある質問と回答','Frequently asked questions')?pairs(v).map(({q,a},i)=><div key={i} className="kh-answer"><b>Q. {q}</b><p>A. {a}</p></div>):<p style={{whiteSpace:'pre-wrap'}}>{v}</p>}</div>)}
 </div></div>
}
export default function ListingEditor({support,current,navigate,f,update,en,ops,locked,dirty,stage,save,submit,exit}:Props){
 const t:Translate=(ja,eng)=>en?eng:ja
 const [localStep,setStep]=useState(locked||stage==='confirm'||stage==='review'?3:0)
 const step=current??localStep
 useLayoutEffect(()=>{
  const resize=()=>document.querySelectorAll<HTMLTextAreaElement>('.kh-travel textarea').forEach(el=>{el.style.height='auto';el.style.height=el.scrollHeight+4+'px'})
  resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize)
 },[step,f])

 const [count,setCount]=useState(Math.max(1,...rates(f).map((r,i)=>r.label||r.amount?i+1:0)))
 const [reading,read]=useState(false),[err,error]=useState('')
 const images=photos(f),lines=rates(f)
 const steps=[t('基本情報','Basics'),t('料金・条件','Pricing'),t('写真','Photos'),t('確認','Review')]
 const titles=[t('体験の魅力を伝える','Describe your experience'),t('料金と予約条件を決める','Pricing and availability'),t('掲載写真を選ぶ','Choose your photos'),t('旅行者向けプレビュー','Traveler preview')]
 function go(n:number){setStep(n);navigate?.(n);error('');window.scrollTo(0,0)}
 const missing:string[][]=[[],[],[]]
 const needs=(s:number,k:string,label:string)=>{if(!f[k]?.trim())missing[s].push(label)}
 needs(0,'title',t('体験名','Title'));needs(0,'area',t('エリア','Area'));needs(0,'category',t('ジャンル','Category'));needs(0,'description',t('体験内容','Description'))
 needs(0,'languages',t('言語','Languages'));if(!f.durationText?.trim())needs(0,'duration',t('所要時間','Duration'))
 if(!Number(f.duration)&&f.duration)missing[0].push(t('所要時間は1分以上','Duration must be positive'))
 if(f.quote!=='yes'&&(!lines[0].amount||lines.some(l=>(l.amount||l.label.trim())&&(!l.label.trim()||!Number(l.amount)))))missing[1].push(t('料金区分と1円以上の金額','Rate name and price of at least ¥1'))
 if(!Number(f.min)||Number(f.max)<Number(f.min)||!Number(f.max))missing[1].push(t('最少・最大人数','Minimum and maximum guests'))
 for(const [k,l] of [['schedule',t('開催日時','Schedule')],['cutoff',t('予約締切','Booking deadline')],['includes',t('料金に含まれるもの','Inclusions')],['access',t('集合場所','Meeting point')],['cancellation',t('キャンセル条件','Cancellation policy')]])needs(1,k,l)
 if(!images.length)missing[2].push(t('メイン写真','Cover photo'))
 if(f.permission!=='yes')missing[2].push(t('写真の掲載許可','Photo permission'))
 if(pairs(f.faq).some(x=>!x.q.trim()||!x.a.trim()))missing[1].push(t('質問と回答を両方入力してください','Complete each question and answer'))
 const incomplete=missing.some(m=>m.length)
 function input(k:string,label:string,hint:string,max:number,kind:'text'|'long'|'number'='text',required=false){
  const props={value:f[k]||'',maxLength:max,placeholder:hint,'aria-required':required,onChange:(e:{target:{value:string}})=>update({[k]:kind==='number'?e.target.value.normalize('NFKC').replace(/[^0-9]/g,''):e.target.value})}
  if(kind==='long'&&!['photos','remarks','tagline'].includes(k))return <TextField value={props.value} label={label} en={en} max={max} hint={hint} required={required} rows={k==='description'?4:2} change={v=>update({[k]:v})}/>
  return <label>{label}{required&&<i> *</i>}{kind==='long'?<><textarea {...props} rows={k==='description'?5:3}/><small className="le-counter">{props.value.length} / {max}</small></>:<input {...props} inputMode={kind==='number'?'numeric':undefined}/>}</label>
 }
 function gallery(a:string[]){update({...Object.fromEntries(Array.from({length:15},(_,i)=>['image'+i,a[i]||''])),permission:''})}
 async function upload(files:File[]){
  if(!files.length)return
  error('')
  if(images.length+files.length>5){error(t('写真は合計5枚までです。','Choose up to five photos in total.'));return}
  read(true)
  try{const a=[...images];for(const file of files)a.push(await resize(file));gallery(a)}
  catch{error(t('写真を読み込めません。15MB以内のJPEG・PNG・WebPでお試しください。','Choose JPEG, PNG or WebP files up to 15 MB each.'))}
  finally{read(false)}
 }
 function removeRate(i:number){
  const a=lines.filter((_,j)=>j!==i)
  const patch:Fields={}
  for(let j=0;j<5;j++){patch['label'+j]=a[j]?.label||'';patch['amount'+j]=a[j]?.amount||'';patch['unit'+j]=a[j]?.unit||''}
  update(patch);setCount(count-1)
 }
 return <div className="le">
 <div className="le-top"><button onClick={exit} disabled={reading}>{t('一覧に戻る','Back to list')}</button><b>{({draft:t('下書き','Draft'),confirm:t('施設確認待ち','Check draft'),review:t('審査中','In review'),returned:t('要修正','Revise'),approved:t('承認済み','Approved'),live:t('公開中','Live')} as Fields)[stage]}</b>{!locked&&<button disabled={reading||!dirty||!f.title?.trim()} onClick={save}><Save/>{t('下書き保存','Save draft')}</button>}</div>
 {!locked&&<nav aria-label={t('入力ステップ','Steps')}>{steps.map((name,i)=><button key={name} disabled={reading} aria-current={i===step?'step':undefined} onClick={()=>go(i)}><b>{i<3&&!missing[i].length?<Check/>:i+1}</b>{name}</button>)}</nav>}
 <h2>{titles[step]}</h2>
 {step!==3&&<p>{t('＊ は審査申請に必要です。体験名だけでも下書き保存できます。','* Required for review. Save a draft with just a title.')}</p>}
 {step===0&&<>
 {input('title',t('体験・プラン名','Experience title'),t('例　京都の町家で楽しむ茶道と季節の和菓子','Tea ceremony and seasonal sweets in Kyoto'),100,'text',true)}
 {input('tagline',t('紹介文（一覧・ページ冒頭）','Short introduction'),t('体験の特徴を簡潔に','Short introduction'),320,'long')}
 <div className="le-grid">{input('area',t('エリア','Area'),t('例　京都・祇園','Kyoto, Gion'),120,'text',true)}
 <label>{t('ジャンル','Category')}<i> *</i><select value={f.category||''} onChange={e=>update({category:e.target.value})}><option value="">{t('選択してください','Choose')}</option>{[['食・料理','Food'],['文化体験','Culture'],['スポーツ','Sports'],['自然・アウトドア','Outdoors'],['観光・ツアー','Tours'],['美容・健康','Wellness'],['その他','Other']].map(([j,e])=><option key={j} value={j}>{t(j,e)}</option>)}</select></label></div>
 <div className="le-grid">{f.durationText!==undefined&&!f.duration?input('durationText',t('所要時間','Duration'),t('例　60〜90分','60–90 minutes'),80,'text',true):input('duration',t('所要時間（分）','Duration (min)'), '90',4,'number',true)}{input('languages',t('対応言語','Languages'),t('例　日本語、英語','English, Japanese'),300,'text',true)}</div>
 {input('description',t('体験内容','Description'),t('何を体験できるか、初めて参加する方にも伝わるようにご紹介ください。','What makes this experience special?'),2500,'long',true)}
 <div className="le-box"><h3>{t('見どころ・当日の流れ','Highlights and itinerary')}</h3>
 {input('highlights',t('体験の見どころ','Highlights'),t('体験の魅力を項目ごとに記入','Highlights'),1400,'long')}
 {input('flow',t('当日の流れ','Itinerary'),t('例　受付 → お点前の実演 → 抹茶づくり → 写真撮影','Arrival → Demonstration → Hands-on session'),1200,'long')}
 </div>
 </>}
 {step===1&&<>
 <h3>{t('販売料金（税込）','Rates including tax')}<i> *</i></h3>
 {f.quote==='yes'?<p>{t('相談後に料金決定','Price after consultation')}</p>:<>
 <p>{t('大人・子どもやプランごとに分けて登録します。','Add a rate for each age group or plan.')}</p>
 {lines.slice(0,count).map((l,i)=><div className="le-box" key={i}>
 <div className="le-title"><b>{t('料金','Rate')} {i+1}</b>{count>1&&<button onClick={()=>removeRate(i)}><Trash2/>{t('削除','Remove')}</button>}</div>
 {input('label'+i,t('区分・プラン名','Rate name'),i?t('例　子ども（6〜12歳）','Child (6–12)'):t('例　大人（13歳以上）','Adult (13+)'),80,'text',true)}
 <div className="le-grid">{input('amount'+i,t('税込金額（円）','Amount (JPY)'),'5000',8,'number',true)}
 <label>{t('料金単位','Unit')}<select value={l.unit} onChange={e=>update({['unit'+i]:e.target.value})}><option value="person">{t('1名あたり','Per person')}</option><option value="group">{t('1組あたり','Per group')}</option></select></label></div>
 </div>)}
 {count<5&&<button className="le-add" onClick={()=>setCount(count+1)}><Plus/>{t('料金区分を追加','Add a rate')}</button>}
 </>}
 {input('price',t('料金の補足','Pricing notes'),t('例　5歳以下は無料。貸切は4名まで同料金。','Free under age 6'),800,'long')}
 {input('includes',t('料金に含まれるもの','Included'),t('例　体験料、材料費、お茶・和菓子','Instruction, materials, tea'),800,'long',true)}
 <div className="le-box"><h3>{t('追加費用・食事制限','Extras and dietary needs')}</h3>
 {input('excludes',t('別途かかる費用','Extra charges'),t('例　着物レンタル 1名2,000円','Optional kimono rental ¥2,000'),800,'long')}
 {input('diet',t('食事制限・アレルギー対応','Dietary options and allergens'),t('別プラン、追加料金、対応できないアレルギーなど','Dietary options and allergens'),800,'long')}
 </div>
 <h3>{t('開催・予約条件','Booking details')}</h3>
 <div className="le-grid">{input('min',t('最少人数（名）','Min guests'),'1',4,'number',true)}{input('max',t('最大人数（名）','Max guests'),'8',4,'number',true)}</div>
 <div className="le-box"><h3>{t('参加条件・団体対応','Eligibility and groups')}</h3>
 {input('capacity',t('年齢制限・参加条件','Age and eligibility'),t('例　6歳以上、未成年は保護者同伴','Ages 6+, minors with an adult'),300)}
 {input('groups',t('団体・貸切の受付条件','Groups and private bookings'),t('通常定員を超える場合の人数・料金・問い合わせ条件','Groups and private bookings'),500,'long')}
 </div>
 {input('schedule',t('開催曜日・開始時刻・休業日','Days, start times and closures'),t('例　火〜日 10:00／14:00、月曜休み','Tue–Sun 10:00 and 14:00'),3500,'long',true)}
 {input('cutoff',t('予約締切','Booking deadline'),t('例　開催前日の18時まで','By 18:00 the day before'),160,'text',true)}
 {input('access',t('集合場所・アクセス（公開用）','Meeting point and directions'),t('例　祇園四条駅から徒歩5分。詳細は予約後にご案内。','5 minutes from Gion-Shijo Station'),800,'long',true)}
 <div className="le-box"><h3>{t('バリアフリー・持ち物','Access and preparation')}</h3>
 {input('barrierFree',t('車椅子・ベビーカーの利用','Wheelchairs and strollers'),t('利用可否や段差など','Wheelchairs and strollers'),500,'long')}
 {input('notes',t('持ち物・注意事項','What to bring'),t('服装、アレルギー対応など','Clothing, allergies, accessibility'),800,'long')}
 </div>
 {input('cancellation',t('キャンセル条件','Cancellation policy'),t('期限とキャンセル料を具体的にご記入ください。','Specify deadlines and charges.'),800,'long',true)}
 <div className="le-box"><h3>{t('予約の流れ','Booking steps')}</h3>
 {input('bookingFlow',t('予約から確定までの流れ','How to book'),t('空き状況の確認、支払い、確定後のご案内','How to book'),1200,'long')}
 <Questions value={f.faq||''} en={en} change={faq=>update({faq})}/>
 </div>
 </>}
 {step===2&&<>
 {images.length>5?<p>{t('既存の写真をすべて表示中。5枚未満になると新しい写真を追加できます。','All existing photos shown. Add new photos when fewer than five remain.')}</p>:<p>{t('1枚目が一覧と詳細のメイン写真になります。横長推奨・最大5枚・各15MBまで。','The first photo is the cover. Up to five landscape photos, 15 MB each.')}</p>}
 <div className="le-gallery">{images.map((src,i)=><div key={i}><img src={src} alt={t('写真','Photo ')+(i+1)}/><div>{i?<button disabled={reading} onClick={()=>gallery([src,...images.filter((_,j)=>i!==j)])}>{t('表紙にする','Set cover')}</button>:<b>{t('メイン写真','Cover')}</b>}<button disabled={reading} aria-label={t('写真を削除','Remove photo ')+(i+1)} onClick={()=>gallery(images.filter((_,j)=>i!==j))}><Trash2/></button></div></div>)}</div>
 {images.length<5&&<label className="le-upload"><ImagePlus/>{reading?t('読み込み中…','Processing…'):t('端末から写真を選ぶ','Choose photos')}<small>JPEG / PNG / WebP</small><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple disabled={reading} onChange={e=>{void upload(Array.from(e.target.files||[]));e.target.value=''}}/></label>}
 {err&&<p role="alert">{err}</p>}
 <label className="le-check"><input type="checkbox" checked={f.permission==='yes'} onChange={e=>update({permission:e.target.checked?'yes':''})}/>{t('登録した写真は掲載許可を取得済みです。','I have permission to publish these photos.')} *</label>
 {input('photoNote',t('掲載写真の補足','Photo caption'),t('撮影場所やイメージ写真の説明','Photo caption'),500,'long')}
 <div className="le-box"><b>{t('運営のみ閲覧・非公開','Private · for our team only')}</b>
 {input('photos',t('高画質素材の共有リンク','Link to original files'),'https://…',1200)}
 {input('remarks',t('運営への連絡事項','Private notes'),t('手配時の注意点や連絡先など','Operational details'),1000,'long')}</div>
 </>}
 {step===3&&<>
 <p>{t('登録内容をもとにした掲載イメージです。審査・翻訳後の表示と異なる場合があります。','Preview of the information submitted. Final copy and translations may differ.')}</p>
 {!locked&&incomplete&&<div className="le-missing"><b>{t('申請前に確認する項目','Complete before submitting')}</b>{missing.map((m,i)=>!!m.length&&<button key={i} onClick={()=>go(i)}>{m.join(' / ')}</button>)}</div>}
 <ListingPreview f={f} t={t}/>
 {(f.photos||f.remarks)&&<div><h3>{t('非公開情報を確認','View private notes')}</h3><p>{f.photos}</p><p>{f.remarks}</p></div>}
 </>}
 {!locked&&<div className="le-footer">
 {step===3?<button onClick={()=>go(0)}>{t('編集に戻る','Edit')}</button>:step===2?<button disabled={reading} onClick={()=>go(1)}>{t('戻る','Back')}</button>:<button disabled={reading} onClick={()=>go(3)}><Eye/>{t('プレビュー','Preview')}</button>}
 {step===3&&support?<small>施設担当者が申請してください。</small>:step===3?<button className="le-next" disabled={!f.title?.trim()||(!ops&&incomplete)||(!dirty&&(ops?['confirm','approved','live']:['approved','live']).includes(stage))} onClick={submit}>{ops?'施設確認待ちにしてメールを送信':t('確認して審査申請','Submit for review')}</button>:<button className="le-next" disabled={reading} onClick={()=>go(step+1)}>{step===2?t('掲載内容を確認','Review'):t('次へ','Next')}</button>}
 </div>}
 </div>
}
