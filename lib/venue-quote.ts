import {lastAdvanceBookingDate} from "./booking-window"
type Row=Record<string,string>
export type Terms={
 version:1; rates:Row[]; extras:Row[]; fees:Row[]; closures:Row[]; slots:Row[]
 first:string; advance:string; deadline:string; lead:string; time:string; minimum:string; review?:boolean
}
export type Selection={counts:number[];extra:number[];time:string}
const day=86400000,hour=3600000
const iso=(n:number)=>new Date(n).toISOString().slice(0,10)
export function bounds(b:Terms,now:number){
 const today=iso(now+9*hour)
 return {min:b.first>today?b.first:today,max:b.advance?lastAdvanceBookingDate(+b.advance,now):undefined}
}
function covers(r:Row,d:string){
 if(!r.date)return true
 const x=r.date.length===5?d.slice(5):d,z=r.end||r.date
 return z<r.date?x>=r.date||x<=z:x>=r.date&&x<=z
}
export function availableTimes(b:Terms,d:string,now:number){
 const t=Date.parse(d+"T00:00:00Z")
 if(d.length!==10||!Number.isFinite(t)||iso(t)!==d)return []
 const {min,max}=bounds(b,now)
 if(d<min||max&&d>max||b.closures.some(r=>covers(r,d)))return []
 if(b.deadline==="day"&&now>=Date.parse(d+"T"+b.time+":00+09:00")-Number(b.lead)*day)return []
 const weekday=String(new Date(t).getUTCDay())
 const rows=b.slots.filter(r=>covers(r,d)),special=rows.some(r=>r.date)
 const times=b.slots.length?[...new Set(rows.filter(r=>(!special||r.date)&&r.days.includes(weekday)).flatMap(r=>r.times.trim().split(/[,、\s]+/)))]:[""]
 return times.filter(time=>!time&&b.deadline!=="hour"||Date.parse(d+"T"+(time||"23:59")+":00+09:00")>now+(b.deadline==="hour"?+b.lead*hour:0)).sort()
}
export function feeStart(b:Terms,date:string,time:string){
 if(!date||b.review||b.fees.some(r=>r.condition||r.basis==="booked"||r.basis==="hour"&&!time))return ""
 const dates=b.fees.filter(r=>+r.percent>0&&["day","hour"].includes(r.basis)).map(r=>
  Date.parse(date+"T"+(r.basis==="day"?r.at||"00:00":time)+":00Z")-+r.before*(r.basis==="day"?day:hour))
 const first=Math.min(...dates)
 return Number.isFinite(first)?new Date(first).toISOString().slice(0,16).replace("T"," "):""
}
export const fits=(r:Row,n:number)=>(!r.min||n>=+r.min)&&(!r.max||n<=+r.max)
export const ageMix=(b:Terms)=>b.rates.every(r=>r.unit==="person")&&b.rates.some(r=>r.ageMax||r.ageMin)
export function calculate(b:Terms,n:number,min:number,max:number,s:Selection){
 const valid=(x:number)=>Number.isSafeInteger(x)&&x>=0&&x<=9999
 if(!s||!Array.isArray(s.counts)||!Array.isArray(s.extra)||typeof s.time!=="string"||
 !valid(n)||!n||n<min||n>max||s.counts.length!==b.rates.length||s.extra.length!==b.extras.length||
 !s.counts.every(valid)||!s.extra.every(valid)||s.counts.reduce((a,c)=>a+c,0)!==n)return null
 if(!ageMix(b)&&s.counts.filter(Boolean).length!==1)return null
 let total=0,quote=!!b.review,from=false
 const plans:string[]=[],addons:string[]=[]
 function charge(r:Row,k:number){
  if(r.kind==="quote"||r.season)quote=true
  if(r.kind==="from")from=true
  if(r.kind==="fixed"||r.kind==="from")total+=Number(r.amount)*k
 }
 for(const [i,r] of b.rates.entries()){
  const k=s.counts[i]
  if(!k)continue
  if(!fits(r,n))return null
  plans.push(r.name+" × "+(r.unit==="group"?1:k))
  charge(r,r.unit==="group"?1:k)
 }
 for(const [i,r] of b.extras.entries()){
  const k=s.extra[i]
  if((r.required==="yes"&&!k)||k>(r.quantity==="yes"?Number(r.limit||9999):1))return null
  if(!k)continue
  const units=r.unit==="person"&&r.quantity!=="yes"?n:k
  addons.push(r.name+" × "+units)
  charge(r,units)
 }
 if(!Number.isSafeInteger(total)||total<0)return null
 return {plans,addons,total:quote?null:total,from}
}
export function validateSelection(b:Terms,n:number,min:number,max:number,date:string,input:unknown,now=Date.now()){
 if(typeof input!=="string"||input.length>6000)return null
 try{
  const s:Selection=JSON.parse(input)
  const result=calculate(b,n,min,max,s)
  return result&&availableTimes(b,date,now).includes(s.time)?{...result,time:s.time}:null
 }catch{return null}
}
