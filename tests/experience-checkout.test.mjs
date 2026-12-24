import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createHmac } from 'node:crypto';

const root=fileURLToPath(new URL('..',import.meta.url));
const vite=await createServer({appType:'custom',configFile:false,root,resolve:{alias:{'@':root}},server:{middlewareMode:true}});
after(()=>vite.close());
const m=await vite.ssrLoadModule('/lib/experience-checkout.ts');
const {EXPERIENCE_PRODUCTS,provisionalCopy,checkoutProductConfigured}=await vite.ssrLoadModule('/lib/provisional-booking.ts');
const {PRIVATE_TEA_CHECKOUT_PRICES}=await vite.ssrLoadModule('/lib/private-tea-checkout-prices.ts');
// Payment tests use isolated fixture IDs; never create real checkout sessions.
for (const [key,p] of Object.entries(PRIVATE_TEA_CHECKOUT_PRICES)) p.price='price_fixture'+key.replaceAll('_','');
const {catalogFor}=await vite.ssrLoadModule('/lib/catalog.ts');
const {pricingFor,quote}=await vite.ssrLoadModule('/lib/pricing.ts');
const {BookingProvider,firstOpenDate}=await vite.ssrLoadModule('/components/site/booking-context.tsx');
const {EnquiryForm}=await vite.ssrLoadModule('/components/site/enquiry-form.tsx');
const {CurrencyProvider}=await vite.ssrLoadModule('/components/site/currency-context.tsx');
const {receiveWebhook}=await vite.ssrLoadModule('/lib/payment-webhooks.ts');
const now=Date.parse('2026-10-22T08:00:00Z');
const base={request_id:'11111111-2222-4333-8444-555555555555',experience:'kanji-name-calligraphy',lang:'en',name:'Example Guest',email:'guest@example.com',date:'2026-11-02',time:'10:30',guests:2,message:'',consent:true,standard:true};
const order=m.parseExperienceOrder(base,now);
const reference='KJ-E-11111111222243338444555555555555';
const env={EXPERIENCE_CHECKOUT_ENABLED:'true',STRIPE_CHECKOUT_KEY:'rk_live_example',STRIPE_READ_KEY:'rk_live_read',STRIPE_WEBHOOK_SECRET:'whsec_example',GOLF_AUTOMATION_URL:'https://script.google.com/macros/s/example/exec',GOLF_AUTOMATION_TOKEN:'test-token'};

test('catalog checkout totals and provider dates match regular and high-season prices',()=>{
  const cases=[
    ['nerima-herbal-bath-private-spa','2026-11-02','16:30',1,24000,1],
    ['nerima-herbal-bath-private-spa','2026-11-02','11:00',2,42000,1],
    ['nerima-herbal-bath-private-spa','2026-11-02','11:00',3,60000,1],
    ['yotsuya-tea-ceremony','2026-11-02','',3,52500,3],
    ['yotsuya-tea-ceremony','2026-11-02','',4,64000,4],
    ['kyoto-garden-teahouse-tea-ceremony','2026-12-05','11:00',1,37500,1],
    ['kyoto-garden-teahouse-tea-ceremony','2026-12-31','11:00',1,44000,1],
    ['kyoto-garden-teahouse-tea-ceremony','2026-12-31','11:00',8,232000,8],
    ['kyoto-higashiyama-shared-tea-ceremony','2026-12-05','17:00',2,23000,2],
    ['kyoto-higashiyama-shared-tea-ceremony','2026-12-31','17:00',8,100000,8],
    ['kyoto-higashiyama-annex-tea-ceremony','2026-12-05','15:00',2,38000,2],
    ['kyoto-higashiyama-annex-tea-ceremony','2026-12-31','15:00',5,107500,5],
  ];
  for (const [experience,date,time,guests,amount,quantity] of cases) {
    const input={...base,experience,date,time,guests,adultOnly:true,amount:1};
    const order=m.parseExperienceOrder(input,now);
    assert.ok(order,experience);
    assert.equal(order.amount,amount);
    assert.equal(order.quantity,quantity);
    assert.equal(order.price,EXPERIENCE_PRODUCTS[experience].catalogRates[amount/quantity]);
    assert.equal(m.parseExperienceOrder({...input,adultOnly:false},now),null);
  }
  const spa={...base,experience:'nerima-herbal-bath-private-spa',time:'11:00',adultOnly:true};
  assert.equal(m.parseExperienceOrder({...spa,date:'2026-11-03'},now),null,'closed on Tuesdays');
  assert.equal(m.parseExperienceOrder({...spa,date:'2027-01-23'},now),null,'beyond three months');
  const garden={...base,experience:'kyoto-garden-teahouse-tea-ceremony',time:'11:00',adultOnly:true};
  assert.equal(m.parseExperienceOrder({...garden,date:'2026-12-06'},now),null,'closed on Sundays in winter');
  assert.equal(m.parseExperienceOrder({...garden,date:'2026-12-05',time:'10:00'},now),null,'no 10:00 in winter');
  assert.ok(m.parseExperienceOrder({...garden,date:'2026-11-08',time:'10:00'},now),'extra autumn slot');
  const annex={...base,experience:'kyoto-higashiyama-annex-tea-ceremony',time:'10:00',adultOnly:true};
  assert.equal(m.parseExperienceOrder({...annex,guests:6},now),null,'larger parties are individually quoted');
  assert.equal(m.parseExperienceOrder({...annex,date:'2026-10-23'},now),null,'inside the rolling 24-hour cutoff');
});

