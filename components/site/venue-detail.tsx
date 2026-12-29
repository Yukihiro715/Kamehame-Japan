import {pairs} from "@/lib/venue-format"
import {images,type Publication} from "@/lib/venue-publications"
import {Gallery} from "./gallery"
import type {Lang} from "@/lib/i18n"
const palettes:Record<string,string[]>={
 standard:['#9e3d19','#faf6ef'],food:['#91331d','#fff4e3'],premium:['#b99150','#22201e'],outdoor:['#1b6654','#ecf5ed'],custom:['#25486a','#eff4f9']
}
export function VenueDetail({record:r,lang,full}:{record:Publication;lang:Lang;full:boolean}){
 const [style,layout,first]=(r.design||"standard:wide:story").split(":")
 const [ink,bg]=palettes[style]||palettes.standard
 const f=r.fields,ja=lang==="ja"
 const blocks=[
  ['story',ja?'体験について':'About this experience',['description','highlights','flow','languages','diet','barrierFree']],
  ['plan',ja?'料金・プラン':'Rates & plans',['bookingSummary','price','includes','excludes','groups','capacity']],
  ['terms',ja?'開催・予約条件':'Before you book',['schedule','cutoff','access','notes','cancellation','bookingFlow','faq']]
 ] as const
 const labels:Record<string,string>=ja?{highlights:'見どころ',flow:'当日の流れ',languages:'言語',diet:'食事制限',barrierFree:'バリアフリー',price:'費用・補足',includes:'含まれるもの',excludes:'別途必要な費用',groups:'団体',capacity:'参加条件',schedule:'開催日時',cutoff:'予約締切',access:'集合場所',notes:'注意事項',cancellation:'キャンセル',bookingFlow:'予約の流れ',faq:'よくある質問'}:{highlights:'Highlights',flow:'Itinerary',languages:'Language',diet:'Diet',barrierFree:'Accessibility',price:'Fees',includes:'Included',excludes:'Not included',groups:'Groups',capacity:'Who can join',schedule:'Schedule',cutoff:'Booking deadline',access:'Meeting point',notes:'Notes',cancellation:'Cancellation',bookingFlow:'How to book',faq:'FAQ'}
 labels.bookingSummary=ja?'料金・予約条件':'Rates and booking terms'
 const photos=images(r).map(img=>({img,alt:f.title}))
 const start=Math.max(0,blocks.findIndex(b=>b[0]===first))
 return <div style={{maxWidth:1020,margin:'28px auto',padding:'clamp(18px,4vw,48px)',background:bg,color:style==='premium'?'#fff':'#26241e',borderRadius:20,lineHeight:1.8,overflowWrap:'anywhere'}}>
 <small style={{color:ink,fontWeight:700}}>{[f.area,f.category,f.durationText||f.duration+' min'].filter(Boolean).join('　/　')}</small>
 {full?<h1 style={{fontSize:'clamp(26px,4vw,46px)',lineHeight:1.35,marginBlock:16}}>{f.title}</h1>:<h2>{ja?'施設からのご案内':'From the host'}</h2>}
 {full&&<p style={{marginBottom:18}}>{f.tagline}</p>}
 {(full||r.design)&& (layout==='grid'?<div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>{photos.map((p,i)=><img key={i} {...p} style={{gridColumn:i?'auto':'1 / -1',width:'100%',aspectRatio:i?'4/3':'2/1',objectFit:'cover',borderRadius:10}}/>)}</div>:<Gallery photos={photos} lang={lang} note={f.photoNote}/>)}
 {[...blocks.slice(start),...blocks.slice(0,start)].map(([key,title,keys])=>{
  const fields=keys.filter(k=>f[k]&&(full||k!=="faq")&&(full||r.design||r.changed.includes(k)))
  if(!fields.length&&!full)return null
  return <section key={key} style={{marginTop:30,borderTop:'1px solid '+ink,paddingTop:18}}>
   <h2 style={{fontFamily:style==='premium'||style==='food'?'serif':'inherit',fontSize:24,marginBottom:12}}>{title}</h2>
   {key==='plan'&&full&&!f.bookingSummary&&<><p>{f.min} – {f.max} {ja?'名':'guests'}</p>{f.quote==='yes'?(ja?'要見積もり':'On request'):[0,1,2,3,4].map(i=>f['amount'+i]&&<p key={i}><b>{f['label'+i]}　¥{Number(f['amount'+i]).toLocaleString('en-US')}</b> / {f['unit'+i]==='group'?(ja?'組':'group'):(ja?'名':'guest')}</p>)}</>}
   {fields.map(k=><div key={k} style={{marginTop:16,whiteSpace:'pre-line'}}><b>{labels[k]}</b>{k==="faq"?pairs(f[k]).map(({q,a},i)=><div key={i}><b>Q. {q}</b><p>A. {a}</p></div>):<p>{f[k]}</p>}</div>)}
  </section>
 })}
 </div>
}
