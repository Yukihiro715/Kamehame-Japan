"use client";
import { geiko, teaCopy } from "@/lib/kyoto-tea";
import {VenueRequest} from "./venue-request"
import {BookingReview} from "./booking-review"
import { EmailRecovery, type RecoveryInfo } from "./email-recovery";
import "./provisional-consent.css";
import { readGolfTravelQuery } from "@/lib/golf-travel";
import { golfStep } from "@/lib/golf-funnel";
import { collectAttribution } from "@/lib/attribution-client";
import { QuoteRequestSwitch, quoteCopy } from "./quote-request-switch";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";
import type { EnquiryKind } from "@/lib/contact";
import { t, type Lang } from "@/lib/i18n";
import { eventId, track } from "@/lib/analytics";
import { acceptedExplicitly } from "@/lib/consent";
import { SENT_KEY, type SentEnquiry } from "@/components/site/thanks-view";
import { yen } from "@/lib/pricing";
import { Fx, JpyRef, Yen } from "@/components/site/money";
import { DatePicker } from "@/components/site/date-picker";
import { EmailInput } from "@/components/site/email-input";
import { DEFAULT_MAX_GUESTS, firstOpenDate, isBookable, timesFor, useBooking } from "@/components/site/booking-context";
import { GuestStepper } from "@/components/site/guest-stepper";
import { EXPERIENCE_PRODUCTS, provisionalCopy, checkoutAdultCopy, checkoutTimeCopy, checkoutStandardCopy, checkoutCancellationCopy, checkoutRequiresEligibility } from "@/lib/provisional-booking";
import { CancellationTable } from "@/components/site/cancellation-table";

type Status = "idle" | "sending" | "sent" | "failed";

const DATE_LOCALE: Record<Lang, string> = { en: "en-GB",
  ko: "ko-KR", es: "es-ES", ja: "ja-JP", fr: "fr-FR", "zh-tw": "zh-TW" };
const fmtDate = (iso: string, lang: Lang) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(DATE_LOCALE[lang], { month: "short", day: "numeric", timeZone: "UTC" });

/** The generic contact and trade forms take `kind` only. On an experience
 *  page the form sits inside a BookingProvider and shares the plan, dates,
 *  head count and extras with the booking card beside the page.
 *
 *  `variant="card"` is the same form opened inside the booking card on wide
 *  screens: the card already shows the plan, date, time, guests and estimate,
 *  so it adds only what is still missing. (The golf page has its own form:
 *  see golf-request-form.tsx.) */
