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
  assert.deepEqual(inputs.map(row=>row.state),["保留","保留","送信済"]);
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
 const pages=[source,[header,["b","保留","b","",other.profile,"","","","",other.email]],[["","プロフィール","","","","Gmail送信記録"],["x",other.profile,"",other.email,"送信済","sent"]],[["GmailメッセージID"],["a","","",p.email,p.profile]],[["照合日時（UTC）","","","","","","","","照合根拠"]],[["","","","","","投稿URL"]]];
 let capacity=3, expansions=0;
 let snapshot=pages[4],writes=0,broken=false,protectedRow=true,formula=true;
 snapshot.push(["2026-01-01T00:00:00Z","一致なし","一致なし","追加開拓1225",other.profile,other.email,"","b","管理画面CSV mock"]);
 snapshot.push(["manual","要確認","要確認","照合410",other.profile,"","","","manual"]);
 t.mock.method(globalThis,"fetch",async (url,init)=>{
   assert.equal(new URL(url).hostname,"sheets.googleapis.com");
   if(url.includes(":batchGet"))return Response.json({valueRanges:pages.slice(0,new URL(url).searchParams.getAll("ranges").length).map(values=>({values}))});
   if(url.includes("?fields="))return Response.json({sheets:[{protectedRanges:protectedRow?[{range:{startRowIndex:1,endRowIndex:4}}]:[],properties:{sheetId:123,title:"登録照合",gridProperties:{rowCount:capacity}}}]});
   if(url.endsWith("/fixture_only_1234567890:batchUpdate")){
     assert.deepEqual(JSON.parse(init.body),{requests:[{appendDimension:{sheetId:123,dimension:"ROWS",length:501}}]});
     expansions++;
     capacity+=501;
     return Response.json({});
   }
   if(url.includes("valueRenderOption=FORMULA") && formula){
     const copy=structuredClone(snapshot);
     copy[1][8]="=CUSTOM()";
     return Response.json({values:copy});
   }
   if(init.method==="POST"){
     const body=JSON.parse(init.body);
     assert.equal(body.valueInputOption,"RAW");
     assert.deepEqual(body.data.map(d=>d.range),["登録照合!A4:I4","登録照合!A2:I2"]);
     snapshot=[snapshot[0],body.data[1].values[0],snapshot[2],body.data[0].values[0]];
     writes++;
     return Response.json({});
   }
   return Response.json({values:snapshot});
 });
 const run=factory(async()=>"dummy",async()=>{if(broken)throw Error("unavailable");return [p]},parseTabs,reconcile,socials,instagram,youtube);
 const env={CREATOR_SHEET_ID:"fixture_only_1234567890",CREATOR_SHEETS_REFRESH_TOKEN:"dummy"};
 await run({},env);
 assert.equal(writes,0);
 protectedRow=false;
 await assert.rejects(run({},env));
 assert.equal(writes,0);
 formula=false;
 await run({},env);
 assert.equal(expansions,1);
 assert.equal(capacity,504);
 assert.equal(snapshot[2][8],"manual");
 assert.equal(snapshot[3][1],"登録済");
 assert.equal(snapshot[3][2],"再送禁止");
 broken=true;
 await assert.rejects(run({},env));
 assert.equal(writes,1);
});

test("Unlinked accounts declared at signup suppress outreach without exposing intake answers",async()=>{
  const {readFile}=await import("node:fs/promises");
  const {stripTypeScriptTypes}=await import("node:module");
  const file=new URL("../lib/portal/creator-bridge.ts",import.meta.url);
  const src=stripTypeScriptTypes(await readFile(file,"utf8"));
  const loader=new Function("office",src.slice(src.indexOf("export async function readCreatorRoster"),src.indexOf("export async function notifyListings")).replace("export async function","async function")+"\nreturn readCreatorRoster");
  const person={...other,owner:"test",seq:1};
  let answers=JSON.stringify({accounts:[{url:p.profile}],notes:"secret fixture"});
  const roster=loader(async (_,cmd)=>Response.json(cmd.action==="list"?{rows:[person]}:{person,socials:[],intake:{answers}}));
  const result=await roster({});
  assert.equal(status([p],result)[0],"登録済");
  assert.equal(JSON.stringify(result).includes("secret fixture"),false);
  answers="invalid";
  await assert.rejects(roster({}));
});

test("Rotating searches cover every slot of the day without repeating a topic",async()=>{
  const {discoveryQuery}=await import("../lib/portal/creator-discovery.mjs");
  const base=Date.UTC(2026,11,26);
  const queries=Array.from({length:72},(_,i)=>discoveryQuery(base+i*1200000));
  assert.equal(new Set(queries.map(x=>x.q)).size,72);
  for(const language of ["en","ko","zh-Hant","th"])assert.equal(queries.filter(x=>x.language===language).length,18);
});

