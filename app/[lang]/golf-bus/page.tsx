import { GolfPlanNav } from "@/components/site/golf-plan-nav";
import { golfPlans } from "@/lib/golf-plans";
import { serializeJsonLd, absolute } from "@/lib/seo";
import { faqJsonLd } from "@/lib/experience-seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bus, CheckCircle2, MapPin, UserRound, Flag, Search, Send, Mail, CreditCard, BadgeCheck, Clock, Users, JapaneseYen, CalendarX2, ShieldCheck } from "lucide-react";
import { BusGuestReview } from "@/components/site/bus-guest-review";
import { RatingSummary } from "@/components/site/reviews";
import { BusTours } from "@/components/site/bus-tours";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { busCopy } from "@/lib/golfpaq-copy";
import { golfpaqVisible, listedTours, publicToursFrom, readGolfpaqSnapshot, yen } from "@/lib/golfpaq";
import { displayCourseName, loadCourseNames } from "@/lib/golf-courses-db";
import { d1Db, isD1Like } from "@/lib/referral/db";
import { isLang, LANGS } from "@/lib/i18n";
import { socialMeta, withAlternates } from "@/lib/seo";
import { SITE_ORIGIN } from "@/lib/catalog";
import { responsive } from "@/lib/responsive-image";

/** Shared Bus Golf Tours: explain the trip and show verified guest reviews
 *  before the calendar. Hero links let returning visitors skip to dates.
 *  Shown on staging; on production only once
 *  GOLFPAQ_LIVE is set (docs/GOLFPAQ_BUS_TOURS.md). */
interface Props { params: Promise<{ lang: string }> }

export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  // Spanish and French visitors get the English copy here, so search engines are told the
  // English page is the original; Japanese, Korean and (in its main sections) Chinese have their own.
  const translated = lang !== "es" && lang !== "fr";
  const meta = withAlternates(
    socialMeta({ lang, title: lang === "ko" ? "도쿄 출발 합승 버스 골프 투어 | KAMEHAME JAPAN" : "Shared Bus Golf Tours from Tokyo | KAMEHAME JAPAN", description: lang === "ko" ? "신주쿠 또는 오이마치에서 왕복 합승 버스로 이동하는 18홀 골프 투어입니다. 달력에서 날짜와 전체 요금을 확인하고 무료로 문의하시면 여행 제휴사가 결제 안내를 이메일로 보내드립니다." : "18-hole golf with a round-trip shared bus from Shinjuku or Oimachi. Pick a date on the calendar, see the all-in price, send a free enquiry; our travel partner emails you the purchase details.", path: `/${lang}/golf-bus/` }),
    Object.fromEntries(LANGS.filter((l) => l !== "es" && l !== "fr").map((l) => [l, `/${l}/golf-bus/`])),
  );
  return translated ? meta : { ...meta, alternates: { ...meta.alternates, canonical: `${SITE_ORIGIN}/en/golf-bus/` } };
}

