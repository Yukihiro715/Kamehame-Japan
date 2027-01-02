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
  let stage="oauth";
  try {
  const token=await googleAccessToken({...env,GOOGLE_ADS_REFRESH_TOKEN:env.CREATOR_SHEETS_REFRESH_TOKEN});
  const base="https://sheets.googleapis.com/v4/spreadsheets/"+env.CREATOR_SHEET_ID;
  async function call(path:string,body?:object) {
    const r=await fetch(base+path,{method:body?"POST":"GET",redirect:"manual",signal:AbortSignal.timeout(45000),
      headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:body?JSON.stringify(body):undefined});
    if(!r.ok)throw Error("Sheets HTTP "+r.status);
    return r.json() as Promise<{valueRanges?:{values:Grid}[];values?:Grid; sheets?:{protectedRanges?:{namedRangeId?:string;range?:{startRowIndex?:number;endRowIndex?:number}}[];properties:{sheetId:number;title:string;gridProperties:{rowCount:number}}}[]}>;
  }
  const query=new URLSearchParams();
  for(const range of ranges) query.append("ranges",range);
  stage="read-inputs";
  const data=(await call("/values:batchGet?"+query)).valueRanges;
  if(data?.length!==ranges.length) throw Error("Incomplete sheets");
  const tabs:Record<string,Grid>={};
  data.forEach((v,i)=>{tabs[ranges[i].split("!")[0]]=v.values});
  const old=tabs["登録照合"], leadHeader=tabs["開拓候補"];
  if(old?.[0]?.[0]!=="照合日時（UTC）" || old[0][8]!=="照合根拠" || leadHeader?.[0]?.[5]!=="投稿URL")throw Error("Output schema");
  stage="parse";
  const {inputs,history}=parseTabs(tabs);
  const grow=async(name:string,needed:number)=>{
    const {sheets}=await call("?fields=sheets(properties(sheetId,title,gridProperties(rowCount)))");
    const p=sheets?.find(s=>s.properties.title===name)?.properties;
    if(!p) throw Error("Missing sheet");
    if(p.gridProperties.rowCount<needed)await call(":batchUpdate",{requests:[{appendDimension:{sheetId:p.sheetId,dimension:"ROWS",length:needed-p.gridProperties.rowCount+500}}]});
  };
  async function match() {
    stage="roster";
    const roster=await readCreatorRoster(db);
    stage="reconcile";
    const stamp=new Date(now).toISOString();
    const result:Grid=reconcile(inputs,roster,history,stamp);
    if(!roster.length || !tabs["送信履歴"][1] || result.length!==inputs.length || !result.length)throw Error("Incomplete snapshot");
    const key=(tab:string,url:string)=>JSON.stringify([tab,url]);
    const index=new Map<string,number>();
    const duplicates=new Set<string>();
    for(const [i,r] of old.entries()){
      if(!i || !r?.some(Boolean))continue;
      const k=key(r[3],r[4]);
      if(index.has(k))duplicates.add(k);
      index.set(k,i);
    }
    const seen=new Set<string>();
    for(const r of result){
      const k=key(r[3],r[4]);
      if(seen.has(k))duplicates.add(k);
      seen.add(k);
    }
    // Reserve one row per candidate plus the header, accounting for retained manual rows.
    stage="registry-capacity";
    let missing=0;
    for(const k of seen)if(!index.has(k) && !duplicates.has(k))missing++;
    const needed=Math.max(inputs.length+1,old.length+missing);
    await grow("登録照合",needed);
    stage="protections";
    const meta=await call("?fields=sheets(properties(sheetId,title,gridProperties(rowCount)),protectedRanges(range,namedRangeId))");
    const sheet=meta.sheets?.find(s=>s.properties.title==="登録照合");
    if(!sheet || !(sheet.properties.gridProperties.rowCount>=needed))throw Error("Registry changed");
    const blocked=(i:number)=>sheet.protectedRanges?.some(p=>!p.range || p.namedRangeId ||
      (i>=(p.range.startRowIndex??0) && i<(p.range.endRowIndex??Infinity)));
    const excluded=new Set<string>();
    for(const tab of ["残り590","追加開拓1225"]){
      for(const row of tabs[tab].slice(1)){
        if(/再送禁止|再試行禁止|自動審査で|結果不明|送信拒否|配信停止済|営業不可|用途限定|送信NG/.test(String(row[12]??"").split("\n")[0]))
          excluded.add(key(tab,row[4]));
      }
    }
    const edits:{range:string;values:Grid}[]=[];
    const expected=old.slice();
    // Only allow an identity delta that appends recognizable SNS URLs to the
    // existing text. Never forget an old alias or accept a changed name/email.
    // Reconciliation above has already checked the complete current SNS set.
    const sameOrAdditiveSocials=(prev:string[],next:string[])=>{
      if(JSON.stringify(prev.slice(3,8))===JSON.stringify(next.slice(3,8)))return true;
      if([3,4,5,7].some(i=>prev[i]!==next[i]))return false;
      const oldAlt=String(prev[6]??""),newAlt=String(next[6]??"");
      const prefix=oldAlt?oldAlt+"\n":"";
      if(!newAlt.startsWith(prefix) || newAlt.length<=prefix.length)return false;
      const oldKeys=socials(oldAlt),newKeys=socials(newAlt);
      if(newKeys.size<=oldKeys.size || [...oldKeys].some(k=>!newKeys.has(k)))return false;
      return newAlt.slice(prefix.length).split(/\r?\n/).every(line=>{
        const link=line.trim();
        try {
          const u=new URL(link);
          return /^https:\/\//i.test(link) && !/\s/.test(link) && !u.username && !u.password && socials(link).size===1;
        }catch{return false;}
      });
    };
    for(const [n,r] of result.entries()){
      const person=inputs[n], k=key(r[3],r[4]);
      if(!["残り590","追加開拓1225"].includes(person.tab) || person.state!=="保留" ||
         person.sent || person.lock || !person.email || !person.profile || duplicates.has(k))continue;
      const i=index.get(k)??expected.length;
      if(excluded.has(k) || blocked(i))continue;
      if(i>=sheet.properties.gridProperties.rowCount)throw Error("Registry changed");
      const prev=old[i];
      if(prev){
        const owned=/^(管理画面CSV|Worker照合 v1 )/.test(prev[8]||"");
        if(!owned || !Number.isFinite(Date.parse(prev[0])) || Date.parse(prev[0])>=now || prev[1]!=="一致なし" || prev[2]!=="一致なし" ||
           !sameOrAdditiveSocials(prev,r))continue;
      }
      const row=r.slice();
      row[8]="Worker照合 v1 登録"+roster.length+"件 / 候補"+inputs.length+"件 / "+r[8];
      expected[i]=row;
      edits.push({range:"登録照合!A"+(i+1)+":I"+(i+1),values:[row]});
    }
    if(!edits.length)return;
    // Re-read source, output and protections before publishing the scoped changes.
    const check=new URLSearchParams();
    for(const range of ranges.slice(0,5))check.append("ranges",range);
    
    stage="reread";
    const fresh=(await call("/values:batchGet?"+check)).valueRanges;
    if(!fresh || fresh.length!==5)throw Error("Missing comparison data");
    for(let i=0;i<5;i++){
      const before=tabs[ranges[i].split("!")[0]];
      const after=fresh[i].values;
      if(i===4){
        if(before.length!==after.length || JSON.stringify(before[0])!==JSON.stringify(after[0]))throw Error("Registry changed");
        for(let j=1;j<before.length;j++){
          if(expected[j]!==before[j] && JSON.stringify(before[j])!==JSON.stringify(after[j]))throw Error("Registry edit or formula");
        }
      }else if(JSON.stringify(before)!==JSON.stringify(after))throw Error("Source edit");
    }
    stage="formulas";
    const formula=(await call("/values/"+encodeURIComponent("登録照合!A1:I")+"?valueRenderOption=FORMULA")).values;
    if(!formula || formula.length!==old.length)throw Error("Registry changed");
    for(let j=1;j<old.length;j++){
      if(expected[j]!==old[j] && (formula[j].some(v=>String(v).startsWith("=")) ||
        JSON.stringify(formula[j])!==JSON.stringify(old[j])))throw Error("Registry formula or change");
    }
    stage="recheck-protection";
    const latest=await call("?fields=sheets(properties(sheetId,title,gridProperties(rowCount)),protectedRanges(range,namedRangeId))");
    if(JSON.stringify(latest.sheets?.find(s=>s.properties.title==="登録照合"))!==JSON.stringify(sheet))throw Error("Protection changed");
    if(Date.now()-now>180000)throw Error("Expired snapshot");
    stage="publish";
    await call("/values:batchUpdate",{valueInputOption:"RAW",data:edits});
    stage="verify";
    const back=(await call("/values/"+encodeURIComponent("登録照合!A1:I"))).values;
    if(!back||JSON.stringify(back)!==JSON.stringify(expected))throw Error("Verify failed");
    console.log("Creator registry verified",edits.length,roster.length);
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
  if(tasks[0].status==="rejected")throw tasks[0].reason;
  if(tasks[1].status==="rejected") {
    stage="discovery";
    throw tasks[1].reason;
  }
  } catch(error) {
    // Never log payloads, request URLs, OAuth errors or user-controlled values.
    const reason=error instanceof Error ? error.message : "";
    const safe=/^(?:Sheets HTTP \d{3}|Creator (?:cursor|list format|registry unavailable|detail unavailable|record incomplete|application incomplete)|creator service unavailable|Missing (?:social handle|application profile)|Unknown social provider|Registry (?:changed|edit or formula|formula or change)|Source edit|Verify failed|Output schema|Sheet format|Unidentified record|Mail history incomplete|Incomplete snapshot|Expired snapshot)$/.test(reason);
    console.error("Creator sync failure",stage,safe?reason:error instanceof Error && ["TimeoutError","SyntaxError","TypeError","RangeError"].includes(error.name)?error.name:"unclassified",Date.now()-now);
    throw Error("Creator sync incomplete");
  }
}