test('Setagaya is purchasable for eligible weekend dates only',()=>{
  const experience='setagaya-omotesenke-tea-ceremony';
  assert.ok(catalogFor('en').experiences.some(e=>e.slug===experience));
  const input={...base,experience,date:'2027-01-16',time:'11:00',adultOnly:true};
  const order=m.parseExperienceOrder(input,now);
  assert.ok(order);
  assert.equal(order.amount,50000);
  assert.equal(order.quantity,2);
  assert.equal(m.checkoutParameters(order,reference,now).get('cancel_url'),`https://kamehame-japan.com/en/tokyo/${experience}/?checkout=cancelled#request-form`);
  for(const patch of [{date:'2027-01-09'},{date:'2027-01-18'},{date:'2027-01-23'},{time:'12:00'},{guests:7},{adultOnly:false}]) {
    assert.equal(m.parseExperienceOrder({...input,...patch},now),null);
  }
});

test('server prices: minimum charge, allowed quantities, adult eligibility and tampered prices',()=>{
  assert.equal(order.amount,43000);assert.equal(order.quantity,2);assert.equal(order.guests,2);
  for(const guests of [2,3,4])assert.equal(m.parseExperienceOrder({...base,guests},now).amount,21500*guests);
  assert.equal(m.parseExperienceOrder({...base,guests:5},now),null);
  assert.equal(m.parseExperienceOrder({...base,amount:1,price:'price_fake'},now).amount,43000);
  assert.equal(m.parseExperienceOrder({...base,experience:'mt-fuji-golf-day'},now),null);
  for(const change of [{guests:1},{guests:1.5},{consent:false},{standard:false},{date:'2026-02-30'},{time:'03:00'},{date:'2026-10-22'},{email:'bad'},{name:'Header\r\nInjected'},{request_id:'invalid'}])assert.equal(m.parseExperienceOrder({...base,...change},now),null);
  assert.equal(m.parseExperienceOrder({...base,date:'2026-10-23'},Date.parse('2026-10-22T09:00:00Z')),null,'18:00 JST cutoff');
  const k={...base,experience:'tokyo-kendo-experience-tour',time:'10:00',guests:2};
  assert.equal(m.parseExperienceOrder(k,now),null);
  assert.equal(m.parseExperienceOrder({...k,adultOnly:true},now).amount,55000);
  assert.equal(m.parseExperienceOrder({...k,adultOnly:true,date:'2026-11-07'},now),null,'weekend');
  assert.equal(m.parseExperienceOrder({...base,experience:'shibuya-ramen-class',time:'11:00',guests:16},now).amount,424000);
});

test('enabled non-golf experiences support their priced party range and correct city return URL',()=>{
  const enquiryOnly = new Set(catalogFor('en').experiences.filter(x=>!EXPERIENCE_PRODUCTS[x.slug]).map(x=>x.slug));
  const published=catalogFor('en').experiences.filter(x=>x.category!=='golf');
  for (const x of published.filter(x=>enquiryOnly.has(x.slug))) {
    assert.equal(EXPERIENCE_PRODUCTS[x.slug],undefined);
    assert.equal(m.parseExperienceOrder({...base,experience:x.slug,guests:2,time:'10:00',adultOnly:true},now),null);
  }
  const products=published.filter(x=>!enquiryOnly.has(x.slug));
  assert.equal(products.length,30);
  assert.deepEqual(Object.keys(EXPERIENCE_PRODUCTS).sort(),products.map(x=>x.slug).sort());
  for(const x of products) {
    const product=EXPERIENCE_PRODUCTS[x.slug];
    for(let guests=product.min;guests<=product.max;guests++) {
      const input={...base,experience:x.slug,guests,date:x.availability?.dates?.[0]?.date??x.availability?.openFrom??base.date,time:product.timeOnConfirmation?'':x.availability?.dates?.[0]?.times?.[0]??x.availability?.startTimes?.[0]??'10:00',adultOnly:true,plan:product.groupPricing?'select':product.ticketPrices?'standard':'',interpreter:'fr'};
      const o=m.parseExperienceOrder(input,now);
      assert.ok(o,x.slug+' '+guests);
      assert.equal(o.city,x.city);
      assert.equal(o.amount,(product.privateTeaPricing||product.catalogRates)?quote(pricingFor(x,'en'),'',guests,input.date).total:product.groupPricing?({2:179000,3:209000,4:231000,5:271000})[guests]:product.amount*Math.max(guests,product.minCharge));
      assert.match(m.checkoutParameters(o,reference,now).get('cancel_url'),new RegExp('/'+x.city+'/'+x.slug+'/'));
    }
    assert.equal(m.parseExperienceOrder({...base,experience:x.slug,guests:product.max+1,adultOnly:true},now),null);
  }
});

