import {experienceBySlug} from '../catalog'

// Limit this pilot to standard, fixed-price classes verified against the booking catalogue.
export const pilot=['shibuya-ramen-class','dotonbori-ramen-class']
export function existingClass(slug:string){
 if(!pilot.includes(slug))throw Error('unsupported listing')
 const e=experienceBySlug(slug,'ja')
 if(!e||e.status!=='live'||!e.partySize||!e.availability||e.bookingPaused||e.pricePending||e.category!=='ramen'||e.priceUnit==='group'||!e.availability.daily||e.gallery.length>4)throw Error('check current product')
 const a=e.availability,known=e.venue?.known||[]
 const fields:Record<string,string>={
  title:e.title,tagline:e.tagline,category:'食・料理',area:e.area,description:e.overview?.join('\n\n')||e.tagline,
  duration:e.duration.replace(/[^0-9]/g,''),languages:e.langTag||'英語',
  highlights:(e.highlights||[]).map(h=>h.title+'　'+h.body).join('\n'),
  flow:(e.schedule||[]).map(x=>[x.time,x.title,x.body].filter(Boolean).join('　')).join('\n'),
  includes:e.included?.join('\n')||'',excludes:e.notIncluded?.join('\n')||'',
  amount0:e.price.replace(/[^0-9]/g,''),label0:'通常プラン（大人・子ども共通）',unit0:'person',
  price:'参加するお子様も大人と同額。ベジタリアン・ヴィーガンは別プランで事前見積もり。ハラール対応スープは事前相談・追加料金あり。',
  min:String(e.partySize.min),max:String(e.partySize.max),capacity:e.ages,
  schedule:'毎日 '+a.startTimes.join(' / '),cutoff:'開催'+a.cutoffDays+'日前の'+a.cutoffTime+'（日本時間）',
  access:known[0]||e.area,barrierFree:known[1]||'',notes:known[2]||'',diet:known.slice(3).join('\n'),
  groups:e.city==='osaka'?'17名以上は個別見積もり。日程・スタッフ・手配状況により約40名まで相談可能。貸切は別途見積もり。':e.group,
  cancellation:[e.faq?.find(x=>x.q.includes('キャンセル'))?.a,e.cancellation].filter(Boolean).join('\n'),
  bookingFlow:(e.flow||[]).map(x=>x.title+'　'+x.body).join('\n'),
  faq:(e.faq||[]).map(x=>x.q+'\n'+x.a).join('\n\n'),photoNote:e.galleryNote||''
 }
 ;[e.img,...e.gallery.map(x=>x.img)].forEach((img,i)=>{fields['image'+i]='https://kamehame-japan.com'+img})
 return {url:'https://kamehame-japan.com/ja/'+e.city+'/'+slug+'/',fields}
}