export function EnquiryForm({ camper, groupGolf, kind, lang, fallbackEmail, experience, variant = "page" }: {
  camper?: { age: string; licence: string; note: string; title: string };
  groupGolf?: { rounds: string; hint: string; preview?: boolean };
  kind: EnquiryKind; lang: Lang; fallbackEmail: string;
  experience?: { slug: string; title: string; href?: string; terms?:string;revision?:number; min?:number; max?:number; rates?:{id:number;label:string}[] };
  variant?: "page" | "card";
}) {
  const T = t(lang);
  const F = T.form;
  const D = T.detail;
  const [receipt, setReceipt] = useState<RecoveryInfo>();
  const [status, setStatus] = useState<Status>("idle");
  const groupDates = useRef<HTMLInputElement>(null);
  const groupParty = useRef<HTMLInputElement>(null);
  const isGroup = !!groupGolf;
  useEffect(() => {
    if (!isGroup) return;
    const { golfers, date } = readGolfTravelQuery(new URLSearchParams(window.location.search), 16);
    if (groupParty.current && !groupParty.current.value && golfers && golfers >= 4) groupParty.current.value = String(golfers);
    if (groupDates.current && !groupDates.current.value && date) groupDates.current.value = date;
  }, [isGroup]);
  const trade = kind === "trade";
  const b = useBooking();
  const x = b?.experience;
  const plans = b?.pricing?.plans ?? [];
  const groupPlans = plans.length > 0 && b?.pricing?.planMode !== "perPerson";
  const addOns = b?.pricing?.addOns ?? [];
  const card = variant === "card";
  const [needDate, setNeedDate] = useState(false);
  const started = useRef(false);
  const attempt = useRef<{ signature: string; id: string } | null>(null);
  const provisional = !!x?.provisionalCheckout && !b?.largeParty && !b?.quoteRequested;
  const P = provisionalCopy(lang);
  const Q = quoteCopy[lang];

  /** One "form started" event per page view, on the first focus inside the form. */
  const markStarted = () => {
    if (started.current || groupGolf?.preview) return;
    if (groupGolf) {
      started.current = true;
      golfStep("group-golf","form_started");
      track("group_golf_form_started", { language: lang });
      return;
    }
    if (!b) return;
    started.current = true;
    track(`${x?.eventPrefix ?? "experience"}_booking_form_started`, { experience: experience?.slug });
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // A double click, or Enter while the request is on its way, sends nothing twice.
    if (groupGolf?.preview || status === "sending") return;
    const form = e.currentTarget;
    const invalid=form.querySelector('[data-venue-valid="false"]')
    if(invalid){invalid.querySelector<HTMLElement>('input:not([type=hidden])')?.focus();return}
    // In the card the date picker sits above the form, outside its validation.
    if (card && b && !b.date) {
      setNeedDate(true);
      document.querySelector<HTMLElement>("#bk-date")?.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const teaRequested = experience?.slug === geiko && data.teaQuote === "yes";
    delete data.teaQuote;
    if (teaRequested) data.message = "[Additional quote requested: private Kyoto tea ceremony, priced separately]\n" + (data.message ?? "");
    if (camper) {
      data.message = `[Mt. Fuji campervan · 3 days / 2 nights]\nDriver age: ${data.driverAge}\nLicence region: ${data.licenceRegion}\n${data.message ?? ""}`;
      delete data.driverAge;
      delete data.licenceRegion;
    }
    if (groupGolf) {
      const signature = JSON.stringify(data);
      if (!attempt.current || attempt.current.signature !== signature) {
        attempt.current = { signature, id: crypto.randomUUID() };
      }
      data.request_id = attempt.current.id;
      data.message = `[Group golf · ${groupGolf.rounds} ${data.rounds}]\n${data.message ?? ""}`;
      delete data.rounds;
    }
    // The experience form asks for concrete dates and a head count; fold them
    // into the same two fields the generic form and the mailbox already use.
    if (b) {
      const slot = (d?: string, t?: string) => d ? [d, t].filter(Boolean).join(" ") : "";
      data.dates = slot(b.date, b.time);
      data.party = b.guests;
      if(!x?.variants && !x?.studentRate && !x?.consultationOnly && !b.largeParty && !b.quoteRequested && b.estimate)
        data.catalogChoice=JSON.stringify({plan:b.plan,extras:b.addOns})
      if (x?.studentRate) data.message = `[Students (elementary–high school): ${b.students}; standard guests: ${b.guestsNumber - b.students}]\n${data.message ?? ""}`;
      const plan = plans.find((p) => p.id === b.plan);
      if (plan) data.plan = `${plan.label} — ${plan.name}`;
      if (b.addOns.length) data.addons = addOns.filter((a) => b.addOns.includes(a.id)).map((a) => a.name).join(", ");
      if (x?.interpreter !== false) data.interpreter = F.interpreterOpts[b.interpreter] ?? b.interpreter;
      if (b.estimate) data.estimate = `${yen(b.estimate.total)} (${[groupPlans ? (b.estimate.peak ? D.seasonPeak : D.seasonRegular) : "", D.estimateFor(b.guestsNumber)].filter(Boolean).join(", ")})`;
      if (b.quoteRequested || (x?.provisionalCheckout && b.largeParty)) { data.message = `[Custom quote: children / special arrangements]\n${data.message ?? ""}`; delete data.estimate; }
      delete data.date; delete data.guests; delete data.time;
    }
    setStatus("sending");
    try {
      if (provisional && b && x) {
        const payload = { name: data.name, email: data.email, message: data.message, website: data.website,
          experience: x.slug, lang, date: b.date, time: b.time, guests: b.guestsNumber, plan: b.plan, interpreter: b.interpreter, addOns: b.addOns,
          consent: data.checkout_consent === "on", standard: data.checkout_standard === "on", adultOnly: data.checkout_adult === "on" };
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(payload)));
        const signature = Array.from(new Uint8Array(digest), v => v.toString(16).padStart(2, "0")).join("");
        // Reuse the same UUID on network retries; only a changed request gets a new one.
        if (!attempt.current || attempt.current.signature !== signature) {
          let id = crypto.randomUUID();
          try {
            const old = sessionStorage.getItem(`kh-checkout-attempt-${signature}`);
            if (old && /^[0-9a-f-]{36}$/.test(old)) id = old as typeof id;
            sessionStorage.setItem(`kh-checkout-attempt-${signature}`, id);
          } catch { /* storage blocked: the in-memory attempt still protects retries */ }
          attempt.current = { signature, id };
        }
        const res = await fetch("/api/experience-checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, request_id: attempt.current.id, attribution: await collectAttribution() }) });
        const json = await res.json() as { ok?: boolean; url?: string; recovery?: string; reference?: string };
        if (!res.ok || !json.ok || !json.url) { setStatus("failed"); return; }
        const target = new URL(json.url);
        if (target.protocol !== "https:" || !["checkout.stripe.com", "book.stripe.com"].includes(target.hostname)) { setStatus("failed"); return; }
        track("begin_checkout", { enquiry_id: attempt.current.id, experience: x.slug, value: b.estimate?.total, currency: "JPY", language: lang });
        if (json.recovery && json.reference) {
          try {
            sessionStorage.setItem("kh-receipt-" + json.reference, JSON.stringify({ email: data.email, token: json.recovery }));
          } catch { /* Storage is optional. */ }
        }
        window.location.assign(target.href);
        return;
      }
      const attribution = await collectAttribution(experience?.slug).catch(() => undefined);
      const visit = attribution?.guideVisit;
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, kind, lang, experience: groupGolf ? "group-golf" : experience?.slug, attribution }),
      });
      const json = (await res.json()) as { ok: boolean; recovery?: string; request_id?: string };
      if (!json.ok) { setStatus("failed"); return; }
      {
        // GTM turns this into the GA4 / Ads conversion; no tag IDs live here.
        const event = {
          // Unique per submission: Google Ads uses it as the transaction ID so a
          // double submit or a reload never counts twice.
          ...(visit ? {guide:visit.guide,guide_source:visit.source,guide_spot:visit.spot} : {}),
          enquiry_id: json.request_id || eventId("enq"),
          // Enhanced conversions / Meta advanced matching: GTM's tags read this and
          // it leaves the browser hashed. Only after an explicit Accept, not the
          // regional default (see acceptedExplicitly).
          user_data: data.email && acceptedExplicitly() ? { email: data.email.trim().toLowerCase() } : undefined,
          enquiry_kind: kind,
          experience: camper ? "campervan" : groupGolf ? "group-golf" : experience?.slug,
          experience_title: experience?.title,
          ...(teaRequested ? { tea_quote_requested: true } : {}),
          plan: b?.plan || undefined,
          language: lang,
          party_size: Number(data.party) || undefined,
          value: b?.estimate?.total,
          currency: b?.estimate ? "JPY" : undefined,
        };
        // Hand over to the confirmation page, which fires the conversion once it
        // has loaded (so leaving this page cannot cut the tag off) and shows a
        // clear "received". If storage is blocked, confirm here instead.
        if (groupGolf) golfStep("group-golf","request_received",json.request_id);
        const sent: SentEnquiry = {
          recovery: json.recovery,
          kind: kind === "trade" ? "trade" : "guest",
          email: data.email?.trim() || undefined,
          experienceTitle: camper?.title ?? experience?.title,
          experienceUrl: camper ? window.location.pathname : experience ? experience.href ?? window.location.pathname : undefined,
          // Readable dates for the page ("15 Oct 10:30"), not the raw ISO sent to the mailbox.
          dates: b ? (b.date ? `${fmtDate(b.date, lang)} ${b.time}` : undefined) : data.dates || undefined,
          guests: b ? D.estimateFor(b.guestsNumber) : undefined,
          estimate: b?.estimate ? yen(b.estimate.total) : undefined,
          event,
        };
        try {
          sessionStorage.setItem(SENT_KEY, JSON.stringify(sent));
          window.location.assign(`/${lang}/thanks/`);
          return;
        } catch {
          track("enquiry_sent", event);
          if (sent.kind === "guest" && sent.email) setReceipt({ email: sent.email, token: json.recovery });
          setStatus("sent");
          form.reset();
        }
      }
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <div className="form-done" role="status">
        <Check size={20} />
        <div>
          <b>{F.sentTitle}</b>
          <p>{F.sentBody}</p>
          {receipt && <EmailRecovery info={receipt} lang={lang} />}
        </div>
      </div>
    );
  }

  return (
    <form className={card ? "bk-form" : "enquiry-form"} method="post" action={provisional ? "/api/experience-checkout" : "/api/contact"} onSubmit={submit} onFocusCapture={markStarted} noValidate={false} data-clarity-mask="True">
      <QuoteRequestSwitch lang={lang} />
      {card && needDate && !b?.date && <p className="form-error" role="alert">{F.chooseDateFirst}</p>}
      {experience && !card && (
        <p className="form-context">
          <span>{F.about}</span>{" "}
          <b>{experience.title}</b>
        </p>
      )}

      {b && x && (
        <>
          {plans.length > 0 && !card && (
            <label className="form-row">
              <span>{b?.pricing?.planMode === "perPerson" && b.pricing.planNoun !== "plan" ? D.ticketLabel : F.plan}</span>
              <select name="plan-id" value={b.plan} onChange={(e) => b.set({ plan: e.target.value })}>
                {plans.map((p) => <option key={p.id} value={p.id}>{p.label} — {p.name} · {b?.pricing?.planMode === "supplement" ? (p.supplement ? `+${yen(p.supplement)}` : D.planBaseShort) : yen(p.regular)}</option>)}
              </select>
            </label>
          )}
          {!card && <div className="form-row two">
            <div className="field">
              <label htmlFor="enq-date">{F.preferredDate}</label>
              <DatePicker id="enq-date" name="date" lang={lang} min={firstOpenDate(x, b.minDate) ?? b.minDate} max={b.maxDate} required closed={(d) => !isBookable(d, x)} value={b.date} onChange={(d) => b.set({ date: d })} />
              {firstOpenDate(x, b.minDate) && <small className="form-hint">{x.cutoffHours ? D.availCutoffHours(x.cutoffHours) : F.earliestDate(fmtDate(firstOpenDate(x, b.minDate)!, lang), x.leadDays, x.cutoffTime)}</small>}
            </div>
            {x.startTimes?.length ? (
              <label>
                <span>{x.timeLabel ?? F.startTime}</span>
                <select name="time" required value={b.time} onChange={(e) => b.set({ time: e.target.value })}>
                  {timesFor(x, b.date).map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            ) : <span />}
          </div>}
          <div className={card ? "form-row" : "form-row two keep"}>
            {!card && <div className="field">
              <label htmlFor="enq-guests">{F.partyN}</label>
              <GuestStepper id="enq-guests" value={b.guests} min={x.minGuests} max={x.maxGuests ?? DEFAULT_MAX_GUESTS} onChange={(g) => b.set({ guests: g })} label={F.guests} decLabel={F.fewerGuests} incLabel={F.moreGuests} />
            </div>}
            {x.interpreter !== false ? (
              <label>
                <span>{F.interpreter}</span>
                <select name="interpreter-choice" value={b.interpreter} onChange={(e) => b.set({ interpreter: e.target.value })}>
                  {Object.entries(F.interpreterOpts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
            ) : !card && <span />}
          </div>
          {!card && x.studentRate && <label className="form-row"><span>{x.studentRate.label} · <Yen n={x.studentRate.price} /></span><select id="enq-students" value={b.students} onChange={e => b.set({ students: Number(e.target.value) })}>{Array.from({ length: b.guestsNumber + 1 }, (_, count) => <option key={count} value={count}>{count}</option>)}</select></label>}
          {!card&&b&&<BookingReview lang={lang}/>}
      <div className={card ? "form-row" : "form-row two"}>
            {addOns.length > 0 && (
              <fieldset className="form-addons">
                <legend>{F.addOns}</legend>
                {addOns.map((a) => (
                  <label key={a.id} className="form-check">
                    <input type="checkbox" checked={b.addOns.includes(a.id)} onChange={() => b.toggleAddOn(a.id)} />
                    <span><b>{a.name}</b><small><Fx>{a.price ? `${a.priceFrom && D.fromPrice ? `${D.fromPrice} ` : ""}${yen(a.price)}${a.priceFrom ? D.fromSuffix : ""}` : D.priceOnRequest}</Fx></small></span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>
          {!card && x?.consultationOnly && <div className="form-estimate"><span>{D.consultOnlyPrice}</span><small>{D.consultOnlyNote}{x.perk ? ` ${x.perk}.` : ""}</small></div>}
          {!card && !x?.consultationOnly && <div className="form-estimate" aria-live="polite">
            {b.estimate ? (
              <><span>{[D.estimateH, plans.find((p) => p.id === b.plan)?.label, D.estimateFor(b.guestsNumber), groupPlans && b.date ? (b.estimate.peak ? D.seasonPeak : D.seasonRegular) : ""].filter(Boolean).join(" · ")}</span><b><Yen n={b.estimate.total} /></b><JpyRef n={b.estimate.total} lang={lang} />{provisional ? (b.pricing?.minCharge && b.guestsNumber < b.pricing.minCharge ? <small>{D.minChargeNote(b.pricing.minCharge)}</small> : null) : <small>{groupPlans ? D.priceTotalNote : b.pricing?.minCharge && b.guestsNumber < b.pricing.minCharge ? D.minChargeNote(b.pricing.minCharge) : D.pricePartyNote}. {groupPlans && !b.date ? D.pickDateForSeason : D.estimateNote}</small>}</>
            ) : (
              <><span>{D.estimateH}</span><small>{b.largeParty ? D.largeGroupNote(b.guestsNumber) : D.quoteIndividually}</small></>
            )}
          </div>}
        </>
      )}

      <div className={card ? "form-row" : "form-row two"}>
        <label>
          <span>{F.name}</span>
          <input name="name" type="text" required autoComplete="name" maxLength={120} />
        </label>
        <label>
          <span>{F.email}</span>
          <EmailInput lang={lang} required />
        </label>
      </div>

      {trade && (
        <div className="form-row two">
          <label>
            <span>{F.company}</span>
            <input name="company" type="text" required autoComplete="organization" maxLength={160} />
          </label>
          <label>
            <span>{F.country}</span>
            <input name="country" type="text" autoComplete="country-name" maxLength={80} />
          </label>
        </div>
      )}
      {experience?.terms&&<><input type="hidden" name="listingRevision" value={experience.revision}/><VenueRequest terms={JSON.parse(experience.terms)} min={experience.min||1} max={experience.max||9999} lang={lang}/></>}
      {!experience?.terms&&experience?.revision&&<><input type="hidden" name="listingRevision" value={experience.revision}/>{!!experience.rates?.length&&<label className="form-row"><span>{lang==="ja"?"料金区分":"Rate"}</span><select name="listingRate" required>{experience.rates.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}</select></label>}</>}
      {!trade && !b && !experience?.terms && (
        <div className="form-row two">
          <label>
            <span>{F.dates}</span>
            <input ref={groupDates} name="dates" required={!!camper || !!groupGolf || !!experience?.revision} type={experience?.revision?"date":"text"} placeholder={F.datesHint} maxLength={120} />
          </label>
          <label>
            <span>{F.party}</span>
            <input ref={groupParty} name="party" min={camper ? 1 : groupGolf ? 4 : experience?.min} max={groupGolf ? 16 : experience?.max} required={!!camper || !!groupGolf || !!experience?.revision} type={camper || groupGolf || experience?.revision?"number":"text"} placeholder={camper ? "2" : groupGolf ? "4–16" : F.partyHint} maxLength={60} />
          </label>
        </div>
      )}

      {camper && <div className="form-row two">
        <label><span>{camper.age}</span><input type="number" name="driverAge" min={18} max={110} required /></label>
        <label><span>{camper.licence}</span><input name="licenceRegion" required maxLength={80} pattern=".*\S.*" /></label>
      </div>}
      {groupGolf && <label className="form-row">
        <span>{groupGolf.rounds}</span>
        <select name="rounds" required defaultValue="3">{[1,2,3].map(n => <option key={n} value={n}>{n}</option>)}</select>
      </label>}
      {experience?.slug === geiko && <label className="form-check tea-option">
        <input type="checkbox" name="teaQuote" value="yes" checked={b ? !!b.teaRequested : undefined}
          onChange={event => b?.set({teaRequested:event.currentTarget.checked})} style={{width:18,height:18,minHeight:18,flexShrink:0}} />
        <span>{teaCopy[lang].add}</span>
      </label>}
      <label className="form-row">
        <span>{camper ? camper.note : groupGolf ? groupGolf.hint : b?.quoteRequested ? Q.details : trade ? F.messageTrade : b ? (x?.notesLabel ?? F.notesXp) : F.message}</span>
        <textarea
          name="message" required={!camper && (!b || !!b.quoteRequested)} rows={card ? 3 : b ? 4 : 7} maxLength={camper ? 3700 : groupGolf || experience?.slug === geiko ? 3900 : 4000}
          placeholder={camper || groupGolf ? undefined : b?.quoteRequested ? Q.details : trade ? F.messageTradeHint : b ? (x?.notesHint ?? F.notesXpHint) : F.messageHint}
        />
      </label>

      {/* Honeypot: hidden from people, filled by bots. */}
      <label className="form-hp" aria-hidden="true">
        <span>Website</span>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      {provisional && x && b && (
        <div className="provisional-consent">
          <p>{P.note}</p>
          {EXPERIENCE_PRODUCTS[x.slug].timeOnConfirmation && <p>{checkoutTimeCopy(lang, x.slug)}</p>}
          <p><strong>{P.refund}</strong></p>
          {b.estimate && <p><b>{D.totalCol}: <Yen n={b.estimate.total} /></b></p>}
          {b.guestsNumber < EXPERIENCE_PRODUCTS[x.slug].minCharge && <p>{D.minChargeNote(EXPERIENCE_PRODUCTS[x.slug].minCharge)}</p>}
          <details><summary>{D.cancellationH}</summary>
            <CancellationTable exp={{ cancellationTiers: x.cancellationTiers,cancellationCutoffTime:x.cancellationCutoffTime }} text={x.cancellationText ?? ""} lang={lang} />
          </details>
          <p>{checkoutCancellationCopy(lang, x.slug)}</p>
          <label className="form-check"><input name="checkout_standard" type="checkbox" required /><span>{checkoutStandardCopy(lang, x.slug)}</span></label>
          {checkoutRequiresEligibility(x.slug) && <label className="form-check"><input name="checkout_adult" type="checkbox" required /><span>{checkoutAdultCopy(lang, x.slug)}</span></label>}
          <label className="form-check"><input name="checkout_consent" type="checkbox" required /><span>{P.consent} <a href={`/${lang}/terms/`} target="_blank" rel="noopener">{T.footerTerms}</a></span></label>

        </div>
      )}
      <div className="enquiry-actions">
        <button type="submit" className={card ? "bk-cta" : "contact-cta"} disabled={groupGolf?.preview || status === "sending"}>
          {status === "sending" ? F.sending : provisional ? P.cta : b ? (x?.provisionalCheckout ? Q.heading : x?.ctaLabel ?? F.sendRequest) : F.send} <ArrowRight size={15} />
        </button>
        {!b && <span className="form-privacy">{F.privacy}</span>}
      </div>
      {b && <p className="form-after">{!provisional && (x && EXPERIENCE_PRODUCTS[x.slug] ? teaCopy[lang].note : F.sendRequestNote)} <span className="form-privacy">{F.privacy}</span></p>}

      {status === "failed" && (
        <p className="form-error" role="alert">
          <Mail size={14} /> {provisional ? P.retry : F.failed} <a href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a>
        </p>
      )}
    </form>
  );
}
