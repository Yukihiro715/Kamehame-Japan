import {bookingSchedule} from '../booking-schedule'
import {partnerListingDrafts} from '../partner-listing-drafts'
import {OFUKURO,OFUKURO_MENUS,OFUKURO_PRICE_ROWS} from '../ofukuro-dinner'
import {experienceBySlug,previewsFor} from '../catalog'
export const groups:string[][]=[["mt-fuji-golf-day"],["nerima-herbal-bath-private-spa"],["kyoto-ryokan-beauty-clinic"],["kanji-name-calligraphy"],["shibuya-ramen-class","dotonbori-ramen-class","arashiyama-ninja-experience","arashiyama-japanese-knife-workshop","arashiyama-shuriken-casting"],["tokyo-idol-live-night"],["nihonbashi-kendo-experience","nihonbashi-bushido-experience"],["yotsuya-tea-ceremony"],["tokyo-kendo-experience-tour","osaka-kendo-experience-tour","kyoto-kendo-experience-tour","nagoya-kendo-experience-tour","okinawa-kendo-experience-tour","kanazawa-kendo-experience-tour","himeji-kendo-experience-tour"],["samurai-street-walk-kitasenju","tokyo-tate-samurai-sword-experience","kichijoji-japanese-cuisine-class","asakusa-english-rakugo-walk","tokyo-english-rakugo-edo-tokyo-museum"],["nihonbashi-japanese-dance-salon","nihonbashi-english-rakugo-salon","nihonbashi-shamisen-salon"],["kyoto-garden-teahouse-tea-ceremony","kyoto-higashiyama-shared-tea-ceremony","kyoto-higashiyama-private-tea-ceremony","kyoto-higashiyama-annex-tea-ceremony"],["setagaya-omotesenke-tea-ceremony"],["matsuyama-tobe-pottery-full-course"],["yakushima-sea-turtle-snorkeling","yakushima-discover-scuba-one-dive","yakushima-discover-scuba-extended-dive","yakushima-discover-scuba-two-dives"],["tokyo-ninja-zen-night-walk"],["tokyo-matcha-cultural-experience"],["hiroshima-yuki-konnyaku-making","hiroshima-yuki-salamander-konnyaku-making"],["kohgen-ueno-incense"],["evening-with-geiko"],["tokyo-ninja-zen-meditation"],["arashiyama-stone-mill-matcha","arashiyama-private-terrace-gathering"],["tokyo-traditional-kintsugi-workshop","tokyo-kintsugi-style-accessory-workshop","kyoto-traditional-kintsugi-workshop"],["hakuba-winter-snowshoe-walk"],["shigaraki-pottery-one-day-course"],["osaka-original-takoyaki-class"],["osaka-nagai-taiko-session"],["sanjo-blacksmith-workshop"],["kyoto-buddha-amulet-metal-chasing"],["tokushima-handa-somen-factory-visit"],["hofu-indigo-dyeing-workshop"],["asakusa-soba-making-class","asakusa-ramen-making-class"],["mukojima-geisha-evening"],["japanese-home-cooking-class"],["sumi-e-ink-painting"],["ofukuro-standard"],["ginza-sumo-show-ring-challenge","osaka-sumo-show-ring-challenge","asakusa-chopstick-making-workshop","shinjuku-chopstick-making-workshop","ginza-chopstick-making-workshop","kyoto-chopstick-making-workshop","shibuya-chopstick-making-workshop","osaka-namba-chopstick-making-workshop","asakusa-coin-ring-workshop","shinjuku-kintsugi-workshop","kyoto-kintsugi-workshop","osaka-namba-kintsugi-workshop","shinjuku-calligraphy-kanji-name-workshop","tokyo-sumo-stable-morning-practice","group-chopstick-workshop-at-your-venue","tokyo-sightseeing-chopstick-making-day","tokyo-imperial-palace-edo-castle-walk","shibuya-highlights-walking-tour","shinjuku-backstreets-walking-tour","osaka-dotonbori-walk-river-cruise","osaka-castle-walking-tour-tower-admission","osaka-food-tour-12-dishes","osaka-highlights-hidden-gems-walk","tokyo-highlights-private-one-day-tour","tokyo-custom-private-guide","asakusa-sensoji-walking-tour","kyoto-arashiyama-bamboo-tenryuji-walk","shinjuku-food-tour-15-dishes","tsukiji-market-street-food-culture-walk","kyoto-nijo-castle-guided-tour","kyoto-gion-geisha-district-walk","tokyo-meiji-shrine-walking-tour","tokyo-tea-ceremony-wagashi-making","tokyo-mt-fuji-hakone-private-day-trip"],["roppongi-okonomiyaki-takoyaki-class"],["saijo-ishizuchi-hot-air-balloon-flight","saijo-ishizuchi-ebike-satoyama-ride"]]
export const pilot=groups.flat()
const join=(...lines:(string|undefined|false)[])=>lines.filter(Boolean).join('\n')
const tiers=(rows?:{party:number,total:number}[])=>rows?.map(r=>r.party+'名 '+r.total.toLocaleString('ja-JP')+'円').join(' ／ ')
const weekdays=(days?:number[])=>days?.map(n=>'日月火水木金土'[n]).join('・')
export function existingClass(slug:string){
 if(!pilot.includes(slug))throw Error('unsupported listing')
 const draft=groups.slice(20).flat().includes(slug)
 const copy=partnerListingDrafts.find(d=>d.slug===slug)
 if(draft&&(copy||slug==='ofukuro-standard')){
   const j=copy?.ja
   const f:Record<string,string>=j?{title:j.title,area:j.area,description:j.lead,highlights:j.highlights.join('\n'),notes:j.details.map(d=>d.join('　')).join('\n'),remarks:j.pending.join('\n')}:{title:OFUKURO.title,area:'東京23区・大阪市',description:OFUKURO.lede,notes:OFUKURO.note,durationText:'約2時間',includes:'食材',min:'1',label0:'2名まで',unit0:'group',amount0:String(OFUKURO_PRICE_ROWS[1].total),price:OFUKURO_PRICE_ROWS.map(r=>r.party+'名 合計'+r.total+'円').join('\n')}
   copy?.prices?.slice(0,5).forEach((r,i)=>{f['label'+i]=r.name.ja;f['unit'+i]='person';f['amount'+i]=String(r.perGuest);if(r.solo)f.price=(f.price||'')+r.name.ja+' 1名参加 '+r.solo+'円\n'})
   ;(copy?(copy.images||[]).map(v=>v.src):OFUKURO_MENUS.map(v=>v.img)).slice(0,15).forEach((v,i)=>{f['image'+i]='https://kamehame-japan.com'+v})
   return {draftSlug:slug,fields:f}
 }
 const ja=experienceBySlug(slug,'ja'),e=draft?previewsFor('ja').experiences.find(x=>x.slug===slug):ja||experienceBySlug(slug,'en')
 if(!e||(!draft&&(e.status!=='live'||e.pricePending||e.bookingPaused))||!e.partySize||e.gallery.length>14)throw Error('check product')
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
 if(slug==='saijo-ishizuchi-hot-air-balloon-flight'||slug==='saijo-ishizuchi-ebike-satoyama-ride'){
  const flight=slug==='saijo-ishizuchi-hot-air-balloon-flight'
  const notice=flight?'仮料金。対象年齢・対応言語・締切・天候中止時の返金条件は確認中。':'仮料金。昼食付きのコースについて開始時間・締切・身長と年齢・対応言語・雨天時の扱いは確認中。'
  f.category=flight?'自然・アウトドア':'スポーツ'
  f.label0=flight?'大人':'昼食付きサイクリング'
  if(flight)Object.assign(f,{label1:'子ども',amount1:'25000',unit1:'person'})
  f.remarks=notice
  f.bookingRules=JSON.stringify({
   version:1,mode:'request',provider:'',reference:'',url:'',notice,
   minimum:f.min,advance:'',first:flight?'2026-11-01':'',deadline:'day',lead:String(a?.cutoffDays),time:a?.cutoffTime,
   rates:flight?[{name:f.label0,ageMin:'13',unit:'person',kind:'fixed',amount:f.amount0},{name:f.label1,ageMin:'6',ageMax:'12',unit:'person',kind:'fixed',amount:f.amount1}]:[{name:f.label0,unit:'person',kind:'fixed',amount:f.amount0}],
   extras:[],slots:[{days:'0123456',times:a?.startTimes.join(', '),date:flight?'2026-11-01':'',end:flight?'2027-06-30':''}],
   closures:(a?.closed||[]).map(c=>({date:c.from,end:c.to})),
   fees:[{basis:'day',before:'7',percent:flight?'30':'50'},{basis:'day',before:flight?'0':'1',percent:'100'},{basis:'noshow',percent:'100'}]
  })
 }
 if(draft)return {draftSlug:slug,fields:f}
 return {url:'https://kamehame-japan.com/'+(ja?'ja':'en')+'/'+e.city+'/'+slug+'/',fields:f}
}
