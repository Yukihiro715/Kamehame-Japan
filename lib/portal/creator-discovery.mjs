// Discovery evidence is never a send queue. Keep credentials in Worker bindings.
const tags = ["tokyofoodguide","大阪美食","도쿄맛집","เที่ยวญี่ปุ่น","osakafood","京都美食","오사카맛집","kyotofood"];
// The existing five-minute trigger supplies one search every 20 minutes.
// Mix languages, destinations and intent, without passing any private names.
const topics = [
  ["en", ["Tokyo","Osaka","Kyoto","Fukuoka","Hokkaido","Hiroshima","Kanazawa","Kobe"],
    ["local food tour prices Japan","sushi making ramen class Japan travel vlog","hidden restaurants itinerary Japan travel"]],
  ["zh-Hant", ["東京","大阪","京都","福岡","札幌","沖繩","金澤","神戶"],
    ["日本自由行 美食 交通","日本 料理體驗 預約","日本 在地餐廳 價錢 旅遊"]],
  ["ko", ["도쿄","오사카","교토","후쿠오카","삿포로","오키나와","고베","나고야"],
    ["일본 여행 맛집 가격","일본 현지 체험 예약 브이로그","일본 여행 코스 식당 추천"]],
  ["th", ["โตเกียว","โอซาก้า","เกียวโต","ฟุกุโอกะ","ฮอกไกโด","โอกินาว่า","โกเบ","นาโกย่า"],
    ["เที่ยวญี่ปุ่น ร้านอาหาร ราคา","ญี่ปุ่น กิจกรรม ทำอาหาร","เที่ยวญี่ปุ่น ร้านลับ วิธีเดินทาง"]]
];
export function discoveryQuery(now) {
  const slot=Math.floor(now/1200000), rotation=Math.floor(slot/4);
  const [language,places,intents]=topics[slot%4];
  const q=places[rotation%places.length]+" "+intents[Math.floor(rotation/places.length)%intents.length];
  return {q,language,order:Math.floor(rotation/24)%2 ? "date" : "relevance"};
}
const food=/restaurant|food|eat(?:ing)? |sushi|ramen|izakaya|omakase|tea ceremony|cooking class|onsen|workshop|kaiseki|美食|鮨|寿司|壽司|拉麵|ラーメン|體驗|体験|茶道|食べ|맛집|식당|체험|라멘|ร้าน|อาหาร|กิน/i;
const travel=/japan|tokyo|kyoto|osaka|fukuoka|hiroshima|itinerary|reserve|booking|日本|京都|東京|大阪|予約|預約|自由行|旅行|일본|여행|도쿄|오사카|ญี่ปุ่น|เที่ยว/i;
const interest=t=>2*Number(food.test(t))+Number(travel.test(t));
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
export async function youtube(key,now,known=new Set()) {
  if(!key) return [];
  const api=(path,query)=>get("https://www.googleapis.com/youtube/v3/",path,query,{"X-Goog-Api-Key":key});
  const {language,q,order}=discoveryQuery(now);
  const after=new Date(now-cutoff).toISOString();
  const result=await api("search",{part:"snippet",type:"video",q,relevanceLanguage:language,
    publishedAfter:after,order,maxResults:"50"});
  const ids=[...new Set(result.items.map(v=>v.snippet.channelId))];
  if(!ids.length) return [];
  const channels=await api("channels",{part:"statistics,snippet,contentDetails",id:ids.join(","),maxResults:"50"});
  const out=[];
  const eligible=channels.items.filter(c=>c.statistics?.hiddenSubscriberCount===false && audience(+c.statistics.subscriberCount)
    && !known.has("youtube.com/"+c.id) && !known.has("youtube.com/"+String(c.snippet?.customUrl||"").toLowerCase().replace(/^@/,"")));
  const videos=result.items.map(v=>({cid:v.snippet.channelId,id:v.id.videoId,at:v.snippet.publishedAt,title:v.snippet.title}));
  // Prefer unseen profiles with small audiences and travel/food evidence.
  const score=c=>Math.max(0,...videos.filter(v=>v.cid===c.id).map(v=>interest(v.title)))
    +Number(+c.statistics.subscriberCount<=50000);
  eligible.sort((a,b)=>score(b)-score(a));
  const recent=v=>/^[A-Za-z0-9_-]{11}$/.test(v.id||"") && Date.parse(v.at)>=now-cutoff && Date.parse(v.at)<=now;
  const expand=eligible.filter(c=>c.contentDetails?.relatedPlaylists?.uploads &&
    new Set(videos.filter(v=>v.cid===c.id && recent(v)).map(v=>v.id)).size<2).slice(0,20);
  for(let i=0;i<expand.length;i+=4){
    await Promise.all(expand.slice(i,i+4).map(async c=>{
      try {
        const more=await api("playlistItems",{part:"snippet,contentDetails",playlistId:c.contentDetails.relatedPlaylists.uploads,maxResults:"20"});
        for(const item of more.items) {
          const v={cid:c.id,id:item.contentDetails?.videoId,at:item.contentDetails?.videoPublishedAt,title:item.snippet?.title};
          if(recent(v)) videos.push(v);
        }
      } catch { /* Retain the original hit and continue other channels. */ }
    }));
  }
  const seen=new Set(), groups=[];
  for(const c of eligible) {
    const group=[];
    const hits=videos.filter(v=>v.cid===c.id && recent(v)).sort((a,b)=>interest(b.title)-interest(a.title)||Date.parse(b.at)-Date.parse(a.at));
    for(const v of hits) {
      if(seen.has(v.id))continue;
      seen.add(v.id);
      group.push([new Date(now).toISOString(),"YouTube","https://www.youtube.com/channel/"+c.id,c.snippet.title,
        +c.statistics.subscriberCount===400000?"400K（丸め要確認）":String(c.statistics.subscriberCount),
        "https://www.youtube.com/watch?v="+v.id,v.at,q,excerpt(v.title)]);
      if(group.length===3)break;
    }
    if(group.length)groups.push(group);
  }
  // A pair of videos is a review hint, never evidence of two actual visits.
  for(const g of groups.sort((a,b)=>Number(b.length>1)-Number(a.length>1)))out.push(...g);
  return out;
}
export async function instagram(env,now,handles) {
  const user=env.CREATOR_IG_USER_ID,token=env.CREATOR_IG_TOKEN;
  if(!token || !/^\d+$/.test(user||""))return [];
  const api=(path,params)=>get("https://graph.facebook.com/v27.0/",path,params,{Authorization:"Bearer "+token});
  const slot=Math.floor(now/3600000);
  const tag=tags[(slot+Math.floor(slot/24))%tags.length];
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
