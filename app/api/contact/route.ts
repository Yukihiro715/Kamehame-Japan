import { groupGolfCopy } from "@/lib/group-golf";
import {publications,bySlug,manual} from "@/lib/venue-publications"
import { issueReceipt } from "@/lib/email-recovery";
import { guideForProduct } from "@/lib/guide-paths";
import { sanitizeAttribution } from "@/lib/attribution";
import { terraceName, terraceSlug } from "@/lib/bamboo-sky-terrace";
import { GOLF_ARRANGEMENT_POLICY_VERSION } from "@/lib/golf-arrangement-policy";
import { CONTACT_EMAIL, FOLLOW_UP_ENABLED, TRADE_EMAIL, type Enquiry, type SupportRequest } from "@/lib/contact";
import { threadSubject } from "@/lib/mail-copy";
import { golfCustomerEmail } from "@/lib/golf-customer-email";
import { catalogFor } from "@/lib/catalog";
import { EXPERIENCE_PRODUCTS } from "@/lib/provisional-booking";
import { availableDate, bookingSchedule, isBookable, timesFor } from "@/lib/booking-schedule";
import { isLang } from "@/lib/i18n";
import { sumiEPreviewSlug, sumiEPreviewTitle } from "@/lib/partner-listing-drafts";
import { notifySlack, slackMessage } from "@/lib/slack";
import { GOLF_OWN_CLUBS_DISCOUNT_JPY, GOLF_PRICE_VERSION, golfPackagePrice, golfTotalWithOwnClubs, isArrangement, isGolfArea, isGolfGolfers, ownClubsCount, type GolfCourseMode } from "@/lib/golf-prices";
import { clubRentalTotal, clubSetById, clubSetName, GOLF_CLUB_RENTAL_CUTOFF_DAYS, GOLF_CLUB_RENTAL_JPY, GOLF_CLUB_RENTAL_VERSION, isClubSetId } from "@/lib/golf-club-rental";

/** One key per golfer, up to twelve: "required:right", "own", "unsure", or "designated:left:<set id>" for the chosen-set rental. */
const RENTAL_KEYS = /^(required|own|unsure|designated)(:(right|left|unsure))?(:[a-z0-9-]{1,60})?(,(required|own|unsure|designated)(:(right|left|unsure))?(:[a-z0-9-]{1,60})?){0,11}$/;
import {validateSelection} from "@/lib/venue-quote"
import { pricingFor, addOnTotal, quote, yen, yakushimaDiveRates } from "@/lib/pricing";
import { normalizePhone } from "@/lib/phone";
import { golfPriceNoteJa, notificationBody, slackSummary } from "@/lib/notification";
import { translateForTeam, type TranslatedField } from "@/lib/translate";
import { automationConfigured, submitGolfAutomation } from "@/lib/golf-automation";
import { ledgerRecord, postToLedger } from "@/lib/ledger";
import { attachEnquiry } from "@/lib/referral/attach";

// The cloudflare:* modules exist only inside the Worker runtime. They are
// imported lazily so the Node preview server (`vinext start`) and the test
// runner can still load this route; outside the Worker, delivery reports
// itself as unconfigured and the page falls back to the plain address.
async function bindings() {
  try {
    const [{ env }, { EmailMessage }] = await Promise.all([
      import("cloudflare:workers"),
      import("cloudflare:email"),
    ]);
    return { env, EmailMessage };
  } catch {
    return null;
  }
}

// Delivery. Two routes, tried in this order:
//   1. Resend, when the RESEND_API_KEY secret exists — sends the internal
//      notification to CONTACT_TO and an acknowledgement to the visitor.
//   2. The Cloudflare send_email binding — internal notification only, and
//      only to a destination verified in Email Routing. Kept as the fallback
//      so a Resend outage or an unverified domain never loses an enquiry.
// The From addresses must be on our own domain.
const FROM = "enquiries@kamehame-japan.com";
const REPLY = "hello@kamehame-japan.com";

/** The experience's Japanese title, for the team's Slack alert. */
const listingTitles=new WeakMap<Enquiry,string>()
function jaTitle(e: Enquiry): string | undefined {
  if(listingTitles.has(e))return listingTitles.get(e)
  if (!e.experience) return undefined;
  if (e.experience === "group-golf") return groupGolfCopy.ja.title;
  if (e.experience === terraceSlug) return terraceName;
  if (e.experience === sumiEPreviewSlug) return sumiEPreviewTitle.ja;
  return catalogFor("ja").experiences.find((x) => x.slug === e.experience)?.title;
}

