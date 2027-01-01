// Isolated components. No real availability, booking or analytics requests.
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { build } from "esbuild";
import { chromium, webkit } from "playwright";

const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: "jsx",
    contents: `
      import { Choices, TeaExamples, localTea, publicChoices } from "./components/site/experience-choices";
      import { BookingFacts } from "./components/site/experience-facts";
      import { teaOptions, geiko, privateRoom } from "./lib/kyoto-tea";
      import { experienceFacts } from "./lib/experience-seo";
      import { kyotoFacts } from "./lib/kyoto-planning";
      import {VenueRequest} from "./components/site/venue-request";
      import { createRoot } from "react-dom/client";
      import { BookingProvider } from "./components/site/booking-context";
      import { GolfOptions } from "./components/site/golf-options";
      import { GolfRequestForm } from "./components/site/golf-request-form";
      import { activityFacts, plannedActivity } from "./lib/activity-planning";
      import { experienceBySlug, catalogFor } from "./lib/catalog";
      import { CancellationTable } from "./components/site/cancellation-table";
      import { GEIKO_CANCELLATION_COPY } from "./lib/geiko-cancellation";
      import { t } from "./lib/i18n";
      import { bookingSchedule } from "./lib/booking-schedule";
      import golfStyles from "./components/site/golf-page.module.css";
      import { Gallery } from "./components/site/gallery";
      import { GolfGallery } from "./components/site/golf-gallery";
      import { HeroCarousel } from "./components/site/hero-carousel";
      import { SiteNavigation } from "./components/site/site-navigation";
      import { Brand } from "./components/site/brand";
      import { LanguageSwitcher } from "./components/site/language-switcher";
      import { Enquiry } from "./components/site/bus-tours";
      import { busCopy } from "./lib/golfpaq-copy";
      import { ReviewPhotoGallery } from "./components/site/review-photo-gallery";
      import styles from "./components/site/golf-guest-review.module.css";
      const lang = document.documentElement.lang;
      const tour = { id: "test", course: "Example", date: "2030-01-23", seats: 3,
        perPersonYen: 33700, departure: { area: "Shinjuku" } };
      const photos = Array.from({ length: 15 }, (_, i) => ({ img: "/photo-" + i, alt: "Image " + i }));
      const root = createRoot(document.getElementById("root"));
      if (location.pathname === "/activity-planning") {
        const guide = location.search.slice(1);
        const items = catalogFor(lang).experiences.filter(e => plannedActivity(e) === guide).slice(0,2);
        const x = items[0], facts = activityFacts(x,lang,experienceFacts(x,lang),"detail");
        root.render(<main className="subpage detail-page xp xp2 tea-guide">
          <div className="tea-body">
            {guide !== "golf" && <Choices items={items} lang={lang} guide={guide}/>}
            <div className="xp-main"><BookingFacts lang={lang} facts={facts}/></div>
          </div>
        </main>);
      } else if (location.pathname === "/kyoto-planning") {
        const local = publicChoices(lang, []), en = publicChoices("en", []);
        const items = teaOptions.map(slug => localTea(local.find(e => e.slug === slug) ?? en.find(e => e.slug === slug), lang));
        const x = local.find(e => e.slug === (location.search === "?dinner" ? geiko : privateRoom));
        const facts = kyotoFacts(x, lang, experienceFacts(x, lang), "detail");
        root.render(<main className="subpage detail-page xp xp2 tea-guide">
          <div className="tea-body">
            <TeaExamples items={items} lang={lang} />
            <Choices items={items} lang={lang} />
            <div className="xp-main"><BookingFacts lang={lang} facts={facts}/></div>
          </div>
        </main>);
      } else if(location.pathname === "/venue"){
        const terms={version:1,deadline:"manual",slots:[],closures:[],fees:[],rates:[{name:"Adult",kind:"fixed",unit:"person",amount:"5000",ageMin:"13"},{name:"Child",kind:"free",ageMax:"12",unit:"person"}],extras:[{name:"Bus",kind:"fixed",amount:"500",unit:"group",required:"yes"},{name:"Tea",kind:"fixed",amount:"300",unit:"person",required:"no"}]}
        root.render(<form className="enquiry-form"><VenueRequest terms={terms} lang={lang} min={1} max={6}/></form>)
      }else if (location.pathname === "/golf") {
        const exp = experienceBySlug("mt-fuji-golf-day", lang);
        const { variants, variantCopy, slug, title, defaultVariant } = exp;
        const parties = [1,2,3,4,5,6];
        const booking = { slug, title, variants, defaultVariant, ...bookingSchedule(exp),
          minGuests: 1, defaultGuests: 2, maxGuests: 6, listedMax: 6, coursePreference: true };
        root.render(<main className={golfStyles.page}>
          <BookingProvider experience={booking} lang={lang}>
            <GolfOptions variants={variants} lang={lang} copy={variantCopy.options} parties={parties} ctaLabel="Continue" />
            <div id="request-form">
              <GolfRequestForm lang={lang} experience={exp} variants={variants} copy={variantCopy} parties={parties} addOns={[]} />
            </div>
          </BookingProvider>
        </main>);
      } else if (location.pathname === "/geiko-policy") {
        const exp = experienceBySlug("evening-with-geiko", lang);
        const C = GEIKO_CANCELLATION_COPY[lang];
        const D = t(lang).detail;
        root.render(<main className="xp xp2">
          <section className="xp-section xp-request">
            <h3 className="xp-cancel-h">{D.cancellationH}</h3>
            <CancellationTable exp={exp} text={exp.cancellation} lang={lang} />
            <div className="faq-list"><details><summary>{exp.faq[1].q}</summary><p>{C.booking}</p></details></div>
            <ol className="xp-flow"><li><span>3</span><div><b>{C.title}</b><p>{C.flow}</p></div></li></ol>
          </section>
        </main>);
      } else if (location.pathname === "/detail") root.render(<>
        <LanguageSwitcher lang={lang} />
        <HeroCarousel lang={lang} photos={photos} />
        <Gallery lang={lang} photos={photos} />
        <GolfGallery lang={lang} photos={photos} />
        <div className="mobile-menu" style={{height:"100dvh"}}><Brand lang={lang} /><SiteNavigation lang={lang} /></div>
        <footer className="site-footer-block"><Brand lang={lang} /><SiteNavigation lang={lang} footer /></footer>
      </>);
      else root.render(<>
        <Enquiry lang={lang} C={busCopy(lang)} tour={tour} initialPeople={1} onBack={() => {}} />
        <article className={styles.story}>
          <blockquote><p>Photo test</p></blockquote>
          <ReviewPhotoGallery lang={lang} label="Test" photos={["/1.webp","/2.webp"]} alts={["A","B"]} />
        </article>
      </>);
    `,
  },
  jsx: "automatic",
  bundle: true,
  write: false,
  outdir: "test-results/booking",
  loader: { ".module.css": "local-css" },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{
    name: "isolated-booking",
    setup(builder) {
      builder.onResolve({ filter: /^(next\/link|@\/lib\/(analytics|attribution-client))$/ },
        args => ({ path: args.path, namespace: "mock" }));
      builder.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
        contents: "export default 'a'; export const collectAttribution = async () => ({}), track = () => {}, GOLF_TRAVEL_COPY = {}, golfReturnHref = () => '', readGolfTravelQuery = () => ({});",
      }));
    },
  }],
});
const globalCSS = (await readFile("app/globals.css", "utf8")).replace(/^@import.*$/gm, "");
const asset = ext => bundle.outputFiles.find(file => file.path.endsWith(ext)).text;
await mkdir("test-results/booking", { recursive: true });

