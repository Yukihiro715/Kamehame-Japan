"use client"
import {useBooking} from "./booking-context"
import {t,type Lang} from "@/lib/i18n"
import {CancellationTable} from "./cancellation-table"

export function BookingReview({lang}:{lang:Lang}){
 const b=useBooking()
 if(!b?.date)return null
 const {detail:D}=t(lang),x=b.experience
 const plan=b.pricing?.plans?.find(p=>p.id===b.plan)
 const extras=b.pricing?.addOns?.filter(a=>b.addOns.includes(a.id))
 const date=new Date(b.date+"T00:00:00Z").toLocaleDateString(lang,{timeZone:"UTC",year:"numeric",month:"short",day:"numeric"})
 return <div style={{marginBlock:14,lineHeight:1.55,overflowWrap:"anywhere",fontSize:14}}>
  <p aria-live="polite"><b>{date} {b.time&&b.time+" JST"} · {D.estimateFor(b.guestsNumber)}</b></p>
  {[plan?.name,...(extras||[]).map(a=>a.name)].filter(Boolean).join(" · ")}
  {x.cancellationText&&!x.provisionalCheckout&&<details style={{marginTop:8}}>
    <summary style={{cursor:"pointer"}}>{D.cancellationH}</summary>
    <CancellationTable exp={{cancellationTiers:x.cancellationTiers,cancellationCutoffTime:x.cancellationCutoffTime}} text={x.cancellationText} lang={lang}/>
  </details>}
 </div>
}
