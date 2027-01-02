"use client";
import { golfHref, golfPlans } from "@/lib/golf-plans";

import "./golf-validation.css";
import { golfFailure, golfInvalid, golfStep } from "@/lib/golf-funnel";

import { useOverlayHistory } from "./use-overlay-history";
import { EmailRecovery, type RecoveryInfo } from "./email-recovery";

import { WhatsAppInput } from "./whatsapp-input";
import { EmailInput } from "./email-input";
import { collectAttribution } from "@/lib/attribution-client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bus, CalendarDays, Check, ChevronLeft, ChevronRight, ShieldCheck, Users, Utensils, X } from "lucide-react";
import { GOLFPAQ_RENTAL_JPY, GOLFPAQ_SHOE_RENTAL_JPY, enquiryTotal, yen, type ListedTour as PublicTour, type TourText } from "@/lib/golfpaq";
import type { BusCopy } from "@/lib/golfpaq-copy";
import type { Lang } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import Link from "next/link";
import { GOLF_TRAVEL_COPY, golfReturnHref, readGolfTravelQuery, type GolfTransferChoice } from "@/lib/golf-travel";
import { responsive } from "@/lib/responsive-image";
import { busDateLabel, busMonthLabel, busPageCopy, busUpdatedLabel } from "@/lib/golfpaq-page-copy";

const seatsText = (tpl: string, n: number) => { const [one, many] = tpl.split("|"); return (n === 1 || !many ? one : many).replace("{n}", String(n)); };
const FALLBACK_IMG = "/images/golf-gallery-10-golf-course.webp";
const MAX_PEOPLE = 8;
/** The course name for the page's language: English names on the English pages. */
const courseName = (t: PublicTour, lang: Lang) => (lang === "ja" ? t.course : t.courseEn || t.course);
/** Departure point and via-stop in the page language (the feed names them in English). */
const areaOf = (a: string, C: BusCopy) => C.areaNames[a] ?? a;
const viaOf = (v: string | undefined, C: BusCopy) => (v ? ` · ${C.viaNames[v] ?? v}` : "");

const dateLabel = (d: string, lang: Lang) => {
  const written = busDateLabel(d, lang);
  if (written) return written;
  const x = new Date(`${d}T00:00:00Z`);
  return lang === "ja" ? `${x.getUTCMonth() + 1}月${x.getUTCDate()}日（${"日月火水木金土"[x.getUTCDay()]}）` : x.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
};
const monthLabel = (m: string, lang: Lang) => { const [y, mm] = m.split("-").map(Number); const written = busMonthLabel(y, mm, lang); if (written) return written; return lang === "ja" ? `${y}年${mm}月` : new Date(Date.UTC(y, mm - 1, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }); };

/** The lunch tag: included, a voucher, no lunch break (through play), or available at the clubhouse for pay. */
function Lunch({ t, C }: { t: PublicTour; C: BusCopy }) {
  const { lunch, throughPlay } = t.departure;
  const label = lunch === "included" ? C.lunchIncluded : lunch === "subsidy" ? C.lunchSubsidy : throughPlay ? C.throughPlay : C.lunchNot;
  return <span className="gb-tag"><Utensils size={12} /> {label}</span>;
}