export default async function GolfBusPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  let env: Record<string, unknown> | null = null;
  try { env = (await import("cloudflare:workers")).env as Record<string, unknown>; } catch { env = null; }
  if (!golfpaqVisible(env as { KH_ENV?: string; GOLFPAQ_LIVE?: string } | null)) notFound();
  const snapshot = await readGolfpaqSnapshot(env?.READY_STATE as Parameters<typeof readGolfpaqSnapshot>[0]);
  const names = await loadCourseNames(isD1Like(env?.DB) ? d1Db(env!.DB) : null, env?.READY_STATE as Parameters<typeof readGolfpaqSnapshot>[0]);
  const { tours: rawTours, updatedAt } = publicToursFrom(snapshot, new Date(), names);
  // courseEn carries the name for the page's language (the component shows the Japanese name on /ja/).
  const tours = rawTours.map((t) => ({ ...t, courseEn: displayCourseName(t.course, lang, names) }));
  // The browser gets each course text once, in this page's language only (lib/golfpaq.ts listedTours).
  const listed = listedTours(tours, lang === "ja");
  const C = busCopy(lang);
  const openPrices = tours.filter((tour) => !tour.soldOut && tour.perPersonYen > 0).map((tour) => tour.perPersonYen);
  const lowestOpenFare = openPrices.length ? Math.min(...openPrices) : null;
  const startingPrice = lowestOpenFare === null ? null : yen(lowestOpenFare);
  const localizedFare = lang === "en" || lang === "zh-tw";
  const mobileFare = localizedFare ? startingPrice : null;
  const stepIcons = [Search, Send, Mail, CreditCard, BadgeCheck];
  const featureIcons = [Bus, UserRound, Flag, CheckCircle2];
  const glanceIcons = [MapPin, Flag, JapaneseYen, ShieldCheck];
  return (
    <>
      <SiteHeader variant="solid" lang={lang} />
      <GolfPlanNav lang={lang} current="bus" />
      <main className={mobileFare ? "gb gl-plans gb-has-mobile-booking" : "gb gl-plans"} lang={lang}>
        <section className="gb-hero gb-hero-bus">
          <picture>
            <source media="(max-width: 700px)" srcSet={responsive("/images/golf-bus/hero-phone.webp", "full").srcSet} sizes="92vw" />
            <img src="/images/golf-bus/hero-wide.webp" {...responsive("/images/golf-bus/hero-wide.webp", "full")} alt="" fetchPriority="high" />
          </picture>
          <div className="gb-hero-text">
            <p className="gb-eyebrow">KAMEHAME JAPAN · GOLF · SHARED BUS TOURS</p>
            <h1>{lang === "zh-tw" ? "東京出發・高爾夫共乘巴士一日遊" : C.heroTitle}</h1>
            <div className="gb-hero-reviews"><RatingSummary experience="golf-bus" lang={lang} href="#reviews" size={17} /></div>
            <p className="gb-hero-lede">{lang === "en" ? "Depart from Shinjuku or Oimachi for 18 holes and a round-trip bus ride." : lang === "zh-tw" ? "從新宿或大井町出發，搭乘來回巴士，享受 18 洞高爾夫行程。" : C.heroLede}</p>
            {localizedFare && startingPrice && (
              <p className="gb-hero-price">
                <span>{lang === "zh-tw" ? "每人 " : "From "}<strong>{startingPrice}</strong>{lang === "zh-tw" ? " 起" : " per person"}</span>
                <small>{lang === "zh-tw" ? "含稅及預訂手續費" : "Includes tax and booking fee"}</small>
              </p>
            )}
            {localizedFare && <a className="gb-btn gb-btn-big gb-hero-cta" href={tours.length ? "#bus-dates" : "#tours"}>{lang === "zh-tw" ? "查詢出發日期及名額" : "Check availability for your date"}</a>}
            <ul className="gb-features">
              {C.features.map((f, i) => { const Icon = featureIcons[i]; return <li key={f}><Icon size={16} /> {f}</li>; })}
            </ul>
            {!localizedFare && <a className="gb-btn gb-btn-big gb-hero-cta" href="#tours">{C.heroCta}</a>}
          </div>
        </section>

        <section className="gb-glance" aria-label={C.glanceH}>
          <div className="gb-wrap">
            <ul className="gb-glance-list">
              {C.glance.map((g, i) => { const Icon = glanceIcons[i]; return <li key={g.title}><Icon size={18} /><div><b>{g.title}</b><p>{g.body}</p></div></li>; })}
            </ul>
            <p className="gb-glance-more"><a href="#details">{C.glanceMore} ↓</a></p>
          </div>
        </section>

        <section className="gb-about" id="details" aria-labelledby="gb-about-h">
          <div className="gb-wrap">
            <h2 id="gb-about-h">{C.detailsH}</h2>
            <p className="gb-lede">{C.aboutLede}</p>

            <details className="gb-detail">
              <summary><MapPin size={20} /> {C.meetH}</summary>
              <div className="gb-detail-body">
                <p>{C.meetLede}</p>
                <div className="gb-meet gb-meet-row">
                  {C.meetPoints.map((m) => <div key={m.name} className="gb-meet-card"><b>{m.name}</b><p>{m.where}</p><p className="gb-small">{m.access}</p></div>)}
                </div>
                <p className="gb-note"><Clock size={14} /> {C.meetNote}</p>
              </div>
            </details>

            <details className="gb-detail">
              <summary><Clock size={20} /> {C.dayH}</summary>
              <div className="gb-detail-body">
                <ol className="gb-day">
                  {C.day.map((d) => <li key={d.title}><span className="gb-day-time">{d.time}</span><div><b>{d.title}</b><p>{d.body}</p></div></li>)}
                </ol>
                <p className="gb-small">{C.dayNote}</p>
              </div>
            </details>

            <details className="gb-detail">
              <summary><Users size={20} /> {C.playH}</summary>
              <div className="gb-detail-body">
                <div className="gb-good-grid">{C.play.map((g) => <div key={g.title} className="gb-good-card"><b>{g.title}</b><p>{g.body}</p></div>)}</div>
              </div>
            </details>

            <details className="gb-detail">
              <summary><JapaneseYen size={20} /> {C.costH}</summary>
              <div className="gb-detail-body">
                <p>{C.costLede}</p>
                <div className="gb-two-col gb-cost">
                  <div>
                    <h4>{C.costIncludedH}</h4>
                    <table className="gb-cost-table"><tbody>{C.costIncluded.map((r) => <tr key={r.item}><th scope="row"><CheckCircle2 size={15} /> {r.item}</th><td>{r.note}</td></tr>)}</tbody></table>
                  </div>
                  <div>
                    <h4>{C.costExtraH}</h4>
                    <table className="gb-cost-table gb-cost-extra"><tbody>{C.costExtra.map((r) => <tr key={r.item}><th scope="row"><MapPin size={15} /> {r.item}</th><td>{r.note}</td></tr>)}</tbody></table>
                  </div>
                </div>
                {C.costNote && <p className="gb-note"><ShieldCheck size={14} /> {C.costNote}</p>}
              </div>
            </details>

            <details className="gb-detail">
              <summary><CalendarX2 size={20} /> {C.cancelH}</summary>
              <div className="gb-detail-body">
                <p>{C.cancelLede}</p>
                <ul className="gb-list gb-cancel">{C.cancel.map((x) => <li key={x}><CheckCircle2 size={16} /> {x}</li>)}</ul>
                <p className="gb-small">{C.cancelNote}</p>
              </div>
            </details>
          </div>
        </section>

        <div className="gb-wrap"><BusGuestReview lang={lang} tourFare={lowestOpenFare} /></div>

        <BusTours tours={listed.tours} texts={listed.texts} updatedAt={updatedAt} lang={lang} C={C} mobileFare={mobileFare} />

        <section className="gb-steps" aria-labelledby="gb-steps-h">
          <div className="gb-wrap">
            <h2 id="gb-steps-h">{C.stepsH}</h2>
            <ol className="gb-steps-list">
              {C.steps.map((s, i) => { const Icon = stepIcons[i]; return <li key={s.n}><span className="gb-step-icon"><Icon size={22} /></span><span className="gb-step-n">{s.n}</span><b>{s.title}</b><p>{s.body}</p></li>; })}
            </ol>
          </div>
        </section>

        <section className="gb-included" aria-labelledby="gb-incl-h">
          <div className="gb-wrap gb-two-col">
            <div><h2 id="gb-incl-h">{C.includedH}</h2><ul className="gb-list">{C.included.map((x) => <li key={x}><CheckCircle2 size={16} /> {x}</li>)}</ul></div>
            <div><h2>{C.notIncludedH}</h2><ul className="gb-list gb-list-not">{C.notIncluded.map((x) => <li key={x}><MapPin size={16} /> {x}</li>)}</ul></div>
          </div>
        </section>

        <section className="gb-good" aria-labelledby="gb-good-h">
          <div className="gb-wrap">
            <h2 id="gb-good-h">{C.goodH}</h2>
            <div className="gb-good-grid">{C.good.map((g) => <div key={g.title} className="gb-good-card"><b>{g.title}</b><p>{g.body}</p></div>)}</div>
          </div>
        </section>

        <section className="gb-faq" aria-labelledby="gb-faq-h">
          <div className="gb-wrap">
            <h2 id="gb-faq-h">{C.faqH}</h2>
            {C.faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
            <p className="gb-small gb-legal">{lang === "ja" ? "ツアーの契約・販売主体、旅行業登録情報、適用される旅行条件・取消規定は、購入案内に記載します。" : "The seller of the tour, its travel-agency registration and the travel conditions and cancellation rules that apply are stated in the purchase instructions you receive."}</p>
            <div className="gb-cta-row">
              <div className="gb-cta-card"><b>{C.customLinkH}</b><Link className="gb-btn gb-btn-outline" href={`/${lang}/tokyo/mt-fuji-golf-day/`}>{C.customLinkBtn}</Link></div>
              <div className="gb-cta-card"><b>{golfPlans[lang].heading}</b><Link className="gb-btn gb-btn-ghost" href={`/${lang}/golf-tours/`}>{golfPlans[lang].tabs[0]}</Link></div>
            </div>
          </div>
        </section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@graph": [
        { "@type": "CollectionPage", "@id": `${absolute(`/${lang}/golf-bus/`)}#webpage`, url: absolute(`/${lang}/golf-bus/`), name: C.heroTitle, description: C.heroLede, inLanguage: lang, isPartOf: { "@id": `${absolute("/")}#website` } },
        faqJsonLd(C.faq, `/${lang}/golf-bus/`, lang),
        { "@type": "ItemList", name: C.heroTitle, itemListElement: tours.map((tour, index) => ({ "@type": "ListItem", position: index + 1, name: `${tour.date} · ${lang === "ja" ? tour.course : tour.courseEn}`, url: absolute(`/${lang}/golf-bus/`), description: `${tour.pickup} · JPY ${tour.perPersonYen}` })) },
      ] }) }} />
      <SiteFooter lang={lang} />
    </>
  );
}