async function check(browser, width, lang) {
  const mobile = width < 700;
  const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: mobile, isMobile: mobile });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(6000);
  let sent;
  await page.route("**/*", route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path === "/venue" || path === "/" || path === "/detail" || path === "/ko/detail" || path === "/golf") return route.fulfill({ contentType: "text/html", body:
      `<!doctype html><html lang="${lang}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:16px}#root{max-width:960px;margin:auto}</style><div id="root"></div></html>` });
    if (path === "/api/contact") {
      sent = request.postDataJSON();
      return route.fulfill({ json: { ok: false }, status: 503 });
    }
    if (path === "/api/golfpaq/enquiry") {
      sent = request.postDataJSON();
      return route.fulfill({ json: { ok: true, reference: "mock" } });
    }
    if (path === "/1.webp" || path.startsWith("/photo-")) return route.fulfill({ contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="250"><rect width="200" height="250" fill="green"/></svg>' });
    return route.fulfill({ status: 404 });
  });
  try {
    await page.goto("https://booking.invalid/venue");
    await page.addStyleTag({content:globalCSS+asset(".css")})
    await page.addScriptTag({content:asset(".js")})
    const quantities=page.locator('input[type=number]')
    await quantities.nth(0).fill("2")
    await quantities.nth(1).fill("1")
    const options=page.locator('input[type=checkbox]')
    assert.ok(await options.first().isDisabled())
    if(mobile) await options.last().tap()
    else await options.last().click()
    assert.ok((await page.locator(".form-estimate").innerText()).includes("11,400"))
    const selection=JSON.parse(await page.locator("input[name=selection]").inputValue())
    assert.deepEqual(selection,{counts:[2,1],extra:[1,1],time:""})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert.deepEqual(errors,[])
    await page.goto("https://booking.invalid/");
    await page.addStyleTag({ content: globalCSS + asset(".css") });
    await page.addScriptTag({ content: asset(".js") });
    const email = page.locator("input[type=email]");
    await page.locator("input[name=name]").fill("Test Guest");
    await email.fill("sample＠gmail。com");
    assert.equal(await email.inputValue(), "sample@gmail.com");
    await email.fill("sample@");
    const option = page.getByRole("button", { name: "sample@gmail.com", exact: true });
    await option.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `test-results/booking/${browser.browserType().name()}-${width}-options.png`, fullPage: true });
    if (mobile) await option.tap();
    else await option.click();
    assert.equal(await email.inputValue(), "sample@gmail.com");
    await email.fill("sample@");
    await email.press("ArrowDown");
    await email.press("Enter");
    assert.equal(await email.inputValue(), "sample@gmail.com");

    const tel = page.locator("input[type=tel]");
    const phone = page.locator("input[name=phone]");
    await page.locator(".wa-field select").selectOption("JP");
    assert.equal(await phone.inputValue(), "");
    await tel.fill("+14155550123");
    assert.equal(await phone.inputValue(), "+14155550123");
    await tel.fill("09012345678");
    assert.equal(await phone.inputValue(), "+819012345678");
    await page.locator("article").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const images = document.querySelectorAll("article button img[loading=lazy]");
      const visible = Array.from(images).filter(img => img.getClientRects().length);
      return visible.length === 1 && visible[0].naturalWidth > 0;
    });
    await page.locator("article button:visible").click();
    await page.locator("dialog[open] header button").click();
    await page.locator("dialog[open]").waitFor({ state: "hidden" });
    await page.locator("article button:visible").click();
    await page.locator("dialog[open]").waitFor();
    await page.goBack();
    await page.locator("dialog[open]").waitFor({ state: "hidden" });
    assert.equal(await email.inputValue(), "sample@gmail.com");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: `test-results/booking/${browser.browserType().name()}-${width}-form.png`, fullPage: true });
    const outside = await page.locator(".gb-form").evaluate(form => {
      const box = form.getBoundingClientRect();
      return [...form.querySelectorAll("input, select, textarea, button")].filter(el => {
        if (el.closest('[aria-hidden="true"]')) return false;
        const rect = el.getBoundingClientRect();
        return rect.width && (rect.left < box.left || rect.right > box.right);
      }).map(el => el.name || el.className);
    });
    assert.deepEqual(outside, []);
    await page.locator("[name=consent]").check();
    await page.locator("button[type=submit]").click();
    await page.locator(".gb-done").waitFor();
    assert.equal(sent.phone, "+819012345678");
    assert.equal(sent.email, "sample@gmail.com");
    await page.goto("https://booking.invalid/detail");
    await page.addStyleTag({ content: globalCSS + asset(".css") });
    await page.addScriptTag({ content: asset(".js") });
    const press = locator => mobile ? locator.tap() : locator.click();
    const sheet = page.locator(".photo-sheet:visible");
    const image = page.locator(".lightbox img");
    const capture = (locator, name) => locator.screenshot({ path: `test-results/booking/${browser.browserType().name()}-${width}-${name}.png` });
    for (const button of [".photo-count", ".gg-all"]) {
      await press(page.locator(button));
      await sheet.waitFor();
      if (button === ".photo-count") await capture(sheet, "grid");
      await press(sheet.locator(".photo-sheet-grid button").first());
      await press(page.locator(".lightbox-nav.next"));
      assert.equal(await image.getAttribute("alt"), "Image 1");
      await page.goBack();
      await sheet.waitFor();
      await page.goBack();
      await page.locator(".photo-sheet").waitFor({ state: "hidden" });
      assert.ok(page.url().endsWith("/detail"));
      await page.goForward();
      await sheet.waitFor();
      await page.goForward();
      assert.equal(await image.getAttribute("alt"), "Image 1");
      await press(page.locator(".lightbox-close"));
      await press(sheet.locator("header button"));
      await page.locator(".photo-sheet").waitFor({ state: "hidden" });
    }
    await press(page.locator(".gallery-item button").first());
    await image.waitFor();
    await page.keyboard.press("Escape");
    await image.waitFor({ state: "hidden" });
    await press(page.locator(".language-button"));
    const koOption = page.getByRole("option", {name: "한국어"});
    assert.ok(await koOption.isVisible());
    assert.equal(await koOption.getAttribute("aria-selected"), String(lang === "ko"));
    await page.keyboard.press("Escape");
    await page.locator(".lang-menu").waitFor({state:"hidden"});
    for (const selector of [".mobile-menu", "footer"]) {
      const menu = page.locator(selector);
      await capture(menu, selector === "footer" ? "footer" : "menu");
      assert.ok(await menu.evaluate(el => el.scrollWidth <= el.clientWidth));
      assert.equal(await menu.locator("nav a").first().getAttribute("href"), `/${lang}/experiences/`);
      await press(menu.locator("summary"));
      await menu.locator("details a").first().waitFor();
      await menu.locator("a[href='/partners/']").scrollIntoViewIfNeeded();
      assert.ok(await menu.evaluate(el => el.scrollWidth <= el.clientWidth));
    }
    await page.goBack();
    assert.equal(page.url(), "https://booking.invalid/");
    await page.goto("https://booking.invalid/golf");
    await page.addStyleTag({ content: globalCSS + asset(".css") });
    await page.addScriptTag({ content: asset(".js") });
    const card = page.locator("#golf-options");
    await press(card.locator("#golf-day"));
    await press(card.locator('button[aria-label="Next month"]'));
    await press(card.locator(".dp-day:enabled").first());
    const day = await card.locator("#golf-day").inputValue();
    assert.ok(day);
    await press(card.locator('label:has(input[name=golfers][value="3"])'));
    await press(card.locator('label:has(input[name=area][value=tokyo])'));
    assert.ok(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await capture(card, "golf-options");
    await press(card.locator(".bk-cta"));
    const form = page.locator(".golf-form");
    assert.equal(await form.locator("#enq-date").inputValue(), day);
    assert.ok(await form.locator('input[name=form-area][value=tokyo]').isChecked());
    await form.locator("select[name=level]").selectOption({ index: 1 });
    const submitGolf = form.locator('button[type="submit"]');
    const playerName = form.locator("input[name=name]");
    const golfEmail = form.locator("input[type=email]");
    sent = undefined;
    await playerName.fill("   ");
    await golfEmail.fill("sample@example");
    await press(submitGolf);
    assert.equal(await form.getAttribute("data-show-invalid"), "true");
    assert.equal(await playerName.evaluate(el => el.validity.patternMismatch), true);
    assert.equal(await golfEmail.evaluate(el => el.validity.patternMismatch), true);
    assert.equal(sent, undefined);
    await playerName.fill("Example Player");
    await press(submitGolf);
    assert.equal(sent, undefined);
    assert.equal(await playerName.inputValue(), "Example Player");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await form.locator("input[type=email]").fill("example@example.com");
    await press(form.locator('button[type="submit"]'));
    await form.locator(".form-error").waitFor();
    assert.equal(sent.party, "3");
    assert.equal(sent.area_id, "tokyo");
    assert.ok(sent.dates.startsWith(day));
    if (lang === "en" && width === 390) {
      await page.goto("https://booking.invalid/detail");
      await page.addStyleTag({ content: globalCSS + asset(".css") });
      await page.addScriptTag({ content: asset(".js") });
      await press(page.locator(".language-button"));
      await press(page.getByRole("option", {name:"한국어"}));
      await page.waitForURL("https://booking.invalid/ko/detail");
    }
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name(), width, lang, "passed");
  } finally {
    if (errors.length) console.error(errors);
    await page.close();
  }
}
const supplierBundle = await build({
  stdin: { resolveDir: process.cwd(), loader: "jsx", contents: `
    import { createRoot } from "react-dom/client";
    import { ConsultationForm } from "./components/suppliers/consultation-form";
    const brochure = location.pathname === "/brochure";
    const form = <ConsultationForm brochure={brochure}/>;
    createRoot(document.querySelector("#app")).render(brochure
      ? <dialog className="leadDialog" open><div className="sp-page">{form}</div></dialog>
      : <div className="sp-page"><section className="kh-consult" id="consult"><div className="sp-wrap kh-consult-grid"><div/>{form}</div></section></div>);
  ` }, bundle: true, write: false, jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }
});
const supplierCSS = (await Promise.all(["base","suppliers","editorial","business"].map(name =>
  readFile("components/suppliers/" + name + ".css", "utf8")))).join("\n");
