"use client"
import {useState,useEffect} from "react"
import {type Terms,calculate,availableTimes,ageMix,bounds,feeStart,fits} from "@/lib/venue-quote"
import {t,type Lang} from "@/lib/i18n"
import {yen} from "@/lib/pricing"
import {DatePicker} from "./date-picker"
import {Yen,JpyRef} from "./money"

const labels={
 ja:["必須","任意","無料","取消料の発生日時","人数とプランの条件を確認してください","1組","1名","個","歳","以上","最少催行人数"],
 en:["Required","Optional","Free","Cancellation fees start","Check party size and plan limits","group","guest","item","years","or more","Minimum to operate"],
 es:["Obligatorio","Opcional","Gratis","Gastos de cancelación desde","Revisa el número de personas y el plan","grupo","persona","unidad","años","o más","Mínimo para realizar la actividad"],
 fr:["Obligatoire","Facultatif","Gratuit","Frais d’annulation dès le","Vérifiez le nombre de personnes et la formule","groupe","personne","unité","ans","ou plus","Minimum pour maintenir l’activité"],
 ko:["필수","선택","무료","취소 수수료 발생 시점","인원 및 플랜 조건을 확인해 주세요","그룹","인","개","세","이상","최소 진행 인원"],
 "zh-tw":["必選","可選","免費","開始收取取消費","請確認人數與方案限制","組","人","件","歲","以上","最低成團人數"]
}
export function VenueRequest({terms:b,min,max,lang}:{terms:Terms;min:number;max:number;lang:Lang}){
 const {detail:D,form:F}=t(lang),L=labels[lang]
 const [now,clock]=useState(()=>Date.now())
 useEffect(()=>{const id=setInterval(()=>clock(Date.now()),30000);return ()=>clearInterval(id)},[])
 const [date,setDate]=useState(""),[time,setTime]=useState("")
 const [party,setParty]=useState(String(min)),[plan,choose]=useState(-1)
 const [units,setUnits]=useState(()=>b.rates.map(()=>0))
 const [extra,setExtra]=useState(()=>b.extras.map(r=>Number(r.required==="yes")))
 const mixed=ageMix(b),n=mixed?units.reduce((a,c)=>a+c,0):Number(party)
 const index=b.rates[plan]&&fits(b.rates[plan],n)?plan:b.rates.findIndex(r=>fits(r,n))
 const counts=mixed?units:b.rates.map((_,i)=>i===index?n:0)
 const times=availableTimes(b,date,now)
 const chosen=times.includes(time)?time:times.length===1?times[0]:""
 const selection={counts,extra,time:chosen}
 const result=calculate(b,n,min,max,selection)
 const fee=feeStart(b,date,chosen)
 const rate=(r:Record<string,string>)=>[r.name,r.ageMin||r.ageMax?(r.ageMin||0)+"–"+(r.ageMax||"")+" "+L[8]:"",r.season,
  r.kind==="quote"?D.priceOnRequest:r.kind==="free"?L[2]:yen(+r.amount)+(r.kind==="from"?" "+L[9]:"")+" / "+L[r.unit==="group"?5:r.unit==="item"?7:6]].filter(Boolean).join(" · ")
 const change=(list:number[],i:number,k:number)=>list.map((v,j)=>j===i?k:v)

 return <div data-venue-valid={String(!!result&&!!date&&times.includes(chosen))} style={{minWidth:0,overflowWrap:"anywhere"}}>
  {date&&!times.length&&<small role="alert">{F.preferredDate}</small>}
  <input type="hidden" name="selection" value={JSON.stringify(selection)}/>
  <div className="form-row two">
   <div><label htmlFor="venue-day">{F.preferredDate}</label>
   <DatePicker id="venue-day" name="dates" lang={lang} {...bounds(b,now)} value={date} required closed={d=>!availableTimes(b,d,now).length} onChange={d=>{setDate(d);setTime("")}}/></div>
   {!!b.slots.length&&<label><span>{F.startTime} · JST</span><select required disabled={!date} value={chosen} onChange={e=>setTime(e.target.value)}><option value="">—</option>{times.map(v=><option key={v}>{v}</option>)}</select></label>}
  </div>
  {mixed?<><input type="hidden" name="party" value={n}/>{b.rates.map((r,i)=><label className="form-row" key={i}><span>{rate(r)}</span><input type="number" min={0} max={max} value={units[i]} onChange={e=>setUnits(change(units,i,+e.target.value))}/></label>)}</>:<>
   <label className="form-row"><span>{F.partyN} ({min}–{max})</span><input name="party" type="number" min={min} max={max} value={party} required onChange={e=>setParty(e.target.value)}/></label>
   <label className="form-row"><span>{F.plan}</span><select value={index} required onChange={e=>choose(+e.target.value)} style={{maxWidth:"100%"}}>
    {index<0&&<option value={-1}>—</option>}
    {b.rates.map((r,i)=>fits(r,n)&&<option key={i} value={i}>{rate(r)}</option>)}
   </select></label>
  </>}
  {b.extras.map((r,i)=>{const required=r.required==="yes"
   const description=<span><b>{L[required?0:1]} · {rate(r)}</b>{r.condition&&<small>{r.condition}</small>}</span>
   return r.quantity==="yes"?<label className="form-row" key={i}>{description}<input type="number" required min={required?1:0} max={+(r.limit||9999)} value={extra[i]} onChange={e=>setExtra(change(extra,i,+e.target.value))}/></label>:
    <label className="form-check" key={i}><input type="checkbox" disabled={required} checked={!!extra[i]} onChange={e=>setExtra(change(extra,i,+e.target.checked))}/>{description}</label>
  })}
  <div className="form-estimate" aria-live="polite">
   <span>{D.estimateH} · {D.estimateFor(n)}</span>
   {!result?<small role="alert">{L[4]}</small>:result.total===null?<small>{D.priceOnRequest}</small>:<><b><Yen n={result.total}/> {result.from&&L[9]}</b><JpyRef n={result.total} lang={lang}/><small>{D.estimateNote}</small></>}
   {b.minimum&&<small>{L[10]} · {b.minimum}</small>}
   {fee&&<small>{L[3]} · {fee} JST</small>}
  </div>
 </div>
}
