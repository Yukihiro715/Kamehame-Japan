// Discovery evidence is never a send queue. Keep credentials in Worker bindings.
const terms = [
  ["en","Tokyo sushi making experience travel","tokyofoodguide"],
  ["zh-Hant","大阪 美食 預約 體驗","大阪美食"],
  ["ko","교토 맛집 다도 체험 여행","도쿄맛집"],
  ["th","โตเกียว ร้านอาหาร เที่ยวญี่ปุ่น","เที่ยวญี่ปุ่น"],
  ["en","Osaka ramen making class travel vlog","osakafood"],
  ["zh-Hant","京都 旅遊 抹茶 茶道 體驗","京都美食"],
  ["ko","오사카 초밥 맛집 예약 일본 여행","오사카맛집"],
  ["en","Kyoto food tour tea ceremony guide","kyotofood"]
];
const cutoff = 90*86400000;
const excerpt = s => String(s||"").replace(/\S+@\S+\.\S+/g,"…").replace(/\s+/g," ").slice(0,250);
export function audience(n) {
  if(!Number.isSafeInteger(n) || n<1000 || n>400000) return false;
  return true;
}
async function get(base,path,params,headers) {
  const url = new URL(base+path);
  url.search = new URLSearchParams(params).toString();
  const r = await fetch(url,{headers,redirect:"error",signal:AbortSignal.timeout(12000)});
  if(!r.ok) throw Error("Provider unavailable");
  const data = await r.json();
  if(data.error) throw Error("Provider error");
  return data;
}
export async function youtube(key,now) {
  if(!key) return [];
  const api=(path,query)=>get("https://www.googleapis.com/youtube/v3/",path,query,{"X-Goog-Api-Key":key});
  const slot=Math.floor(now/3600000);
  const [language,q]=terms[(slot+Math.floor(slot/24))%terms.length];
  const after=new Date(now-cutoff).toISOString();
  const result=await api("search",{part:"snippet",type:"video",q,relevanceLanguage:language,
    publishedAfter:after,order:Math.floor(slot/8)%2 ? "date" : "relevance",maxResults:"50"});
  const ids=[...new Set(result.items.map(v=>v.snippet.channelId))];
  if(!ids.length) return [];
  const channels=await api("channels",{part:"statistics,snippet,contentDetails",id:ids.join(","),maxResults:"50"});
  const out=[];
  const eligible=channels.items.filter(c=>c.statistics.hiddenSubscriberCount===false && audience(+c.statistics.subscriberCount));
  const videos=result.items.map(v=>({cid:v.snippet.channelId,id:v.id.videoId,at:v.snippet.publishedAt,title:v.snippet.title}));
  // Expand a few channels for the second visit. These still require independent review.
  for(const c of eligible.slice(0,5)) {
    const list=c.contentDetails?.relatedPlaylists?.uploads;
    if(!list) continue;
    try{
      const more=await api("playlistItems",{part:"snippet,contentDetails",playlistId:list,maxResults:"12"});
      for(const item of more.items) videos.push({cid:c.id,id:item.contentDetails.videoId,at:item.contentDetails.videoPublishedAt,title:item.snippet.title});
    }catch{ /* retain search hits */ }
  }
  const seen=new Set();
  for(const c of eligible) for(const v of videos.filter(v=>v.cid===c.id)){
    if(seen.has(v.id)||!/^[\w-]{11}$/.test(v.id)||!v.at||!(Date.parse(v.at)>=now-cutoff && Date.parse(v.at)<=now)) continue;
    seen.add(v.id);
    out.push([new Date(now).toISOString(),"YouTube","https://www.youtube.com/channel/"+c.id,c.snippet.title,
      +c.statistics.subscriberCount===400000?"400K（丸め要確認）":String(c.statistics.subscriberCount),
      "https://www.youtube.com/watch?v="+v.id,v.at,q,excerpt(v.title)]);
  }
  return out;
}
export async function instagram(env,now,handles) {
  const user=env.CREATOR_IG_USER_ID,token=env.CREATOR_IG_TOKEN;
  if(!token || !/^\d+$/.test(user||""))return [];
  const api=(path,params)=>get("https://graph.facebook.com/v27.0/",path,params,{Authorization:"Bearer "+token});
  const slot=Math.floor(now/3600000);
  const tag=terms[(slot+Math.floor(slot/24))%terms.length][2];
  const out=[];
  function push(m,username="",count="",source="") {
    if(!/^https:\/\/(www\.)?instagram\.com\/(p|reel)\/[a-zA-Z0-9_-]+\/?/.test(m.permalink)) return;
    if(m.timestamp && !(Date.parse(m.timestamp)>=now-cutoff && Date.parse(m.timestamp)<=now))return;
    out.push([new Date(now).toISOString(),"Instagram",username?"https://www.instagram.com/"+username+"/":"",
      username,count,m.permalink,m.timestamp||"",source,excerpt(m.caption)]);
  }
  const jobs=[(async()=>{
    const id=(await api("ig_hashtag_search",{user_id:user,q:tag})).data?.[0]?.id;
    if(!id||!/^\d+$/.test(id))return;
    const page=await api(id+"/recent_media",{user_id:user,fields:"id,caption,permalink",limit:"30"});
    for(const m of page.data)push(m,"","","#"+tag+"（投稿者・日付要確認）");
  })()];
  const names=[...new Set(handles.filter(h=>/^[a-zA-Z0-9_.]{1,30}$/.test(h)))];
  for(let j=0;j<Math.min(8,names.length);j++){
    const name=names[(slot*8+j)%names.length];
    jobs.push((async()=>{
      const fields="business_discovery.username("+name+"){username,followers_count,media.limit(12){caption,permalink,timestamp}}";
      const p=(await api(user,{fields})).business_discovery;
      if(!p||p.username?.toLowerCase()!==name.toLowerCase()||!audience(p.followers_count))return;
      for(const m of p.media?.data||[]) push(m,p.username,String(p.followers_count),"Business Discovery");
    })());
  }
  const results=await Promise.allSettled(jobs);
  if(results.every(r=>r.status==="rejected"))throw Error("Instagram unavailable");
  return out;
}