async function checkSupplier(browser, width, kind) {
  const page = await browser.newPage({ viewport: { width, height: 820 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  let sent;
  try {
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== "https://booking.invalid") return route.abort();
      if (url.pathname === "/" + kind) return route.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><div class="biz" id="app"></div>'});
      if (url.pathname !== "/api/supplier") return route.abort();
      sent = route.request().postDataJSON();
      return route.fulfill({json:{ok:true,reference:"KHS-11111111-2222-4333-8444-555555555555",consultationUrl:"https://timerex.net/s/prosent/d56a1b4f"}});
    });
    await page.goto("https://booking.invalid/" + kind);
    await page.addStyleTag({content:globalCSS + supplierCSS});
    await page.addScriptTag({content:supplierBundle.outputFiles[0].text});
    const fields = {company:"工房",name:"山田",email:"test@example.com"};
    if (kind === "consult") Object.assign(fields,{title:"茶道体験",message:"掲載の相談です。"});
    for (const [name,value] of Object.entries(fields)) await page.locator('[name="'+name+'"]').fill(value);
    await page.locator('[name="consent"]').check();
    await page.locator('button[type="submit"]').tap();
    const link = page.getByRole("link",{name:"無料オンライン相談を予約する（30分）"});
    await link.waitFor();
    assert.equal(sent.kind,kind);
    assert.equal(sent.consent,true);
    assert.equal(await link.getAttribute("href"),"https://timerex.net/s/prosent/d56a1b4f");
    assert.match(await page.locator(".kh-consult-receipt").innerText(),/メールでのご相談も承ります/);
    await link.evaluate(a=>a.addEventListener("click",e=>{e.preventDefault();a.dataset.tapped="ok"}));
    await link.tap();
    assert.equal(await link.getAttribute("data-tapped"),"ok");
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth + 1));
    assert.deepEqual(errors,[]);
    await page.screenshot({path:"test-results/booking/supplier-"+kind+"-"+browser.browserType().name()+"-"+width+".png"});
    console.log("supplier",browser.browserType().name(),width,kind,"passed");
  } finally { await page.close(); }
}

