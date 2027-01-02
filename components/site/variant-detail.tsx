import { GolfPlanNav } from "@/components/site/golf-plan-nav";
import { golfPlans } from "@/lib/golf-plans";
import { groupGolfCopy } from "@/lib/group-golf";
import { bookingSchedule } from "@/lib/booking-schedule";
import { activityFacts, plannedActivity } from "@/lib/activity-planning";
import { withKyotoFacts } from "@/lib/kyoto-planning";
import { BookingFacts, ExperienceFacts } from "@/components/site/experience-facts";
import { experienceFacts, experienceJsonLd } from "@/lib/experience-seo";
import { serializeJsonLd } from "@/lib/seo";
import golfPageStyles from "./golf-page.module.css";
import { SupportBanner } from "@/components/site/support-banner";
import { golfPlanningCopy } from "@/lib/golf-planning-copy";
import Link from "next/link";
import { Check, Clock3, Wine } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "@/components/site/breadcrumb";
import { BookingProvider, type BookingExperience } from "@/components/site/booking-context";
import { StickyRequestBar } from "@/components/site/sticky-request-bar";
import { ReviewList } from "@/components/site/review-list";
import { ReviewSummaryPanel } from "@/components/site/reviews";
import { CancellationTable } from "@/components/site/cancellation-table";
import { GolfGallery, type GolfPhoto } from "@/components/site/golf-gallery";
import { GolfGuideSample } from "@/components/site/golf-guide-sample";
import { GolfGuestReview } from "@/components/site/golf-guest-review";
import { GolfOptions } from "@/components/site/golf-options";
import { GolfRequestForm } from "@/components/site/golf-request-form";
import { GolfInclusions } from "@/components/site/golf-inclusions";
import { GolfTransfer } from "@/components/site/golf-transfer";
import { GolfClubRental } from "@/components/site/golf-club-rental";
import { CLUB_RENTAL_COPY } from "@/lib/golf-club-rental";
import { isArrangement } from "@/lib/golf-prices";
import { busCopy } from "@/lib/golfpaq-copy";
import { CONTACT_EMAIL } from "@/lib/contact";
import { countOf, listPrice, perPersonOf, perPersonRefText, pricingForVariant, tierTotal, yen } from "@/lib/pricing";
import { Fx, FxNote } from "@/components/site/money";
import { cancellationFor, catalogFor, cityBySlug, previewsFor, type Experience } from "@/lib/catalog";
import { articleDate, articlesForExperience } from "@/lib/articles";
import { REVIEWS_PUBLISHED, reviewsFor, type Review } from "@/lib/published-reviews";
import { verifiedGolfAggregate, PRIVATE_GOLF_EXPERIENCE } from "@/lib/site-golf-reviews-context";
import { langHome, t, type Lang } from "@/lib/i18n";
import { responsive } from "@/lib/responsive-image";

/** The golf page (one URL, two areas, three party sizes). In order: a short
 *  title block, the photos, the one options panel (beside the photos on wide
 *  screens, under them on phones), what the day is, the inclusion grid, the
 *  transfer section, reviews,
 *  how the day goes, FAQ with the read-only price table, the single request
 *  form, the terms. The panel, the sticky bar and the form share one booking
 *  state, so the area and the party size are chosen once. */
/** A paragraph as its sentences: split after "。" in Japanese and Chinese, after ". " elsewhere. */
function sentences(text: string, lang: Lang): string[] {
  if (lang === "ja" || lang === "zh-tw") {
    // Split after "。" only outside brackets, so "（税込。2名20,000円…）" stays in one bullet.
    const out: string[] = [];
    let cur = "", depth = 0;
    for (const ch of text) {
      cur += ch;
      if (ch === "（" || ch === "(") depth++;
      else if (ch === "）" || ch === ")") depth = Math.max(0, depth - 1);
      else if (ch === "。" && depth === 0) { out.push(cur); cur = ""; }
    }
    if (cur.trim()) out.push(cur);
    return out.map((x) => x.trim()).filter(Boolean);
  }
  return text.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý¥])/).map((x) => x.trim()).filter(Boolean);
}

