import assert from "node:assert/strict";
import test from "node:test";

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test('partner listing drafts stay unlisted and cannot accept reservations',async()=>{
 const slugs=['mukojima-geisha-evening','japanese-home-cooking-class','arashiyama-private-terrace-gathering','sumi-e-ink-painting'];
 for(const slug of slugs)for(const lang of ['en','ja']){
  const response=await render(`/previews/partner-listings/${slug}/?lang=${lang}`);
  assert.equal(response.status,200,slug);const html=await response.text();
  assert.match(html, /class="subpage detail-page xp xp2"/, slug);
  assert.match(html, /class="site-header solid"/, slug);
  assert.match(html, /id="overview"/, slug);
  assert.match(html, /id="booking-facts"/, slug);
  assert.match(html, /class="bk-card" id="booking"/, slug);
  assert.match(html,/noindex/);
  assert.ok(!html.includes('<form'),slug);
  assert.doesNotMatch(html, /\/api\/experience-checkout|checkout\.stripe\.com/, slug);
  assert.ok(!html.includes('\"@type\":\"Product\"'),slug);
  if (slug === "mukojima-geisha-evening") {
    assert.match(html, /100,000/);
    assert.match(html, /110,000/);
    assert.doesNotMatch(html, /65,000/);
  }
  const bookingNotice = slug === "sumi-e-ink-painting"
    ? (lang === 'ja' ? 'お問い合わせ・予約受付停止中' : 'Closed to enquiries and bookings')
    : (lang === 'ja' ? '予約受付前' : 'Not open for booking');
  assert.ok(html.includes(bookingNotice), slug);
 }
 const missing=await render('/previews/partner-listings/not-a-listing/');assert.equal(missing.status,404);
});


test('Ginza sumi-e preview shows confirmed details without supplier pricing', async () => {
  for (const lang of ['en', 'ja']) {
    const response = await render(`/previews/partner-listings/sumi-e-ink-painting/?lang=${lang}`);
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.match(html, /SPACE KONA/);
    assert.match(html, /3-12-16/);
    assert.match(html, lang === 'ja' ? /3階/ : /3rd floor/);
    assert.match(html, /80/);
    assert.match(html, lang === 'ja' ? /コースター3枚/ : /three coasters/);
    assert.match(html, lang === 'ja' ? /別途オプション/ : /not included in the standard lesson/);
    assert.match(html, /noindex/);
    assert.ok(!html.includes('11,500'));
    assert.ok(!html.includes('15,000'));
    assert.ok(!html.includes('17,500'));
    assert.ok(!html.includes('18,500'));
    assert.ok(!html.includes('23,000'));
  }
});

test('supplied artwork and confirmed terrace terms appear without opening sales', async () => {
 for (const lang of ['ja', 'en']) {
  const sumi = await (await render(`/previews/partner-listings/sumi-e-ink-painting/?lang=${lang}`)).text();
  for (const name of ['rensui-koi', 'rensui-plum']) assert.ok(sumi.includes(`/images/partner-listings/sumi-e/${name}.webp`));
  assert.match(sumi, lang === 'ja' ? /講師の蓮水さんによるお手本/ : /Examples painted by the instructor, Rensui/);
  assert.doesNotMatch(sumi, /\/images\/partner-listings\/sumi-e\/(scroll|fuji|landscape)\.webp/);
  const terrace = await (await render(`/previews/partner-listings/arashiyama-private-terrace-gathering/?lang=${lang}`)).text();
  assert.match(terrace, /50%/); assert.match(terrace, /100%/); assert.match(terrace, /14/);
  assert.match(terrace, /noindex/); assert.ok(!terrace.includes('<form'));
 }
});