test('Arashiyama checkout enforces the JST deadline and usual-session party limits',()=>{
  const cutoff=Date.parse('2026-12-08T09:00:00Z');
  const offers=[
    {slug:'arashiyama-ninja-experience',amount:17500,max:12},
    {slug:'arashiyama-japanese-knife-workshop',amount:27000,max:19},
    {slug:'arashiyama-shuriken-casting',amount:20000,max:12},
  ];
  for(const {slug,amount,max} of offers) {
    const params={...base,experience:slug,lang:'ja',date:'2026-12-10',time:'11:30',guests:max,adultOnly:true};
    assert.equal(m.parseExperienceOrder(params,cutoff-1)?.amount,amount*max);
    assert.equal(m.parseExperienceOrder(params,cutoff),null);
    assert.equal(m.parseExperienceOrder({...params,guests:max+1},cutoff-1),null);
    assert.equal(m.parseExperienceOrder({...params,time:'04:00'},cutoff-1),null);
  }
  const withChild={...base,experience:'arashiyama-japanese-knife-workshop',date:'2026-12-10',time:'11:30',guests:1};
  assert.equal(m.parseExperienceOrder(withChild,cutoff-1),null);
  const casting={...withChild,experience:'arashiyama-shuriken-casting',message:'Two standard, one mini',guests:3};
  assert.equal(m.parseExperienceOrder(casting,cutoff-1),null);
  const order=m.parseExperienceOrder({...casting,adultOnly:true,price:'price_client_supplied',amount:1},cutoff-1);
  assert.equal(order?.amount,60000);
  assert.equal(order?.message,casting.message);
  assert.equal(order?.price,EXPERIENCE_PRODUCTS[casting.experience].price);
  assert.equal(m.parseExperienceOrder({...casting,adultOnly:true,addOns:['extra']},cutoff-1),null);
});

test('idol checkout charges the selected ticket and excludes the venue drink fee',()=>{
  const input={...base,experience:'tokyo-idol-live-night',time:'18:30',guests:3};
  for(const [plan,price] of [['standard',12000],['front',19000]]) {
    const order=m.parseExperienceOrder({...input,plan,amount:1,price:'price_invalid'},now);
    assert.equal(order?.amount,price*3);
    assert.equal(order?.quantity,3);
    assert.equal(order?.plan,plan);
    assert.equal(order?.price,EXPERIENCE_PRODUCTS[input.experience].ticketPrices[plan].price);
    const params=m.checkoutParameters(order,reference,now);
    assert.equal(params.get('metadata[plan]'),plan);
    assert.equal(params.get('line_items[0][quantity]'),'3');
    assert.equal(params.get('line_items[0][price]'),order.price);
  }
  for(const plan of ['', 'constructor', 'mixed'])assert.equal(m.parseExperienceOrder({...input,plan},now),null);
  assert.equal(m.parseExperienceOrder({...input,plan:'front',date:'2026-11-02'},Date.parse('2026-10-30T09:00:00Z')),null);
});

test('geiko stays enquiry-only and cannot create a provisional checkout',()=>{
  assert.equal(EXPERIENCE_PRODUCTS['evening-with-geiko'],undefined);
  // Supplier-specific cancellation terms must be accepted before payment.
  const phrases={en:/Before payment/,ja:/お支払い前に/,ko:/결제 전에/,es:/Antes del pago/,fr:/Avant le paiement/,'zh-tw':/付款前/};
  assert.equal(checkoutProductConfigured('evening-with-geiko'),false);
  for(const [lang,phrase] of Object.entries(phrases)) {
    const exp=catalogFor(lang).experiences.find(x=>x.slug==='evening-with-geiko');
    assert.ok(exp,lang);
    assert.equal(exp.bookingType,'request',lang);
    assert.ok(!exp.cancellationTiers?.length,lang+' must not show fixed cancellation fees');
    assert.match(exp.cancellation,phrase,lang);
  }
  for(const date of ['2027-02-02','2026-11-02']) {
    for(const plan of ['select','signature','reserve'])for(let guests=2;guests<=5;guests++) {
      assert.equal(m.parseExperienceOrder({...base,experience:'evening-with-geiko',time:'18:00',date,guests,plan,interpreter:'es',adultOnly:true},now),null);
    }
  }
});

