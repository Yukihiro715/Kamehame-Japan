import test, { after } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root=fileURLToPath(new URL("..",import.meta.url));
const vite=await createServer({appType:"custom",configFile:false,root,resolve:{alias:{"@":root}},
  server:{middlewareMode:true,watch:null},optimizeDeps:{noDiscovery:true}});
after(()=>vite.close());
const {catalogFor}=await vite.ssrLoadModule("/lib/catalog.ts");
const {pricingFor,quote}=await vite.ssrLoadModule("/lib/pricing.ts");
const {experienceCheckoutEnabled,QUOTE_ONLY_TRIAL}=await vite.ssrLoadModule("/lib/experience-checkout.ts");
const {garden,annex,privateRoom}=await vite.ssrLoadModule("/lib/kyoto-tea.ts");
const {captureTouch,storedBookingAcquisition}=await vite.ssrLoadModule("/lib/attribution.ts");
test("the quote trial closes checkout even when provider bindings are available",async()=>{
  assert.equal(QUOTE_ONLY_TRIAL,true);
  assert.equal(await experienceCheckoutEnabled(),false);
});
test("examples use party totals and respect the group quote threshold",()=>{
  const products=catalogFor("en").experiences;
  for (const [slug,guests] of [[privateRoom,2],[garden,8],[annex,12]]) {
    const x=products.find(e=>e.slug===slug);
    assert.equal(x.status,"live");
    assert.ok(guests>=x.partySize.min&&guests<=x.partySize.max);
    const view=pricingFor(x,"en");
    const estimate=quote(view,"",guests);
    if (slug===annex) assert.equal(estimate,null);
    else assert.equal(estimate.total,view.rows.find(r=>r.party===guests).total);
  }
});
test("keep campaign identifiers and separate chat, Google, Meta and missing attribution",()=>{
  const origin="https://www.kamehame-japan.com/en/";
  const first=captureTouch(origin+"kyoto-private-tea/?utm_source=google&utm_medium=cpc&utm_campaign=kyoto_tea_202701&utm_content=private_tea&gclid=click123","",100);
  const last=captureTouch(origin+"kyoto/kyoto-garden-teahouse-tea-ceremony/","https://chatgpt.com/",120);
  const read=(a,b)=>storedBookingAcquisition(JSON.stringify({version:1,first:a,last:b}));
  const summary=read(first,last);
  assert.equal(summary.firstChannel,"google / paid");
  assert.equal(summary.firstCampaign,"kyoto_tea_202701");
  assert.equal(summary.firstContent,"private_tea");
  assert.equal(summary.lastChannel,"ChatGPT検索・参照");
  assert.equal(summary.lastCampaign,undefined);
  assert.ok(!JSON.stringify(summary).includes("click123"));
  const meta=captureTouch(origin+"?utm_source=meta&utm_medium=paid_social&utm_campaign=user%40example.com","",130);
  assert.equal(read(last,meta).lastChannel,"meta / paid_social");
  assert.equal(read(last,meta).lastCampaign,undefined);
  assert.equal(storedBookingAcquisition(null),undefined);
});
