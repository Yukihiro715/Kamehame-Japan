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
      import { createRoot } from "react-dom/client";
      import { Enquiry } from "./components/site/bus-tours";
      import { busCopy } from "./lib/golfpaq-copy";
      import { ReviewPhotoGallery } from "./components/site/review-photo-gallery";
      import styles from "./components/site/golf-guest-review.module.css";
      const lang = document.documentElement.lang;
      const tour = { id: "test", course: "Example", date: "2030-01-23", seats: 3,
        perPersonYen: 33700, departure: { area: "Shinjuku" } };
      createRoot(document.getElementById("root")).render(<>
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
      builder.onResolve({ filter: /^(next\/link|@\/lib\/(analytics|attribution-client|golf-travel))$/ },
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
    if (path === "/") return route.fulfill({ contentType: "text/html", body:
      `<!doctype html><html lang="${lang}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:16px}#root{max-width:960px;margin:auto}</style><div id="root"></div></html>` });
    if (path === "/api/golfpaq/enquiry") {
      sent = request.postDataJSON();
      return route.fulfill({ json: { ok: true, reference: "mock" } });
    }
    if (path === "/1.webp") return route.fulfill({ contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="250"><rect width="200" height="250" fill="green"/></svg>' });
    return route.fulfill({ status: 404 });
  });
  try {
    await page.goto("https://booking.invalid/");
    await page.addStyleTag({ content: globalCSS + asset(".css") });
    await page.addScriptTag({ content: asset(".js") });
    const email = page.locator("input[type=email]");
    await page.locator("input[name=name]").fill("Test Guest");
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
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name(), width, lang, "passed");
  } finally {
    if (errors.length) console.error(errors);
    await page.close();
  }
}
for (const engine of [webkit, chromium]) {
  const browser = await engine.launch();
  try {
    for (const [width, lang] of [[390,"en"], [320,"ja"], [375,"zh-tw"], [430,"es"], [1380,"fr"]]) {
      await check(browser, width, lang);
    }
  } finally {
    await browser.close();
  }
}
