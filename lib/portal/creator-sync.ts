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

const ranges=["残り590!A1:P","追加開拓1225!A1:P","照合410!A1:G","送信履歴!A1:G","登録照合!A1:I","開拓候補!A1:I1"];
type Grid=string[][];
export async function runOutreach(db:SqlDb,env:AdsEnv & OutreachEnv) {
  if (!env.CREATOR_SHEET_ID || !/^[\w-]{20,120}$/.test(env.CREATOR_SHEET_ID)) return;
  if (!env.CREATOR_SHEETS_REFRESH_TOKEN) {
    if(new Date().getUTCMinutes()<5)console.warn("Creator sync inactive: missing dedicated Sheets grant");
    return;
  }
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
  const old=tabs["登録照合"], leadHeader=tabs["開拓候補"];
  if(old?.[0]?.[0]!=="照合日時（UTC）" || old[0][8]!=="照合根拠" || leadHeader?.[0]?.[5]!=="投稿URL")throw Error("Output schema");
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
    const minute=new Date(now).getUTCMinutes();
    if(minute%20>=5)return;
    const yt=env.CREATOR_YOUTUBE_KEY;
    const ig=minute<5 && Boolean(env.CREATOR_IG_USER_ID && env.CREATOR_IG_TOKEN);
    if(!yt && !ig) {
      if(minute<5)console.warn("Creator discovery inactive: no configured provider");
      return;
    }
    // Read only the permalink column, once per discovery pass.
    const links=await call("/values/"+encodeURIComponent("開拓候補!F1:F"));
    const leads=links.values;
    if(!leads || leads[0]?.[0]!=="投稿URL")throw Error("Lead index missing");
    const handles:string[]=[], known=new Set<string>();
    const identities: Array<{profile?:string,alt?:string}>=[...inputs,...history];
    for(const p of identities){
      for(const s of socials((p.profile||"")+" "+(p.alt||"")))known.add(s);
    }
    for(const p of inputs)if(!p.sent && !p.lock && !/対象外|除外|拒否|停止|不達/.test(p.state||"")){
      for(const s of socials(p.profile+" "+p.alt))if(s.startsWith("instagram.com/"))handles.push(s.split("/")[1]);
    }
    const postKey=(link:string|undefined)=>{
      if(!link)return "";
      try {
        const u=new URL(link);
        if(u.hostname==="www.youtube.com" || u.hostname==="youtube.com"){
          const id=u.searchParams.get("v");
          if(u.pathname==="/watch" && id)return "yt:"+id;
        }
        if(u.hostname==="www.instagram.com" || u.hostname==="instagram.com")return "ig:"+u.pathname.replace(/\/$/,"");
      }catch{ /* Keep unrecognized inputs distinct. */ }
      return link;
    };
    const seen=new Set(leads.slice(1).map(r=>postKey(r[0])));
    const jobs=await Promise.allSettled([yt?youtube(yt,now,known):[],ig?instagram(env,now,handles):[]]);
    const rows:Grid=[];
    for(const [index,job] of jobs.entries()) {
      if(job.status==="rejected"){console.error(index===0?"Creator YouTube unavailable":"Creator Instagram unavailable");continue}
      for(const r of job.value) {
        const key=postKey(r[5]);
        if(!key||seen.has(key))continue;
        seen.add(key);rows.push(r);
      }
    }
    if(!rows.length)return;
    await grow("開拓候補",leads.length+rows.length);
    await call("/values/"+encodeURIComponent("開拓候補!A1:I")+":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS",{values:rows});
    const added=(await call("/values/"+encodeURIComponent("開拓候補!A"+(leads.length+1)+":I"+(leads.length+rows.length)))).values;
    if(!added||!rows.every(r=>added.some(a=>a[5]===r[5] && a[0]===r[0]))) throw Error("Lead verification failed");
  }
  const tasks=await Promise.allSettled([match(),discover()]);
  if(tasks.some(t=>t.status==="rejected"))throw Error("Creator sync incomplete");
}
