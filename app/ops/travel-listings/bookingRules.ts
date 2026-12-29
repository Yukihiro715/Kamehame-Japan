export type Fields=Record<string,string>
export type Table='rates'|'extras'|'slots'|'closures'|'fees'
export type Rules={version:1,mode:string,url:string,provider:string,reference:string,deadline:string,lead:string,time:string,advance:string,first:string,minimum:string,notice:string}&Record<Table,Fields[]>
export const empty=(f:Fields):Rules=>({
 version:1,mode:'request',url:'',provider:'',reference:'',deadline:'manual',lead:'',time:'',advance:'',first:'',minimum:'',notice:'',
 rates:f.quote==='yes'?[{name:f.label0||'個別見積もり',kind:'quote',unit:'person',amount:''}]:
 Array.from({length:5},(_,i)=>({name:f['label'+i]||'',amount:f['amount'+i]||'',unit:f['unit'+i]||'person',kind:f['amount'+i]==='0'?'free':'fixed'})).filter((r,i)=>!i||r.name||r.amount),
 extras:[],slots:[],closures:[],fees:[]
})
export function read(f:Fields):Rules{return f.bookingRules?JSON.parse(f.bookingRules):empty(f)}
export function patch(b:Rules){
 const out:Fields={bookingRules:JSON.stringify(b)}
 const priced=b.rates.filter(x=>x.kind!=='quote').sort((a,b)=>Number(a.kind==='free')-Number(b.kind==='free'))
 out.quote=priced.length?'':'yes'
 for(let i=0;i<5;i++){
  const x=priced[i]
  out['amount'+i]=x?.kind==='free'?'0':x?.amount||''
  out['unit'+i]=x?.unit||''
  out['label'+i]=x?.name||''
 }
 return out
}
const number=(x:string,max=9999,min=0)=>/^\d+$/.test(x)&&+x<=max&&+x>=min
const clock=(v:string)=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v)
export const dateOK=(x:string)=>{
 const d=x.length===5?'2000-'+x:x
 return /^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
}
const tables:Record<Table,string[]>={
 rates:['name','unit','kind','amount','ageMin','ageMax','min','max','season'],
 extras:['name','unit','kind','amount','required','quantity','limit','condition'],
 slots:['days','times','date','end'],closures:['date','end'],
 fees:['basis','before','at','percent','condition']
}
export function validShape(x:Rules){
 if(!x||x.version!==1||Object.keys(x).some(k=>!Object.hasOwn(empty({}),k)))return false
 for(const k of Object.keys(empty({})) as (keyof Rules)[]){
  if(k==='version')continue
  if(!Object.hasOwn(tables,k)){if(typeof x[k]!=='string'||(x[k] as string).length>600)return false;continue}
  const rows=x[k as Table]
  if(!Array.isArray(rows)||rows.length>150||rows.some(r=>!r||typeof r!=='object'||Array.isArray(r)||Object.entries(r).some(([key,v])=>!tables[k as Table].includes(key)||typeof v!=='string'||v.length>(key==='condition'?1000:400))))return false
 }
 return ['request','instant','external','check'].includes(x.mode)&&['manual','day','hour'].includes(x.deadline)
}
export function problems(b:Rules,en=false){
 const issues:string[]=[]
 const warn=(ja:string,eng:string)=>issues.push(en?eng:ja)
 if(!b.rates.length)warn('料金プラン','Price plan')
 for(const [i,r] of [...b.rates,...b.extras].entries()){
  const item=i<b.rates.length
  if(!r.name?.trim()||r.name.length>80||!['person','group',...(item?[]:['item'])].includes(r.unit)||
   !['fixed','free','quote','from'].includes(r.kind)||(['fixed','from'].includes(r.kind)&&!number(r.amount,99999999,1))||
   (item&&(['ageMin','ageMax','min','max'].some(k=>r[k]&&!number(r[k],k.startsWith('age')?130:9999,k.startsWith('age')?0:1))||
    ['ageMin','min'].some((k,j)=>r[k]&&r[['ageMax','max'][j]]&&+r[k]>+r[['ageMax','max'][j]])))||
   (!item&&(!['yes','no'].includes(r.required)||!['yes','no'].includes(r.quantity)||r.limit&&!number(r.limit,9999,1)))){
    const n=item?i+1:i+1-b.rates.length
    warn((item?'料金':'オプション')+n+'の名称・金額・範囲',(item?'Rate ':'Option ')+n+': name, price or range')
  }
 }
 if(b.minimum&&!number(b.minimum,9999,1)||b.advance&&!number(b.advance,120,1)||b.first&&(!dateOK(b.first)||b.first.length!==10))warn('催行人数・受付期間','Minimum or booking period')
 if(b.deadline!=='manual'&&(!number(b.lead)||b.deadline==='day'&&!clock(b.time)))warn('締切日時','Booking deadline')
 for(const r of [...b.slots,...b.closures]){
  if((r.date&&!dateOK(r.date))||(r.end&&(!r.date||!dateOK(r.end)||r.date.length!==r.end.length||r.date.length===10&&r.end<r.date)))warn('日付・期間','Dates')
 }
 if(b.slots.some(r=>!r.times?.trim()||!r.times.trim().split(/[,、\s]+/).every(clock)||!r.days?.match(/^[0-6]+$/)))warn('開催曜日・時刻（例 09:00）','Days and times (09:00)')
 if(b.closures.some(r=>!r.date))warn('休業日','Closure date')
 if(b.fees.some(r=>!['day','hour','booked','noshow'].includes(r.basis)||(['day','hour'].includes(r.basis)&&!number(r.before))||!number(r.percent,100)||r.at&&!clock(r.at)))warn('キャンセル期限・料率（0〜100%）','Cancellation tiers (0–100%)')
 if(b.mode==='external'){
  try{const u=new URL(b.url);if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||!b.provider.trim())throw Error()}catch{warn('外部サービス名とHTTPS予約URL','Provider and HTTPS booking URL')}
 }
 if(b.mode==='check')warn('予約方式を選択','Choose booking method')
 return [...new Set(issues)]
}
export function validRules(f:Fields,submit:boolean){
 if(!f.bookingRules)return true
 try{const b=read(f);return validShape(b)&&(!submit||!problems(b).length)}catch{return false}
}
export function priceText(r:Fields,en:boolean){
 if(r.kind==='quote')return en?'Quote':'要見積もり'
 if(r.kind==='free')return en?'Free':'無料'
 return (en&&r.kind==='from'?'From ':'')+'¥'+Number(r.amount||0).toLocaleString('ja-JP')+(!en&&r.kind==='from'?'〜':'')
}
export function summarize(b:Rules,en=false){
 const t=(ja:string,eg:string)=>en?eg:ja
 const range=(a:string,z:string,s:string)=>a||z?(a||'')+'–'+(z||'')+s:''
 const days=t('日月火水木金土','SMTWTFS')
 const join=(...x:(string|false|undefined)[])=>x.filter(Boolean).join(' · ')
 return [
 ...b.rates.map(r=>join(r.name,priceText(r,en),r.unit==='group'?t('1組','group'):t('1名','guest'),range(r.ageMin,r.ageMax,t('歳',' yrs')),range(r.min,r.max,t('名',' guests')),r.season)),
 ...b.extras.map(r=>join(r.required==='yes'?t('必須','Required'):t('任意','Optional'),r.name,priceText(r,en),r.unit==='item'?t('個','item'):r.unit==='group'?t('組','group'):t('名','guest'),r.quantity==='yes'&&t('数量選択','Quantity')+(r.limit?' ≤ '+r.limit:''),r.condition)),
 ...b.slots.map(r=>join(r.date,r.end&&'– '+r.end,[...(r.days||'')].map(d=>days[+d]).join(' '),r.times)),
 ...b.closures.map(r=>join(t('休業','Closed'),r.date,r.end&&'– '+r.end)),
 b.first&&t('開始日 ','From ')+b.first,b.advance&&b.advance+t('か月先まで',' months ahead'),
 b.minimum&&t('最少催行人数 ','Minimum to operate ')+b.minimum,
 b.deadline==='day'?b.lead+t('日前 ',' days before ')+b.time+' JST':b.deadline==='hour'?b.lead+t('時間前',' hours before'):'',
 ...b.fees.map(r=>join(t('キャンセル','Cancellation'),r.basis==='booked'?t('確定後','After booking'):r.basis==='noshow'?t('無断不参加','No show'):r.before+(r.basis==='day'?t('日前から',' days before'):t('時間前から',' hours before')),r.at,r.percent+'%',r.condition))
 ].filter(Boolean)
}
