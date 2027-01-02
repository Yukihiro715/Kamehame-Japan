import type {SqlDb} from '../referral/db'
type Link={id:string;url:string}
type Office=(db:SqlDb,body:Record<string,unknown>)=>Promise<Response>
const day="date('now','+9 hours')"
const start="date('now','+9 hours','-29 days')"
function slugOf(path:string){
 return /^\/(?:ja|en|es|fr|zh-tw|ko)\/[a-z0-9-]+\/([a-z0-9-]+)\/?$/.exec(path)?.[1]
}
/** Agents that read pages for AI products: training crawlers, AI search indexers and fetches a person's question triggers. */
const AI_AGENT=/\b(OAI-SearchBot|GPTBot|ChatGPT-User|ClaudeBot|Claude-SearchBot|Claude-User|anthropic-ai|PerplexityBot|Perplexity-User|Amazonbot|CCBot|Bytespider|meta-externalagent|meta-externalfetcher|DuckAssistBot|MistralAI-User|cohere-ai|Google-CloudVertexBot)\b/i
/** Self-reported agent, not verified identity. */
export const aiAgentOf=(ua:string)=>AI_AGENT.exec(ua)?.[1].toLowerCase()
export type AiPage={kind:string;lang?:string;slug?:string}
const publicHtml=(r:Request,out:Response,url:URL)=>r.method==='GET'&&out.status===200&&!!out.headers.get('content-type')?.includes('text/html')&&
 ['www.kamehame-japan.com','kamehame-japan.com'].includes(url.hostname)
const topicOf=(path:string)=>/tea-ceremony|kyoto-private-tea/.test(path)?'tea':
 /geiko|geisha|maiko/.test(path)?'geisha':
 /kendo|bushido/.test(path)?'kendo':
 /ramen/.test(path)?'ramen':/golf/.test(path)?'golf':null
/** One log line per public page an AI agent reads (Workers Logs, event "ai_public_html").
 *  Never log request URLs, query strings, IPs or raw headers: the page comes from
 *  `pageOf` (lib/public-pages.ts), which names listed public pages only. Anything
 *  else is counted as kind "other" with no slug. Returns whether the request was an AI agent's. */
export function recordAiVisit(r:Request,out:Response,pageOf:(pathname:string)=>AiPage|null){
 const agent=aiAgentOf(r.headers.get('user-agent')||'')
 if(!agent)return false
 const url=new URL(r.url)
 if(!publicHtml(r,out,url))return true
 const page=pageOf(url.pathname)
 const topic=page?topicOf(url.pathname):null
 console.log(JSON.stringify({event:'ai_public_html',agent,kind:page?.kind??'other',
  ...(page?.lang?{lang:page.lang}:{}),...(page?.slug?{slug:page.slug}:{}),...(topic?{topic}:{})}))
 return true
}
export async function recordView(db:SqlDb,r:Request,out:Response){
 const url=new URL(r.url)
 if(!publicHtml(r,out,url)||
 r.headers.has('next-router-prefetch')||r.headers.has('rsc')||/prefetch/i.test((r.headers.get('purpose')||'')+(r.headers.get('sec-purpose')||'')) )return
 const ua=r.headers.get('user-agent')||''
 // AI agents are logged by recordAiVisit and never counted as guest views.
 if(aiAgentOf(ua))return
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
