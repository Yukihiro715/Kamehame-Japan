// Build a local review dataset. This deliberately never writes into lib/ or public/.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
const root='editorial/ko'
const load=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const fragments=fs.readdirSync(root).filter(f=>/^review-\d+\.json$/.test(f)).sort().flatMap(f=>load(path.join(root,f)))
const original=load(root+'/routes.json')
const copy=load('lib/ko-ui-copy.json')
const [file,out]=process.argv.slice(2)
const drafts=load(file)
assert.equal(drafts.length,fragments.length)
assert.equal(fragments.length,7566)
const rows=[],refs=new Map(),routes={},stats=[]
const nums=s=>(s.normalize('NFKC').match(/\d+(?:[.,:]\d+)*/g)||[]).join('|')
const exact=s=>(s.match(/https?:\/\/[^\s]+|[\w.-]+@[\w.-]+\.[a-z]+/gi)||[]).join('|')
const flagStats={}
for(const [url,ids] of Object.entries(original)){
 let auto=0,numbers=0,failed=0
 routes[url]=ids.map(id=>{
  if(typeof id==='string'){assert(copy[id]);return id}
  const [s,,old]=fragments[id]
  if(copy[s])return s
  auto++
  const t=drafts[id]
  if(!t)failed++
  if(t&&nums(t)!==nums(s))numbers++
  if(refs.has(id))return refs.get(id)
  const flags=old.filter(x=>x==='sensitive')
  if(!t)flags.push('missing')
  else {
   if(nums(s)!==nums(t))flags.push('numbers')
   if(!/[가-힣]/.test(t))flags.push('untranslated')
   if(/[ぁ-ヿ一-龥]/u.test(t)&&!/[ぁ-ヿ一-龥]/u.test(s)) flags.push('mixed')
   if(/\b(?:the|have|booking|service|and|when|are|your|each|must|customer|paid|refund|please|what|which|then|fee|book)\b/i.test(t))flags.push('latin')
   if(/게이코|마이코/.test(t)&&!/geiko|maiko|geisha/i.test(s))flags.push('topic')
   if(/[¥￥]/.test(s)&&!/[¥￥]|엔|JPY/i.test(t))flags.push('currency')
   if(exact(s)!==exact(t))flags.push('links')
   if(t.length<s.length*0.16||t.length>s.length*1.8)flags.push('length')
   if(/<[^>]+>|javascript:|\bundefined\b/i.test(t))flags.push('markup')
  }
  for(const f of flags)flagStats[f]=(flagStats[f]||0)+1
  refs.set(id,rows.length)
  rows.push([s,t||'',flags])
  return refs.get(id)
 })
 stats.push({url,strings:ids.length,auto,numbers,failed})
}
assert.equal(Object.keys(routes).length,128)
fs.mkdirSync(out,{recursive:true})
for(const [name,obj] of Object.entries({routes,rows,stats}))fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(obj))
console.log({unreviewed:rows.length,flagStats,manualPages:stats.filter(r=>!r.auto).length})
