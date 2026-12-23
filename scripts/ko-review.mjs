// Offline editorial QA. Never include these draft strings in the public bundle.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = path => JSON.parse(fs.readFileSync(path+'.json','utf8'))
const cards=read('lib/ko-cards'), titles=read('lib/ko-titles'), copy=read('lib/ko-ui-copy')
const merged=process.argv[3]
assert(merged, 'Supply a merged Workers AI review directory. The legacy local translations are not publishable.')
const routes=read((merged||'editorial/ko')+'/routes')
const rows=merged?read(merged+'/rows'):fs.readdirSync('editorial/ko').filter(f=>/^review-\d+\.json$/.test(f)).sort().flatMap(f=>read('editorial/ko/'+f.slice(0,-5)))
assert.deepEqual(Object.keys(routes),Object.keys(titles))
assert.equal(new Set(rows.map(r=>r[0])).size,rows.length)
const refs=new Set()
for(const [url,ids] of Object.entries(routes)){
  for(const id of ids){
    if(typeof id==='string') assert(copy[id],id)
    else { assert(rows[id],url); refs.add(id) }
  }
  if(cards[url]) assert(cards[url].summary || cards[url].facts.every(s=>/[가-힣]/.test(s)),url)
}
assert.equal(refs.size,rows.length)
if(merged)assert.equal(Object.keys(routes).length,128)
console.log(Object.keys(routes).length,'pages',Object.keys(cards).length,'cards',refs.size,'unreviewed')
const data=JSON.stringify({routes,cards,titles,copy,rows}).replaceAll('<','\\u003c')
const html=fs.readFileSync('editorial/ko/review.html','utf8').replace('/*DATA*/null',()=>data)
fs.writeFileSync(process.argv[2]||'KAMEHAME_KO_Review.html',html,{flag:'wx'})