test('ledger preserves non-Tokyo cities, group charge labels and interpreter choice',()=>{
  const c=vm.createContext({});vm.runInContext(readFileSync(new URL('../docs/experience-checkout.gs',import.meta.url),'utf8'),c);
  const saved={};c.experienceUpsert_=(sheet,id,fields)=>{saved[sheet]=fields;};
  c.writeExperienceLedger_({id:reference,createdAt:now,order:{...order,city:'kyoto',slug:'evening-with-geiko',chargeUnit:'group',quantity:1,guests:3,interpreter:'fr'}});
  assert.equal(saved['予約一覧']['体験カテゴリ'],'京都芸妓・舞妓');
  assert.equal(saved['手配・体験詳細']['エリア'],'京都');
  assert.match(saved['手配・体験詳細']['人数内訳'],/1組分（3名）/);
  assert.match(saved['手配・体験詳細']['希望・アレルギー等'],/フランス語/);
  c.writeExperienceLedger_({id:reference,createdAt:now,order:{...order,city:'osaka',slug:'dotonbori-ramen-class'}});
  assert.equal(saved['予約一覧']['体験カテゴリ'],'料理・グルメ');assert.equal(saved['手配・体験詳細']['エリア'],'大阪');
});
test('Checkout binds reference, language return URL, quantity and pending text; dynamic methods retained',()=>{
  const p=m.checkoutParameters(order,reference,now);
  assert.equal(p.get('line_items[0][quantity]'),'2');assert.equal(p.get('client_reference_id'),reference);
  assert.equal(p.get('success_url'),'https://kamehame-japan.com/en/booked/?stay=1&session_id={CHECKOUT_SESSION_ID}');
  assert.equal(p.get('metadata[booking_flow]'),'experience_provisional');
  assert.equal(p.has('payment_method_types'),false);assert.equal(p.has('automatic_tax[enabled]'),false);
  assert.match(p.get('custom_text[submit][message]'),/provisional/);
  for(const lang of ['en','ja','fr','es','zh-tw'])assert.ok(m.checkoutParameters({...order,lang},reference,now).get('custom_text[submit][message]').length<=1200);
});
test('readiness fails closed on missing key, old ledger and downstream errors',async()=>{
  assert.equal(m.checkoutConfigured({...env,STRIPE_CHECKOUT_KEY:undefined}),false);
  assert.equal(m.checkoutConfigured({...env,STRIPE_WEBHOOK_SECRET:undefined,STRIPE_EXPERIENCE_WEBHOOK_SECRET:'whsec_additional'}),true);
  assert.equal(m.checkoutConfigured({...env,STRIPE_WEBHOOK_SECRET:undefined,STRIPE_EXPERIENCE_WEBHOOK_SECRET:undefined}),false);
  const old=globalThis.fetch;
  try {
    globalThis.fetch=async()=>Response.json({ok:true,version:'old',ready:true});assert.equal(await m.checkoutReady(env),false);
    globalThis.fetch=async()=>Response.json({ok:true,version:'2026-10-22',ready:true});assert.equal(await m.checkoutReady(env),true);
    globalThis.fetch=async()=>{throw Error('offline');};assert.equal(await m.checkoutReady(env),false);
  }finally{globalThis.fetch=old;}
});

test('additional Stripe secret accepts the new endpoint and preserves legacy verification',async()=>{
  const timestamp=Math.floor(Date.now()/1000);
  const raw=JSON.stringify({id:'evt_signature_probe',type:'checkout.session.expired',data:{object:{client_reference_id:'SIGNATURE-CHECK-NO-BOOKING'}}});
  const request=(secret,body=raw)=>new Request('https://kamehame-japan.com/api/webhooks/stripe',{
    method:'POST',body,headers:{'stripe-signature':`t=${timestamp},v1=${createHmac('sha256',secret).update(timestamp+'.'+raw).digest('hex')}`}
  });
  const dual={...env,STRIPE_EXPERIENCE_WEBHOOK_SECRET:'whsec_additional'};
  for(const key of ['whsec_example','whsec_additional']) {
    const result=await receiveWebhook('stripe',request(key),dual);
    assert.equal(result.status,200);assert.deepEqual(await result.json(),{ok:true,ignored:true});
  }
  assert.equal((await receiveWebhook('stripe',request('whsec_example'),env)).status,200);
  assert.equal((await receiveWebhook('stripe',request('whsec_additional'),{...dual,STRIPE_WEBHOOK_SECRET:undefined})).status,200);
  assert.equal((await receiveWebhook('stripe',request('whsec_unknown'),dual)).status,400);
  assert.equal((await receiveWebhook('stripe',request('whsec_additional',raw+' '),dual)).status,400);
  assert.equal((await receiveWebhook('stripe',request('whsec_additional'),{...env,STRIPE_WEBHOOK_SECRET:undefined})).status,503);
});
test('retry uses same Stripe idempotency key; no redirect until session is persisted',async()=>{
  const old=globalThis.fetch,calls=[];let failPersist=true;const createdAt=Date.now();
  try{
    globalThis.fetch=async(url,init)=>{
      if(String(url).startsWith('https://api.stripe.com')){calls.push(init);return Response.json({id:'cs_live_example',url:'https://checkout.stripe.com/c/pay/example',status:'open',livemode:true,amount_total:43000,currency:'jpy'});}
      const b=JSON.parse(init.body);
      if(b.action==='experience_create')return Response.json({ok:true,id:reference,createdAt,status:'awaiting_payment'});
      return Response.json({ok:!failPersist});
    };
    await assert.rejects(m.openExperienceCheckout(env,order));failPersist=false;
    assert.equal((await m.openExperienceCheckout(env,order)).ok,true);
    assert.equal(calls[0].headers['Idempotency-Key'],calls[1].headers['Idempotency-Key']);
    assert.equal(calls[0].body.toString(),calls[1].body.toString());
  }finally{globalThis.fetch=old;}
});