async function checkGeikoPolicy(browser, width, lang) {
  const mobile = width < 700;
  const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: mobile, isMobile: mobile });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await page.route("**/*", route => new URL(route.request().url()).pathname === "/geiko-policy"
      ? route.fulfill({ contentType: "text/html", body: `<!doctype html><html lang="${lang}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:16px}#root{max-width:960px;margin:auto}</style><div id="root"></div></html>` })
      : route.fulfill({status:404}));
    await page.goto("https://booking.invalid/geiko-policy");
    await page.addStyleTag({content:globalCSS+asset(".css")});
    await page.addScriptTag({content:asset(".js")});
    await page.locator(".xp-cancel").waitFor();
    assert.ok((await page.locator(".xp-cancel").innerText()).length > 80, lang+" rendered cancellation");
    assert.equal(await page.locator(".xp-cancel-table").count(), 0, lang+" no fixed table");
    const q = page.locator(".faq-list details summary");
    if(mobile) await q.tap(); else await q.click();
    await page.locator(".faq-list details[open] p").waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), lang+" viewport fits");
    assert.deepEqual(errors, []);
    await page.screenshot({path:`test-results/booking/geiko-policy-${browser.browserType().name()}-${width}-${lang}.png`,fullPage:true});
  } finally { await page.close(); }
}

