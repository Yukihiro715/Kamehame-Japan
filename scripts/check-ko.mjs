// node --experimental-strip-types scripts/check-ko.mjs (Node 22.18+)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { ko } from '../lib/i18n.ko.ts'
import { t } from '../lib/i18n.ts'
import { BUS_GUIDES } from '../lib/bus-guides.ts'
import { WINTER_GUIDES } from '../lib/winter-guides.ts'

const read = path => JSON.parse(fs.readFileSync(path, 'utf8'))
const titles = read('lib/ko-titles.json')
const guides = read('lib/ko-guides.json')
function compare(a, b, key) {
  assert.equal(typeof a,typeof b,key)
  if(typeof a === 'object'){
    assert.deepEqual(Object.keys(a).sort(),Object.keys(b).sort(),key)
    return Object.keys(a).reduce((n,k)=>n+compare(a[k],b[k],key+'.'+k),0)
  }
  if(typeof a === 'function'){
    assert.equal(b.length,a.length,key)
    const args = key.endsWith('eyebrowHero') ? [['서울']] : Array.from({length:b.length},(_,i)=>301+i)
    const result = String(b(...args))
    assert(!/undefined|NaN/.test(result),key)
    for (const v of args) assert(result.includes(String(v)),key)
  } else {
    const slots = s => s.match(/\{\w+\}/g)?.sort() ?? []
    assert.deepEqual(slots(a), slots(b), key)
  }
  return 1
}
const leaves=compare(t('ja'),ko,'ui')
const links=s=>Array.from(s.matchAll(/\]\(([^)]+)\)/g),m=>m[1].replace(/^\/ja\//,'/ko/'))
const nums=s=>s.match(/\d+(?:[.,:]\d+)*/g)??[]
const kind=b=>typeof b==='string' ? b.match(/^#+ /)?.[0]||'paragraph' : b.type
for(const [path,v] of Object.entries(titles)) assert(/^\/(?:[-a-z0-9]+\/)*$/.test(path)&&/[가-힣]/.test(v),path)
for (const [slug,g] of Object.entries(guides)){
  const src=[...BUS_GUIDES,...WINTER_GUIDES].find(x=>x.slug===slug).copy.ja.body
  assert.equal(titles['/journal/'+slug+'/'],g.title)
  assert.deepEqual(g.body.map(kind),src.map(kind))
  g.body.forEach((b,i)=>{
    const a=src[i]
    assert.deepEqual(links(JSON.stringify(b)),links(JSON.stringify(a)),slug+' '+i)
    if(b.type==='table'){
      assert.equal(b.headings.length,a.headings.length)
      assert.deepEqual(b.rows.map(r=>r.map(nums)),a.rows.map(r=>r.map(nums)))
    }
    if(b.type==='list') assert.equal(b.items.length,a.items.length)
    if(b.type==='link') assert.equal(b.href,a.href.replace(/^\/ja\//,'/ko/'))
    if(b.type==='photos'){
      assert.equal(b.photos.length,a.photos.length)
      b.photos.forEach(p=>assert(p.alt&&p.href===p.src&&fs.existsSync('public'+p.src)))
    }
  })
  console.log(slug,src.length,'blocks')
}
console.log(leaves,'UI entries,',Object.keys(titles).length,'titles')