/** The experience's title in the visitor's language, for the acknowledgement. */
function titleFor(e: Enquiry): string | undefined {
  if(listingTitles.has(e))return listingTitles.get(e)
  if (!e.experience || !isLang(e.lang)) return undefined;
  if (e.experience === "group-golf") return groupGolfCopy[e.lang].title;
  if (e.experience === terraceSlug) return terraceName;
  if (e.experience === sumiEPreviewSlug) return sumiEPreviewTitle[e.lang === "ja" ? "ja" : "en"];
  return catalogFor(e.lang).experiences.find((x) => x.slug === e.experience)?.title;
}

type Translations = Partial<Record<TranslatedField, string>>;

/** How long after the acknowledgement the personal follow-up goes out. */
const FOLLOW_UP_MINUTES = 15;

const RESEND = "https://api.resend.com";
const headersFor = (key: string) => ({ Authorization: `Bearer ${key}`, "Content-Type": "application/json" });

type ScheduledFollowUp = { id: string; scheduledAt: string };

/** Keep the exact provider ID and send time with the internal notification,
 *  so staff can cancel this follow-up after sending their own reply. */
async function scheduleFollowUp(key: string, e: Enquiry, subject: string, text: string, html?: string): Promise<ScheduledFollowUp | null> {
  const scheduledAt = new Date(Date.now() + FOLLOW_UP_MINUTES * 60_000).toISOString();
  try {
    const res = await fetch(`${RESEND}/emails`, {
      method: "POST",
      headers: headersFor(key),
      body: JSON.stringify({
        from: `Yukihiro, KAMEHAME JAPAN <${REPLY}>`,
        to: [e.email],
        reply_to: REPLY,
        subject,
        text,
        ...(html ? { html } : {}),
        scheduled_at: scheduledAt,
        tags: [{ name: "kind", value: "follow-up" }],
      }),
    });
    if (!res.ok) throw new Error(`resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const { id } = (await res.json()) as { id?: string };
    return id ? { id, scheduledAt } : null;
  } catch (err) {
    console.error("contact: follow-up scheduling failed", err);
    return null;
  }
}

async function cancelScheduled(key: string, id: string): Promise<void> {
  try {
    await fetch(`${RESEND}/emails/${id}/cancel`, { method: "POST", headers: headersFor(key) });
  } catch (err) {
    console.error("contact: could not cancel follow-up", err);
  }
}

/** The team's copy and the acknowledgement in one batch call (Resend rejects
 *  the whole batch if the domain is not verified, which the caller treats as
 *  "try the fallback"), with the personal follow-up scheduled first so the
 *  team's copy can say whether it is on its way. */
async function sendViaResend(key: string, to: string[], e: Enquiry, ja: Translations): Promise<{ followUpScheduled: boolean }> {
  const title = titleFor(e);
  const ack = golfCustomerEmail("ack", e, title);
  const safeName = e.name.replace(/[<>"\r\n]/g, "");
  const jaName = jaTitle(e);
  const later = FOLLOW_UP_ENABLED && e.kind === "guest" ? golfCustomerEmail("follow-up", e, title) : null;
  // While the follow-up is paused, the team notification says so instead of reporting a scheduling failure.
  const paused = !FOLLOW_UP_ENABLED && e.kind === "guest" ? { text: "", scheduled: false, delayMinutes: FOLLOW_UP_MINUTES, paused: true } : null;
  const scheduled = later ? await scheduleFollowUp(key, e, later.subject, later.text, later.html) : null;
  const res = await fetch(`${RESEND}/emails/batch`, {
    method: "POST",
    headers: headersFor(key),
    body: JSON.stringify([
      {
        from: `KAMEHAME JAPAN Site <${FROM}>`,
        to,
        reply_to: `${safeName} <${e.email}>`,
        subject: threadSubject(e, title),
        text: notificationBody(e, jaName, { ack, ja, followUp: later ? { text: later.text, scheduled: !!scheduled, delayMinutes: FOLLOW_UP_MINUTES, emailId: scheduled?.id, scheduledAt: scheduled?.scheduledAt } : paused }),
        tags: [{ name: "kind", value: e.kind }],
      },
      {
        from: `KAMEHAME JAPAN <${REPLY}>`,
        to: [e.email],
        reply_to: REPLY,
        subject: ack.subject,
        text: ack.text,
        ...(ack.html ? { html: ack.html } : {}),
        tags: [{ name: "kind", value: "ack" }, { name: "receipt", value: e.requestId! }],
      },
    ]),
  });
  if (!res.ok) {
    // No acknowledgement went out, so the follow-up must not go out either.
    if (scheduled) await cancelScheduled(key, scheduled.id);
    throw new Error(`resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  return { followUpScheduled: !!scheduled };
}

const MAX = {
  name: 120, email: 200, company: 160, country: 80, dates: 120, party: 60, message: 4000, experience: 80, plan: 160, addons: 300, estimate: 160, interpreter: 40,
  area: 120, course: 160, courseUrl: 200, level: 200, rental: 400, clubs: 200, pickup: 300, whatsapp: 60,
};

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "";
}

function parse(body: Record<string, unknown>): Enquiry | null {
  const kind = body.kind === "trade" ? "trade" : body.kind === "support" ? "support" : "guest";
  const name = clean(body.name, MAX.name);
  const email = clean(body.email, MAX.email);
  // The message keeps its line breaks; everything else is single-line.
  const message = typeof body.message === "string" ? body.message.trim().slice(0, MAX.message) : "";
  const area = clean(body.area, MAX.area) || undefined;
  // Booking forms carry their substance in the selected experience, date and
  // party size. Their notes are optional; general/trade messages are not.
  const experience = clean(body.experience, MAX.experience) || undefined;
  const attribution = sanitizeAttribution(body.attribution);
  if (attribution?.guideVisit && (kind!=="guest" || guideForProduct(experience)!==attribution.guideVisit.guide)) delete attribution.guideVisit;
  const dates = clean(body.dates, MAX.dates) || undefined;
  const party = clean(body.party, MAX.party) || undefined;
  if (experience === "group-golf" && (kind !== "guest" || !dates || !/^(?:[4-9]|1[0-6])$/.test(party ?? "") || area || body.area_id !== undefined)) return null;
  const experienceRequest = kind === "guest" && !!dates && /^[1-9]\d*$/.test(party ?? "") &&
    catalogFor("en").experiences.some((x) => x.slug === experience && x.status === "live");
  // Travel support (babysitting): the request is the date, the place, the
  // hours, the children and their ages; notes are optional. Anything else
  // under kind "support" is refused rather than guessed at.
  let support: SupportRequest | undefined;
  if (kind === "support") {
    const time = /^([01]\d|2[0-4]):[0-5]\d$/;
    const place = String(body.place);
    const language = String(body.language);
    const placeDetail = clean(body.place_detail, 200);
    const ages = clean(body.ages, 80);
    if (body.service !== "babysitter" || !dates || !/^\d{4}-\d{2}-\d{2}$/.test(dates) || !/^[1-9]$/.test(party ?? "")) return null;
    if (!["hotel", "apartment", "venue", "other"].includes(place) || !["en", "ja", "zh", "other"].includes(language)) return null;
    if (!time.test(String(body.start)) || !time.test(String(body.end)) || !placeDetail || !ages) return null;
    const golfVenue = body.golf ? clean(body.golf_venue, 160) || undefined : undefined;
    support = { service: "babysitter", place: place as SupportRequest["place"], placeDetail, start: String(body.start), end: String(body.end), ages, language: language as SupportRequest["language"], golfVenue, travel: !!body.golf && !!body.travel };
  }
  if (!name || !email || (!message && !area && !experienceRequest && !support)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;

  // The golf page: the choice is validated against the price master and the
  // reference price is read from it here — what the browser sends is the
  // area, the party size and the course mode, never an amount.
  let golf: Pick<Enquiry, "areaId" | "courseMode" | "estimate" | "priceNote" | "clubSets" | "clubRentalCount"> = {};
  if (area || body.area_id !== undefined) {
    const areaId = body.area_id;
    const golfers = Number(party);
    if (body.course_mode !== "specific" && body.course_mode !== "recommended") return null;
    const mode: GolfCourseMode = body.course_mode;
    if (!isGolfArea(areaId) || !isGolfGolfers(golfers)) return null;
    const price = golfPackagePrice(areaId, golfers, mode);
    // Golfers bringing their own clubs pay ¥5,000 less each; the keys are validated below, the count is read here.
    const keysOk = RENTAL_KEYS.test(String(body.rental_keys ?? ""));
    const own = keysOk ? ownClubsCount(String(body.rental_keys), golfers) : 0;
    // The chosen-set club rental (booking service): every "designated" key must name a catalogued set.
    const chosenSets = keysOk ? String(body.rental_keys).split(",").filter((k) => k.startsWith("designated:")).map((k) => k.split(":")[2]) : [];
    if (chosenSets.length > 0 && (!isArrangement() || !chosenSets.every(isClubSetId))) return null;
    const rentalTotal = clubRentalTotal(chosenSets.length);
    const estimateTotal = price ? golfTotalWithOwnClubs(price.groupTotal, own) + rentalTotal : null;
    golf = {
      areaId, courseMode: mode,
      estimate: estimateTotal !== null ? yen(estimateTotal) : undefined,
      priceNote: golfPriceNoteJa(areaId, golfers, price, GOLF_PRICE_VERSION) + (isArrangement() ? ` 表示返金規定: ${GOLF_ARRANGEMENT_POLICY_VERSION}（申込送信は有料調査の同意ではありません。決済前に書面合意を確認）。` : "") + (price && own > 0 && !isArrangement() ? ` クラブ持参${own}名: −${yen(GOLF_OWN_CLUBS_DISCOUNT_JPY * own)} → 割引後 ${yen(estimateTotal!)}。` : "") + (chosenSets.length > 0 ? ` 指定レンタル${chosenSets.length}セット: +${yen(rentalTotal)}（1セット${yen(GOLF_CLUB_RENTAL_JPY)}、${GOLF_CLUB_RENTAL_VERSION}）→ 合計 ${price ? yen(estimateTotal!) : "手配料は個別見積"}。提案承認後・プレー${GOLF_CLUB_RENTAL_CUTOFF_DAYS}日前までに提携先へ発注。` : ""),
      clubSets: chosenSets.length > 0 ? chosenSets.map((id, i) => `${i + 1}: ${clubSetName(clubSetById(id)!)}`).join(" · ") : undefined,
      clubRentalCount: chosenSets.length || undefined,
    };
  }
  return {
    attribution,
    requestId: typeof body.request_id === "string" && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(body.request_id) ? body.request_id : crypto.randomUUID(),
    pickupRegion: ["tokyo", "saitama", "chiba", "other"].includes(String(body.pickup_region)) ? body.pickup_region as Enquiry["pickupRegion"] : undefined,
    caddie: ["none", "required", "unsure"].includes(String(body.caddie)) ? body.caddie as Enquiry["caddie"] : undefined,
    assistant: ["none", "required", "unsure"].includes(String(body.assistant)) ? body.assistant as Enquiry["assistant"] : undefined,
    transfer: ["none", "introduce", "unsure"].includes(String(body.transfer)) ? body.transfer as Enquiry["transfer"] : undefined,
    addonIds: Array.isArray(body.addon_ids) ? body.addon_ids.filter((x): x is string => typeof x === "string").slice(0, 10) : undefined,
    kind, support, name, email, message,
    company: clean(body.company, MAX.company) || undefined,
    country: clean(body.country, MAX.country) || undefined,
    dates,
    party,
    plan: clean(body.plan, MAX.plan) || undefined,
    addons: clean(body.addons, MAX.addons) || undefined,
    // Other pages send their on-page estimate; the golf page's comes from the master above.
    estimate: golf.areaId ? golf.estimate : clean(body.estimate, MAX.estimate) || undefined,
    interpreter: clean(body.interpreter, MAX.interpreter) || undefined,
    area,
    areaId: golf.areaId,
    courseMode: golf.courseMode,
    // A named course: the package quotes it individually; the booking service takes it as a preference at the same fee.
    course: golf.courseMode === "specific" || isArrangement() ? clean(body.course, MAX.course) || undefined : undefined,
    courseUrl: golf.courseMode === "specific" || isArrangement() ? clean(body.course_url, MAX.courseUrl) || undefined : undefined,
    level: clean(body.level, MAX.level) || undefined,
    rental: clean(body.rental, MAX.rental) || undefined,
    clubs: clean(body.clubs, MAX.clubs) || undefined,
    pickup: clean(body.pickup, MAX.pickup) || undefined,
    whatsapp: normalizePhone(clean(body.whatsapp, MAX.whatsapp)).value || undefined,
    priceNote: golf.priceNote,
    clubSets: golf.clubSets,
    clubRentalCount: golf.clubRentalCount,
    levelKey: golf.areaId ? clean(body.level_key, 20) || undefined : undefined,
    handicap: golf.areaId ? clean(body.handicap, 60) || undefined : undefined,
    rentalKeys: golf.areaId && RENTAL_KEYS.test(String(body.rental_keys ?? "")) ? String(body.rental_keys) : undefined,
    shoes: golf.areaId ? clean(body.shoes, 240) || undefined : undefined,
    shoeKeys: golf.areaId && /^(own|unsure|\d{2}(\.5)?)(,(own|unsure|\d{2}(\.5)?)){0,3}$/.test(String(body.shoe_keys ?? "")) ? String(body.shoe_keys) : undefined,
    lang: clean(body.lang, 5) || "en",
    experience,
    website: clean(body.website, 200) || undefined,
  };
}

/** Plain-text email. Headers are folded onto one line each; the body is
 *  whatever the visitor wrote, quoted as-is. */
function raw(e: Enquiry, to: string, ja: Translations): string {
  const subject = threadSubject(e, titleFor(e));
  const lines = notificationBody(e, jaTitle(e), { ack: null, followUp: null, ja }).split("\n");
  // RFC 5322: CRLF line endings, blank line between headers and body.
  // Cloudflare rejects a message without Message-ID and Date outright.
  return [
    `Message-ID: <${crypto.randomUUID()}@kamehame-japan.com>`,
    `Date: ${new Date().toUTCString()}`,
    `From: KAMEHAME JAPAN <${FROM}>`,
    `To: ${to}`,
    `Reply-To: ${e.name.replace(/[<>"]/g, "")} <${e.email}>`,
    `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: 8bit`,
    "",
    ...lines,
  ].join("\r\n");
}

export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "bad_json" }, { status: 400 });
  }

  // Old copies of the closed listing can still try to submit its former form.
  // Stop before creating referral or ledger records or sending notifications.
  if (clean(body?.experience, MAX.experience) === sumiEPreviewSlug) {
    return Response.json({ ok: false, error: "experience_closed" }, { status: 410 });
  }

  const enquiry = parse(body);
  if (!enquiry) return Response.json({ ok: false, error: "invalid" }, { status: 400 });

  let managed=false
  if(enquiry.kind==="guest"&&enquiry.experience!=="group-golf"&&(enquiry.experience||enquiry.areaId)){
    const slug=enquiry.areaId?"mt-fuji-golf-day":enquiry.experience!
    let row
    try{row=bySlug(await publications(true),slug)}catch{return Response.json({ok:false,error:"unavailable"},{status:503})}
    if(row?.paused||(!row&&(slug.startsWith("venue-")||body.listingRevision)))return Response.json({ok:false,error:"experience_closed"},{status:409})
    if(row){
      const f=row.fields
      if(row.changed.includes("title"))listingTitles.set(enquiry,f.title)
      managed=manual(row)&&slug!=="mt-fuji-golf-day"
      if(managed){
       if(f.publicTerms){
        const quote=validateSelection(JSON.parse(f.publicTerms),Number(enquiry.party),Number(f.min),Number(f.max),enquiry.dates||"",body.selection)
        if(!quote||Number(body.listingRevision)!==row.revision)return Response.json({ok:false,error:"refresh_listing"},{status:409})
        enquiry.dates=[enquiry.dates,quote.time].filter(Boolean).join(" ")
        enquiry.plan=quote.plans.join(", ").slice(0,160)
        enquiry.addons=quote.addons.join(", ").slice(0,300)||undefined
        enquiry.estimate=quote.total===null?undefined:yen(quote.total)+(quote.from?"+":"")
        enquiry.message=["["+slug+" v"+row.revision+"] "+f.title,...quote.plans,...quote.addons,f.cancellation,enquiry.message].filter(Boolean).join("\n")
       }else{
       const n=Number(enquiry.party),i=String(body.listingRate)
       if(Number(body.listingRevision)!==row.revision||!Number.isSafeInteger(n)||n<Number(f.min)||n>Number(f.max)||!enquiry.dates||!/^\d{4}-\d{2}-\d{2}$/.test(enquiry.dates)||enquiry.dates<new Date(Date.now()+32400000).toISOString().slice(0,10)|| (f.quote!=="yes"&&(!/^[0-4]$/.test(i)||!Number(f["amount"+i]))))return Response.json({ok:false,error:"refresh_listing"},{status:409})
       const product=catalogFor("en").experiences.find(x=>x.slug===slug)
       const estimate=product?.pricing||product?.variants||f.quote==="yes"?undefined:yen(Number(f["amount"+i])*(f["unit"+i]==="group"?1:n))
       enquiry.estimate=estimate
       enquiry.plan=f.quote==="yes"?"Quote":f["label"+i]
       enquiry.message=["["+slug+" v"+row.revision+"] "+f.title, ...[0,1,2,3,4].filter(j=>f["amount"+j]).map(j=>f["label"+j]+" ¥"+f["amount"+j]+"/"+f["unit"+j]),f.price,f.cancellation,enquiry.message].filter(Boolean).join("\n")
       }
      }else if(body.listingRevision)return Response.json({ok:false,error:"refresh_listing"},{status:409})
    }
  }
  // Don't accept stale links or trust an estimate submitted from an old tab.
  if (!managed && enquiry.kind === "guest" && enquiry.experience?.startsWith("yakushima-")) {
    const product = catalogFor("en").experiences.find(x => x.slug === enquiry.experience && x.status === "live");
    if (!product) return Response.json({ok:false,error:"unavailable"},{status:400});
    if (yakushimaDiveRates[product.slug]) {
      const date = enquiry.dates?.slice(0,10);
      const guests = Number(enquiry.party);
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isSafeInteger(guests) || guests<1 || guests>(product.partySize?.max ?? 6))
        return Response.json({ok:false,error:"invalid"},{status:400});
      const estimate = quote(pricingFor(product,"en"),"",guests,date);
      enquiry.estimate = estimate ? yen(estimate.total) : undefined;
    }
  }
  // Old copies of the two Yuki booking forms may still submit a closed date.
  if (enquiry.kind === "guest" && /^hiroshima-yuki-(?:salamander-)?konnyaku-making$/.test(enquiry.experience ?? "")) {
    const date = /^\d{4}-\d{2}-\d{2}(?=\s|$)/.exec(enquiry.dates ?? "")?.[0];
    const availability = catalogFor("en").experiences.find(x => x.slug === enquiry.experience)?.availability;
    if (date && availability && !isBookable(date, availability)) {
      return Response.json({ ok: false, error: "date_unavailable" }, { status: 400 });
    }
  }

  if (!managed && enquiry.kind === "guest" && enquiry.experience === "kohgen-ueno-incense") {
    const product = catalogFor("en").experiences.find(x => x.slug === enquiry.experience);
    const match = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/.exec(enquiry.dates ?? "");
    if (!product || !match || !availableDate(match[1], bookingSchedule(product)) || !timesFor(bookingSchedule(product), match[1]).includes(match[2])) {
      return Response.json({ ok: false, error: "date_unavailable" }, { status: 400 });
    }
  }

  // Reprice standard catalog selections against the same catalog as the booking card.
  if(!managed&&enquiry.kind==="guest"&&enquiry.experience&&!enquiry.areaId&&typeof body.catalogChoice==="string"){
    const product=catalogFor(isLang(enquiry.lang)?enquiry.lang:"en").experiences.find(p=>p.slug===enquiry.experience&&p.status==="live")
    if(product&&!product.variants&&!product.consultationOnly){
      const invalid=()=>Response.json({ok:false,error:"refresh_listing"},{status:409})
      const [date,time]=(enquiry.dates||"").split(" "), n=Number(enquiry.party)
      const schedule=bookingSchedule(product,EXPERIENCE_PRODUCTS[product.slug])
      const times=timesFor(schedule,date)
      if(!Number.isInteger(n)||n<(product.partySize?.min||1)||n>(product.partySize?.max||9999)||!availableDate(date,schedule)||times.length&&!times.includes(time))return invalid()
      const view=pricingFor(product,isLang(enquiry.lang)?enquiry.lang:"en")
      try{
        const {plan,extras}=JSON.parse(body.catalogChoice) as {plan:string;extras:string[]}
        const chosen=view.plans?.find(p=>p.id===plan)
        if(view.plans?.length&&!chosen||!Array.isArray(extras)||extras.some(id=>!view.addOns?.some(a=>a.id===id)))return invalid()
        const calc=quote(view,plan,n,date)
        enquiry.plan=chosen?[chosen.label,chosen.name].join(" — "):undefined
        enquiry.addons=view.addOns?.filter(a=>extras.includes(a.id)).map(a=>a.name).join(", ")||undefined
        enquiry.estimate=calc?yen(calc.total+addOnTotal(view,extras,n)):undefined
      }catch{return invalid()}
    }
  }
  // A filled honeypot is a bot. Answer as if it worked so it moves on.
  if (enquiry.website) return Response.json({ ok: true, request_id: enquiry.requestId });

  const fallback = enquiry.kind === "trade" ? TRADE_EMAIL : CONTACT_EMAIL;
  const cf = await bindings();
  // The commission ledger (lib/referral): the reservation and the hotel it was
  // referred by, fixed now, before any mail goes out. Idempotent on the request ID.
  const referral = await attachEnquiry(cf?.env, request, enquiry);
  if (referral?.hotelName) enquiry.referralHotel = referral.hotelName;
  const to = cf?.env.CONTACT_TO;
  const resendKey = cf?.env.RESEND_API_KEY;

  if (!cf || !to || (!resendKey && !cf.env.EMAIL)) {
    // Not configured yet. Say so plainly rather than pretending; the page
    // then shows the address so the visitor can still reach us.
    console.error("contact: CONTACT_TO secret, or both RESEND_API_KEY and the send_email binding, missing");
    return Response.json({ ok: false, error: "unconfigured", fallback }, { status: 503 });
  }

  const accepted = async (sent: boolean, reference?: string) => {
    const recovery = enquiry.kind === "trade" ? undefined : await issueReceipt(cf.env,
      reference || enquiry.requestId!, enquiry.email, enquiry.lang, enquiry.whatsapp, sent);
    return Response.json({ ok: true, request_id: enquiry.requestId, reference, recovery },
      { headers: { "cache-control": "no-store" } });
  };

  // What the visitor typed, in Japanese for the team (best effort, see lib/translate.ts).
  const ja = await translateForTeam(cf.env.AI, enquiry);

  // The full Japanese record (for the package automation's sheet) and the short Slack alert.
  const record = notificationBody(enquiry, jaTitle(enquiry), { ack: null, followUp: null, ja }).split("\n").filter((l) => !l.startsWith("自動返信") && !l.startsWith("フォローアップ")).join("\n");
  const alert = (delivered: boolean) => notifySlack(cf.env.SLACK_WEBHOOK_URL, slackMessage(enquiry, jaTitle(enquiry), delivered, slackSummary(enquiry, jaTitle(enquiry), ja)));
  // The team copy goes to the mailbox and to the archive address, if any.
  const recipients = [...new Set([to, cf.env.ARCHIVE_TO].filter((a): a is string => !!a && a.includes("@")))];

  // The booking ledger gets a row once delivery is settled (see lib/ledger.ts).
  const ledger = (ackSent: boolean, followUpScheduled: boolean) =>
    postToLedger(cf.env.LEDGER_WEBHOOK_URL, ledgerRecord(enquiry, ja, { ackSent, followUpScheduled }));

  if (enquiry.kind === "guest" && enquiry.experience === "mt-fuji-golf-day" && automationConfigured(cf.env)) {
    try {
      const result = await submitGolfAutomation(cf.env, enquiry, titleFor(enquiry), record,
        ledgerRecord(enquiry, ja, { ackSent: false, followUpScheduled: false }));
      await alert(!!result.ackSent);
      return accepted(!!result.ackSent, result.id);
    } catch {
      // The queue may have accepted the request before a network timeout. The
      // same request ID safely retries; NEVER fall back to a second sender.
      console.error("contact: golf automation unavailable; retry with same request ID");
      await alert(false);
      return Response.json({ ok: false, error: "automation_unavailable", fallback }, { status: 503 });
    }
  }

  if (resendKey) {
    try {
      const { followUpScheduled } = await sendViaResend(resendKey, recipients, enquiry, ja);
      await Promise.all([alert(true), ledger(true, followUpScheduled)]);
      return accepted(true);
    } catch (err) {
      console.error("contact: resend failed, trying send_email", err);
    }
  }
  if (cf.env.EMAIL) {
    try {
      await cf.env.EMAIL.send(new cf.EmailMessage(FROM, to, raw(enquiry, to, ja)));
      await Promise.all([alert(true), ledger(false, false)]);
      return accepted(false);
    } catch (err) {
      console.error("contact: send_email failed", err);
    }
  }
  await alert(false);
  return Response.json({ ok: false, error: "send_failed", fallback }, { status: 502 });
}
