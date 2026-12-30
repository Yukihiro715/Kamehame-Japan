import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
const src=await readFile(new URL('../lib/portal/creator-bridge.ts',import.meta.url),'utf8');
const helper=src.slice(src.indexOf('type DirectoryRow'),src.indexOf('export async function creatorOffice'));
const make=new Function('office','reply',stripTypeScriptTypes(helper)+'\nreturn directoryPage');
const records=Array.from({length:206},(_,i)=>({owner:'fixture'+i,seq:i*2+3}));
async function page(extra,size=41){
 const calls=[];
 const run=make(async (_,cmd)=>{
   calls.push(cmd);
   if(!cmd.cursor)return Response.json({rows:records.slice(0,size)});
   if(extra instanceof Error)throw extra;
   return Response.json({rows:extra});
 },(data,status=200)=>Response.json(data,{status}));
 const result=await run({},'ops:fixture',0);
 assert.ok(calls.every(c=>c.actor==='ops:fixture'&&c.action==='list'));
 if(size>0&&size<200)assert.equal(calls[1].cursor,records[size-1].seq);
 else assert.equal(calls.length,1);
 return (await result.json()).rows;
}
test('recover a missing tail with gaps in the sequence',async()=>{
 assert.deepEqual(await page(records.slice(41,46)),records.slice(0,46));
});
test('overlapping or out-of-order results cannot be appended',async()=>{
 for(const rows of [[records[40]],[records[45],records[42]],[{...records[45],owner:records[0].owner}]])
   assert.deepEqual(await page(rows),records.slice(0,41));
});
test('supplemental read failure preserves the real directory',async()=>{
 assert.deepEqual(await page(new Error('unavailable')),records.slice(0,41));
});
test('cursor page size stays bounded',async()=>{
 assert.deepEqual(await page(records.slice(41)),records.slice(0,200));
 assert.deepEqual(await page([],200),records.slice(0,200));
 assert.deepEqual(await page([],0),[]);
});
test('forbidden access never reaches the secondary read',async()=>{
 let n=0;
 const run=make(async()=>{n++;return Response.json({},{status:403})},Response.json);
 assert.equal((await run({},'ops:fixture',0)).status,403);
 assert.equal(n,1);
});