test("Bamboo Sky Terrace is listed in Kyoto and accepts venue-specific enquiries", async () => {
  for (const lang of ["en", "ja", "es", "fr", "zh-tw"]) {
    const path = `/${lang}/kyoto/bamboo-sky-terrace/`;
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, /<h1>Bamboo Sky Terrace<\/h1>/);
    assert.match(html, /class="subpage detail-page xp xp2"/);
    assert.match(html, /class="xp-hero-photo"/);
    assert.match(html, /class="xp-side"/);
    assert.match(html, /class="bk-cta" href="#request-form"/);
    assert.match(html, /id="request-form"/);
    for (const photo of ["terrace", "view", "lounge", "lantern", "entry"]) {
      assert.ok(html.includes(`/images/bamboo-sky-terrace-${photo}.webp`), `${lang}: ${photo}`);
    }
    assert.match(html, /<link rel="canonical" href="https:\/\/kamehame-japan\.com\//);
    assert.ok(html.includes(`https://kamehame-japan.com${path}`));
    assert.match(html, /<form[^>]+action="\/api\/contact"/);
    assert.match(html, /class="form-context"[^>]*>.*?<b>Bamboo Sky Terrace<\/b>/s);
    assert.doesNotMatch(html, /noindex|checkout\.stripe\.com|"@type":"Product"/);
    if (lang === "ja") {
      assert.match(html, /最大50名/);
      assert.match(html, /飲食は別途お見積もり/);
    }
    const kyotoHtml = await (await render(`/${lang}/kyoto/`)).text();
    assert.ok(kyotoHtml.includes(`href="${path}"`));
  }
});

test('confirmed partner answers replace pending questions without publishing supplier prices', async () => {
 const cases = {
  'arashiyama-private-terrace-gathering': ['最低保証額なし', '利用日時・利用時間・人数'],
  'sumi-e-ink-painting': ['材料費を含む', '英語対応費を含む', '体験日の3日前', '同伴・見学不可', '別々のコースは選べません'],
 };
 for(const [slug,phrases] of Object.entries(cases)) {
  const html=await (await render(`/previews/partner-listings/${slug}/?lang=ja`)).text();
  for(const phrase of phrases) assert.ok(html.includes(phrase),`${slug}: ${phrase}`);
  assert.match(html,/noindex/);
  assert.doesNotMatch(html,/(?<![0-9])(11,500|17,500|18,500|23,000|5,000|8,000)(?![0-9])/);
 }
});