function gasRuntime(orderOverride=order){
  const order=orderOverride;
  const c=vm.createContext({console,Date,JSON,Number,String,Error,isNaN});
  vm.runInContext(readFileSync(new URL('../docs/experience-checkout.gs',import.meta.url),'utf8'),c);
  const jobs=[],writes=[],sends=[];
  c.experienceRows_=()=>jobs.map((job,i)=>({job:structuredClone(job),row:i+2}));
  c.saveExperience_=(j,row)=>jobs[row-2]=structuredClone(j);
  c.sheet_=()=>({getLastRow:()=>jobs.length+1});
  c.writeExperienceLedger_=j=>writes.push(structuredClone(j));
  c.experienceSend_=(j,kind)=>{sends.push({id:j.id,kind});return 'email_'+kind;};
  c.props_=()=>({getProperty:k=>k==='TEAM_EMAIL'?'team@example.com':'true'});
  c.LockService={getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})};
  const created=c.experienceAction_({action:'experience_create',order,receipt:{subject:'Payment received',text:'Pending host confirmation'}});
  const session={id:'cs_live_example',reference:created.id,paymentStatus:'paid',status:'complete',amount:order.amount,subtotal:order.amount,currency:'jpy',livemode:true,flow:'experience_provisional',policyVersion:'2026-10-22',slug:order.slug,items:[{price:order.price,quantity:order.quantity}],moreItems:false};
  const event=(id='evt_example',patch={},eventType='checkout.session.completed')=>({action:'experience_event',eventId:id,eventType,session:{...session,...patch}});
  return {c,jobs,writes,sends,created,session,event};
}
test('ledger creates provisional request once; retries and conflicting requests are handled',()=>{
  const {c,jobs,created}=gasRuntime();
  const again=c.experienceAction_({action:'experience_create',order,receipt:{text:'same'}});assert.equal(again.id,created.id);assert.equal(jobs.length,1);
  assert.equal(jobs[0].status,'awaiting_payment');
  assert.throws(()=>c.experienceAction_({action:'experience_create',order:{...order,guests:3},receipt:{text:'x'}}),/conflict/);
});
test('no fulfillment on unpaid; async success and retries result in one receipt and one team alert',()=>{
  const {c,jobs,sends,event}=gasRuntime();
  c.experienceAction_(event('evt_unpaid',{paymentStatus:'unpaid'}));c.processExperienceQueue();assert.equal(sends.length,0);
  c.experienceAction_(event('evt_paid',{},'checkout.session.async_payment_succeeded'));
  c.experienceAction_(event('evt_paid',{},'checkout.session.async_payment_succeeded'));
  c.processExperienceQueue();c.processExperienceQueue();
  assert.equal(jobs[0].status,'paid_pending');assert.equal(sends.length,2);
  c.experienceAction_(event('evt_old',{paymentStatus:'unpaid'},'checkout.session.async_payment_failed'));
  assert.equal(jobs[0].status,'paid_pending','late failure cannot regress paid state');
});
test('money, product, quantity, currency, mode and duplicate sessions cannot be marked paid',()=>{
  for(const patch of [{amount:1},{subtotal:1},{currency:'usd'},{livemode:false},{slug:'other'},{items:[{price:'wrong',quantity:2}]},{items:[{price:order.price,quantity:1}]},{moreItems:true}]){
    const {c,jobs,event}=gasRuntime();assert.throws(()=>c.experienceAction_(event('evt_bad',patch)));assert.equal(jobs[0].paidAt,undefined);
  }
  const {c,event}=gasRuntime();c.experienceAction_(event());assert.throws(()=>c.experienceAction_(event('evt_other',{id:'cs_live_other'})),/duplicate payment/);
});
test('paid record survives downstream failure; queue resumes without resending completed receipt',()=>{
  const {c,jobs,event,sends}=gasRuntime();c.experienceAction_(event());
  let failed=false;
  c.experienceSend_=(j,kind)=>{if(kind==='team'&&!failed){failed=true;throw Error('unavailable');}sends.push(kind);return 'mail_'+kind;};
  c.processExperienceQueue();assert.equal(jobs[0].receiptId,'mail_receipt');assert.equal(jobs[0].status,'paid_pending');
  c.processExperienceQueue();assert.deepEqual(sends,['receipt','team']);
});
test('signed experience webhook is routed separately; invalid signatures and failed ledger are retried',async()=>{
  const old=globalThis.fetch;
  const event={id:'evt_example',type:'checkout.session.completed',data:{object:{id:'cs_live_example',client_reference_id:reference}}};
  const raw=JSON.stringify(event),timestamp=Math.floor(Date.now()/1000);
  const signature=createHmac('sha256','whsec_example').update(timestamp+'.'+raw).digest('hex');
  const req=(sig=signature)=>new Request('https://kamehame-japan.com/api/webhooks/stripe',{method:'POST',body:raw,headers:{'stripe-signature':`t=${timestamp},v1=${sig}`}});
  const calls=[];
  try {
    globalThis.fetch=async(url,init)=>{
      if(String(url).includes('api.stripe.com'))return Response.json({id:'cs_live_example',client_reference_id:reference,metadata:{booking_flow:'experience_provisional'},livemode:true,line_items:{data:[]}});
      calls.push(JSON.parse(init.body));return Response.json({ok:true});
    };
    assert.equal((await receiveWebhook('stripe',req('0'.repeat(64)),env)).status,400);assert.equal(calls.length,0);
    assert.equal((await receiveWebhook('stripe',req(),env)).status,200);assert.equal(calls[0].action,'experience_event');
    globalThis.fetch=async()=>{throw Error('offline');};assert.equal((await receiveWebhook('stripe',req(),env)).status,503);
  }finally{globalThis.fetch=old;}
});
test('enabled request form renders paid-provisional copy, charge minimum and consent in all languages',()=>{
  for(const lang of ['en','ja','es','fr','zh-tw']){
    const x=catalogFor(lang).experiences.find(x=>x.slug==='kanji-name-calligraphy');
    const b={slug:x.slug,title:x.title,provisionalCheckout:true,leadDays:1,cutoffTime:'18:00',minGuests:2,defaultGuests:2,listedMax:4,maxGuests:4,startTimes:x.availability.startTimes,interpreter:false,cancellationText:x.cancellation,cancellationTiers:x.cancellationTiers};
    const html=renderToStaticMarkup(React.createElement(CurrencyProvider,null,React.createElement(BookingProvider,{experience:b,pricing:pricingFor(x,lang),lang},React.createElement(EnquiryForm,{kind:'guest',lang,fallbackEmail:'hello@kamehame-japan.com',experience:x}))));
    assert.ok(html.includes(provisionalCopy(lang).cta));assert.ok(html.includes('checkout_consent'));assert.ok(html.includes('43,000'));assert.ok(html.includes('required=""'));
    assert.ok(!html.includes('No payment now'));
  }
});

