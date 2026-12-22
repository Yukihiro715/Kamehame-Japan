import fs from 'node:fs'
const root='editorial/ko/'
const files=fs.readdirSync(root).filter(name=>/^review-\d+\.json$/.test(name)).sort()
const src=files.flatMap(f=>JSON.parse(fs.readFileSync(root+f)).map(r=>r[0]))
const exclude=new Set(JSON.parse(fs.readFileSync(root+'routes.json'))['/'].filter(Number.isInteger))
const retry=new Set(JSON.parse(process.env.KO_RETRY||'[]'))
if(!retry.size||retry.size>650) throw Error('Missing or oversized retry queue')
const batches=[]
let size=0,batch=[]
for(const [i,s] of src.entries()){
 if(exclude.has(i)||!retry.has(i)) continue
 if(size+s.length>1080||batch.length>=10){if(batch.length)batches.push(batch);size=0;batch=[]}
 batch.push(i);size+=s.length
}
if(batch.length)batches.push(batch)
if(batches.length>600||src.length!==7566)throw Error("unexpected input")
const results=Array(src.length).fill(null)
const nums=s=>s.match(/\d+(?:[.,:]\d+)*/g)?.join('|')??''
let next=0,done=0,failed=0,errors=0
async function agent(){
 while(next<batches.length&&errors<15){
 const ids=batches[next++]
 for(let trial=0;trial<3;trial++){
 try{
 const r=await fetch("http://127.0.0.1:8787/",{method:"POST",body:JSON.stringify(ids.map(i=>src[i])),signal:AbortSignal.timeout(90000)})
 if(!r.ok)throw Error('API '+r.status)
 let a=await r.json()
 if(typeof a==='string')a=JSON.parse(a.slice(a.indexOf('['),a.lastIndexOf(']')+1))
 if(!Array.isArray(a)||a.length!==ids.length||a.some(x=>typeof x!=='string'||!x.trim()))throw Error('array size')
 a.forEach((s,j)=>{results[ids[j]]=s})
 errors=0;break
 }catch(e){if(trial===1&&ids.length>1){batches.push(...ids.map(i=>[i]));break}else if(trial===2){failed+=ids.length;errors++;console.log('retry queue',ids[0],e.message.slice(0,16))}else await new Promise(r=>setTimeout(r,2500))}
 }
 done++
 if(done%20===0)console.log('Progress',done,batches.length,failed)
 }
}
console.log('Batch count',batches.length)
await Promise.all(Array.from({length:5},agent))
const translated=results.filter(Boolean).length
const numeric=results.filter((v,i)=>v&&nums(v)!==nums(src[i])).length
console.log('Totals',JSON.stringify({translated,numeric,failed,skipped:exclude.size}))
fs.mkdirSync('ko-result',{recursive:true})
fs.writeFileSync('ko-result/draft.json',JSON.stringify(results))
if(translated===0)throw Error("No results")
