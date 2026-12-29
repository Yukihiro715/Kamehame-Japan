import type {SqlDb} from '../referral/db'
type Link={id:string;url:string}
type Office=(db:SqlDb,body:Record<string,unknown>)=>Promise<Response>
const day="date('now','+9 hours')"
const start="date('now','+9 hours','-29 days')"
function slugOf(path:string){
 return /^\/(?:ja|en|es|fr|zh-tw|ko)\/[a-z0-9-]+\/([a-z0-9-]+)\/?$/.exec(path)?.[1]
}
export async function recordView(db:SqlDb,r:Request,out:Response){
 const url=new URL(r.url)
 if(r.method!=='GET'||out.status!==200||!out.headers.get('content-type')?.includes('text/html')||
 !['www.kamehame-japan.com','kamehame-japan.com'].includes(url.hostname)||
 r.headers.has('next-router-prefetch')||r.headers.has('rsc')||/prefetch/i.test((r.headers.get('purpose')||'')+(r.headers.get('sec-purpose')||'')) )return
 const ua=r.headers.get('user-agent')||''
 // Self-reported agent, not verified identity. Never log request URLs, IPs or raw headers.
 const agent=/\b(OAI-SearchBot|GPTBot|ChatGPT-User)\b/i.exec(ua)?.[1]
 if(agent){
   const topic=/tea-ceremony|kyoto-private-tea/.test(url.pathname)?'tea':
     /geiko|geisha|maiko/.test(url.pathname)?'geisha':
     /kendo|bushido/.test(url.pathname)?'kendo':
     /ramen/.test(url.pathname)?'ramen':/golf/.test(url.pathname)?'golf':null
   if(topic)console.log(JSON.stringify({event:'ai_public_html',agent:agent.toLowerCase(),topic}))
   return
 }
 if(/bot|crawler|spider|preview|headless/i.test(ua))return
 const slug=slugOf(url.pathname)
 if(!slug)return
 await db.run(`INSERT INTO host_page_views(slug,day,views) SELECT slug,${day},1 FROM host_page_tracking WHERE slug=?
 ON CONFLICT(slug,day) DO UPDATE SET views=views+1`,[slug])
}
export async function syncMetrics(db:SqlDb,office:Office){
 for(let cursor=0;cursor<1000;cursor+=50){
  const res=await office(db,{actor:'scheduler',action:'pageLinks',cursor})
  if(!res.ok)throw Error('listing links unavailable')
  const {links}=await res.json() as {links:Link[]}
  if(!links.length)break
  const keys=links.map(l=>slugOf(new URL(l.url).pathname)).filter((s):s is string=>!!s)
  if(keys.length){
   const slots=keys.map(()=>'?').join(',')
   await db.run(`INSERT OR IGNORE INTO host_page_tracking(slug,since) VALUES ${keys.map(()=>'(?, '+day+')').join(',')}`,keys)
   const stats=await db.all<{slug:string;since:string;views:number;bookings:number}>(`
    SELECT t.slug,t.since,
    COALESCE((SELECT sum(v.views) FROM host_page_views v WHERE v.slug=t.slug AND v.day BETWEEN ${start} AND ${day}),0) views,
    (SELECT count(*) FROM reservations r WHERE r.experience_slug=t.slug
     AND date(r.created_at,'+9 hours') BETWEEN ${start} AND ${day}
     AND r.status NOT IN ('cancelled','unavailable') AND coalesce(r.payment_status,'')!='refunded'
     AND (r.status IN ('confirmed','completed') OR r.payment_status='paid' OR EXISTS
      (SELECT 1 FROM payments p WHERE p.reservation_id=r.id AND p.livemode=1 AND p.payment_status='paid'))) bookings
    FROM host_page_tracking t WHERE t.slug IN (${slots})`,keys)
   const metrics=links.flatMap(l=>{
    const row=stats.find(s=>s.slug===slugOf(new URL(l.url).pathname))
    return row?[{...l,...row}]:[]
   })
   if(metrics.length&&!(await office(db,{actor:'scheduler',action:'pageMetrics',metrics})).ok)throw Error('metrics save failed')
  }
  if(links.length<50)break
 }
 await db.run(`DELETE FROM host_page_views WHERE day<${start}`)
}
