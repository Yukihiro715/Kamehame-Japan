import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
const src=await readFile(new URL('../lib/portal/creator-bridge.ts',import.meta.url),'utf8');
const helper=src.slice(src.indexOf('type CreatorKey'),src.indexOf('export async function creatorOffice'));
const make=new Function('office','reply',stripTypeScriptTypes(helper)+'\nreturn verifiedDirectoryPage');
const records=Array.from({length:46},(_,i)=>({owner:'fixture'+i,seq:i+1,name:'fixture',email:'fixture'+i+'@example.org',profile:'https://example.org/'+i}));
function simulate(rows,registry,detail=p=>p){
  let calls=0;
  return make(async (_,c)=>{
    if(c.action==='detail'){
      assert.equal(c.actor,'ops:fixture');
      return Response.json({person:detail(records.find(p=>p.owner===c.owner)),intake:'private'});
    }
    return Response.json({rows:c.actor==='scheduler'?registry(++calls):rows});
  },(data,status=200)=>Response.json(data,{status}))({},'ops:fixture',0);
}
test('restore only missing verified operator records, never return intake',async()=>{
 const res=await simulate(records.slice(0,41),()=>records);
 assert.deepEqual(await res.json(),{rows:records});
});
test('equal totals with different identities never pass',async()=>{
 assert.equal((await simulate(records.slice(1),()=>records.slice(0,-1))).status,503);
});
test('wrong detail and changing roster fail closed',async()=>{
 assert.equal((await simulate(records.slice(0,-1),()=>records,()=>records[0])).status,503);
 assert.equal((await simulate(records.slice(0,-1),n=>n===3?records.slice(0,-1):records)).status,503);
});
test('duplicate or out-of-order identities fail closed',async()=>{
 await assert.rejects(simulate(records,()=>[records[1],records[0]]));
 await assert.rejects(simulate(records,()=>[records[0],records[0]]));
});
test('a complete page needs no detail calls',async()=>{
 const res=await simulate(records,()=>records,()=>assert.fail());
 assert.deepEqual(await res.json(),{rows:records});
});

test('CSV uses a fresh filtered snapshot and never exports on refresh failure',async()=>{
 const page=await readFile(new URL('../app/ops/creators/page.tsx',import.meta.url),'utf8');
 const refresh=stripTypeScriptTypes(page.slice(page.indexOf('async function refresh('),page.indexOf(' useEffect(()=>')));
 const create=new Function('api','setRows','matchesFilter','download',refresh+'\nreturn refresh');
 let rendered,downloaded;
 const run=rows=>create(async()=>({rows}),r=>{rendered=r},p=>p.seq>41,r=>{downloaded=r});
 await run(records)(true);
 assert.equal(rendered.length,46);
 assert.equal(downloaded.length,5);
 downloaded=null;
 await assert.rejects(run([records[1],records[0]])(true));
 assert.equal(downloaded,null);
 assert.equal(rendered.length,0);
});
