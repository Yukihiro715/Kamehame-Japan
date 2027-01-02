import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import ts from "typescript";
import sharp from "sharp";

// Read literal cover fields without running the client or importing translated copy.
const photos = new Map();
for (const file of ["lib/catalog.ts","lib/articles.ts","lib/jan01-guides.ts","lib/dec31-guides.ts","lib/dec30-guides.ts","lib/dec29-guides.ts","lib/dec28-guides.ts","lib/dec27-guides.ts","lib/dec26-guides.ts","lib/dec25-guides.ts","lib/winter-guides.ts","lib/bus-guides.ts","lib/idol-earthquake-guides.ts","lib/tea-luggage-guides.ts","lib/island-airport-guides.ts","lib/golf-articles.ts","lib/jan02-guides.ts","lib/dec24-guides.ts","lib/family-balance-guides.ts"]) {
  const tree = ts.createSourceFile(file,readFileSync(file,"utf8"),ts.ScriptTarget.Latest);
  function visit(node) {
    if (ts.isObjectLiteralExpression(node)) {
      const item = {};
      for (const p of node.properties) {
        if (ts.isPropertyAssignment(p) && ts.isStringLiteralLike(p.initializer)) {
          item[p.name.text] = p.initializer.text;
        }
      }
      if (item.img && item.slug && (item.city || item.date)) {
        const key = item.date ? "journal/"+item.slug : "experience/"+item.slug;
        photos.set(key,item.img);
      }
    }
    ts.forEachChild(node,visit);
  }
  visit(tree);
}

// Use the original photograph for covers that already include a legacy title.
photos.set("journal/choosing-kendo-experience-japan","/images/kendo-match.jpg");
photos.set("experience/bamboo-sky-terrace","/images/bamboo-sky-terrace-terrace.webp");
// One card serves every language, so these two use the English edition of their drawn cover.
photos.set("journal/missed-nozomi-shinkansen-tokyo","/images/journal/nozomi-en0.svg");
photos.set("journal/welcome-suica-remaining-balance","/images/journal/suica-en0.svg");
const sitemap = readFileSync("public/sitemap.xml","utf8");
const cards = {};
const brand = readFileSync("scripts/share-brand.svg");
const shade = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="s" cx="0.09" cy="1" r=".62">
    <stop stop-color="#090f18" stop-opacity=".79"/><stop offset="1" stop-color="#090f18" stop-opacity="0"/>
  </radialGradient></defs><rect width="1200" height="630" fill="url(#s)"/></svg>`);
mkdirSync("public/og/share",{recursive:true});

async function render(key, panels) {
  const layers = [];
  for (const [file,left=0,top=0,width=1200,height=630,position="centre"] of panels) {
    const input = await sharp("public/images/"+file).rotate().resize(width,height,{position}).png({compressionLevel:1}).toBuffer();
    layers.push({input,left,top});
  }
  layers.push({input:shade,left:0,top:0},{input:brand,left:43,top:506});
  const jpg = await sharp({create:{width:1200,height:630,channels:3,background:"#fffdf8"}})
    .composite(layers).jpeg({quality:87,progressive:true}).toBuffer();
  writeCard(key, jpg);
}

function writeCard(key, jpg) {
  const version = createHash("sha256").update(jpg).digest("hex").slice(0,12);
  const path = "/og/share/"+key.replace("/","-")+"-"+version+".jpg";
  writeFileSync("public"+path,jpg);
  cards[key]=path;
}

// The homepage artwork includes a centered logo for square link previews.
writeCard("home", readFileSync("scripts/share-home.jpg"));
await render("journal",[
  ["city-tokyo.jpg",0,0,704,630],
  ["ajl-shamisen-partner.jpg",708,0,492,313],
  ["partner-listings/matsuyama-pottery/wheel-instruction.webp",708,317,492,313],
]);
await render("golf-tours",[["golf-gallery-01-fuji-aerial.webp",0,0,1200,630,"north"]]);
await render("golf-bus",[["golf-bus/hero-wide.webp",0,0,1200,630,"centre"]]);
const rendered = new Map();
for (const [key,path] of photos) {
  const slug = key.split("/")[1];
  if (!sitemap.includes("/"+slug+"/</loc>") || !path.startsWith("/images/")) continue;
  if (!existsSync("public"+path)) {console.warn("No cover for",key);continue}
  if (rendered.has(path)) {cards[key]=rendered.get(path);continue}
  const position = /fuji|rakugo-performer-blue|geiko-maiko-fan|geiko-dance|geiko-photo-together|kendotour-line|kanji-hero|tate-swords|yotsuya-drink|setagaya-tea-host|shamisen-partner|tea-kyoto-private|tea-kyoto-flower/.test(path) ? "north" : "centre";
  await render(key,[[path.slice("/images/".length),0,0,1200,630,position]]);
  rendered.set(path,cards[key]);
}
writeFileSync("lib/share-cards.generated.json",JSON.stringify(cards,null,2)+"\n");
console.log("Generated social cards for",Object.keys(cards).length,"keys");
