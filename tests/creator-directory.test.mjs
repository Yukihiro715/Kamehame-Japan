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

const pageSource=await readFile(new URL('../app/ops/creators/page.tsx',import.meta.url),'utf8');
const client=new Function('fetch',stripTypeScriptTypes(pageSource.slice(pageSource.indexOf('async function api<'),pageSource.indexOf('const area=')))+'\nreturn api');
const handler=new Function('office','principalFromRequest','opsRole',stripTypeScriptTypes(
  src.slice(src.indexOf('const reply='),src.indexOf('export async function office'))+
  src.slice(src.indexOf('type DirectoryRow'),src.indexOf('export async function notifyCreators')).replace('export async function','async function')
)+'\nreturn creatorOffice');
test('authorized list returns a fresh response for each read and rejects replay', async()=>{
  let saved;
  const route=handler(async(_,c)=>Response.json({rows:c.cursor?[]:records.slice(0,46)}),async()=>({userId:'fixture'}),()=>true);
  const api=client(async(url,options)=>{
    assert.equal(options.cache,'no-store');
    const origin='https://console.example.org';
    const req=new Request(origin+url,{...options,headers:{...options.headers,origin}});
    const response=await route({},req);
    if(!saved)saved=response.clone();
    return response;
  });
  assert.equal((await api('list',{cursor:0})).rows.length,46);
  await assert.rejects(client(async()=>saved)('list',{cursor:0}),/最新/);
  assert.equal((await api('list',{cursor:0})).rows.length,46);
});
test('list request IDs do not authorize anonymous callers',async()=>{
  const route=handler(()=>assert.fail(),async()=>null,()=>false);
  const origin='https://console.example.org';
  const response=await route({},new Request(origin+'/api/creator-office?read='+crypto.randomUUID(),{method:'POST',headers:{origin,'x-kh-portal':'1'},body:'{"action":"list"}'}));
  assert.equal(response.status,403);
});
