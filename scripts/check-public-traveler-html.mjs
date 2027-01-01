// An ordinary GET, without JavaScript or crawler-specific headers.
// Report the current production baseline independently from the candidate build.
const paths = ["/en/journal/welcome-suica-remaining-balance/", "/en/journal/japan-atm-foreign-card-withdrawal-limits/", "/en/journal/your-name-in-japanese-kanji-tokyo/", "/ko/rakugo/", "/ja/kyoto-private-tea/", "/en/tokyo/mt-fuji-golf-day/", "/es/ramen-making-classes/", "/fr/kendo-experiences/", "/zh-tw/tokyo/nerima-herbal-bath-private-spa/"];
for (const path of paths) {
  try {
    const response = await fetch("https://kamehame-japan.com" + path, {redirect:"manual",signal:AbortSignal.timeout(15000)});
    const raw = await response.text();
    const html = raw.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
    const body = html.split(/<body\b[^>]*>/i).pop();
    const title = html.match(/<title\b[^>]*>(.*?)<\/title>/i)?.[1];
    const h1 = body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]*>/g,"");
    const links = [...body.matchAll(/<a\b[^>]*href=/gi)].length;
    const copy = body.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
    console.log(JSON.stringify({path,status:response.status,bytes:raw.length,heading:h1?.slice(0,90),title,links,text:copy.length,hidden:body.includes('hidden id="S:'),paragraphs:[...body.matchAll(/<p\b/gi)].length}));
  } catch (e) { console.warn(path, e.message); }
}