/** `clubRental`: the chosen-model club rental option (lib/golf-club-rental.ts), on only for the unlisted preview page while the owner reviews it. */
/** golfWays: show the cards to the shared-bus tours and the landing that compares the two (only while those pages are live). */
export function VariantDetail({ exp, lang, clubRental = false, golfWays = false, golfReviews }: { exp: Experience; lang: Lang; clubRental?: boolean; golfWays?: boolean; golfReviews?: Review[] }) {
  const W = golfWays ? busCopy(lang) : null;
  const T = t(lang);
  const D = T.detail;
  const vc = exp.variantCopy!;
  const variants = exp.variants!;
  const H = vc.headings;
  const O = vc.options;
  const city = cityBySlug(exp.city, lang) ?? previewsFor(lang).cities.find((c) => c.slug === exp.city)!;
  const { experiences } = catalogFor(lang);
  const reading = articlesForExperience(exp.slug, lang);
  const moreInCity = experiences.filter((e) => e.city === exp.city && e.slug !== exp.slug).slice(0, 4);
  // The hero photo leads and the gallery follows, one fixed order for both areas; `gallery` never repeats the hero.
  const photos: GolfPhoto[] = [{ img: exp.img, alt: exp.alt }, ...exp.gallery.filter((g) => g.img !== exp.img)];
  const reviews = reviewsFor(exp.slug);
  const hasReviews = REVIEWS_PUBLISHED && reviews.length > 0;
  const privateGolf = exp.slug === PRIVATE_GOLF_EXPERIENCE;
  const facts = privateGolf && plannedActivity(exp) && exp.status === "live" ? activityFacts(exp, lang, experienceFacts(exp,lang), "detail") : undefined;
  const privateReviews = privateGolf ? golfReviews ?? reviews.filter(r => r.verified && r.source === "direct") : [];
  const reviewAggregate = privateGolf ? verifiedGolfAggregate(privateReviews) : undefined;
  const pricings = Object.fromEntries(variants.map((v) => [v.id, pricingForVariant(exp, v, lang)]));
  const avail = exp.availability;
  const size = exp.partySize ?? { min: 2, max: 4 };
  const parties = Array.from({ length: size.max - size.min + 1 }, (_, i) => size.min + i);
  const flow = exp.flow ?? D.flow;
  const R = CLUB_RENTAL_COPY[lang];
  const faq = [...(exp.faq ?? []), ...(clubRental ? [{ q: R.faqQ, a: R.faqA }] : [])];
  const cancellation = exp.cancellation ?? cancellationFor(lang);
  const totals = variants.flatMap((v) => v.tiers.map((x) => x.total));
  // The booking service charges the same fee in both areas, so its table has one "Fee" column.
  const feeColumns = isArrangement() ? [{ id: "fee", short: vc.prices.totalCol, tiers: variants[0].tiers }] : variants;
  const minPrice = Math.min(...totals);
  const addOns = exp.addOns ?? [];
  const ctaLabel = exp.cta?.label ?? D.requestCta;
  const stop = lang === "ja" || lang === "zh-tw" ? "。" : ".";
  // The booking service: a quiet link to the form after each section, so a reader can enquire at any point.
  const jump = isArrangement() ? <p className="go-jump"><a href="#request-form">{ctaLabel} →</a></p> : null;

  const booking: BookingExperience = {
    slug: exp.slug, title: exp.title,
    ...bookingSchedule(exp),
    minGuests: size.min, defaultGuests: size.default, listedMax: size.max, maxGuests: size.max,
    interpreter: false,
    ctaLabel, ctaNote: exp.cta?.note, timeLabel: exp.timeLabel,
    variants: variants.map((v) => ({ id: v.id, title: v.title, short: v.short, tiers: v.tiers, defaultTime: v.defaultTime })),
    defaultVariant: exp.defaultVariant, coursePreference: true, eventPrefix: exp.category,
  };

  return (
    <main className={`subpage detail-page xp xp2 xp-variant ${golfPageStyles.page}`} lang={lang}>
      <SiteHeader variant="solid" lang={lang} />
      {golfWays && <GolfPlanNav lang={lang} current="custom" />}
      <Breadcrumbs trail={[
        { label: T.home, href: langHome(lang) },
        { label: city.title, href: cityBySlug(exp.city, lang) ? `/${lang}/${city.slug}/` : undefined },
        { label: vc.crumb },
      ]} />

      <BookingProvider experience={booking} pricings={pricings} lang={lang}>
        {/* 1. Title block: a short H1 and one line, then straight to the photos */}
        <header className="xp-head vh-head">
          <h1>{exp.title}</h1>
          {isArrangement() && exp.slug === "mt-fuji-golf-day" && <p className="detail-tagline">
            {lang === "en" && <><Fx>{exp.tagline}</Fx>{" "}</>}
            {golfPlans[lang].customOrigin}
          </p>}
        </header>

        <div className="xp-cols vh-cols">
          <section className="xp-mv vh-mv" aria-label={D.gallery}>
            <GolfGallery photos={photos} lang={lang} />
            <ul className="vh-benefits">
              {vc.benefits.map((x) => <li key={x}><Check size={13} /> {x}</li>)}
              {clubRental && <li><a href="#rental-clubs"><Check size={13} /> {R.fvBenefit}</a></li>}
            </ul>
            {exp.slug === "mt-fuji-golf-day" && (
              <p className="gg-note"><Link href={`/${lang}/group-golf/`}><strong>{groupGolfCopy[lang].link}</strong>{" "}<u>{groupGolfCopy[lang].sample}</u></Link></p>
            )}
            {/* The photo note is dropped from the booking service page (owner, 2026-10-25) */}
            {!isArrangement() && <p className="gg-note">{vc.photoNote}</p>}
          </section>

          {/* 2. The one place to choose the party size and the area */}
          <aside className="xp-side vh-side">
            <GolfOptions variants={variants} copy={O} lang={lang} ctaLabel={ctaLabel} parties={parties} reviewAggregate={reviewAggregate} />
          </aside>

          <div className="xp-main">
            {facts ? <BookingFacts facts={facts} lang={lang}/> : <ExperienceFacts exp={exp} lang={lang} />}
            {facts && privateReviews.length > 0 && <p className="go-jump"><a href="#reviews">{D.reviewsSummaryLink}</a></p>}
            {/* 3. What the day is and what the guide does */}
            <section className="xp-section" id="about">
              <h2>{H.about}</h2>
              {exp.overview?.[0] && <p className="xp-lede">{exp.overview[0]}</p>}
              {isArrangement() && <div className="xp-note"><h3>{golfPlanningCopy[lang].heading}</h3><p>{golfPlanningCopy[lang].support}</p><h3>{golfPlanningCopy[lang].budgetHeading}</h3><p>{golfPlanningCopy[lang].budgetExplainer}</p></div>}
              {vc.intro.guideNote && <p className="xp-note vh-guide-note">{vc.intro.guideNote}</p>}
            </section>

            <SupportBanner lang={lang} />

            {privateReviews.length > 0 && <GolfGuestReview lang={lang} ctaLabel={ctaLabel} list={privateReviews} />}

            {/* 3a. What's included, as icon cards (the one list of inclusions on the page) */}
            <GolfInclusions copy={clubRental ? { ...vc.inclusions, items: vc.inclusions.items.map((it) => (it.id === "clubs" ? { ...it, note: R.inclusionNote } : it)) } : vc.inclusions} />
            {jump}

            {/* 3a'. The chosen-model club rental (preview) */}
            {clubRental && <><GolfClubRental lang={lang} />{jump}</>}

            {/* 3b. The private car, the driver and the assistant */}
            <GolfTransfer copy={vc.transfer} lang={lang} />
            {jump}

            {/* Golf uses its verified booking review section above; show only one review source. */}
            {hasReviews && exp.slug !== "mt-fuji-golf-day" && (
              <section className="xp-section" id="reviews">
                <h2>{T.reviewsH}</h2>
                <ReviewSummaryPanel experience={exp.slug} lang={lang} />
                <ReviewList reviews={reviews} lang={lang} />
              </section>
            )}

            {/* 5. The day, the sample timings folded away, then how booking works */}
            <section className="xp-section" id="how">
              <h2>{H.day}</h2>
              <ol className="xp-flow vh-day">
                {vc.day.steps.map((f, i) => <li key={f.title}><span>{i + 1}</span><div><b>{f.title}</b><p>{f.body}</p></div></li>)}
              </ol>
              <p className="xp-note">{vc.day.note}</p>
              {exp.schedule && (
                <details className="vh-timings" open={!isArrangement() || undefined}>
                  <summary>{vc.day.timingsH}</summary>
                  {exp.scheduleNote && <p className="xp-note xp-note-sample">{exp.scheduleNote}</p>}
                  <ol className="xp-timeline">
                    {exp.schedule.map((st) => (
                      <li key={st.time + st.title}><span className="xp-time">{st.time}</span><div><b>{st.title}</b>{st.body && <p>{st.body}</p>}</div></li>
                    ))}
                  </ol>
                </details>
              )}
              {/* The booking service's four steps above already say how booking works */}
              {!isArrangement() && (
                <>
                  <h3 className="xp-sub-h">{vc.day.bookingH}</h3>
                  <ol className="xp-flow">
                    {flow.map((f, i) => <li key={f.title}><span>{i + 1}</span><div><b>{f.title}</b><p>{f.body}</p></div></li>)}
                  </ol>
                </>
              )}
              {jump}
            </section>

            {exp.slug === "mt-fuji-golf-day" && <GolfGuideSample lang={lang} />}

            {/* 6. FAQ, with the read-only price table (no choices here) */}
            <section className="xp-section" id="faq">
              <h2>{H.faq}</h2>
              <div className="faq-list">
                {faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
                <details id="prices" className="vh-prices">
                  <summary>{vc.prices.heading}</summary>
                  <p className="xp-note">{vc.prices.only}</p>
                  <table className="xp-pricing vp-table vh-table">
                    <thead><tr><th>{vc.prices.golfersCol}</th>{feeColumns.map((v) => <th key={v.id}>{v.short}</th>)}</tr></thead>
                    <tbody>
                      {parties.filter((n) => tierTotal(variants[0].tiers, n) !== null).map((n) => (
                        <tr key={n}>
                          <td data-label={vc.prices.golfersCol}><b>{countOf(O.golfers, n)}</b></td>
                          {feeColumns.map((v) => {
                            const total = tierTotal(v.tiers, n);
                            if (total === null) return <td key={v.id} className="quote" data-label={v.short}><span>{O.customQuote}</span></td>;
                            const pp = perPersonOf(total, n);
                            // the booking service's fee is one group amount: the figure alone (the rule sits above the table)
                            return (
                              <td key={v.id} className="total" data-label={v.short}>
                                <span><b><Fx>{yen(total)}</Fx></b>{!isArrangement() && <small><Fx>{perPersonRefText(O, pp.perPerson, pp.approximate)}</Fx></small>}</span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                      {/* The booking service's larger groups: one row, quoted for the group */}
                      {parties.some((n) => tierTotal(variants[0].tiers, n) === null) && (
                        <tr>
                          <td data-label={vc.prices.golfersCol}><b>{O.largePartyRow ?? countOf(O.golfers, parties[parties.length - 1])}</b></td>
                          {feeColumns.map((v) => <td key={v.id} className="quote" data-label={v.short}><span>{O.largePartyQuote ?? O.customQuote}</span></td>)}
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <ul className="vp-notes">
                    <li>{vc.prices.approxNote}</li>
                    {vc.prices.notes.map((x) => <li key={x}>{x}</li>)}
                    {exp.taxIncluded && <li>{D.taxIncluded}{stop}</li>}
                  </ul>
                  <FxNote lang={lang} />
                  {addOns.length > 0 && (
                    <>
                      <h3 className="xp-sub-h">{D.addOnsH}</h3>
                      <div className="vp-addons">
                        {addOns.map((a) => (
                          <div className="addon" key={a.id}>
                            <Wine size={18} />
                            <div><b>{a.name}</b><p>{a.description}</p><small><Fx>{a.price ? yen(a.price) : D.priceOnRequest}</Fx></small></div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </details>
              </div>
            </section>

            {/* 7. The one request form */}
            <section className="xp-section xp-request" id="request">
              <h2 id="request-form">{H.request}</h2>
              <p className="xp-note">{exp.cta?.lead ?? D.requestLead}</p>
              {isArrangement() && vc.summary && (
                <div className="go-before">
                  <b>{vc.summary.beforeH}</b>
                  <ul>{vc.summary.before.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              )}
              <GolfRequestForm lang={lang} fallbackEmail={CONTACT_EMAIL} experience={{ slug: exp.slug, title: exp.title }} variants={variants} copy={vc} addOns={addOns} parties={parties} />
            </section>

            {/* 8. Terms, linked from under the form's button */}
            <section className="xp-section" id="terms">
              <h2>{H.terms}</h2>
              {isArrangement() ? (
                // The booking service's terms, one sentence per bullet (owner, 2026-10-25), the club-rental terms after them
                <ul className="xp-cancel-list">
                  {sentences(cancellation, lang).map((x) => <li key={x}>{x}</li>)}
                  {clubRental && sentences(R.terms, lang).map((x) => <li key={x} className="xp-cancel-rental">{x}</li>)}
                </ul>
              ) : (
                <CancellationTable exp={exp} text={cancellation} lang={lang} />
              )}
              {avail && <p className="vh-note vh-known"><Clock3 size={14} /> {D.availCutoff(avail.cutoffDays, avail.cutoffTime)}</p>}
            </section>

            {reading.length > 0 && (
              <section className="xp-section xp-reading">
                <h2>{T.articleOnThis}</h2>
                <div className="article-links">
                  {reading.map((a) => (
                    <Link key={a.slug} href={`/${lang}/journal/${a.slug}/`}>
                      <img src={a.img} {...responsive(a.img, "tile")} alt={a.alt} loading="lazy" />
                      <span><b>{a.copy[lang]!.title}</b><small>{articleDate(a.date, lang)} · {T.readMinutes(a.minutes)}</small></span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <SupportBanner lang={lang} place="end" />
          </div>
        </div>
        <StickyRequestBar price={yen(minPrice)} condition={countOf(O.golfers, size.min)} label={ctaLabel} lang={lang} watchHero="#golf-options" watchTarget="#request" golf={O} />
      </BookingProvider>

      {W && (
        <section className="gb gb-ways-inline" aria-label={golfPlans[lang].heading}>
          <div className="gb-cta-row">
            <div className="gb-cta-card"><b>{W.sharedH}</b><p className="gb-small">{golfPlans[lang].sizes[0]+" · "+golfPlans[lang].who[0]}</p><Link className="gb-btn gb-btn-outline" href={`/${lang}/golf-bus/`}>{W.sharedCta}</Link></div>
            <div className="gb-cta-card"><b>{golfPlans[lang].heading}</b><p className="gb-small">{golfPlans[lang].lede}</p><Link className="gb-btn gb-btn-ghost" href={`/${lang}/golf-tours/`}>{golfPlans[lang].tabs[0]}</Link></div>
          </div>
        </section>
      )}

      {moreInCity.length > 0 && (
        <section className="more-in">
          <h2>{T.moreIn(city.title)}</h2>
          <div className="more-grid">
            {moreInCity.map((e) => (
              <Link key={e.slug} href={`/${lang}/${e.city}/${e.slug}/`}>
                <img src={e.img} {...responsive(e.img, "card")} alt={e.alt} loading="lazy" />
                <b>{e.title}</b>
                <small>{e.duration} · {T.from} <Fx>{listPrice(e, lang).price}</Fx> {listPrice(e, lang).unit === "group" ? T.perGroupShort : T.perPerson}{listPrice(e, lang).party ? ` · ${listPrice(e, lang).party}` : ""}</small>
              </Link>
            ))}
          </div>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: serializeJsonLd(withKyotoFacts(experienceJsonLd(exp, lang, faq, reviewAggregate), facts)),
      }} />
      <SiteFooter lang={lang} />
    </main>
  );
}