test("Skip known identities, isolate playlist failures and cap expansion and retained posts",async t=>{
  const now=Date.UTC(2026,11,26);
  const at=new Date(now-60000).toISOString();
  const calls=[];
  const channels=Array.from({length:27},(_,i)=>({id:"ch"+i,snippet:{customUrl:"@Test"+i,title:"C"+i},
    statistics:{subscriberCount:i<5?105000:1050,hiddenSubscriberCount:false},contentDetails:{relatedPlaylists:{uploads:"PL"+i}}}));
  t.mock.method(globalThis,"fetch",async url=>{
    const path=url.pathname.split("/").pop();
    if(path==="search")return Response.json({items:channels.map((c,i)=>({id:{videoId:String(i).padStart(11,"0")},snippet:{channelId:c.id,title:"Kyoto food tour",publishedAt:at}}))});
    if(path==="channels")return Response.json({items:channels});
    assert.equal(path,"playlistItems");
    const pl=url.searchParams.get("playlistId");
    calls.push(pl);
    if(pl==="PL7")throw Error("test failure");
    return Response.json({items:[1,2,3,4].map(i=>({snippet:{title:"Osaka restaurant"},contentDetails:{videoId:(pl+"-"+i).padEnd(11,"x"),videoPublishedAt:at}}))});
  });
  const rows=await youtube("mock",now,new Set(["youtube.com/ch5","youtube.com/test6"]));
  assert.equal(calls.length,20);
  assert.ok(!calls.some(x=>["PL0","PL5","PL6"].includes(x)));
  assert.equal(new Set(rows.map(r=>r[2])).size,25);
  assert.equal(new Set(rows.map(r=>r[5])).size,rows.length);
  assert.equal(rows[0][2],rows[1][2]);
  assert.ok(rows.every(r=>r.length===9&&!/\/ch[56]$/.test(r[2])));
  assert.equal(rows.filter(r=>r[2].endsWith("/ch7")).length,1);
  assert.equal(rows.filter(r=>r[2].endsWith("/ch8")).length,3);
});

test("Existing timer runs YouTube three times per hour and Instagram once, never mails or writes outreach tabs",async t=>{
  const {readFile}=await import("node:fs/promises");
  const {stripTypeScriptTypes}=await import("node:module");
  const file=new URL("../lib/portal/creator-sync.ts",import.meta.url);
  const src=stripTypeScriptTypes(await readFile(file,"utf8")).replace(/^import .*$/gm,"").replace("export async function","async function");
  const factory=new Function("googleAccessToken","readCreatorRoster","parseTabs","reconcile","socials","instagram","youtube",src+"\nreturn runOutreach");
  const pages=[[],[],[],[[],["fixture"]],[["照合日時（UTC）","","","","","","","","照合根拠"]],[["","","","","","投稿URL"]]];
  let stamp=Date.UTC(2026,11,26), yt=0,ig=0,snapshot=[],appends=0;
  t.mock.method(Date,"now",()=>stamp);
  const all=[];
  t.mock.method(globalThis,"fetch",async (url,init)=>{
    assert.equal(new URL(url).hostname,"sheets.googleapis.com");
    const path=decodeURIComponent(new URL(url).pathname);
    if(path.endsWith(":batchGet"))return Response.json({valueRanges:pages.map(values=>({values}))});
    if(url.includes("?fields="))return Response.json({sheets:["登録照合","開拓候補"].map(title=>({properties:{title,gridProperties:{rowCount:500}}}))});
    if(path.endsWith("開拓候補!F1:F"))return Response.json({values:[["投稿URL"],...all.map(r=>[r[5]])]});
    if(path.endsWith("開拓候補!A1:I:append")){
      all.push(...JSON.parse(init.body).values);
      appends++;return Response.json({});
    }
    if(path.includes("開拓候補!A"))return Response.json({values:all.slice(-3)});
    if(init.method==="POST"){
      const body=JSON.parse(init.body);
      assert.ok(body.data.every(b=>b.range.startsWith("登録照合!")));
      snapshot=body.data[0].values;
    }
    return Response.json({values:snapshot});
  });
  const input={...p,profile:"https://www.youtube.com/channel/UC"+"a".repeat(22)};
  const run=factory(async()=>"dummy",async()=>[other],()=>({inputs:[input],history:[other]}),reconcile,socials,
    async()=>{ig++;throw Error("simulated provider failure")},
    async(_,now,known)=>{
      assert.ok(known.has("youtube.com/UC"+"a".repeat(22)));
      yt++;
      const sample=(link)=>[String(now),"YouTube","sample","sample","1000",link,"","",""];
      return [sample("https://www.youtube.com/watch?v=12345678901"),
        sample("https://www.youtube.com/watch?v=12345678902"),
        sample("https://www.youtube.com/watch?utm_source=sample&v=12345678902"),
        sample("https://www.instagram.com/reel/XYZ/?utm_source=sample"),
        sample("https://www.instagram.com/reel/XYZ")];
    });
  const env={CREATOR_SHEET_ID:"fixture_only_1234567890",CREATOR_SHEETS_REFRESH_TOKEN:"dummy",CREATOR_YOUTUBE_KEY:"dummy",CREATOR_IG_USER_ID:"123",CREATOR_IG_TOKEN:"mock"};
  for(let i=0;i<12;i++){await run({},env);stamp+=300000}
  assert.deepEqual([yt,ig,appends],[3,1,1]);
  assert.equal(all.length,3);
  assert.ok(all[0][5].endsWith("12345678901"));
  assert.ok(all[1][5].endsWith("12345678902"));
  assert.ok(all[2][5].includes("instagram.com/reel/XYZ"));
});
