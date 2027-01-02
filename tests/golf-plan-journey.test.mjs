import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { createServer } from 'vite';
const vite=await createServer({configFile:false,server:{middlewareMode:true},logLevel:'silent'});
after(()=>vite.close());
const {captureTouch,golfStop,golfTrail,ATTRIBUTION_KEY}=await vite.ssrLoadModule('/lib/attribution.ts');
const {readAttribution}=await vite.ssrLoadModule('/lib/attribution-client.ts');
const {golfPaymentPath}=await vite.ssrLoadModule('/lib/golf-payment-path.ts');
const {golfHref,golfPlans}=await vite.ssrLoadModule('/lib/golf-plans.ts');
test('links and tracking agree in all six locales',()=>{
  assert.equal(Object.keys(golfPlans).length,6);
  for(const lang of Object.keys(golfPlans)){
    for(const plan of ['bus','compare','custom','group']){
      const link=new URL(golfHref(lang,plan,6,'2027-02-28'),'https://example.com');
      assert.equal(golfStop(link.pathname),plan);
      assert.equal(link.searchParams.get('golfers'),'6');
      assert.equal(link.searchParams.get('date'),'2027-02-28');
    }
  }
  assert.equal(golfStop('/ja/group-golf/preview'),undefined);
  assert.deepEqual(golfTrail(['bus','junk','bus','group']),'bus group'.split(' '));
  const path=golfTrail(['bus','compare','custom','group','custom','group','compare','group','custom','compare'],'group');
  assert.equal(path.length,10);
  assert.equal(path[0],'bus');
  assert.equal(path.at(-1),'group');
});
test('opt-in preserves acquisition and logs only distinct changes, deletion on opt-out',()=>{
  const store=new Map(),events=[];
  globalThis.window={gtag:(...args)=>events.push(args)};
  globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  globalThis.document={referrer:''};
  globalThis.location={href:'https://example.com/en/golf-bus/?gclid=click123'};
  assert.equal(readAttribution(),undefined);
  store.set('kh-consent-2','granted');
  readAttribution();
  location.href='https://example.com/ja/golf-tours/';
  readAttribution();
  location.href='https://example.com/ja/group-golf/?email=secret';
  readAttribution();
  const a=readAttribution();
  assert.deepEqual(a.golfJourney,['bus','compare','group']);
  assert.equal(a.last.gclid,'click123');
  assert.equal(events.length,2);
  assert.equal(events[1][2].to_plan,'group');
  assert.doesNotMatch(JSON.stringify(events),/secret|click123/);
  store.set('kh-consent-2','denied');
  assert.equal(readAttribution(),undefined);
  assert.equal(store.has(ATTRIBUTION_KEY),false);
});
test('receipt joins require one matching reference, an allowed product and a matching final plan',async()=>{
  const db=new DatabaseSync(':memory:');
  try{
    db.exec('CREATE TABLE reservations(id,request_id,external_ref,experience_slug,marketing_attribution_json); CREATE TABLE bus_tour_enquiries(request_id,reference,marketing_attribution_json)');
    const sql={all:(query,args)=>db.prepare(query).all(...args)};
    const first=captureTouch('https://example.com/en/golf-tours/?gclid=click123','');
    const value=plan=>JSON.stringify({version:1,first,last:first,golfJourney:['compare',plan]});
    const reservations=db.prepare('INSERT INTO reservations VALUES(?,?,?,?,?)');
    reservations.run('g','group-id','group-ref','group-golf',value('group'));
    reservations.run('c','custom-id','custom-ref','mt-fuji-golf-day',value('custom'));
    reservations.run('n','other-id',null,'group-golf',value('bus'));
    db.prepare('INSERT INTO bus_tour_enquiries VALUES(?,?,?)').run('bus-id','GP-42',value('bus'));
    const get=client_reference_id=>golfPaymentPath(sql,{client_reference_id});
    assert.deepEqual(await get('group-id'),{entry_plan:'compare',paid_plan:'group',golf_path:'compare>group',entry_channel:'google_paid',last_channel:'google_paid'});
    assert.equal((await get('GP-42')).paid_plan,'bus');
    assert.equal((await golfPaymentPath(sql,{metadata:{reservation_id:'c'}})).paid_plan,'custom');
    assert.equal(await get('missing'),undefined);
    assert.equal(await get('other-id'),undefined);
    assert.equal(await golfPaymentPath(sql,{client_reference_id:'GP-42',metadata:{request_id:'group-id'}}),undefined);
  } finally { db.close(); }
});
