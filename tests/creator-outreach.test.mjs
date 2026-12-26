import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTabs,reconcile,socials} from '../lib/portal/creator-outreach.mjs';
import {audience,youtube,instagram} from '../lib/portal/creator-discovery.mjs';

const p={tab:"A",name:"creator",email:"sample@example.org",profile:"https://www.instagram.com/fixture_user/?hl=en",alt:""};
const other={name:"distinct",email:"other@example.org",profile:"https://instagram.com/someone"};
const status=(a,b=[other],c=[other])=>reconcile(a,b,c,"time")[0].slice(1,3);
test("Both boundaries and invalid counts",()=>{
  assert.deepEqual([999,1000,100000,399999,400000,400001,1000000,NaN,null].map(audience),[false,true,true,true,true,false,false,false,false]);
});
test("Primary and secondary social matches block even with different emails",()=>{
  assert.equal(status([p],[{...other,alt:"https://instagram.com/FIXTURE_USER"}])[0],"登録済");
  assert.equal(status([p],[p,other],[{...other,alt:p.profile}])[1],"再送禁止");
  assert.equal(status([{...p,email:"test.blah+promo@gmail.com"}],[{...other,email:"testblah@gmail.com"}])[0],"要確認");
  assert.equal(status([p],[{...other,name:"Creator"}])[0],"要確認");
  assert.equal(status([p,{...p,name:"shared"}])[1],"要確認");
  assert.equal(status([p],[p,{...other,alt:p.profile}])[0],"要確認");
  assert.equal(status([{...p,email:""}])[0],"要確認");
  assert.equal(status([{...p,lock:true}])[1],"要確認");
  assert.deepEqual(status([p]),["一致なし","一致なし"]);
  assert.throws(()=>status([p],[]));
  assert.throws(()=>parseTabs({}));
  assert.equal(socials("https://www.instagram.com/p/1111").size,0);
});
test("All tabs and old Gmail IDs are respected without management numbers",()=>{
  const header=["","","","","プロフィール",...Array(10).fill(""),"Gmail送信記録"];
  const source=[header,["same","保留","a","",p.profile,"","","","",p.email]];
  const {inputs,history}=parseTabs({"残り590":source,"追加開拓1225":source,"照合410":[["","プロフィール","","","","Gmail送信記録"],["x",other.profile,"",other.email,"送信済","sent"]],"送信履歴":[["GmailメッセージID"],["a","","",p.email,p.profile]]});
  assert.equal(inputs.length,3);
  assert.equal(status(inputs,[other],history)[1],"再送禁止");
});
test("Public API discovery with mocks: time filter, duplicates, cap and scoped destinations",async(t)=>{
 const now=Date.parse("2026-12-26T01:00:00Z");
 t.mock.method(globalThis,"fetch",async(u,init)=>{
   assert.equal(init.redirect,"error");
   assert.ok(["www.googleapis.com","graph.facebook.com"].includes(u.hostname));
   assert.ok(!u.href.includes("mock-secret"));
   const path=u.pathname.split("/").pop();
   const at=new Date(now-1234).toISOString();
   const video=(channelId,videoId)=>({id:{videoId},snippet:{channelId,title:"Tokyo",publishedAt:at}});
   const data={
    search:{items:[video("a","12345678901"),video("b","00000000000")]},
    channels:{items:["a","b"].map((id,i)=>({id,snippet:{title:id},statistics:{subscriberCount:400000+i,hiddenSubscriberCount:false},contentDetails:{relatedPlaylists:{uploads:"X"}}}))},
    playlistItems:{items:["12345678901","12345678902","12345678903"].map((videoId,i)=>({contentDetails:{videoId,videoPublishedAt:i===2?"2020-12-01":at},snippet:{title:"Visit"}}))},
    ig_hashtag_search:{data:[{id:"9"}]},
    recent_media:{data:[{permalink:"https://www.instagram.com/reel/XYZ/"}]},
    "123":{business_discovery:{username:"fixture",followers_count:2389,media:{data:[{permalink:"https://www.instagram.com/p/test/",timestamp:at}]}}}
   };
   return Response.json(data[path]);
 });
 const [yt,ig]=await Promise.all([youtube("mock-secret",now),instagram({CREATOR_IG_USER_ID:"123",CREATOR_IG_TOKEN:"mock-secret"},now,["fixture"])]);
 assert.equal(yt.length,2); assert.equal(yt[0][4],"400K（丸め要確認）");
 assert.equal(ig.length,2);assert.ok(ig.some(v=>v[4]==="2389"));
 assert.deepEqual(await youtube("",now),[]);assert.deepEqual(await instagram({},now,[]),[]);
});