/** The calendar, the filters, the catalogue, the enquiry form and the thank-you screen. */
/** `texts` holds each distinct course text once; a tour points at its entry (lib/golfpaq.ts listedTours). */
export function BusTours({ tours, texts, updatedAt, lang, C, mobileFare }: { tours: PublicTour[]; texts: TourText[]; updatedAt: string | null; lang: Lang; C: BusCopy; mobileFare?: string | null }) {
  const [day, setDay] = useState(""), [people, setPeople] = useState(1), [area, setArea] = useState("");
  const [chosen, setChosen] = useState<PublicTour | null>(null);
  const { view: tourId, show: showTour, close: closeTour } = useOverlayHistory<PublicTour["id"]>();
  const open = tours.find((tour) => tour.id === tourId);
  const [visibleDays, setVisibleDays] = useState(7);
  const [flash, setFlash] = useState(0);
  const [fromFuji, setFromFuji] = useState(false);
  const [requestedDate, setRequestedDate] = useState("");
  const [returnTransfer, setReturnTransfer] = useState<GolfTransferChoice | "">("");
  const travelCopy = GOLF_TRAVEL_COPY[lang];
  useEffect(() => {
    const query = readGolfTravelQuery(new URLSearchParams(window.location.search), MAX_PEOPLE);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate validated browser query after SSR without server/client markup mismatch
    if (query.golfers) setPeople(query.golfers);
    if (query.date) { setDay(query.date); setRequestedDate(query.date); }
    setFromFuji(query.fromFuji);
    if (query.transfer) setReturnTransfer(query.transfer);
  }, []);
  const formRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pickRef = useRef<HTMLDivElement>(null);
  // A floating "Calendar" button while the calendar is scrolled off the top and the list is still on screen (the rows get long).
  const [fab, setFab] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const pick = pickRef.current?.getBoundingClientRect(), list = listRef.current?.getBoundingClientRect();
      setFab(!!pick && !!list && pick.bottom < 0 && list.bottom > window.innerHeight * 0.4);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll); check();
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  const toCalendar = () => pickRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const months = useMemo(() => [...new Set(tours.map((t) => t.date.slice(0, 7)))].sort(), [tours]);
  const areas = useMemo(() => [...new Set(tours.map((t) => t.departure.area))].sort(), [tours]);
  // The golfers filter never offers more than the largest open tour can take.
  const maxSeats = useMemo(() => Math.min(MAX_PEOPLE, Math.max(1, ...tours.filter((t) => !t.soldOut).map((t) => t.seats))), [tours]);
  const filtered = useMemo(() => tours.filter((t) => (!day || t.date === day) && (!area || t.departure.area === area) && (t.soldOut || t.seats >= people)), [tours, day, area, people]);
  const noSeatsOnDay = !!day && !filtered.some((t) => !t.soldOut && t.seats >= people);
  const nearbyDates = useMemo(() => [...new Set(tours.filter((t) => !t.soldOut && t.seats >= people && (!area || t.departure.area === area) && t.date !== day).map((t) => t.date))]
    .sort((a, b) => Math.abs(Date.parse(a) - Date.parse(day)) - Math.abs(Date.parse(b) - Date.parse(day)) || a.localeCompare(b)).slice(0, 3), [tours, day, people, area]);
  function selectTour(t: PublicTour) {
    setChosen(t);
    if (chosen?.id === t.id) formRef.current?.scrollIntoView({ behavior: "smooth" });
    track("bus_tour_select", { tour_id: t.id, date: t.date });
  }
  /** Cards bundled per date, each date a horizontally scrolling row. */
  const groups = useMemo(() => { const m = new Map<string, PublicTour[]>(); for (const t of filtered) { (m.get(t.date) ?? m.set(t.date, []).get(t.date)!).push(t); } return [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([d, list]) => [d, [...list].sort((a, b) => Number(a.soldOut) - Number(b.soldOut))] as [string, PublicTour[]]); }, [filtered]);
  useEffect(() => { if (chosen) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [chosen]);
  useEffect(() => { if (!flash) return; const id = setTimeout(() => setFlash(0), 700); return () => clearTimeout(id); }, [flash]);
  const hero = busPageCopy(lang).hero;
  const updatedText = updatedAt ? (busUpdatedLabel(updatedAt, lang) ?? new Date(updatedAt).toLocaleString(lang === "ja" ? "ja-JP" : "en-GB", { timeZone: "Asia/Tokyo", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) + " JST" : null;
  /** A tap on the calendar: filter, then make the change visible (scroll to the list and flash it). */
  const pick = (d: string, scroll = false) => {
    if (d && d !== day) golfStep("golf-bus", "date_selected");
    setDay(d);
    if (scroll) { setFlash(Date.now()); listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }
  };

  return (
    <section className="gb-tours" id="tours" aria-labelledby="gb-tours-h">
      <div className="gb-wrap">
        <h2 id="gb-tours-h">{C.toursH}</h2>
        <p className="gb-lede">{C.toursLede}</p>
        {fromFuji && <p className="gb-note"><Link href={golfReturnHref(lang, people, day || requestedDate, returnTransfer)}>{travelCopy.returnCta} →</Link></p>}
        <div className="gb-pick" id="bus-dates" ref={pickRef}>
        {tours.length > 0 && <Calendar tours={tours} months={months} day={day} people={people} area={area} onPick={pick} lang={lang} C={C} />}
        <div className="gb-filters">
          <label><span>{C.filterGolfers}</span><select value={people} onChange={(e) => setPeople(Number(e.target.value))}>{Array.from({ length: Math.max(maxSeats, people) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <label><span>{C.filterDeparture}</span><select value={area} onChange={(e) => setArea(e.target.value)}><option value="">{C.allDepartures}</option>{areas.map((a) => <option key={a} value={a}>{areaOf(a, C)}</option>)}</select></label>
          {updatedText && <span className="gb-updated">{C.updated}: {updatedText}</span>}
        </div>
        </div>
        <div className="gl-next">
          <Link className="gl-option-link" href={golfHref(lang,"custom",people,day)}>{golfPlans[lang].datesLink}</Link>
          {people >= 4 && <Link className="gl-option-link" href={golfHref(lang,"group",people,day)}>{golfPlans[lang].groupLink}</Link>}
        </div>
        <div className="gb-how">
          <b><ShieldCheck size={16} /> {C.howH}</b>
          <p>{C.howBody} {C.howAvailability}</p>
        </div>
        {fab && !chosen && !open && (
          <button type="button" className="gb-fab" onClick={toCalendar}><CalendarDays size={18} /> <span>{day ? dateLabel(day, lang) : C.fabCalendar}</span></button>
        )}
        <div ref={listRef} className={`gb-results${flash ? " flash" : ""}`} aria-live="polite">
          {day && <p className="gb-showing">{C.calShowing} <b>{dateLabel(day, lang)}</b> · <button type="button" className="gb-link" onClick={() => pick("")}>{C.calAny}</button></p>}
          {fromFuji && noSeatsOnDay && tours.length > 0 && <div className="gb-how">
            <p>{travelCopy.noSeats}</p>
            {nearbyDates.length > 0 && <><b>{travelCopy.nearDates}</b><div className="gb-filters">{nearbyDates.map(d => <button type="button" className="gb-btn gb-btn-outline gb-btn-small" key={d} onClick={() => pick(d)}>{dateLabel(d, lang)}</button>)}</div></>}
            <Link className="gb-link" href={golfReturnHref(lang, people, day || requestedDate, returnTransfer)}>{travelCopy.returnCta}</Link>
          </div>}
          {tours.length === 0 ? <p className="gb-empty">{C.unavailable}</p> : filtered.length === 0 ? <p className="gb-empty">{C.noMatch}</p> : (
            <div className="gb-days">
              {groups.slice(0, visibleDays).map(([d, list]) => (
                <section key={d} className="gb-day-group" aria-label={dateLabel(d, lang)}>
                  <h3 className="gb-day-h">{dateLabel(d, lang)} <span>{seatsText(C.dayCount, list.length).replace("{open}", String(list.filter((t) => !t.soldOut).length))}</span></h3>
                  <ul className="gb-row">
                    {list.map((t) => (
                      <li key={t.id} className={`gb-card${chosen?.id === t.id ? " on" : ""}${t.soldOut ? " sold" : ""}`}>
                        <div className="gb-photo"><img src={t.imageUrl ?? FALLBACK_IMG} {...responsive(t.imageUrl ?? FALLBACK_IMG, "tile")} alt="" loading="lazy" decoding="async" /><span className="gb-date">{dateLabel(t.date, lang)}</span>{t.soldOut ? <span className="gb-seats gb-seats-sold">{C.soldOut}</span> : <span className="gb-seats"><Users size={13} /> {seatsText(C.seatsLeft, t.seats)}</span>}</div>
                        <div className="gb-body">
                          <h3>{courseName(t, lang)}</h3>
                          {lang !== "ja" && t.area && <p className="gb-area">{t.area}</p>}
                          <p className="gb-meta"><Bus size={14} /> {areaOf(t.departure.area, C)}{viaOf(t.departure.via, C)}{t.departure.time ? ` · ${C.departs} ${t.departure.time}` : ""}</p>
                          <div className="gb-tags"><Lunch t={t} C={C} />{t.departure.throughPlay && t.departure.lunch !== "not_included" && <span className="gb-tag">{C.throughPlay}</span>}</div>
                          <p className="gb-price"><b>{yen(t.perPersonYen)}</b> <span>{C.perPerson}</span></p>
                          <p className="gb-incl">{C.includesLine}</p>
                          {t.soldOut ? <button type="button" className="gb-btn gb-btn-sold" disabled aria-disabled="true">{C.soldOut}</button> : <button type="button" className="gb-btn" onClick={() => selectTour(t)}>{C.enquireBtn}</button>}
                          <p className="gb-nopay">{t.soldOut ? " " : C.noPayment}</p>
                          <button type="button" className="gb-btn gb-btn-ghost gb-btn-small" onClick={() => showTour(t.id)}>{C.details}</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              {groups.length > visibleDays && <button type="button" className="gb-btn gb-btn-outline" onClick={() => setVisibleDays(n => n + 7)}>
                {{ en: "Show more dates",
  ko: "더 많은 날짜 보기", ja: "さらに日程を見る", "zh-tw": "查看更多日期", fr: "Voir plus de dates", es: "Ver más fechas" }[lang]}
              </button>}
            </div>
          )}
        </div>
        <div ref={formRef}>
          {chosen && <Enquiry key={chosen.id} tour={chosen} initialPeople={people} lang={lang} C={C} onBack={() => setChosen(null)} />}
        </div>
      </div>
      {mobileFare && !chosen && !open && (
        <div className="gb-mobile-booking">
          <p className="gb-mobile-fare">
            <span>{hero?.priceBefore}<strong>{mobileFare}</strong>{lang === "zh-tw" && hero?.priceAfter}</span>
            <small>{hero?.mobileIncluded}</small>
          </p>
          <a className="gb-btn" href="#bus-dates" aria-label={hero?.mobileAria}>{hero?.mobileCta}</a>
        </div>
      )}
      {open && <TourSheet tour={open} text={open.text === undefined ? undefined : texts[open.text]} lang={lang} C={C} onClose={closeTour} onEnquire={(t) => { closeTour(); selectTour(t); }} />}
    </section>
  );
}

/** A month grid of the published dates: green when seats are available, grey
 *  when every tour that day is sold out. A tap selects the day; the button
 *  under the grid says how many tours that is and jumps to the list. */
function Calendar({ tours, months, day, people, area, onPick, lang, C }: { tours: PublicTour[]; months: string[]; day: string; people: number; area: string; onPick: (d: string, scroll?: boolean) => void; lang: Lang; C: BusCopy }) {
  const [month, setMonth] = useState(() => (months.includes(day.slice(0, 7)) ? day.slice(0, 7) : months[0]));
  // Synchronize changed selection during render, not in a post-paint effect.
  // Remember the input so manual month navigation remains independent.
  const selectionKey = JSON.stringify([day, months]);
  const [previousSelectionKey, setPreviousSelectionKey] = useState(selectionKey);
  if (selectionKey !== previousSelectionKey) {
    setPreviousSelectionKey(selectionKey);
    if (day && months.includes(day.slice(0, 7))) setMonth(day.slice(0, 7));
  }
  // Per day: tours that can take the chosen party (open, enough seats, matching departure) and the seats they have between them;
  // the cell shows the seats, so a pair can see at a glance that a "1" is not for them.
  const byDay = useMemo(() => {
    const m = new Map<string, { open: number; seats: number; sold: number }>();
    for (const t of tours) {
      const e = m.get(t.date) ?? { open: 0, seats: 0, sold: 0 };
      if (!t.soldOut && t.seats >= people && (!area || t.departure.area === area)) { e.open++; e.seats += t.seats; } else e.sold++;
      m.set(t.date, e);
    }
    return m;
  }, [tours, people, area]);
  const idx = months.indexOf(month);
  const [y, mm] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, mm - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(Date.UTC(y, mm, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
  while (cells.length % 7) cells.push(null);
  const matching = day ? tours.filter((t) => t.date === day && (!area || t.departure.area === area) && (t.soldOut || t.seats >= people)).length : 0;
  return (
    <div className="gb-cal" role="group" aria-label={C.calH}>
      <div className="gb-cal-head">
        <button type="button" className="gb-cal-nav" onClick={() => setMonth(months[idx - 1])} disabled={idx <= 0} aria-label={C.calPrev}><ChevronLeft size={18} /></button>
        <b>{monthLabel(month, lang)}</b>
        <button type="button" className="gb-cal-nav" onClick={() => setMonth(months[idx + 1])} disabled={idx < 0 || idx >= months.length - 1} aria-label={C.calNext}><ChevronRight size={18} /></button>
      </div>
      <div className="gb-cal-grid">
        {C.weekdays.map((w) => <span key={w} className="gb-cal-wd">{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} className="gb-cal-empty" />;
          const e = byDay.get(d);
          const cls = !e ? "gb-cal-day none" : e.open > 0 ? "gb-cal-day open" : "gb-cal-day sold";
          const label = e ? `${dateLabel(d, lang)}: ${e.open > 0 ? seatsText(C.seatsLeft, e.seats) : C.calLegendSold}` : dateLabel(d, lang);
          return <button key={d} type="button" className={`${cls}${day === d ? " on" : ""}`} disabled={!e} aria-pressed={day === d} aria-label={label} onClick={() => onPick(day === d ? "" : d)}><span>{Number(d.slice(8))}</span>{e && <i>{e.open > 0 ? e.seats : ""}</i>}</button>;
        })}
      </div>
      <div className="gb-cal-legend">
        <span><i className="open" /> {C.calLegendOpen}</span><span><i className="sold" /> {C.calLegendSold}</span>
      </div>
      <div className="gb-cal-action">
        {day
          ? <button type="button" className="gb-btn gb-btn-small" onClick={() => onPick(day, true)}>{seatsText(C.calShow, matching).replace("{d}", dateLabel(day, lang))} ↓</button>
          : <span className="gb-small">{C.calNone} · {C.calHint}</span>}
        {day && <button type="button" className="gb-chip" onClick={() => onPick("")}>{C.calAny}</button>}
      </div>
    </div>
  );
}

function TourSheet({ tour, text, lang, C, onClose, onEnquire }: { tour: PublicTour; text?: TourText; lang: Lang; C: BusCopy; onClose: () => void; onEnquire: (t: PublicTour) => void }) {
  useEffect(() => { const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey); }, [onClose]);
  useEffect(() => { const prev = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = prev; }; }, []);
  const ja = lang === "ja";
  // The partner's text in the page's language; on non-Japanese pages only once the cron has translated it.
  const { highlights, schedule, notes, pending } = text ?? {};
  const lunch = tour.departure.lunch === "included" ? C.lunchIncluded : tour.departure.lunch === "subsidy" ? C.lunchSubsidy : tour.departure.throughPlay ? C.sheetLunchThrough : C.sheetLunchExtra;
  return (
    <div className="gb-sheet" role="dialog" aria-modal="true" aria-label={courseName(tour, lang)} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="gb-sheet-box">
        <button type="button" className="gb-close" onClick={onClose} aria-label={C.close}><X size={18} /></button>
        <img src={tour.imageUrl ?? FALLBACK_IMG} alt="" />
        <h3>{courseName(tour, lang)}</h3>
        {!ja && tour.area && <p className="gb-area">{tour.area}</p>}
        <dl className="gb-facts">
          <dt>{C.sheetDate}</dt><dd>{dateLabel(tour.date, lang)}</dd>
          <dt>{C.departure}</dt><dd>{areaOf(tour.departure.area, C)}{viaOf(tour.departure.via, C)}{tour.departure.time ? ` · ${C.departs} ${tour.departure.time}` : ""}</dd>
          <dt>{C.sheetPlay}</dt><dd>{C.selfPlay}{tour.departure.throughPlay ? ` · ${C.throughPlayShort}` : ""}</dd>
          <dt>{C.sheetLunch}</dt><dd>{lunch}</dd>
          <dt>{C.sheetCart}</dt><dd>{tour.cartIncluded ? C.cartIncluded : C.cartNot}</dd>
          <dt>{C.sheetSeats}</dt><dd>{tour.soldOut ? C.soldOut : seatsText(C.seatsLeft, tour.seats)}</dd>
          <dt>{C.sheetPrice}</dt><dd><b>{yen(tour.perPersonYen)}</b> {C.perPerson} · {C.includesLine}</dd>
        </dl>
        {tour.departure.noteKeys?.length ? <ul className="gb-sheet-notes">{tour.departure.noteKeys.map((k) => <li key={k}>{C.departureNotes[k]}</li>)}</ul> : null}
        {highlights && <><h4>{C.highlightsH}</h4><p className="gb-pre">{highlights}</p></>}
        {schedule && <><h4>{C.scheduleH}</h4><p className="gb-pre">{schedule}</p></>}
        {notes?.length ? <><h4>{C.notesH}</h4><ul>{notes.map((n, i) => <li key={i}>{n}</li>)}</ul></> : null}
        {!ja && pending && <p className="gb-small gb-pending">{C.enPending}</p>}
        <div className="gb-sheet-actions">
          {tour.soldOut ? <button type="button" className="gb-btn gb-btn-sold" disabled aria-disabled="true">{C.soldOut}</button> : <button type="button" className="gb-btn" onClick={() => onEnquire(tour)}>{C.enquireBtn}</button>}
          <button type="button" className="gb-btn gb-btn-ghost" onClick={onClose}>{C.close}</button>
        </div>
      </div>
    </div>
  );
}

interface GolferRow { name: string; clubs: boolean; hand: "right" | "left"; shoes: boolean; shoeSize: string }
const emptyGolfer = (): GolferRow => ({ name: "", clubs: false, hand: "right", shoes: false, shoeSize: "" });

export function Enquiry({ tour, initialPeople, lang, C, onBack }: { tour: PublicTour; initialPeople: number; lang: Lang; C: BusCopy; onBack: () => void }) {
  const maxPeople = Math.max(1, Math.min(MAX_PEOPLE, tour.seats));
  const [people, setPeople] = useState(Math.min(Math.max(initialPeople, 1), maxPeople));
  const [golfers, setGolfers] = useState<GolferRow[]>(() => Array.from({ length: MAX_PEOPLE }, emptyGolfer));
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [hotel, setHotel] = useState(""), [note, setNote] = useState(""), [consent, setConsent] = useState(false), [website, setWebsite] = useState("");
  const [receipt, setReceipt] = useState<RecoveryInfo>();
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle"), [error, setError] = useState<string | null>(null), [reference, setReference] = useState("");
  const started = useRef(false);
  const [requestId] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : ""));
  // The party is the first `people` rows; the lead golfer's name is the contact name.
  const party = golfers.slice(0, people).map((g, i) => (i === 0 ? { ...g, name: name } : g));
  const renters = party.filter((g) => g.clubs).length, shoeRenters = party.filter((g) => g.shoes).length;
  const money = enquiryTotal(tour.perPersonYen, people, renters, shoeRenters);
  // The thank-you replaces a long form, so bring it into view; an error likewise (the submit button sits at the bottom).
  const doneRef = useRef<HTMLDivElement>(null), errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (status === "done") doneRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [status]);
  useEffect(() => { if (error) errorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [error]);
  const setGolfer = (i: number, patch: Partial<GolferRow>) => setGolfers((rows) => rows.map((g, k) => (k === i ? { ...g, ...patch } : g)));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!consent || status === "sending") return;
    setStatus("sending"); setError(null);
    try {
      const phone = String(new FormData(e.currentTarget).get("phone") ?? "");
      const payload = {
        id: tour.id, date: tour.date, people, rental: renters > 0, renters, name, email, phone, hotel, note, lang, consent, request_id: requestId, website,
        golfers: party.map((g) => ({ name: g.name.trim(), clubs: g.clubs, hand: g.hand, shoes: g.shoes, shoeSize: g.shoes ? g.shoeSize.trim() : "" })),
      };
      const r = await fetch("/api/golfpaq/enquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({...payload, attribution: await collectAttribution().catch(() => undefined)}) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; reference?: string; recovery?: string; duplicate?: boolean; error?: string };
      if (!r.ok || !j.ok) {
        golfFailure("golf-bus", r.status >= 500 ? "submit_unavailable" : "submit_rejected");
        setError(C.errors[j.error ?? ""] ?? C.errors.default);
        setStatus("idle");
        return;
      }
      setReceipt({ email, token: j.recovery });
      setReference(j.reference ?? ""); setStatus("done");
      if (j.duplicate || website) return;
      golfStep("golf-bus", "request_received", requestId);
      const event = {
        enquiry_id: requestId, experience: "golf-bus", enquiry_kind: "guest", language: lang,
        tour_id: tour.id, date: tour.date, golfers: people, party_size: people,
        rentals: renters, shoes: shoeRenters, value: money.total, currency: "JPY",
      };
      track("bus_tour_enquiry", { ...event, booking_reference: j.reference });
      // The live GTM container uses this shared event for GA4 and the Meta Lead pixel.
      track("enquiry_sent", event);
    } catch {
      golfFailure("golf-bus", "submit_interrupted");
      setError(C.errors.default);
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div className="gb-form gb-done" role="status" ref={doneRef}>
        <h3>{C.doneH}</h3>
        {C.doneLines.map((l) => <p key={l}>{l}</p>)}
        {receipt && <EmailRecovery info={receipt} lang={lang} />}
        <p className="gb-ref">{C.doneRef}: <code>{reference}</code></p>
        <p className="gb-small">{courseName(tour, lang)} · {dateLabel(tour.date, lang)} · {people} {C.golfers.toLowerCase()}{renters ? ` · ${C.summaryRental} ×${renters}` : ""}{shoeRenters ? ` · ${C.summaryShoes} ×${shoeRenters}` : ""} · {C.summaryTotal} <b>{yen(money.total)}</b></p>
        <button type="button" className="gb-btn gb-btn-outline gb-btn-small gb-done-again" onClick={onBack}>{C.doneAgain}</button>
      </div>
    );
  }
  return (
    <form className="gb-form" onSubmit={submit} id="enquiry"
      onFocusCapture={() => {
        if (started.current) return;
        started.current = true;
        golfStep("golf-bus", "form_started");
      }}
      onInvalidCapture={(e) => golfInvalid("golf-bus", e.currentTarget, e.target)}>
      <button type="button" className="gb-btn gb-btn-ghost gb-btn-small gb-back" onClick={onBack}><ChevronLeft size={16} /> {C.back}</button>
      <h3>{C.formH}</h3>
      <p className="gb-chosen"><b>{courseName(tour, lang)}</b> · {dateLabel(tour.date, lang)} · {areaOf(tour.departure.area, C)}{viaOf(tour.departure.via, C)}{tour.departure.time ? ` · ${C.departs} ${tour.departure.time}` : ""}</p>
      <div className="gb-fields">
        <label><span>{C.golfers}</span><select name="people" value={people} onChange={(e) => setPeople(Number(e.target.value))}>{Array.from({ length: maxPeople }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}</select><small>{C.golfersMax.replace("{n}", String(tour.seats))}</small></label>
      </div>

      <div className="gb-party">
        <h4>{C.partyH}</h4>
        <p className="gb-small">{C.partyLede}</p>
        <div className="gb-party-rows">
          {party.map((g, i) => (
            <div key={i} className="gb-golfer">
              <div className="gb-golfer-head"><b>{C.golferN.replace("{n}", String(i + 1))}</b>{i === 0 && <span className="gb-tag">{C.golferLead}</span>}</div>
              <div className="gb-golfer-fields">
                <label className="gb-golfer-name"><span>{C.golferName}</span>{i === 0
                  ? <input required name="name" pattern={String.raw`.*\S.*`} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" />
                  : <input name={`golfer_${i}_name`} value={g.name} onChange={(e) => setGolfer(i, { name: e.target.value })} maxLength={80} />}</label>
                <label className="gb-check"><input type="checkbox" name={`golfer_${i}_clubs`} checked={g.clubs} onChange={(e) => setGolfer(i, { clubs: e.target.checked })} /> <span>{C.golferClubs}</span></label>
                {g.clubs && <label className="gb-golfer-hand"><span>{C.golferHand}</span><select name={`golfer_${i}_hand`} value={g.hand} onChange={(e) => setGolfer(i, { hand: e.target.value === "left" ? "left" : "right" })}><option value="right">{C.handRight}</option><option value="left">{C.handLeft}</option></select></label>}
                <label className="gb-check"><input type="checkbox" name={`golfer_${i}_shoes`} checked={g.shoes} onChange={(e) => setGolfer(i, { shoes: e.target.checked })} /> <span>{C.golferShoes}</span></label>
                {g.shoes && <label className="gb-golfer-size"><span>{C.golferShoeSize}</span><input name={`golfer_${i}_shoe_size`} value={g.shoeSize} onChange={(e) => setGolfer(i, { shoeSize: e.target.value })} maxLength={12} placeholder={C.shoeSizeHint} /></label>}
              </div>
            </div>
          ))}
        </div>
        {party.some((g) => g.shoes) && <p className="gb-small">{C.shoesNote}</p>}
      </div>

      <dl className="gb-summary" aria-live="polite">
        <dt>{C.summaryPerPerson}</dt><dd>{yen(tour.perPersonYen)} {C.perPerson} × {people} = <b>{yen(money.tours)}</b></dd>
        {renters > 0 && <><dt>{C.summaryRental}</dt><dd>{yen(GOLFPAQ_RENTAL_JPY)} {C.perPerson} × {renters} = <b>{yen(money.rentals)}</b></dd></>}
        {shoeRenters > 0 && <><dt>{C.summaryShoes}</dt><dd>{yen(GOLFPAQ_SHOE_RENTAL_JPY)} {C.perPerson} × {shoeRenters} = <b>{yen(money.shoes)}</b></dd></>}
        <dt className="gb-total">{C.summaryTotal}</dt><dd className="gb-total"><b>{yen(money.total)}</b> <small>{C.taxIncluded}</small></dd>
      </dl>
      <p className="gb-small">{C.includesLine}. {C.howAvailability}</p>
      <div className="gb-fields">
        <label><span>{C.email}</span><EmailInput golf required lang={lang} onValue={setEmail} /></label>
        <div className="gb-phone" role="group" aria-label={C.phone}>
          <span>{C.phone}</span>
          <WhatsAppInput lang={lang} name="phone" ariaLabel={C.phone} />
        </div>
        <label className="gb-full"><span>{C.hotel}</span><input name="hotel" value={hotel} onChange={(e) => setHotel(e.target.value)} maxLength={120} placeholder={C.hotelHint} /></label>
        <label className="gb-full"><span>{C.notes}</span><textarea name="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={3} placeholder={C.notesHint} /></label>
        <label className="gb-hp" aria-hidden="true"><input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>
      <label className="gb-check gb-consent"><input type="checkbox" name="consent" checked={consent} onChange={(e) => setConsent(e.target.checked)} required /> <span>{C.consent}</span></label>
      <div className="gb-how gb-how-form"><b><ShieldCheck size={16} /> {C.howH}</b><p>{C.howBody}</p></div>
      {error && <p className="gb-error" role="alert" ref={errorRef}>{error}</p>}
      <button type="submit" className="gb-btn gb-btn-big" disabled={status === "sending" || !consent}>{status === "sending" ? C.sending : C.send}</button>
      <p className="gb-nopay"><Check size={13} /> {C.noPayment}</p>
    </form>
  );
}
