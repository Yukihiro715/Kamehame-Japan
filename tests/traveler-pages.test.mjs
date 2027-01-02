import test, { after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import worker from "../dist/server/index.js";

const root = fileURLToPath(new URL("..",import.meta.url));
const server = await createServer({ appType:"custom", configFile:false, root, resolve:{alias:{"@":root}},server:{middlewareMode:true},logLevel:"silent"});
const {catalogFor} = await server.ssrLoadModule("/lib/catalog.ts");
const {activityFacts,plannedActivity} = await server.ssrLoadModule("/lib/activity-planning.ts");
const {pricingFor,yen} = await server.ssrLoadModule("/lib/pricing.ts");
const {experienceFacts} = await server.ssrLoadModule("/lib/experience-seo.ts");
const {planningCopy} = await server.ssrLoadModule("/lib/kyoto-planning.ts");
after(()=>server.close());
const english = catalogFor("en").experiences;
const read = f=>JSON.parse(readFileSync(f,"utf8"));
async function render(path){
  const res=await worker.fetch(new Request("http://localhost"+path,{headers:{accept:"text/html"}}),
    {ASSETS:{fetch:async()=>new Response("",{status:404})}},{waitUntil(){},passThroughOnException(){}});
  assert.equal(res.status,200,path);
  const html=await res.text();
  const body=html.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,"");
  assert.ok(body.includes("<h1"),path);
  assert.ok(/<a\b[^>]*href=/.test(body),path);
  return {html,body};
}
function plain(s){return s.replace(/<!--[\s\S]*?-->/g,"").replace(/<[^>]+>/g,"").replaceAll("&amp;","&").replaceAll("&#x27;","'").replaceAll("&quot;",'"').replace(/\s+/g," ").trim()}
test("localized experience catalog, FAQ, alt, title and booking invariants",async()=>{
  let count=0;
  for(const l of ["es","fr","zh-tw","ja"]){
    const products=catalogFor(l).experiences;
    for(const slug of Object.keys(read("lib/catalog-copy/"+l+".json"))){
      const x=products.find(p=>p.slug===slug),base=english.find(p=>p.slug===slug);
      assert.ok(x&&base,slug);
      assert.notEqual(x.title,base.title);
      assert.notEqual(x.tagline,base.tagline);
      for(const k of ["price","priceUnit","pricing","availability","cancellationTiers","bookingType","status","partySize","img","map","city","category","consultationOnly"])
        assert.deepEqual(x[k],base[k],l+" "+slug+" "+k);
      assert.deepEqual(x.gallery.map(p=>p.img),base.gallery.map(p=>p.img));
      assert.equal(x.faq.length,base.faq.length);
      for(const [i,f] of x.faq.entries()){
        assert.notEqual(f.q,base.faq[i].q);
        assert.notEqual(f.a,base.faq[i].a);
      }
      for(const [i,p] of x.gallery.entries()) if(base.gallery[i].alt) assert.notEqual(p.alt,base.gallery[i].alt);
      const path="/"+l+"/"+x.city+"/"+slug+"/";
      const {html,body}=await render(path);
      assert.ok(plain(body.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/)?.[0]??"").includes(plain(x.title)),path);
      assert.ok(plain(body).includes(plain(x.faq[0].q)),path);
      const meta = [...html.matchAll(/<meta\b[^>]+>/g)].map(m=>m[0]);
      const title = plain(body.match(/<title[^>]*>[\s\S]*?<\/title>/)?.[0] ?? "");
      assert.ok(title.includes(plain(x.title)),path);
      const description = meta.find(m=>m.includes('name="description"')) ?? "";
      assert.ok(plain(description.match(/content="([^"]*)"/)?.[1] ?? "").includes(plain(x.tagline)),path);
      assert.ok(html.includes("application/ld+json"),path);
      if (slug === "hiroshima-yuki-salamander-konnyaku-making") {
        assert.ok(body.includes('href="/'+l+'/hiroshima/hiroshima-yuki-konnyaku-making/"'),path);
        assert.ok(!body.includes('~/hiroshima/'),path);
      }
      if (slug.startsWith("yakushima-discover-scuba-")) {
        assert.ok(plain(body).includes({fr:"épilepsie",es:"epilepsia","zh-tw":"癲癇"}[l]),path);
      }
      assert.ok(!/<meta\b[^>]*noindex/.test(html),path);
      count++;
    }
  }
  assert.equal(count,58);
});
test("payment and party examples use catalog totals, applicable sizes and no provisional copy",async()=>{
  for (const l of ["ja","en","fr","es","ko","zh-tw"]){
    const items=catalogFor(l).experiences.filter(x=>plannedActivity(x));
    assert.ok(items.some(x=>plannedActivity(x)==="golf"));
    assert.ok(items.some(x=>plannedActivity(x)==="ramen"));
    assert.ok(items.some(x=>plannedActivity(x)==="kendo"));
    for(const x of items){
      const base=experienceFacts(x,l),rows=activityFacts(x,l,base,"detail"),c=planningCopy[l];
      assert.equal(rows.filter(r=>r.name===c.deadline).length,1,x.slug);
      assert.equal(rows.filter(r=>r.name===c.payment).length,1);
      assert.equal(activityFacts({...x,bookingPaused:true},l,base,"detail"),base);
      const examples=rows.find(r=>r.value.includes("\n")&&r.value.includes("¥"));
      for(const r of pricingFor(x,l).rows.filter(r=>[1,2,4].includes(r.party) && r.party<=(x.partySize?.max??4) && r.party>=(x.partySize?.min??1)))assert.ok(examples?.value.includes(yen(r.total)),x.slug);
      if(plannedActivity(x)==="golf")assert.ok(!rows.some(r=>r.value===c.tea));
    }
  }
});
test("target search titles are separate from visible headings",async()=>{
  for(const [path,snippet] of Object.entries(read("lib/search-snippets.json"))){
    const {body}=await render(path);
    assert.ok(plain(body.match(/<title[^>]*>[\s\S]*?<\/title>/)?.[0]??"").includes(snippet.title),path);
    assert.ok(!plain(body.match(/<h1[^>]*>[\s\S]*?<\/h1>/)?.[0]??"").includes(snippet.title),path);
  }
});