test('ledger vacancies respect manual input, preserve formulas and reject duplicate IDs',()=>{
  const c=vm.createContext({});vm.runInContext(readFileSync(new URL('../docs/experience-checkout.gs',import.meta.url),'utf8'),c);
  const t={headers:['予約・案件ID','名前','計算'],values:[['予約・案件ID','名前','計算'],['','手入力あり',''],['','','']],formulas:[['','',''],['','',''],['','','=A3']]};
  assert.equal(c.experienceLedgerSlot_(t,'KJ-261018-01',{'名前':'Test'}),3);
  assert.throws(()=>c.experienceLedgerSlot_(t,'x',{'不明列':1}),/見出し/);
  t.values[1][0]='same';t.values[2][0]='same';
  assert.throws(()=>c.experienceLedgerSlot_(t,'same',{}),/重複/);
});
test('experience ledger uses production dropdown labels for every product and language',()=>{
  const c=vm.createContext({});vm.runInContext(readFileSync(new URL('../docs/experience-checkout.gs',import.meta.url),'utf8'),c);
  const allowed={
    '体験カテゴリ':['プライベートゴルフ','京都芸妓・舞妓','東京芸者','漢字・書道','茶道','料理・グルメ','その他'],
    '対応言語':['日本語','英語','スペイン語','フランス語','繁体字中国語','その他'],
    '対応ステータス':['仮予約受領','入金済・手配待ち'],
    '支払い状況':['未請求','入金済'],
    '受付経路':['Webフォーム'],
    '手配状況':['未着手'],
    '運用区分':['通常'],
    'リマインド運用':['手動','停止'],
  };
  const languages={en:'英語',ja:'日本語',es:'スペイン語',fr:'フランス語','zh-tw':'繁体字中国語'};
  let reservation;
  c.experienceUpsert_=(sheet,id,fields)=>{
    for(const [name,value] of Object.entries(fields)) if(allowed[name]) assert.ok(allowed[name].includes(value),`${sheet}: ${name} rejects ${value}`);
    if(sheet==='予約一覧')reservation=fields;
  };
  for(const slug of Object.keys(EXPERIENCE_PRODUCTS))for(const [lang,label] of Object.entries(languages))for(const paidAt of [undefined,Date.now()]) {
    c.writeExperienceLedger_({id:reference,createdAt:Date.now(),order:{...order,slug,lang},paidAt});
    assert.equal(reservation['対応言語'],label);
  }
});
test('ledger registration fills empty inputs only and state changes require expected values',()=>{
  const c=vm.createContext({});vm.runInContext(readFileSync(new URL('../docs/experience-checkout.gs',import.meta.url),'utf8'),c); const written=[];c.literal_=x=>x;
  const headers=['予約・案件ID','名前','対応ステータス','計算','金額'];
  const row=['KJ-261018-01','Staff edited','キャンセル手続き中',123,''];
  const formulas=['','','','=SUM(A1)', ''];
  const sheet={getMaxRows:()=>10,setRowHeight(){},getRange:(r,col,n,w)=>({getValues:()=>[row],getFormulas:()=>[formulas],setWrap(){},setValue(v){written.push([col,v]);row[col-1]=v;}})};
  c.experienceLedgerSnapshot_=()=>({sheet,headers,values:[headers,row],formulas:[[],formulas],width:5});
  c.experienceUpsert_('予約一覧',row[0],{'名前':'Replacement','対応ステータス':'支払待ち','計算':0,'金額':250000},{'対応ステータス':['仮予約受領']});
  assert.deepEqual(written,[[5,250000]]);
  row[2]='仮予約受領';c.experienceUpsert_('予約一覧',row[0],{'対応ステータス':'支払待ち'},{'対応ステータス':['仮予約受領']});
  assert.equal(row[2],'支払待ち');
});