async function checkKyotoPlanning(browser, width, lang) {
  const mobile = width < 700;
  const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: mobile, isMobile: mobile });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(8000);
  try {
    await page.route("**/*", route => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/kyoto-planning" || path === "/activity-planning") return route.fulfill({ contentType: "text/html", body:
        `<!doctype html><html lang="${lang}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0}</style><div id="root"></div></html>` });
      if (/^\/images\/[\w-]+\.(jpg|webp|png)$/.test(path)) return route.fulfill({path: "public" + path});
      return route.fulfill({status:404});
    });
    await page.goto("https://booking.invalid/kyoto-planning" + (width === 320 ? "" : "?dinner"));
    await page.addStyleTag({content:globalCSS+asset(".css")});
    await page.addScriptTag({content:asset(".js")});
    await page.locator("#booking-facts").waitFor();
    const cards = page.locator(".choice-grid article");
    assert.equal(await cards.count(), 4);
    assert.ok((await page.locator("#booking-facts").innerText()).includes(width === 320 ? "24" : "17:00"));
    assert.ok((await cards.nth(1).innerText()).includes("11:00"));
    const links = page.locator(".tea-examples a, a.choice-action");
    assert.equal(await links.count(), 7);
    const mixed = !["en","ko"].includes(lang);
    for (let i = 0; i < 7; i++) {
      const link = links.nth(i);
      const url = new URL(await link.getAttribute("href"), page.url());
      const expected = mixed && ![0,3].includes(i) ? "en" : lang;
      assert.equal(await link.getAttribute("hreflang"), expected);
      assert.ok(url.pathname.startsWith("/"+expected+"/kyoto/"));
      if (i < 3) assert.equal(url.searchParams.get("guests"), ["2","8","12"][i]);
      if (expected !== lang) assert.ok((await link.innerText()).includes("("));
    }
    await page.locator(".tea-examples img, .choice-grid img").evaluateAll(images =>
      Promise.all(images.map(img => { img.loading = "eager"; return img.decode(); })));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), lang+" planning fits "+width);
    assert.deepEqual(errors, []);
    await page.screenshot({path:`test-results/booking/kyoto-${browser.browserType().name()}-${width}-${lang}.png`,fullPage:true});
    // Observe the selected destination without leaving the isolated fixture.
    await page.evaluate(() => document.addEventListener("click", e => {
      const a = e.target.closest("a");
      if (a) { e.preventDefault(); document.body.dataset.selected = a.getAttribute("href"); }
    }));
    for (const i of [0,1,2,4]) {
      const link = links.nth(i);
      if (mobile) await link.tap(); else await link.click();
      assert.equal(await page.locator("body").getAttribute("data-selected"), await link.getAttribute("href"));
    }
    for (const guide of ["ramen","kendo","golf"]) {
      const label = [guide, lang, width].join(" ");
      await page.goto("https://booking.invalid/activity-planning?" + guide);
      await page.addStyleTag({content:globalCSS+asset(".css")});
      await page.addScriptTag({content:asset(".js")});
      const facts = page.locator("#booking-facts");
      await facts.waitFor();
      assert.ok((await facts.innerText()).includes("¥"),label);
      const activityLinks = page.locator("a.choice-action");
      assert.equal(await activityLinks.count(), guide==="golf" ? 0 : 2, label);
      for (const link of await activityLinks.all()) {
        assert.equal(await link.getAttribute("hreflang"),lang,label);
        assert.ok((await link.getAttribute("href")).startsWith("/"+lang+"/"),label);
      }
      await page.locator(".choice-grid img").evaluateAll(images =>
        Promise.all(images.map(img => { img.loading = "eager"; return img.decode(); })));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),label);
      assert.deepEqual(errors, []);
      await page.screenshot({path:`test-results/booking/${guide}-${browser.browserType().name()}-${width}-${lang}.png`,fullPage:true});
    }
  } finally { await page.close(); }
}

for (const engine of [webkit, chromium]) {
  const browser = await engine.launch();
  try {
    for (const [width, lang] of [[320,"ja"],[320,"es"],[390,"ko"],[390,"zh-tw"],[390,"en"],[1380,"fr"],[1380,"en"]]) {
      await checkKyotoPlanning(browser, width, lang);
    }
    for (const width of [390,1380]) {
      for (const lang of ["en","ja","ko","es","fr","zh-tw"]) await checkGeikoPolicy(browser,width,lang);
    }
    for (const width of [320,390,1380]) {
      for (const kind of ["brochure","consult"]) await checkSupplier(browser,width,kind);
    }
    for (const [width, lang] of [[390,"en"], [320,"ja"], [375,"zh-tw"], [430,"es"], [1380,"fr"], [320,"ko"], [390,"ko"], [1380,"ko"]]) {
      await check(browser, width, lang);
    }
  } finally {
    await browser.close();
  }
}
