import {sendPortalMail,type PortalMailEnv} from "./mail";
import type { SqlDb } from "../referral/db";
import { principalFromRequest, opsRole, sha256Hex } from "./auth";

const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex"}});
async function office(db:SqlDb, command:Record<string,unknown>){
 const key=(crypto.randomUUID()+crypto.randomUUID()).replace(/-/g,"");
 await db.run("CREATE TABLE IF NOT EXISTS creator_bridge_tickets(hash TEXT PRIMARY KEY,command TEXT NOT NULL,expires INTEGER NOT NULL)");
 await db.batch([
  {sql:"DELETE FROM creator_bridge_tickets WHERE expires<unixepoch()"},
  {sql:"INSERT INTO creator_bridge_tickets VALUES(?,?,unixepoch()+45)",params:[await sha256Hex(key),JSON.stringify(command)]}
 ]);
 const response=await fetch("https://creators.kamehame-japan.com/api/office",{method:"POST",headers:{"x-kh-ticket":key},redirect:"manual",signal:AbortSignal.timeout(16000)});
 if(!response.headers.get("content-type")?.includes("application/json")||response.status===403)throw Error("creator service unavailable");
 return reply(await response.json(),response.status);
}
export async function creatorOffice(db:SqlDb,r:Request,env:PortalMailEnv={}){
 try{
 if(r.method!=="POST")return reply({},405);
 const key=r.headers.get("x-kh-redeem");
 if(key && /^[a-f0-9]{64}$/.test(key)){
  const row=await db.first<{command:string}>("DELETE FROM creator_bridge_tickets WHERE hash=? AND expires>=unixepoch() RETURNING command",[await sha256Hex(key)]);
  return row?reply(JSON.parse(row.command)):reply({},403);
 }
 if(r.headers.get("origin")!==new URL(r.url).origin||r.headers.get("x-kh-portal")!=="1")return reply({},403);
 const p=await principalFromRequest(db,r,"ops");
 if(!p||p.demo||!opsRole(p,"ops_admin"))return reply({},403);
 const body=await r.json() as Record<string,unknown>;
 if(!body||typeof body.action!=="string"||!["list","detail","review","post","inquiries","inquiryUpdate","hostAccounts","hostIssue","hostResend","hostToggle","hostProfile"].includes(body.action)||JSON.stringify(body).length>4000)return reply({},400);
 const res=await office(db,{...body,actor:"ops:"+p.userId});
 if(!res.ok||(body.action!=="hostIssue"&&body.action!=="hostResend"))return res;
 const account=await res.json() as {id:number,email:string,facility:string};
 const mail=await sendPortalMail(env,{to:account.email,subject:"【KAMEHAME JAPAN】施設管理画面へのご招待",text:[account.facility+" ご担当者様","","KAMEHAME JAPANの施設管理画面をご利用いただけます。","https://creators.kamehame-japan.com/host/","","このメールを受け取ったアドレスでGoogleログイン、または「初回登録」からパスワードの設定とメール確認をお願いします。","すでに同じアドレスでご登録の場合は、そのアカウントでログインできます。","施設情報の登録後、クリエイター向けの募集案件を作成できます。","","お心当たりがない場合やご不明な点は hello@kamehame-japan.com までお知らせください。","KAMEHAME JAPAN｜株式会社プロセント"].join("\n")});
 return reply({id:account.id,mail});
 }catch{return reply({},502)}
}
export async function notifyCreators(db:SqlDb,url:string){
 if(!url.startsWith("https://hooks.slack.com/services/"))return;
 const job=await office(db,{action:"claim",actor:"scheduler"});
 if(!job.ok)throw Error("claim");
 const {count,lease}=await job.json() as {count:number;lease:string};
 if(!count)return;
 const sent=await fetch(url,{method:"POST",redirect:"manual",headers:{"content-type":"application/json"},body:JSON.stringify({text:"クリエイターの新規登録が"+count+"件ありました。\n<https://www.kamehame-japan.com/ops/creators/|クリエイター管理を開く>",unfurl_links:false,unfurl_media:false}),signal:AbortSignal.timeout(7000)});
 if(!sent.ok||(await sent.text()).trim()!=="ok")throw Error("delivery");
 if(!(await office(db,{action:"ack",actor:"scheduler",lease})).ok)throw Error("ack");
}
/** Only verified creator applications generate these events. Never send internal review notes. */
export async function deliverCreatorMail(db:SqlDb,env:PortalMailEnv) {
 if(env.KH_ENV==="staging"||!env.RESEND_API_KEY)return;
 const job=await office(db,{action:"mailClaim",actor:"scheduler"});
 if(!job.ok)throw Error("creator mail claim");
 const {lease,items}=await job.json() as {lease:string;items:Array<{id:number;to:string;subject:string;text:string}>};
 for(const {id,to,subject,text} of items){
   const outcome=await sendPortalMail(env,{to,subject,text,idempotencyKey:"kh-creator-review-v1-"+id});
   if(outcome==="sent"){
     const ack=await office(db,{action:"mailAck",actor:"scheduler",lease,id});
     if(!ack.ok)throw Error("creator mail acknowledgment");
   }else console.error("creator review delivery",id,outcome);
 }
}