test('Sumi-e preview retains reference prices but does not accept enquiries or bookings', async () => {
  for (const lang of ['en', 'ja']) {
    // React's SSR may place a `<!-- -->` text separator inside a cell; it is invisible and not part of the content.
    const html = (await (await render('/previews/partner-listings/sumi-e-ink-painting/?lang=' + lang)).text()).replace(/<!-- -->/g, '');
    assert.match(html, /class="site-header solid"/);
    assert.match(html, /class="subpage detail-page xp xp2"/);
    assert.match(html, /class="gallery" id="photos"/);
    assert.match(html, /id="booking-facts"/);
    assert.match(html, /class="bk-card" id="booking".*?¥22,000.*?href="#pricing"/s);
    assert.match(html, lang === 'ja' ? /表示は参考価格案/ : /proposed prices are for reference only/);
    assert.match(html, lang === 'ja' ? /土日祝は18:00のみ/ : /public holidays: 18:00 only/);
    assert.match(html, lang === 'ja' ? /3日前23:59まで/ : /23:59 three days before/);
    assert.match(html, lang === 'ja' ? /前日の20:00まで/ : /20:00 the day before/);
    assert.match(html, lang === 'ja' ? /2027年1月1日以降を想定した税込価格案/ : /Proposed prices for sessions from 1 January 2027. Tax included/);
    const priceTable = html.match(/<table class="xp-pricing compact preview-pricing".*?<\/table>/s)?.[0];
    assert.ok(priceTable);
    const courses = [...priceTable.matchAll(/<tr><th scope="row">([^<]+)<\/th><td class="total">([^<]+)<\/td><td class="total">([^<]+)<\/td><\/tr>/g)]
      .map(row => row.slice(1));
    const names = lang === 'ja'
      ? ['色紙', 'コースター3枚', 'ランプシェード', '掛軸']
      : ['Shikishi art board', 'Three coasters', 'Lampshade', 'Hanging scroll'];
    assert.deepEqual(courses, [
      [names[0], '¥38,000', '¥22,000'],
      [names[1], '¥38,000', '¥22,000'],
      [names[2], '¥30,500', '¥30,500'],
      [names[3], '¥32,000', '¥32,000'],
    ]);
    assert.match(html, lang === 'ja' ? /お問い合わせ・予約受付停止中/ : /Closed to enquiries and bookings/);
    assert.match(html, /noindex/);
    assert.doesNotMatch(html, /<form\b|#request-form|id="request-form"/);
    assert.doesNotMatch(html, /\/api\/experience-checkout|checkout\.stripe\.com/);
    for (const wholesale of ['11,500', '17,500', '18,500', '23,000']) assert.ok(!html.includes(wholesale));
  }
});

test('Matsuyama pottery course: review link redirects, product page is published in five languages without naming the kiln', async () => {
  for (const lang of ['en', 'ja']) {
    const r = await render(`/previews/partner-listings/matsuyama-tobe-pottery-full-course/?lang=${lang}`);
    assert.ok([301, 302, 307, 308].includes(r.status), `${lang} redirect status ${r.status}`);
    assert.ok((r.headers.get('location') || '').includes(`/${lang}/matsuyama/matsuyama-tobe-pottery-full-course/`), `${lang} redirect target`);
  }
  for (const lang of ['en', 'ja', 'es', 'fr', 'zh-tw']) {
    const path = `/${lang}/matsuyama/matsuyama-tobe-pottery-full-course/`;
    const r = await render(path);
    assert.equal(r.status, 200, path);
    const html = await r.text();
    const text = html.replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(html, /name="robots" content="noindex/, `${lang} is published`);
    assert.ok(text.includes('¥12,500'), `${lang} price`);
    assert.ok(html.includes('/images/partner-listings/matsuyama-pottery/wheel-instruction.webp'), `${lang} hero photo`);
    assert.match(html, /class="bk-card" id="booking"/, `${lang} booking card`);
    assert.ok(html.includes('id="access"'), `${lang} access section`);
    assert.doesNotMatch(text, /玄彩|Gensai|gensaiyo|河野|玄容|Kono|Kōno|089-975|791-0243|平井町|Hirai-cho|jalan|じゃらん/i, `${lang} partner identity stays private`);
  }
  // Released 2026-11-27: the city joins the home page and the listings.
  const home = await (await render('/en/')).text();
  assert.ok(home.includes('href="/en/matsuyama/"'), 'Matsuyama is listed');
});

test('Yakushima tours, the night walk and the matcha session are published product pages; their review links redirect', async () => {
  const products = [["yakushima-jomonsugi-trekking","yakushima","¥18,000"],["yakushima-shiratani-moss-forest","yakushima","¥15,000"],["yakushima-shiratani-taikoiwa","yakushima","¥19,000"],["yakushima-shiratani-taikoiwa-old-growth","yakushima","¥20,000"],["yakushima-sea-turtle-snorkeling","yakushima","¥12,000"],["yakushima-discover-scuba-one-dive","yakushima","¥14,500"],["yakushima-discover-scuba-extended-dive","yakushima","¥19,000"],["yakushima-discover-scuba-two-dives","yakushima","¥22,000"],["tokyo-ninja-zen-night-walk","tokyo","¥23,500"],["tokyo-matcha-cultural-experience","tokyo","¥27,000"]];
  const partners = /屋久島自然案内|yakushima-nature|原崎|高田|0997-49|090-7718|080-6405|Matcha Academy|matchajaponica|Japonica|ninja-idea|シーズ|Origami Concierge/i;
  for (const [slug, city, price] of products) {
    for (const lang of ['en', 'ja']) {
      const r = await render(`/previews/partner-listings/${slug}/?lang=${lang}`);
      assert.ok([301, 302, 307, 308].includes(r.status), `${slug} ${lang} redirect ${r.status}`);
      assert.ok((r.headers.get('location') || '').includes(`/${lang}/${city}/${slug}/`), `${slug} ${lang} redirect target`);
    }
    for (const lang of ['en', 'ja', 'fr']) {
      const path = `/${lang}/${city}/${slug}/`;
      const res = await render(path);
      assert.equal(res.status, 200, path);
      const html = await res.text();
      const text = html.replace(/<[^>]+>/g, ' ');
      assert.doesNotMatch(html, /name="robots" content="noindex/, `${path} is published`);
      assert.ok(text.includes(price), `${path} price ${price}`);
      assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
      assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
      assert.ok(html.includes('id="access"'), `${path} access section`);
      assert.doesNotMatch(text, partners, `${path} partner identity stays private`);
    }
  }
  const home = await (await render('/en/')).text();
  assert.ok(home.includes('href="/en/yakushima/"'), 'Yakushima is listed');
});

test('the two kintsugi workshops are product pages in preview with the rule price and no studio identity', async () => {
  const products = [["tokyo-traditional-kintsugi-workshop","¥34,000"],["tokyo-kintsugi-style-accessory-workshop","¥14,500"],["kyoto-traditional-kintsugi-workshop","¥34,000"]];
  const studio = /つぐつぐ|Tsugu ?Tsugu|tsugutsugu|kintsugi-girl|shop-kintsugi|俣野|Matano|03-6879|03-5246|075-366|akikito|恵比寿2-21|雷門1-1|小松町572/i;
  for (const [slug, price] of products) {
    for (const lang of ['en', 'ja', 'fr']) {
      const path = `/${lang}/${slug.startsWith('kyoto-') ? 'kyoto' : 'tokyo'}/${slug}/`;
      const res = await render(path);
      assert.equal(res.status, 200, path);
      const html = await res.text();
      const text = html.replace(/<[^>]+>/g, ' ');
      assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the studio confirms`);
      assert.ok(text.includes(price), `${path} price ${price}`);
      assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
      assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
      assert.ok(html.includes('id="access"'), `${path} access section`);
      assert.doesNotMatch(text, studio, `${path} studio identity stays private`);
    }
  }
  const home = await (await render('/en/')).text();
  assert.ok(!home.includes('href="/en/tokyo/kintsugi/"'), 'kintsugi category hidden until a workshop is live');
});

test('the rakugo-and-museum date and the two Yuki konnyaku sessions are live product pages with prices and no partner identity', async () => {
  const products = [["tokyo-english-rakugo-edo-tokyo-museum","tokyo","¥16,500"],["hiroshima-yuki-konnyaku-making","hiroshima","¥54,000"],["hiroshima-yuki-salamander-konnyaku-making","hiroshima","¥56,000"]];
  const partners = /Trip in real Japan|TRJK|trjk|Kanariya|Eiraku|Koraku|Ichirin|English Rakugo Association|湯来交流体験センター|yuki-kouryu|yuki_experience|多田2563/i;
  for (const [slug, city, price] of products) {
    for (const lang of ['en', 'ja', 'fr']) {
      const path = `/${lang}/${city}/${slug}/`;
      const res = await render(path);
      assert.equal(res.status, 200, path);
      const html = await res.text();
      const text = html.replace(/<[^>]+>/g, ' ');
      assert.doesNotMatch(html, /name="robots" content="noindex/, `${path} is published`);
      assert.ok(text.includes(price), `${path} price ${price}`);
      assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
      assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
      assert.ok(html.includes('id="access"'), `${path} access section`);
      assert.doesNotMatch(text, partners, `${path} partner identity stays private`);
      if (slug.includes('konnyaku')) assert.ok(text.includes('¥20,000'), `${path} explains the interpreter fee`);
      if (slug.includes('konnyaku')) {
        const sibling = slug.includes('salamander') ? 'hiroshima-yuki-konnyaku-making' : 'hiroshima-yuki-salamander-konnyaku-making';
        const faqLink = new RegExp(`<details><summary>[^<]*</summary><p>[^<]*<a href="/${lang}/hiroshima/${sibling}/"`);
        if (slug.includes("salamander")) assert.match(html, faqLink);
        else assert.doesNotMatch(html, faqLink);
        assert.ok(!html.includes('](~/'), `${path} renders the FAQ link markup`);
      }
    }
  }
  const home = await (await render('/en/')).text();
  assert.ok(home.includes('href="/en/hiroshima/"'), 'Hiroshima is listed');
});

test('the Hakuba snowshoe walk is a product page in preview with the group price table and no operator identity', async () => {
  const operator = /lion-adventure|Lion Adventure|ライオンアドベンチャー|北城5746/i;
  for (const lang of ['en', 'ja', 'fr']) {
    const path = `/${lang}/hakuba/hakuba-winter-snowshoe-walk/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the season wording is confirmed`);
    for (const price of ['¥25,000', '¥32,500', '¥7,500', '¥5,700']) assert.ok(text.includes(price), `${path} price ${price}`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, operator, `${path} operator identity stays private`);
  }
  const home = await (await render('/en/')).text();
  assert.ok(!home.includes('href="/en/hakuba/"'), 'Hakuba is hidden until the walk is live');
});

test('the Shigaraki pottery day is a product page in preview with the provisional prices and no kiln identity', async () => {
  const kiln = /minorugama|みのる窯|Minoru|0748-82-2548|長野676|minorugama@gmail/i;
  for (const lang of ['en', 'ja', 'es']) {
    const path = `/${lang}/shiga/shigaraki-pottery-one-day-course/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the kiln confirms`);
    for (const price of ['¥37,500', '¥15,000', '¥30,000']) assert.ok(text.includes(price), `${path} price ${price}`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, kiln, `${path} kiln identity stays private`);
  }
  const home = await (await render('/en/')).text();
  assert.ok(!home.includes('href="/en/shiga/"'), 'Shiga is hidden until the pottery day is live');
});

test('the Tamade takoyaki class is a product page in preview with the provisional prices and no booking contacts', async () => {
  const contacts = /order@aiduya|aiduya\.com|06-\d{4}-\d{4}/i;
  for (const lang of ['en', 'ja', 'es']) {
    const path = `/${lang}/osaka/osaka-original-takoyaki-class/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the shop confirms`);
    for (const price of ['¥5,000', '¥20,000']) assert.ok(text.includes(price), `${path} price ${price}`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, contacts, `${path} booking contacts stay private`);
  }
});

test('the Nagai taiko session is a draft product page with two per-person plans and no troupe identity', async () => {
  const troupe = /hiryu|飛龍|wadaiko-|06-6691|長居東3|Nagaihigashi|森池|飛鳥|moriike/i;
  for (const lang of ['en', 'ja', 'es']) {
    const path = `/${lang}/osaka/osaka-nagai-taiko-session/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the troupe confirms`);
    for (const price of ['¥12,000', '¥15,000']) assert.ok(text.includes(price), `${path} price ${price}`);
    assert.doesNotMatch(text, /¥8,000|¥8,800|¥10,000|¥11,000/, `${path} wholesale prices stay internal`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /name="bk-plan" value="b"/, `${path} plan choice`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, troupe, `${path} troupe identity stays private`);
  }
  const ja = (await (await render('/ja/osaka/osaka-nagai-taiko-session/')).text()).replace(/<[^>]+>/g, ' ');
  assert.ok(!ja.includes('チケットの種類'), 'plans are called plans, not tickets');
});

test('the Sanjo blacksmith workshop is a preview product page with four per-person plans and no hall identity or wholesale prices', async () => {
  const hall = /kajidojo|鍛冶道場|Kaji Dojo|Blacksmith Dojo|0256-34-8080|元町11|955-0072|和釘の会|Wakugi no Kai/i;
  for (const lang of ['en', 'ja', 'es', 'ko']) {
    const path = `/${lang}/niigata/sanjo-blacksmith-workshop/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the hall confirms`);
    // 20% of the selling price to KAMEHAME: the hall's fee ÷ 0.8.
    for (const price of ['¥1,000', '¥2,750', '¥13,750', '¥4,125', '¥5,500']) assert.ok(text.includes(price), `${path} price ${price}`);
    assert.doesNotMatch(text, /¥770|¥2,200|¥3,300|¥7,700|¥12,100/, `${path} the hall's own fees stay internal`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    for (const plan of ['nail', 'opener', 'sharpening', 'knife']) assert.match(html, new RegExp(`name="bk-plan"[^>]*value="${plan}"`), `${path} plan ${plan}`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, hall, `${path} hall identity stays private`);
  }
  const home = await (await render('/en/')).text();
  assert.ok(!home.includes('href="/en/niigata/"'), 'Niigata is hidden until the workshop is live');
});

test('the Kyoto metal-chasing amulet session is a preview page at 20% of the selling price with no workshop identity', async () => {
  const workshop = /竹内|Takeuchi|kazaritakeuchi|KAZARINO|錺之|075-681-3245|向代町|Mukaidai/i;
  for (const lang of ['en', 'ja', 'fr', 'ko']) {
    const path = `/${lang}/kyoto/kyoto-buddha-amulet-metal-chasing/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the workshop confirms`);
    for (const price of ['¥6,250', '¥10,000']) assert.ok(text.includes(price), `${path} price ${price}`);
    for (const plan of ['amulet', 'panel']) assert.match(html, new RegExp(`name="bk-plan"[^>]*value="${plan}"`), `${path} plan ${plan}`);
    assert.doesNotMatch(text, /¥5,000|¥8,000/, `${path} the workshop's own prices stay internal`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, workshop, `${path} workshop identity stays private`);
  }
  const en = (await (await render('/en/kyoto/kyoto-buddha-amulet-metal-chasing/')).text()).replace(/<[^>]+>/g, ' ');
  assert.ok(en.includes('15:00 on the day before'), 'the 15:00 day-before deadline is stated');
});

test('the Tokushima somen factory visit is a preview page with adult and child prices and no maker identity', async () => {
  const maker = /八千代|Yachiyo|tenobemen|0883-68-8300|上蓮|779-4404/i;
  for (const lang of ['en', 'ja', 'zh-tw', 'ko']) {
    const path = `/${lang}/tokushima/tokushima-handa-somen-factory-visit/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the maker confirms`);
    for (const price of ['¥5,000', '¥2,500']) assert.ok(text.includes(price), `${path} price ${price}`);
    assert.doesNotMatch(text, /¥4,000|¥2,000/, `${path} the maker's own prices stay internal`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, maker, `${path} maker identity stays private`);
  }
  const home = await (await render('/en/')).text();
  assert.ok(!home.includes('href="/en/tokushima/"'), 'Tokushima is hidden until the visit is live');
});

test('the Hofu indigo-dyeing workshop is a preview page with two plan prices and no studio identity', async () => {
  const studio = /藍間|AIMA|aima\.tonomi|tonomi\.or\.jp|野田西村|Nishimura|富海９８８|富海988|747-1111|TONOBL/i;
  for (const lang of ['en', 'ja', 'zh-tw', 'ko']) {
    const path = `/${lang}/yamaguchi/hofu-indigo-dyeing-workshop/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the studio confirms`);
    for (const price of ['¥9,625', '¥23,375']) assert.ok(text.includes(price), `${path} price ${price}`);
    assert.doesNotMatch(text, /7,700|18,700/, `${path} the studio's own prices stay internal`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    for (const plan of ['tee', 'noren']) assert.match(html, new RegExp(`name="bk-plan"[^>]*value="${plan}"`), `${path} plan ${plan}`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, studio, `${path} studio identity stays private`);
  }
  const ja = (await (await render('/ja/yamaguchi/hofu-indigo-dyeing-workshop/')).text()).replace(/<[^>]+>/g, ' ');
  for (const term of ['7日前〜2日前', '前日', '当日・無連絡不参加']) assert.ok(ja.includes(term), `ja cancellation step ${term}`);
  const en = (await (await render('/en/yamaguchi/hofu-indigo-dyeing-workshop/')).text()).replace(/<[^>]+>/g, ' ');
  for (const term of ['7 to 2 days before', 'The day before', 'On the day, including no-shows']) assert.ok(en.includes(term), `en cancellation step ${term}`);
  assert.equal((await render('/previews/partner-listings/hofu-indigo-dyeing-workshop/?lang=ja')).status, 404, 'the interim draft is gone');
  const home = await (await render('/en/')).text();
  assert.ok(!home.includes('href="/en/yamaguchi/"'), 'Yamaguchi is hidden until the workshop is live');
});

// Thirty-four previews built from one tour and workshop operator's tariff
// (Slack, 2026-12-28). Selling price = the operator's net rate / 0.8.
const guidedBatch = [["ginza-sumo-show-ring-challenge", "tokyo", "¥5,625"], ["osaka-sumo-show-ring-challenge", "osaka", "¥10,800"], ["asakusa-chopstick-making-workshop", "tokyo", "¥1,125"], ["shinjuku-chopstick-making-workshop", "tokyo", "¥1,125"], ["ginza-chopstick-making-workshop", "tokyo", "¥1,125"], ["kyoto-chopstick-making-workshop", "kyoto", "¥1,125"], ["shibuya-chopstick-making-workshop", "tokyo", "¥1,125"], ["osaka-namba-chopstick-making-workshop", "osaka", "¥1,125"], ["asakusa-coin-ring-workshop", "tokyo", "¥3,375"], ["shinjuku-kintsugi-workshop", "tokyo", "¥3,375"], ["kyoto-kintsugi-workshop", "kyoto", "¥3,375"], ["osaka-namba-kintsugi-workshop", "osaka", "¥3,375"], ["shinjuku-calligraphy-kanji-name-workshop", "tokyo", "¥5,625"], ["tokyo-sumo-stable-morning-practice", "tokyo", "¥15,750"], ["tokyo-tea-ceremony-wagashi-making", "tokyo", "¥5,625"], ["osaka-dotonbori-walk-river-cruise", "osaka", "¥5,670"], ["osaka-castle-walking-tour-tower-admission", "osaka", "¥5,880"], ["osaka-food-tour-12-dishes", "osaka", "¥12,760"], ["osaka-highlights-hidden-gems-walk", "osaka", "¥3,720"], ["tokyo-imperial-palace-edo-castle-walk", "tokyo", "¥4,050"], ["shibuya-highlights-walking-tour", "tokyo", "¥4,050"], ["shinjuku-backstreets-walking-tour", "tokyo", "¥3,375"], ["asakusa-sensoji-walking-tour", "tokyo", "¥4,050"], ["tsukiji-market-street-food-culture-walk", "tokyo", "¥3,150"], ["tokyo-meiji-shrine-walking-tour", "tokyo", "¥3,200"], ["shinjuku-food-tour-15-dishes", "tokyo", "¥10,000"], ["kyoto-arashiyama-bamboo-tenryuji-walk", "kyoto", "¥7,425"], ["kyoto-nijo-castle-guided-tour", "kyoto", "¥7,060"], ["kyoto-gion-geisha-district-walk", "kyoto", "¥4,500"], ["tokyo-highlights-private-one-day-tour", "tokyo", "¥56,250"], ["tokyo-custom-private-guide", "tokyo", "¥11,250"], ["tokyo-sightseeing-chopstick-making-day", "tokyo", "¥112,500"], ["tokyo-mt-fuji-hakone-private-day-trip", "tokyo", "¥112,500"], ["group-chopstick-workshop-at-your-venue", "tokyo", "¥3,150"]];
test('the guided experiences batch renders as unlisted preview pages with the calculated prices and no operator identity', async () => {
  const operator = /Contents ?Like|Japan ?Guide ?Star|japanguidestar|lgsjp|Sumo Studio|Chopsticks? Studio|sumowrestlingshow|第22東ビル|TheRoom|楠本第1ビル|Dビルディング|川原ビル|三信ビル|花園町AIビル|銀座111|090-5762-0748|080-4169-1595|03-6231-7207|03-6205-6567|075-468-7052|06-6710-9077/i;
  for (const [slug, city, price] of guidedBatch) {
    for (const lang of ['en', 'ja']) {
      const path = `/${lang}/${city}/${slug}/`;
      const res = await render(path);
      assert.equal(res.status, 200, path);
      const html = await res.text();
      const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
      assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the operator confirms`);
      assert.ok(text.includes(price), `${path} shows ${price}`);
      assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
      assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
      assert.ok(html.includes('id="access"'), `${path} access section`);
      assert.doesNotMatch(text, operator, `${path} operator identity stays private`);
      assert.doesNotMatch(html, /<img[^>]+src=""/, `${path} no empty image`);
    }
  }
  const sumo = (await (await render('/ja/tokyo/ginza-sumo-show-ring-challenge/')).text()).replace(/<[^>]+>/g, ' ');
  for (const price of ['¥5,625', '¥7,875', '¥13,500', '¥4,500']) assert.ok(sumo.includes(price), `sumo show price ${price}`);
  assert.doesNotMatch(sumo, /¥5,000|¥12,000|¥7,000/, 'the tariff prices of the sumo show stay internal');
  const fuji = (await (await render('/en/tokyo/tokyo-mt-fuji-hakone-private-day-trip/')).text()).replace(/<[^>]+>/g, ' ');
  assert.ok(fuji.includes('¥112,500') && fuji.includes('¥135,000'), 'the Fuji day trip shows the group price and the vehicle starting price');
  const home = await (await render('/en/')).text();
  for (const cat of ['chopsticks', 'guided-tours', 'food-tours', 'jewellery']) assert.ok(!home.includes(`href="/en/${cat}/"`), `${cat} is hidden until an experience is live`);
});

test('the Roppongi okonomiyaki and takoyaki class is a preview page at the host\'s own public price and with no host identity', async () => {
  const host = /MUSUBI|むすび|Haiy[uū]za|俳優座|4丁目9|4-9-2|106-0032|Room 605|GetYourGuide/i;
  for (const lang of ['en', 'ja', 'ko']) {
    const path = `/${lang}/tokyo/roppongi-okonomiyaki-takoyaki-class/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the host confirms`);
    assert.ok(text.includes('¥8,951'), `${path} price matched to the host's public price`);
    assert.doesNotMatch(text, /9,000|11,250/, `${path} the host's rate and the superseded price stay off the page`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, host, `${path} host identity stays private`);
  }
  const ja = (await (await render('/ja/tokyo/roppongi-okonomiyaki-takoyaki-class/')).text()).replace(/<[^>]+>/g, ' ');
  for (const term of ['小麦', '卵', '豚肉', 'タコ', '大豆', '最大12名', '24時間前']) assert.ok(ja.includes(term), `ja ${term}`);
  assert.equal((await render('/previews/partner-listings/roppongi-okonomiyaki-takoyaki-class/?lang=ja')).status, 404, 'the photo-less draft is gone');
});

test('the Saijo e-bike day ride is a preview page with the agency-listing conditions and no organiser identity', async () => {
  const organiser = /ソラヤマ|Sorayama|ishizuchijourney|いしづちジャーニー|0897-47-6030|大町798|793-0030|hisvisitjapan|hisjapantravel|Bisteccaro|Itomachi|糸町/i;
  for (const lang of ['en', 'ja', 'ko']) {
    const path = `/${lang}/saijo/saijo-ishizuchi-ebike-satoyama-ride/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the organiser confirms`);
    assert.ok(text.includes('¥16,500'), `${path} placeholder price`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, organiser, `${path} organiser identity stays private`);
  }
  const ja = (await (await render('/ja/saijo/saijo-ishizuchi-ebike-satoyama-ride/')).text()).replace(/<[^>]+>/g, ' ');
  for (const term of ['4〜10名', '約6時間30分', '145cm', '前日15:00', '7日前〜2日前']) assert.ok(ja.includes(term), `ja ${term}`);
  const home = await (await render('/en/')).text();
  assert.ok(!home.includes('href="/en/saijo/"'), 'Saijo is hidden until the ride is live');
});

test('the Saijo balloon flight is a preview page with the organiser\'s listed conditions and no organiser identity', async () => {
  const organiser = /ソラヤマ|Sorayama|ishizuchijourney|いしづちジャーニー|Ishizuchi Journey|0897-47-6030|大町798|793-0030|jalan|じゃらん|氷見乙/i;
  for (const lang of ['en', 'ja', 'ko']) {
    const path = `/${lang}/saijo/saijo-ishizuchi-hot-air-balloon-flight/`;
    const res = await render(path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
    assert.match(html, /name="robots" content="noindex/, `${path} stays unlisted until the organiser confirms`);
    assert.ok(text.includes('¥36,000') && text.includes('¥25,000'), `${path} placeholder prices`);
    assert.match(html, /class="bk-card" id="booking"/, `${path} booking card`);
    assert.match(html, /<form[^>]+action="\/api\/contact"/, `${path} request form`);
    assert.ok(html.includes('id="access"'), `${path} access section`);
    assert.doesNotMatch(text, organiser, `${path} organiser identity stays private`);
    assert.doesNotMatch(text, /26,000|15,000/, `${path} residents' prices are not offered here`);
  }
  const ja = (await (await render('/ja/saijo/saijo-ishizuchi-hot-air-balloon-flight/')).text()).replace(/<[^>]+>/g, ' ');
  for (const term of ['2〜6名', '約2時間30分', '約30分', '300m', '西条西部公園', '6〜12歳', '13歳以上', '7日前〜前日', '30%', '相乗り']) assert.ok(ja.includes(term), `ja ${term}`);
  const home = await (await render('/en/')).text();
  assert.ok(!home.includes('href="/en/saijo/"') && !home.includes('/en/experiences/sky/'), 'Saijo and the sky category stay hidden until a page is live');
});