test('earliest displayed date skips weekends, closures and empty announced slots',()=>{
  assert.equal(firstOpenDate({weekdaysOnly:true},'2026-10-25'),'2026-10-26');
  assert.equal(firstOpenDate({weekdaysOnly:true,closed:[{from:'10-26',to:'10-26'}]},'2026-10-25'),'2026-10-27');
  assert.equal(firstOpenDate({closed:[{from:'12-29',to:'01-03'}]},'2026-12-31'),'2027-01-04');
  assert.equal(firstOpenDate({dates:[{date:'2026-10-25',times:[]},{date:'2026-10-26',times:['10:00']}]},'2026-10-25'),'2026-10-26');
  assert.equal(firstOpenDate({dates:[]},'2026-10-25'),undefined);
  assert.equal(firstOpenDate({},'2026-10-25'),'2026-10-25');
});


test('Nihonbashi validates party limits, eligibility and date-only requests including weekends',()=>{
  for(const [slug,min,amount] of [['nihonbashi-kendo-experience',1,26500],['nihonbashi-bushido-experience',2,16500]]) {
    const input={...base,experience:slug,date:'2026-11-07',time:'',guests:min,adultOnly:true};
    const o=m.parseExperienceOrder(input,now);
    assert.equal(o.amount,amount*min);assert.equal(o.time,'To be confirmed');
    for(const patch of [{adultOnly:false},{guests:min-1},{guests:9},{time:'10:00'}]) assert.equal(m.parseExperienceOrder({...input,...patch},now),null);
    for(const lang of ['en','ja','es','fr','zh-tw']) {
      const x=catalogFor(lang).experiences.find(e=>e.slug===slug);
      assert.equal(x.price, '¥'+amount.toLocaleString('en-US'));
      for(let guests=min;guests<=8;guests++) {
        assert.equal(quote(pricingFor(x,lang), 'select', guests, input.date).total, amount*guests);
        const priced=m.parseExperienceOrder({...input,lang,guests,amount:1,price:'price_fake'},now);
        assert.equal(priced.amount,amount*guests);
        assert.equal(m.checkoutParameters(priced,reference,now).get('line_items[0][price]'),EXPERIENCE_PRODUCTS[slug].price);
      }
      if(slug==='nihonbashi-kendo-experience') assert.doesNotMatch(JSON.stringify(x.faq), /¥15,000|¥18,000/);
      const b={slug,title:x.title,provisionalCheckout:true,minGuests:min,defaultGuests:min,listedMax:8,maxGuests:8,interpreter:false};
      const html=renderToStaticMarkup(React.createElement(CurrencyProvider,{lang},React.createElement(BookingProvider,{experience:b,pricing:pricingFor(x,lang)},React.createElement(EnquiryForm,{lang,card:true}))));
      assert.ok(html.includes('checkout_adult'));assert.ok(!html.includes('name="time"'));
    }
  }
  for(const lang of ['en','ja','es','fr','zh-tw']) assert.equal(catalogFor(lang).experiences.find(e=>e.slug==='kanji-name-calligraphy').partySize.min,2);
});

