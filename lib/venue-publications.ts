import {pairs} from "./venue-format"
import type { Experience } from "./catalog"
import type { ListingItem } from "./collections"
export type Publication={path:string;paused?:boolean;fields:Record<string,string>;revision:number;design:string;changed:string[]}
let last:{time:number;rows:Publication[]}|undefined
export async function publications(fresh=false):Promise<Publication[]>{
 if(!fresh&&last&&Date.now()-last.time<10000)return last.rows
 try{
  const res=await fetch("https://creators.kamehame-japan.com/api/public-listings",{cache:"no-store",signal:AbortSignal.timeout(3500),redirect:"error"})
  if(!res.ok)throw Error("feed")
  const rows=await res.json() as Publication[]
  if(!Array.isArray(rows))throw Error("format")
  last={time:Date.now(),rows}
  return rows
 }catch{
  if(fresh)throw Error("publication service unavailable")
  return last?.rows||[]
 }
}
export const bySlug=(rows:Publication[],slug:string)=>rows.find(r=>r.path.split('/')[1]===slug)
export const pricesChanged=(r:Publication)=>r.changed.some(k=>/^(amount|unit|label|quote)/.test(k))
export const manual=(r:Publication)=>r.path.startsWith("experiences/venue-")||pricesChanged(r)||r.changed.some(k=>['bookingSummary','min','max','cutoff','schedule','cancellation'].includes(k))
export const images=(r:Publication)=>Array.from({length:15},(_,i)=>r.fields['image'+i]).filter(Boolean)
const dateText=(f:Publication['fields'])=>f.durationText||f.duration+' min'
export function applyListing(e:Experience,r?:Publication):Experience{
 if(!r||r.paused)return e
 const f=r.fields, next={...e}
 const has=(key:string)=>r.changed.includes(key)
 if(has('title')){next.title=f.title;next.seoTitle=undefined}
 if(has('tagline')){next.tagline=f.tagline;next.metaDescription=undefined}
 if(has('area'))next.area=f.area
 if(has('durationText')||has('duration'))next.duration=dateText(f)
 if(has('languages'))next.langTag=f.languages
 if(has('faq'))next.faq=pairs(f.faq)
 if(has('description'))next.overview=f.description.split(/\n+/)
 if(has('includes'))next.included=f.includes.split('\n')
 if(has('excludes'))next.notIncluded=f.excludes.split('\n')
 if(has('photoNote'))next.galleryNote=f.photoNote
 if(r.changed.some(k=>k.startsWith('image'))){
  const [main,...gallery]=images(r)
  next.img=main;next.thumb=main;next.alt=f.title;next.gallery=gallery.map(img=>({img,alt:f.title}))
 }
 if(pricesChanged(r)){
  next.price=f.amount0?'¥'+Number(f.amount0).toLocaleString('en-US'):''
  next.priceUnit=f.unit0==='group'?'group':'person';next.pricing=undefined;next.consultationOnly=f.quote==='yes'
 }
 return next
}
export function cards(items:ListingItem[],rows:Publication[],lang:string,includeNew=false):ListingItem[]{
 const out:ListingItem[]=[]
 for(const item of items){
  const r=bySlug(rows,item.slug)
  if(r?.paused)continue
  if(!r){out.push(item);continue}
  const f=r.fields,photo=r.changed.some(k=>k.startsWith('image')),prices=pricesChanged(r)
  out.push({...item,...(r.changed.includes("title")?{title:f.title}:{}),...(r.changed.includes("tagline")?{line:f.tagline}:{}),
   ...(photo?{img:f.image0,photos:images(r),alt:f.title}:{}),
   ...(prices?{priceYen:Number(f.amount0)||null,price:f.amount0?'¥'+Number(f.amount0).toLocaleString('en-US'):'',unit:f.unit0==='group'?'group':'person',priceNote:undefined}:{}),
   ...(r.changed.some(k=>k.startsWith("duration")||k==="area")?{durationLabel:dateText(f),meta:f.area+' · '+dateText(f)}:{})})
 }
 if(includeNew)for(const r of rows){
  if(r.paused||!r.path.startsWith('experiences/venue-'))continue
  const f=r.fields
  out.unshift({kind:"experience",slug:r.path.split('/')[1],live:true,unit:f.unit0==='group'?'group':'person',href:'/'+lang+'/'+r.path+'/',img:f.image0,alt:f.title,tags:[f.category],title:f.title,line:f.tagline||'',meta:f.area+' · '+dateText(f),price:f.amount0?'¥'+Number(f.amount0).toLocaleString('en-US'):'',photos:images(r),city:f.area,cityLabel:f.area,category:f.category,categoryLabel:f.category,durationLabel:dateText(f),minutes:Number(f.duration)||null,priceYen:Number(f.amount0)||null,isPrivate:false,bookingType:"request",rating:null})
 }
 return out
}
