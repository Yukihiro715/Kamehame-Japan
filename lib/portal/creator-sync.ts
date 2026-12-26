import type {SqlDb} from "../referral/db";
import {googleAccessToken, type AdsEnv} from "../business/ad-sources";
import {readCreatorRoster} from "./creator-bridge";
import {parseTabs,reconcile,socials} from "./creator-outreach.mjs";
import {instagram,youtube} from "./creator-discovery.mjs";

export interface OutreachEnv {
  CREATOR_SHEET_ID?:string;
  CREATOR_SHEETS_REFRESH_TOKEN?:string;
  CREATOR_YOUTUBE_KEY?:string;
  CREATOR_IG_TOKEN?:string;
  CREATOR_IG_USER_ID?:string;
}

const ranges=["残り590!A1:P","追加開拓1225!A1:P","照合410!A1:G","送信履歴!A1:G","登録照合!A1:I","開拓候補!A1:I"];
type Grid=string[][];
export async function runOutreach(db:SqlDb,env:AdsEnv & OutreachEnv) {
  if (!env.CREATOR_SHEET_ID || !/^[\w-]{20,120}$/.test(env.CREATOR_SHEET_ID) || !env.CREATOR_SHEETS_REFRESH_TOKEN) return;
  const now=Date.now();
  const token=await googleAccessToken({...env,GOOGLE_ADS_REFRESH_TOKEN:env.CREATOR_SHEETS_REFRESH_TOKEN});
  const base="https://sheets.googleapis.com/v4/spreadsheets/"+env.CREATOR_SHEET_ID;
  async function call(path:string,body?:object) {
    const r=await fetch(base+path,{method:body?"POST":"GET",redirect:"error",signal:AbortSignal.timeout(18000),
      headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:body?JSON.stringify(body):undefined});
    if(!r.ok)throw Error("Sheets access failed");
    return r.json() as Promise<{valueRanges?:{values:Grid}[];values?:Grid; sheets?:{properties:{sheetId:number;title:string;gridProperties:{rowCount:number}}}[]}>;
  }
  const query=new URLSearchParams();
  for(const range of ranges) query.append("ranges",range);
  const data=(await call("/values:batchGet?"+query)).valueRanges;
  if(data?.length!==ranges.length) throw Error("Incomplete sheets");
  const tabs:Record<string,Grid>={};
  data.forEach((v,i)=>{tabs[ranges[i].split("!")[0]]=v.values});
  const old=tabs["登録照合"], leads=tabs["開拓候補"];
  if(old?.[0]?.[0]!=="照合日時（UTC）" || old[0][8]!=="照合根拠" || leads?.[0]?.[5]!=="投稿URL")throw Error("Output schema");
  const {inputs,history}=parseTabs(tabs);
  const grow=async(name:string,needed:number)=>{
    const {sheets}=await call("?fields=sheets(properties(sheetId,title,gridProperties(rowCount)))");
    const p=sheets?.find(s=>s.properties.title===name)?.properties;
    if(!p) throw Error("Missing sheet");
    if(p.gridProperties.rowCount<needed)await call(":batchUpdate",{requests:[{appendDimension:{sheetId:p.sheetId,dimension:"ROWS",length:needed-p.gridProperties.rowCount+500}}]});
  };
  async function match() {
    const stamp=new Date(now).toISOString();
    const roster=await readCreatorRoster(db);
    const result:Grid=reconcile(inputs,roster,history,stamp);
    if(!result.length || Date.now()-now>180000)throw Error("Expired snapshot");
    // One RAW write. Never edit the source tabs. Clear stale result rows in this same write.
    const rows=result.slice();
    while(rows.length<old.length-1)rows.push(Array(9).fill(""));
    await grow("登録照合",rows.length+1);
    const range="登録照合!A2:I"+(rows.length+1);
    await call("/values:batchUpdate",{valueInputOption:"RAW",data:[{range,values:rows}]});
    const back=(await call("/values/"+encodeURIComponent(range))).values;
    if(!back||JSON.stringify(back)!==JSON.stringify(result))throw Error("Verify failed");
  }
  async function discover() {
    // Run at the top of the hour on the existing five-minute cron.
    if(new Date(now).getUTCMinutes()>=5)return;
    const handles:string[]=[];
    for(const p of inputs)if(!p.sent && !p.lock){
      for(const s of socials(p.profile+" "+p.alt))if(s.startsWith("instagram.com/"))handles.push(s.split("/")[1]);
    }
    const seen=new Set(leads.slice(1).map(r=>r[5]?.split("?utm_")[0]));
    const jobs=await Promise.allSettled([youtube(env.CREATOR_YOUTUBE_KEY,now),instagram(env,now,handles)]);
    const rows:Grid=[];
    for(const job of jobs) {
      if(job.status==="rejected"){console.error("Creator discovery source unavailable");continue}
      for(const r of job.value) {
        if(!r[5]||seen.has(r[5]))continue;
        seen.add(r[5]);rows.push(r);
      }
    }
    if(!rows.length)return;
    await grow("開拓候補",leads.length+rows.length);
    await call("/values/"+encodeURIComponent("開拓候補!A1:I")+":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS",{values:rows});
    const added=(await call("/values/"+encodeURIComponent("開拓候補!A"+(leads.length+1)+":I"))).values;
    if(!added||!rows.every(r=>added.some(a=>a[5]===r[5] && a[0]===r[0]))) throw Error("Lead verification failed");
  }
  const tasks=await Promise.allSettled([match(),discover()]);
  if(tasks.some(t=>t.status==="rejected"))throw Error("Creator sync incomplete");
}