const teaInput={...base,experience:'kyoto-higashiyama-private-tea-ceremony',date:'2026-12-31',time:'15:00',guests:3,adultOnly:true};
test('private tea prices match displayed totals across seasons, year boundary, all party sizes and languages',()=>{
  const expected={
    '2026-12-27':[25000,33000,49500,66000,82500],
    '2026-12-28':[27500,38000,57000,76000,95000],
    '2027-01-03':[27500,38000,57000,76000,95000],
    '2027-01-04':[25000,33000,49500,66000,82500],
    '2027-03-01':[27500,38000,57000,76000,95000],
    '2027-04-30':[27500,38000,57000,76000,95000],
    '2027-05-01':[25000,33000,49500,66000,82500],
    '2026-11-30':[27500,38000,57000,76000,95000],
    '2026-12-01':[25000,33000,49500,66000,82500],
  };
  for(const [date,totals] of Object.entries(expected))for(let guests=1;guests<=5;guests++)for(const lang of ['en','ja','es','fr','zh-tw']) {
    const o=m.parseExperienceOrder({...teaInput,date,guests,lang,amount:1,price:'price_tampered'},now);
    const x=catalogFor(lang).experiences.find(e=>e.slug===teaInput.experience);
    assert.ok(x, `private tea must exist in the ${lang} catalog without a test-only fallback`);
    assert.equal(o.amount,totals[guests-1]);
    assert.equal(o.amount,quote(pricingFor(x,lang),'',guests,date).total);
    assert.equal(o.quantity,guests);assert.equal(o.city,'kyoto');
    const p=m.checkoutParameters(o,reference,now);
    assert.equal(p.get('line_items[0][price]'),o.price);
    assert.equal(p.get('line_items[0][quantity]'),String(guests));
  }
});
test('private tea rejects unpaid extras, invalid parties, times, age consent and missing Stripe configuration',()=>{
  for(const change of [{guests:0},{guests:6},{adultOnly:false},{time:'15:30'},{addOns:['kimono']},{plan:'fake'}]) assert.equal(m.parseExperienceOrder({...teaInput,...change},now),null);
  const price=PRIVATE_TEA_CHECKOUT_PRICES.peak_guest.price;
  try {
    PRIVATE_TEA_CHECKOUT_PRICES.peak_guest.price='';
    assert.equal(checkoutProductConfigured(teaInput.experience),false);
    assert.equal(m.parseExperienceOrder(teaInput,now),null);
  } finally {PRIVATE_TEA_CHECKOUT_PRICES.peak_guest.price=price;}
});
test('private tea respects the published rolling 24-hour cutoff',()=>{
  const at=Date.parse('2026-11-14T06:00:00Z'); // 15:00 JST
  assert.ok(m.parseExperienceOrder({...teaInput,date:'2026-11-15',time:'15:00'},at));
  assert.equal(m.parseExperienceOrder({...teaInput,date:'2026-11-15',time:'14:00'},at),null);
  assert.equal(m.parseExperienceOrder({...teaInput,date:'2026-11-15',time:'15:00'},at+1),null);
});
test('private tea uses existing paid-pending ledger and notification queue without duplicate fulfillment',()=>{
  const o=m.parseExperienceOrder(teaInput,now);
  const {c,jobs,writes,sends,event}=gasRuntime(o);
  c.experienceAction_(event());c.processExperienceQueue();c.processExperienceQueue();
  assert.equal(jobs[0].status,'paid_pending');assert.equal(jobs[0].order.amount,57000);
  assert.equal(sends.length,2);assert.ok(writes.some(j=>j.paidAt&&j.order.city==='kyoto'));
});
test('private tea consent and provisional payment form render in all supported languages',()=>{
  for(const lang of ['en','ja','es','fr','zh-tw']) {
    const x=catalogFor(lang).experiences.find(e=>e.slug===teaInput.experience);
    assert.ok(x, `private tea must exist in the ${lang} catalog without a test-only fallback`);
    const b={slug:x.slug,title:x.title,provisionalCheckout:true,leadDays:1,cutoffTime:'00:00',cutoffHours:24,minGuests:1,defaultGuests:3,listedMax:5,maxGuests:5,startTimes:x.availability.startTimes,interpreter:false,cancellationText:x.cancellation,cancellationTiers:x.cancellationTiers};
    const html=renderToStaticMarkup(React.createElement(CurrencyProvider,null,React.createElement(BookingProvider,{experience:b,pricing:pricingFor(x,lang),lang},React.createElement(EnquiryForm,{kind:'guest',lang,fallbackEmail:'hello@kamehame-japan.com',experience:x}))));
    assert.ok(html.includes(provisionalCopy(lang).cta));assert.ok(html.includes('checkout_adult'));assert.ok(html.includes('checkout_consent'));
    assert.ok(html.includes('action="/api/experience-checkout"'));
    if(lang==='en'){assert.ok(html.includes('aged 4 or over'));assert.ok(html.includes('Kimono rental'));assert.ok(!html.includes('aged 14'));}
  }
});
