import {bookingSchedule} from '../booking-schedule'
import {experienceBySlug} from '../catalog'
export const groups:string[][]=[["mt-fuji-golf-day"],["nerima-herbal-bath-private-spa"],["kyoto-ryokan-beauty-clinic"],["kanji-name-calligraphy"],["shibuya-ramen-class","dotonbori-ramen-class","arashiyama-ninja-experience","arashiyama-japanese-knife-workshop","arashiyama-shuriken-casting"],["tokyo-idol-live-night"],["nihonbashi-kendo-experience","nihonbashi-bushido-experience"],["yotsuya-tea-ceremony"],["tokyo-kendo-experience-tour","osaka-kendo-experience-tour","kyoto-kendo-experience-tour","nagoya-kendo-experience-tour","okinawa-kendo-experience-tour","kanazawa-kendo-experience-tour","himeji-kendo-experience-tour"],["samurai-street-walk-kitasenju","tokyo-tate-samurai-sword-experience","kichijoji-japanese-cuisine-class","asakusa-english-rakugo-walk","tokyo-english-rakugo-edo-tokyo-museum"],["nihonbashi-japanese-dance-salon","nihonbashi-english-rakugo-salon","nihonbashi-shamisen-salon"],["kyoto-garden-teahouse-tea-ceremony","kyoto-higashiyama-shared-tea-ceremony","kyoto-higashiyama-private-tea-ceremony","kyoto-higashiyama-annex-tea-ceremony"],["setagaya-omotesenke-tea-ceremony"],["matsuyama-tobe-pottery-full-course"],["yakushima-jomonsugi-trekking","yakushima-shiratani-moss-forest","yakushima-shiratani-taikoiwa","yakushima-shiratani-taikoiwa-old-growth","yakushima-sea-turtle-snorkeling","yakushima-discover-scuba-one-dive","yakushima-discover-scuba-extended-dive","yakushima-discover-scuba-two-dives"],["tokyo-ninja-zen-night-walk"],["tokyo-matcha-cultural-experience"],["hiroshima-yuki-konnyaku-making","hiroshima-yuki-salamander-konnyaku-making"],["kohgen-ueno-incense"],["evening-with-geiko"]]
export const pilot=groups.flat()
const join=(...lines:(string|undefined|false)[])=>lines.filter(Boolean).join('\n')
const tiers=(rows?:{party:number,total:number}[])=>rows?.map(r=>r.party+'名 '+r.total.toLocaleString('ja-JP')+'円').join(' ／ ')
const weekdays=(days?:number[])=>days?.map(n=>'日月火水木金土'[n]).join('・')
export function existingClass(slug:string){
 if(!pilot.includes(slug))throw Error('unsupported listing')
 const ja=experienceBySlug(slug,'ja'),e=ja||experienceBySlug(slug,'en')
 if(!e||e.status!=='live'||e.pricePending||e.bookingPaused||!e.partySize||e.gallery.length>14)throw Error('check product')
 const window=bookingSchedule(e)
 const a=e.availability,p=e.pricing,known=e.venue?.known||[],faq=e.faq||[],season=a?.scheduleSeason
 const match=(pattern:RegExp)=>faq.find(x=>pattern.test(x.q))?.a
 const category=['ramen','cooking'].includes(e.category)?'食・料理':['hiking','sea'].includes(e.category)?'自然・アウトドア':['golf','kendo'].includes(e.category)?'スポーツ':e.category==='wellness'?'美容・健康':'文化体験'
 const details=known.slice(1)
 const diet=/アレルギー|ベジタリアン|ハラール|ヴィーガン|allerg|dietary/i, access=/車椅子|車いす|ベビーカー|wheelchair|stroller/i
 const schedule=a?join(a.dates?.length?a.dates.map(d=>d.date+' '+d.times.join(' / ')).join('\n'):join((a.weekendsOnly?'土日 ':a.daily&&!a.closedWeekdays?.length?'毎日 ':'')+a.startTimes.join(' / '),a.closedWeekdays?.length?'定休 '+weekdays(a.closedWeekdays):'',season&&season.from+'〜'+season.to+' '+season.startTimes?.join(' / ')+(season.closedWeekdays?.length?' 定休 '+weekdays(season.closedWeekdays):'')),
 a.openFrom&&a.openFrom+' から',a.closed?.length?'休業 '+a.closed.map(d=>d.from+'〜'+d.to).join('、'):'',a.weeklyClosureMoves?.length?'休業日振替 '+a.weeklyClosureMoves.filter(d=>d.from>=new Date().toISOString().slice(0,10)).map(d=>d.from+'→'+d.to).join('、'):'',e.availabilityNote):match(/何時|開催|曜日/)||e.flow?.[0]?.body||''
 const f:Record<string,string>={
  title:e.title,tagline:e.tagline,category,area:e.area,description:e.overview?.join('\n\n')||e.tagline,
  durationText:e.duration,languages:e.langTag||(e.category==='golf'?'現地同行・通訳なし':e.category==='geisha'?'英語・スペイン語・フランス語（通訳ガイド）':''),
  highlights:e.highlights?.map(h=>h.title+'　'+h.body).join('\n')||e.whatYoullDo.join('\n'),
  flow:e.schedule?.map(s=>[s.time,s.title,s.body].filter(Boolean).join('　')).join('\n')||e.itinerary.join('\n'),
  includes:e.included?.join('\n')||'',excludes:e.notIncluded?.join('\n')||'',
  min:String(e.partySize.min),max:String(e.partySize.max),capacity:e.ages,schedule,
  cutoff:a?(a.cutoffHours?'開始'+a.cutoffHours+'時間前':'開催'+a.cutoffDays+'日前の'+a.cutoffTime+'（日本時間）')+(a.maxAdvanceMonths?' ／ '+a.maxAdvanceMonths+'か月先まで':''):'開催'+window.leadDays+'日前の'+window.cutoffTime+'（日本時間）',
  access:e.category==='golf'?e.area:known[0]||match(/最寄り駅/)||e.area,barrierFree:details.filter(v=>access.test(v)).join('\n'),
  notes:join(...details.filter(v=>!access.test(v)&&!diet.test(v)),...(known.length?[]:e.goodToKnow)),
  diet:join(...details.filter(v=>diet.test(v)),...(e.dietary||[])),groups:e.group,
  cancellation:e.cancellation||match(/キャンセル|cancel/i)||'',
  bookingFlow:e.flow?.map(s=>s.title+'　'+s.body).join('\n')||'',
  faq:faq.map(x=>x.q+'\n'+x.a).join('\n\n'),photoNote:e.galleryNote||'',
  price:join(p?.minCharge?'最低料金 '+p.minCharge+'名分':'',p?.soloSupplement?'1名参加の追加料金 '+p.soloSupplement+'円':'',
   p?.tiers?.length?'人数別・1組合計 '+tiers(p.tiers.slice(1)):'',e.category==='golf'?'5名以降も1名追加につき5,000円。プレー代等は別途現地精算。':'',
   p?.highSeason?'繁忙期 '+p.highSeason.windows.map(w=>w.from+'〜'+w.to).join('・')+' '+tiers(p.highSeason.tiers):'',
   ...p?.plans?.map(v=>join(e.planText?.[v.id]?.name||v.id,v.supplement!==undefined?'追加 '+v.supplement+'円':'',e.planText?.[v.id]?.blurb))||[],
   ...e.addOns?.map(v=>v.name+' '+v.description+(v.price?' '+v.price+'円'+(v.priceFrom?'〜':'')+(v.perGuest?' / 名':''):''))||[]),
 }
 if(e.consultationOnly)f.quote='yes'
 else {
 const plans=p?.plans?.filter(v=>v.regular)||[]
 if(plans.length)plans.forEach((v,i)=>{f['label'+i]=e.planText?.[v.id]?.name||v.id;f['amount'+i]=String(v.regular);f['unit'+i]=e.priceUnit||'person'})
 else {
 const first=p?.tiers?.[0]
 f.label0=first?first.party+'名で参加（通常期・合計）':e.priceUnit==='group'?'基本料金（1組）':'基本料金'
 f.amount0=first?String(first.total):e.price.replace(/[^0-9]/g,'')
 f.unit0=first?'group':e.priceUnit||'person'
 }
 }
 ;[e.img,...e.gallery.map(x=>x.img)].forEach((img,i)=>{f['image'+i]='https://kamehame-japan.com'+img})
 return {url:'https://kamehame-japan.com/'+(ja?'ja':'en')+'/'+e.city+'/'+slug+'/',fields:f}
}
