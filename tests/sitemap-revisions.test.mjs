import test from 'node:test';
import assert from 'node:assert/strict';
import {revisions,resolveDates} from '../scripts/sitemap-revisions.mjs';
import {buildEntries} from '../scripts/sitemap-content.mjs';
import {readFileSync} from 'node:fs';

const entries = [
  {path:'/en/',key:'index',deps:['/en/tokyo/lesson/']},
  {path:'/en/tokyo/lesson/',key:'a',deps:[]},
  {path:'/ja/',key:'b',deps:[]},
  {path:'/unknown/',key:null,deps:[]},
];
function xml(rows, state) {
  return '<urlset>'+rows.map(e=>'<url>'+state.revisionOf(e)+'<loc>https://kamehame-japan.com'+e.path+'</loc></url>').join('')+'</urlset>';
}
test('a clean checkout preserves published dates, including listing dependencies',()=>{
  const a=resolveDates(entries,{},{},"2027-01-01");
  const published=revisions(xml(entries,a),"2027-01-02");
  assert.deepEqual(published,a.next);
  const b=resolveDates(entries,{},published,"2027-01-02");
  assert.equal(b.bumped,0);
  assert.equal(b.lastmodOf(entries[3]),undefined);
  const edited=entries.map((e,i)=>i===1?{...e,key:"new"}:e);
  const c=resolveDates(edited,{},published,"2027-01-03");
  assert.equal(c.bumped,1);
  assert.equal(c.lastmodOf(entries[0]),"2027-01-03");
  assert.equal(c.lastmodOf(entries[2]),"2027-01-01");
  const next=resolveDates(edited,a.next,revisions(xml(edited,c),"2027-01-04"),"2027-01-04");
  assert.equal(next.bumped,0);
  assert.equal(next.lastmodOf(entries[0]),"2027-01-03");
  assert.deepEqual(revisions(xml(entries,a),"2026-12-31"),{});
  assert.deepEqual(revisions(xml(entries,a).slice(0,-10),"2027-01-03"),{});
});
test('production catalog keys remain stable across calendar days on fresh runners',()=>{
  const read=p=>{try{return readFileSync(p,'utf8')}catch{return null}};
  const {entries}=buildEntries(read,{golfpaqLive:true});
  const now=resolveDates(entries,{},{},"2027-01-01");
  const next=resolveDates(entries,{},revisions(xml(entries,now),"2027-01-02"),"2027-01-02");
  assert.equal(next.bumped,0);
  for (const e of entries) assert.equal(next.lastmodOf(e),now.lastmodOf(e),e.path);
  const change=buildEntries(p=>p==="lib/search-snippets.json" ? read(p).replace("ATM Declined","Your ATM Declined") : read(p),{golfpaqLive:true});
  assert.deepEqual(change.entries.filter((e,i)=>e.key!==entries[i].key).map(e=>e.path),["/en/journal/japan-atm-foreign-card-withdrawal-limits/"]);
});
