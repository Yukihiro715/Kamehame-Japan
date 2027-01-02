import {readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const host='kamehame-japan.com', origin='https://'+host;
const key='1f300c0177d009c85c747f267c024edb';
const snapshot=join(process.env.RUNNER_TEMP || tmpdir(),'before-indexnow.xml');
function pages(xml) {
  if (!xml.includes('</urlset>')) throw Error('Invalid sitemap');
  const rows=new Map();
  for (const [row] of xml.matchAll(/<url>[\s\S]*?<\/url>/g)) {
    const url=row.match(/<loc>([^<]+)<\/loc>/)?.[1]?.replaceAll('&amp;', '&');
    if (!url?.startsWith(origin+'/') || new URL(url).origin!==origin) throw Error('Invalid location');
    rows.set(url,row.trim());
  }
  if(!rows.size) throw Error('Empty sitemap');
  return rows;
}
async function get(path) {
  const r=await fetch(origin+path,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok) throw Error(path+' HTTP '+r.status);
  return (await r.text()).trim();
}
const xml=await get('/sitemap.xml');
const live=pages(xml);
if(process.argv[2]==='capture'){
  writeFileSync(snapshot,xml);
} else {
  const old=pages(readFileSync(snapshot,'utf8'));
  if(xml!==readFileSync('public/sitemap.xml','utf8').trim()) throw Error('Deployment sitemap not yet live');
  if(await get('/'+key+'.txt')!==key) throw Error('Key file mismatch');
  const urlList=[...new Set([...live.keys(),...old.keys()])].filter(u=>old.get(u)!==live.get(u));
  console.log('IndexNow changed URLs:',urlList.length);
  if(urlList.length){
    const r=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({host,key,urlList}),signal:AbortSignal.timeout(20000)});
    console.log('IndexNow HTTP',r.status);
    if(![200,202].includes(r.status)) throw Error('IndexNow submission failed');
  }
}
