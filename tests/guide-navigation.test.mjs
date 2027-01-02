import test, { after } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root=fileURLToPath(new URL("..",import.meta.url));
const vite=await createServer({appType:"custom",configFile:false,root,resolve:{alias:{"@":root}},
  server:{middlewareMode:true,watch:null,hmr:false},optimizeDeps:{noDiscovery:true}});
after(()=>vite.close());
const {catalogFor}=await vite.ssrLoadModule("/lib/catalog.ts");
const {articleGuide,guideForProduct,guideKinds,guidePath,safeGuideVisit}=await vite.ssrLoadModule("/lib/guide-paths.ts");
const {guideForEnquiry,guideArrival,stageGuideClick}=await vite.ssrLoadModule("/lib/guide-client.ts");
const {captureTouch,storedBookingAcquisition}=await vite.ssrLoadModule("/lib/attribution.ts");
const {CONSENT_KEY}=await vite.ssrLoadModule("/lib/consent.ts");
const visit={guide:"tea",spot:"body",source:"/en/journal/choosing-tea-ceremony-kyoto/"};

test("all three guides match the six catalogues and their detail links",()=>{
  for (const lang of ["en","ja","fr","es","zh-tw","ko"]) {
    const local=catalogFor(lang).experiences;
    // Tea choices without a local detail page explicitly link to the English listing.
    const all=[...local,...catalogFor("en").experiences.filter(e=>guideForProduct(e.slug)==="tea" && !local.some(i=>i.slug===e.slug))];
    const counts=guideKinds.map(guide=>all.filter(e=>guideForProduct(e.slug)===guide).length);
    assert.deepEqual(counts,[4,9,2]);
    for (const e of all) {
      const guide=guideForProduct(e.slug);
      if (!guide) continue;
      const path="/"+lang+"/"+e.city+"/"+e.slug+"/";
      assert.equal(safeGuideVisit({guide,source:path,spot:"detail"})?.guide,guide,path);
    }
  }
  assert.equal(guideForProduct("mt-fuji-golf-day"),undefined);
  assert.equal(articleGuide("nihonbashi-tokyo-half-day-itinerary")[0],"kendo");
  assert.equal(articleGuide("osaka-metro-one-day-pass-with-kids")[0],"ramen");
});
test("retain the external campaign and allow only relevant internal placements",()=>{
  const first=captureTouch("https://www.kamehame-japan.com/?utm_source=google&utm_medium=cpc&utm_campaign=test","",1);
  const read=guideVisit=>storedBookingAcquisition(JSON.stringify({version:1,first,last:first,guideVisit}));
  assert.equal(read(visit).lastCampaign,"test");
  assert.deepEqual(read({...visit,extra:"ignored"}).guideVisit,visit);
  for(const bad of [{guide:"ramen"},{source:visit.source+"?email=example"},{spot:"detail"},{source:"/en/journal/unknown/"},{source:"https://example.com/"},{spot:"constructor"}])
    assert.equal(read({...visit,...bad}).guideVisit,undefined);
  assert.ok(safeGuideVisit({guide:"tea",source:"/",spot:"home"}));
  assert.ok(safeGuideVisit({guide:"kendo",source:"/ja/kyoto/",spot:"collection"}));
  assert.equal(safeGuideVisit({guide:"ramen",source:"/ja/kyoto/",spot:"collection"}),undefined);
});
test("credit a consented guide arrival once and only for matching products",t=>{
  const m=new Map();
  const storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
  class Anchor {
    closest(){return {origin:"https://example.test",pathname:guidePath("en","tea"),dataset:visit}}
  }
  const location={origin:"https://example.test",pathname:visit.source,search:""};
  const event={target:new Anchor(),button:0};
  const product="kyoto-higashiyama-private-tea-ceremony";
  for(const [key,value] of Object.entries({localStorage:storage,sessionStorage:storage,location,Element:Anchor})){
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>original?Object.defineProperty(globalThis,key,original):delete globalThis[key]);
  }
  stageGuideClick(event);
  assert.equal(m.size,0);
  storage.setItem(CONSENT_KEY,"granted");
  stageGuideClick(event);
  assert.equal(guideForEnquiry(product),undefined);
  location.pathname=guidePath("en","tea");
  assert.deepEqual(guideArrival(),visit);
  assert.equal(guideArrival(),undefined);
  location.pathname="/en/kyoto/"+product+"/";
  guideArrival();
  assert.deepEqual(guideForEnquiry(product),visit);
  assert.equal(guideForEnquiry("shibuya-ramen-class"),undefined);
  storage.setItem(CONSENT_KEY,"denied");
  assert.equal(guideForEnquiry(product),undefined);
  assert.equal(m.size,1);
});
