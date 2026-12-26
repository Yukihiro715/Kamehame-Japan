// Only compare private data locally. No network, no automatic send decision.
const norm = s => String(s ?? "").normalize("NFKC").trim().toLowerCase();
const email = s => norm(s).replace(/^([^+@]+)\+[^@]+@(gmail\.com|googlemail\.com)$/, "$1@$2")
  .replace(/^([^@]+)@(gmail\.com|googlemail\.com)$/, (_, local) => local.replaceAll(".", "") + "@gmail.com");
const nameKey = s => norm(s).replace(/[\s._\-@]+/gu, "");
export function socials(value) {
  const keys = new Set();
  for (const m of String(value ?? "").matchAll(/(?:^|[\s,、|（(])(?:https?:\/\/)?(?:(?:www|m)\.)?(instagram\.com|youtube\.com|tiktok\.com|twitter\.com|x\.com)\/([^\s?#,）)|、]+)/gi)) {
    const host = m[1].toLowerCase().replace("twitter.com","x.com");
    const [first, second] = m[2].split("/");
    if (!first || /^(reels?|p|stories|shorts|watch|explore|share|live|tags)$/i.test(first)) continue;
    if (host === "youtube.com" && first === "channel") {
      if (second && /^UC[\w-]{22}$/.test(second)) keys.add(host + "/" + second);
      continue;
    }
    const key = host === "youtube.com" && /^(user|c)$/.test(first) ? second : first;
    if (key && (host !== "youtube.com" || key.startsWith("@") || second)) {
      try { keys.add(host + "/" + norm(decodeURIComponent(key)).replace(/^@/,"")); } catch { /* ignore malformed URL */ }
    }
  }
  return keys;
}
function tokens(person) {
  const out = new Set([...socials(person.profile), ...socials(person.alt)]);
  if (person.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm(person.email))) out.add("mail:" + email(person.email));
  if (nameKey(person.name)) out.add("name:" + nameKey(person.name));
  return out;
}
function index(people) {
  const map = new Map();
  for (const person of people) for (const key of tokens(person)) {
    if (!map.has(key)) map.set(key,new Set());
    map.get(key).add(person);
  }
  return map;
}
function matches(person,lookup,skipSelf=false) {
  const hits = new Set();
  const reasons = new Set();
  for (const key of tokens(person)) for (const other of lookup.get(key) || []) {
    if (skipSelf && person === other) continue;
    hits.add(other);
    reasons.add(key.startsWith("mail:") ? "メール" : key.startsWith("name:") ? "名称" : "SNS");
  }
  return { hits, reasons:[...reasons].join("・") };
}
export function reconcile(candidates,registry,history,stamp) {
  if (!registry.length || !history.length || !candidates.length) throw Error("Incomplete inputs");
  const reg=index(registry), sent=index(history), pool=index(candidates);
  return candidates.map(p=>{
    const a=matches(p,reg), b=matches(p,sent), c=matches(p,pool,true);
    const valid = socials(p.profile).size === 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm(p.email));
    const certain = a.hits.size === 1 && a.reasons.includes("SNS");
    const registered = certain ? "登録済" : a.hits.size || !valid ? "要確認" : "一致なし";
    const contacted = p.sent || b.hits.size ? "再送禁止" : c.hits.size || !valid || p.lock ? "要確認" : "一致なし";
    const evidence = [a.reasons && "登録："+a.reasons,b.reasons && "送信："+b.reasons,
      c.reasons && "重複："+c.reasons,!valid && "URL・メール要確認",p.lock && "送信状況要確認"].filter(Boolean).join(" / ");
    return [stamp, registered, contacted, p.tab, p.profile, p.email, p.alt, p.name, evidence || "手動最終確認必須"];
  });
}
export function parseTabs(tabs) {
  const inputs=[];
  for (const tab of ["残り590","追加開拓1225","照合410"]) {
    const rows=tabs[tab], ref=tab==="照合410";
    if (!rows?.[1] || rows[0][ref?1:4]!=="プロフィール" || rows[0][ref?5:15]!=="Gmail送信記録") throw Error("Sheet format");
    for (const row of rows.slice(1)) {
      if (!row.some(Boolean)) continue;
      const [name,profile,alt="",email="",state="",link=""] = ref ? row : [row[2],row[4],row[11],row[9],row[1],row[15]];
      if (!name && !profile && !email) throw Error("Unidentified record");
      inputs.push({name:name||"",profile:profile||"",alt,email,tab,state,sent:Boolean(link)||/送信済|不達|停止|拒否|登録済/.test(state),lock:/送信中|結果不明/.test(state)});
    }
  }
  if(tabs["送信履歴"]?.[0]?.[0]!=="GmailメッセージID") throw Error("Mail history missing");
  const history = tabs["送信履歴"].slice(1).filter(r=>r.some(Boolean)).map(r=>{
    if(!r[0] || !r[3]) throw Error("Mail history incomplete");
    return {email:r[3],profile:r[4]};
  });
  return {inputs,history:history.concat(inputs.filter(p=>p.sent).map(p=>({...p})))};
}