test("Worker writes only the dedicated result range, verifies RAW data, and preserves last snapshot on roster failure",async t=>{
 const {readFile}=await import("node:fs/promises");
 const {stripTypeScriptTypes}=await import("node:module");
 const file=new URL("../lib/portal/creator-sync.ts",import.meta.url);
 const src=stripTypeScriptTypes(await readFile(file,"utf8")).replace(/^import .*$/gm,"").replace("export async function","async function");
 const factory=new Function("googleAccessToken","readCreatorRoster","parseTabs","reconcile","socials","instagram","youtube",src+"\nreturn runOutreach");
 const header=["","","","","プロフィール",...Array(10).fill(""),"Gmail送信記録"];
 const source=[header,["same","保留","a","",p.profile,"","","","",p.email]];
 const pages=[source,source,[["","プロフィール","","","","Gmail送信記録"],["x",other.profile,"",other.email,"送信済","sent"]],[["GmailメッセージID"],["a","","",p.email,p.profile]],[["照合日時（UTC）","","","","","","","","照合根拠"]],[["","","","","","投稿URL"]]];
 let snapshot=[],writes=0,broken=false;
 t.mock.method(globalThis,"fetch",async (url,init)=>{
   assert.equal(new URL(url).hostname,"sheets.googleapis.com");
   if(url.includes(":batchGet"))return Response.json({valueRanges:pages.map(values=>({values}))});
   if(url.includes("?fields="))return Response.json({sheets:[{properties:{title:"登録照合",gridProperties:{rowCount:100}}}]});
   if(init.method==="POST"){
     const body=JSON.parse(init.body);
     assert.equal(body.valueInputOption,"RAW");
     assert.equal(body.data[0].range,"登録照合!A2:I4");
     snapshot=body.data[0].values;
     writes++;
     return Response.json({});
   }
   return Response.json({values:snapshot});
 });
 const run=factory(async()=>"dummy",async()=>{if(broken)throw Error("unavailable");return [p]},parseTabs,reconcile,socials,instagram,youtube);
 const env={CREATOR_SHEET_ID:"fixture_only_1234567890",CREATOR_SHEETS_REFRESH_TOKEN:"dummy"};
 await run({},env);
 assert.equal(snapshot[0][1],"登録済");
 assert.equal(snapshot[0][2],"再送禁止");
 broken=true;
 await assert.rejects(run({},env));
 assert.equal(writes,1);
});

test("Unlinked accounts declared at signup suppress outreach without exposing intake answers",async()=>{
  const {readFile}=await import("node:fs/promises");
  const {stripTypeScriptTypes}=await import("node:module");
  const file=new URL("../lib/portal/creator-bridge.ts",import.meta.url);
  const src=stripTypeScriptTypes(await readFile(file,"utf8"));
  const loader=new Function("office",src.slice(src.indexOf("export async function readCreatorRoster")).replace("export async function","async function")+"\nreturn readCreatorRoster");
  const person={...other,owner:"test",seq:1};
  let answers=JSON.stringify({accounts:[{url:p.profile}],notes:"secret fixture"});
  const roster=loader(async (_,cmd)=>Response.json(cmd.action==="list"?{rows:[person]}:{person,socials:[],intake:{answers}}));
  const result=await roster({});
  assert.equal(status([p],result)[0],"登録済");
  assert.equal(JSON.stringify(result).includes("secret fixture"),false);
  answers="invalid";
  await assert.rejects(roster({}));
});
