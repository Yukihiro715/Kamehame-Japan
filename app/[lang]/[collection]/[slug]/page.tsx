import { activityFacts, plannedActivity } from "@/lib/activity-planning";
import { addTripQuestions } from "@/lib/trip-questions";
import { GuestVoice, PhotoStory, RelatedExperiences } from "@/components/site/experience-choices";
import { teaCopy, teaOptions, geiko } from "@/lib/kyoto-tea";
import {publications,applyListing,manual} from "@/lib/venue-publications"
import {VenueDetail} from "@/components/site/venue-detail"
import { kohgenCalendar, kohgenDetails } from "@/lib/kohgen-workshop";
import { BookingFacts, ExperienceFacts } from "@/components/site/experience-facts";
import { kyotoFacts, withKyotoFacts } from "@/lib/kyoto-planning";
import { experienceJsonLd, experienceFacts } from "@/lib/experience-seo";
import { serializeJsonLd } from "@/lib/seo";
import { BookingRequestHeading } from "@/components/site/quote-request-switch";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Brush, Clock3, Languages, MapPin, Users, MessageCircle, Sparkles, Camera, Utensils, Music, CalendarDays, ShieldCheck, Wine, Leaf, WheatOff, Beef, UtensilsCrossed, Check, Car, Flag } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "@/components/site/breadcrumb";
import { BookingBox } from "@/components/site/booking-box";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { BookingProvider } from "@/components/site/booking-context";
import { experienceCheckoutEnabled } from "@/lib/experience-checkout";
import { bookingSchedule } from "@/lib/booking-schedule";
import { EXPERIENCE_PRODUCTS, provisionalCopy, checkoutProductConfigured } from "@/lib/provisional-booking";
import { BookingCard } from "@/components/site/booking-card";
import { DateList } from "@/components/site/date-list";
import { Gallery } from "@/components/site/gallery";
import { HeroCarousel } from "@/components/site/hero-carousel";
import { VideoFacade } from "@/components/site/video-facade";
import { StickyRequestBar } from "@/components/site/sticky-request-bar";
import { CancellationTable } from "@/components/site/cancellation-table";
import { GEIKO_CANCELLATION_COPY } from "@/lib/geiko-cancellation";
import { SupportBanner } from "@/components/site/support-banner";
import { ExperienceAccess } from "@/components/site/experience-access";
import { VariantDetail } from "@/components/site/variant-detail";
import { ClubRentalProvider } from "@/components/site/club-rental-context";
import { GOLF_CLUB_RENTAL_LIVE } from "@/lib/golf-club-rental";
import { golfpaqEnabled } from "@/lib/golfpaq-env";
import { FAQ_LINK, faqPlainText } from "@/lib/experience-seo";

/** FAQ answers may carry internal links written as [text](~/city/slug/); "~" stands for the page language. */
function faqAnswer(a: string, lang: string) {
  const parts: (string | { text: string; href: string })[] = [];
  let last = 0;
  for (const m of a.matchAll(FAQ_LINK)) {
    parts.push(a.slice(last, m.index), { text: m[1], href: m[2].replace(/^~/, `/${lang}`) });
    last = (m.index ?? 0) + m[0].length;
  }
  parts.push(a.slice(last));
  if (parts.length === 1) return a;
  return parts.map((part, i) => typeof part === "string" ? part : <Link key={i} href={part.href}>{part.text}</Link>);
}
import { PRIVATE_GOLF_EXPERIENCE, verifiedPrivateGolfReviews } from "@/lib/site-golf-reviews-context";
import { isArrangement } from "@/lib/golf-prices";
import { ReviewList } from "@/components/site/review-list";
import { CONTACT_EMAIL } from "@/lib/contact";
import { pricingFor, yen, type PricingView, listPrice } from "@/lib/pricing";
import { Fx, FxNote } from "@/components/site/money";
import {
  cancellationFor, catalogFor, cityBySlug, isLive, isPreview, previewsFor, SITE_ORIGIN,
  type Experience, type Tour,
} from "@/lib/catalog";
import { articleDate, articlesForExperience } from "@/lib/articles";
import { REVIEWS_PUBLISHED, reviewsFor, sampleReviewsFor } from "@/lib/published-reviews";
import { RatingSummary, ReviewSummaryPanel } from "@/components/site/reviews";
import { isLang, langHome, LANGS, t, type Lang } from "@/lib/i18n";
import { productJsonLd, socialMeta, withAlternates } from "@/lib/seo";
import { responsive } from "@/lib/responsive-image";

interface Props { params: Promise<{ lang: string; collection: string; slug: string }> }

const DATE_LOCALES: Record<Lang, string> = { en: "en-GB",
  ko: "ko-KR", es: "es-ES", ja: "ja-JP", fr: "fr-FR", "zh-tw": "zh-TW" };

export function generateStaticParams() {
  return LANGS.flatMap((lang) => {
    const { experiences, tours } = catalogFor(lang);
    return [
      ...tours.map((tr) => ({ lang, collection: "tours", slug: tr.slug })),
      ...experiences.map((e) => ({ lang, collection: e.city, slug: e.slug })),
      ...previewsFor(lang).experiences.map((e) => ({ lang, collection: e.city, slug: e.slug })),
    ];
  });
}

function resolve(lang: Lang, collection: string, slug: string): { exp?: Experience; tour?: Tour } {
  const { experiences, tours } = catalogFor(lang);
  if (collection === "tours") return { tour: tours.find((tr) => tr.slug === slug) };
  // Pages in preview resolve by URL for sign-off; nothing links to them.
  const exp = experiences.find((e) => e.slug === slug) ?? previewsFor(lang).experiences.find((e) => e.slug === slug);
  if (exp && exp.city === collection) return { exp };
  return {};
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, collection, slug } = await params;
  if (!isLang(lang)) return {};
  const row=(await publications()).find(r=>r.path===collection+'/'+slug)
  if(row?.paused)notFound()
  const { exp:base, tour } = resolve(lang, collection, slug);
  const exp=base&&applyListing(base,row);
  if(row&&manual(row))return {title:row.fields.title+" | KAMEHAME JAPAN",description:row.fields.tagline,openGraph:{images:[row.fields.image0]}}
  const item = exp ?? tour;
  if (!item) return {};
  if (exp && isPreview(exp)) return { title: `${exp.title} | KAMEHAME JAPAN`, robots: { index: false, follow: false } };
  return withAlternates(
    socialMeta({
      lang,
      title: exp?.seoTitle ?? `${item.title} | KAMEHAME JAPAN`,
      description: exp ? exp.metaDescription ?? exp.tagline : tour!.description,
      path: `/${lang}/${collection}/${slug}/`,
      // Purpose-built 1200x630 card; the catalog photo itself is often portrait
      // and would be cropped badly by social scrapers (scripts/generate-og-cards.py).
      image: `/og/${slug}.jpg`,
      type: "article",
    }),
    Object.fromEntries(LANGS.flatMap((l) => {
      const alternate = resolve(l, collection, slug);
      return alternate.tour || (alternate.exp && !isPreview(alternate.exp))
        ? [[l, `/${l}/${collection}/${slug}/`]]
        : [];
    })),
  );
}

/** Party-size price table with the collapsible high-season table under it. */
/** Optional extras (plan-priced and flat-priced products alike), e.g. a kimono for the ceremony or the front-area ticket. */
function AddOnList({ pricing, D }: { pricing: PricingView; D: ReturnType<typeof t>["detail"] }) {
  if (!pricing.addOns || pricing.addOns.length === 0) return null;
  return (
    <>
      <h3 style={{ marginTop: 22 }}>{D.addOnsH}</h3>
      {pricing.addOns.map((a) => (
        <div className="addon" key={a.id}>
          <Wine size={18} />
          <div>
            <b>{a.name}</b>
            <p>{a.description}</p>
            <small><Fx>{a.price ? `${a.priceFrom && D.fromPrice ? `${D.fromPrice} ` : ""}${yen(a.price)}${a.priceFrom ? D.fromSuffix : ""}` : D.priceOnRequest}</Fx></small>
          </div>
        </div>
      ))}
    </>
  );
}

function PriceTable({ pricing, D, perGroup, lang }: { pricing: PricingView; D: ReturnType<typeof t>["detail"]; perGroup: boolean; lang: Lang }) {
  return (
    <>
      {pricing.visitRates && <p className="xp-pricing-note">{({
        ja: "2027年1月1日以降の体験料金です。5〜6名は受け入れ可否と料金を個別に確認します。",
        en: "For visits from 1 January 2027. For 5–6 guests, availability and prices are on request.",
        fr: "Tarifs à partir du 1er janvier 2027. Pour 5 ou 6 personnes, disponibilité et prix sur demande.",
        es: "Para visitas desde el 1 de enero de 2027. Para 5 o 6 personas, consulta disponibilidad y precios.",
        ko: "2027년 1월 1일 체험부터 적용됩니다. 5~6명은 예약 가능 여부와 요금을 별도로 확인합니다.",
        "zh-tw": "適用於 2027 年 1 月 1 日起的體驗。5 至 6 人的名額與費用需另行確認。"
      })[lang]}</p>}
      <table className="xp-pricing">
        <thead><tr><th>{D.partyCol}</th><th>{D.totalCol}</th><th>{D.perPersonCol}</th></tr></thead>
        <tbody>
          {pricing.rows.map((r) => (
            <tr key={r.party}><td>{D.stickyGroupOf(r.party)}</td><td className="total"><Fx>{yen(r.total)}</Fx></td><td><Fx>{yen(r.perPerson)}</Fx></td></tr>
          ))}
        </tbody>
      </table>
      <p className="xp-pricing-note">{perGroup ? D.pricingGroupNote : D.pricingPerPersonNote}{pricing.moreOnRequest && ` ${D.largerParties}`}</p>
      <FxNote lang={lang} />
      {pricing.highSeason && (
        <details className="xp-high-season">
          <summary>
            <span><b>{D.highSeasonH}</b> · {pricing.highSeason.window}</span>
            <span className="xp-toggle"><em>{D.highSeasonOpen}</em><em>{D.highSeasonClose}</em></span>
          </summary>
          <table className="xp-pricing compact">
            <thead><tr><th>{D.partyCol}</th><th>{D.totalCol}</th><th>{D.perPersonCol}</th></tr></thead>
            <tbody>
              {pricing.highSeason.rows.map((r) => (
                <tr key={r.party}><td>{D.stickyGroupOf(r.party)}</td><td className="total"><Fx>{yen(r.total)}</Fx></td><td><Fx>{yen(r.perPerson)}</Fx></td></tr>
              ))}
            </tbody>
          </table>
          <p className="xp-pricing-note">{D.highSeasonNote(pricing.highSeason.window)}</p>
        </details>
      )}
    </>
  );
}

export default async function DetailPage({ params }: Props) {
  const { lang, collection, slug } = await params;
  if (!isLang(lang)) notFound();
  const rows = await publications();
  const row=rows.find(r=>r.path===collection+'/'+slug)
  if(row?.paused)notFound()
  const { exp:base, tour } = resolve(lang, collection, slug);
  const exp=base&&applyListing(base,row);
  if(row&&manual(row)&&slug!=="mt-fuji-golf-day"){
    const f=row.fields
    return <main className="subpage detail-page" lang={lang}>
     <SiteHeader variant="solid" lang={lang}/>
     <VenueDetail record={row} lang={lang} full/>
     <section style={{maxWidth:760,margin:"40px auto",padding:20}} id="request-form">
      <h2>{t(lang).detail.requestCta}</h2>
      <EnquiryForm kind="guest" lang={lang} fallbackEmail={CONTACT_EMAIL} experience={{slug,title:f.title,terms:f.publicTerms,revision:row.revision,min:Number(f.min),max:Number(f.max),rates:[0,1,2,3,4].filter(i=>f["amount"+i]).map(i=>({id:i,label:f["label"+i]+" · ¥"+Number(f["amount"+i]).toLocaleString("en-US")}))}}/>
     </section><SiteFooter lang={lang}/></main>
  }
  if (!exp && !tour) notFound();
  const extra=row&&(row.design||row.changed.some(k=>!['title','description','tagline','duration','durationText','languages','area','photoNote','includes','excludes','faq'].includes(k)&&!k.startsWith('image')))?<VenueDetail record={row} lang={lang} full={false}/>:null

  if (tour) return <TourDetail tour={tour} lang={lang} />;
  if (exp!.variants) {
    // The golf booking service's chosen-model club rental (lib/golf-club-rental.ts), on since 2026-10-25.
    const clubRental = GOLF_CLUB_RENTAL_LIVE && isArrangement() && exp!.slug === "mt-fuji-golf-day";
    // The custom golf page points back to the shared-bus tours and the landing that compares the two, once those are live.
    const golfWays = exp!.slug === "mt-fuji-golf-day" && (await golfpaqEnabled());
    const golfReviews = exp!.slug === PRIVATE_GOLF_EXPERIENCE ? await verifiedPrivateGolfReviews() : undefined;
    return <>{extra}<ClubRentalProvider enabled={clubRental}><VariantDetail exp={exp!} lang={lang} clubRental={clubRental} golfWays={golfWays} golfReviews={golfReviews} /></ClubRentalProvider></>;
  }
  return <ExperienceDetail exp={exp!} lang={lang} rows={rows} extra={extra} editedFaq={row?.changed.includes("faq")}/>;
}

const HIGHLIGHT_ICONS = { group: Users, chat: MessageCircle, interpreter: Languages, dance: Music, meal: Utensils, photo: Camera, spark: Sparkles, brush: Brush, car: Car, flag: Flag };

async function ExperienceDetail({ exp, lang, extra, editedFaq, rows }: { rows: Awaited<ReturnType<typeof publications>>; editedFaq?:boolean; exp: Experience; lang: Lang; extra?:React.ReactNode }) {
  const T = t(lang);
  const D = T.detail;
  const preview = isPreview(exp);
  const provisional = !preview && checkoutProductConfigured(exp.slug) && await experienceCheckoutEnabled();
  const P = provisionalCopy(lang);
  const city = cityBySlug(exp.city, lang) ?? previewsFor(lang).cities.find((c) => c.slug === exp.city)!;
  const { experiences } = catalogFor(lang);
  const url = `/${lang}/${exp.city}/${exp.slug}/`;
  // A page in preview shows the full booking flow so it can be checked end to end.
  const bookingUnavailable = Boolean(exp.pricePending || exp.bookingPaused);
  const live = (isLive(exp) || preview) && !bookingUnavailable;
  const estimateOnly = preview && exp.bookingPaused && exp.slug === "kohgen-ueno-incense" ? kohgenDetails[lang] : undefined;
  const reading = articlesForExperience(exp.slug, lang);
  const moreInCity = experiences.filter((e) => e.city === exp.city && e.slug !== exp.slug).slice(0, 4);

  const venueImage = exp.venue?.img;
  const venueCaption = exp.venue?.caption === "none" ? null : venueImage === "/images/ramen-osaka-group.jpg"
    ? D.venueActualNote
    : venueImage === "/images/tea-kyoto-flower-pagoda.jpg" || venueImage === "/images/tea-kyoto-private-street.jpg"
      ? D.venueAreaNote
      : D.venueExampleNote;
  const photos = [{ img: exp.img, alt: exp.alt }, ...exp.gallery];
  const reviews = reviewsFor(exp.slug);
  const hasReviews = REVIEWS_PUBLISHED && reviews.length > 0;
  const samples = preview && !hasReviews ? sampleReviewsFor(exp.slug) : [];
  const video = exp.video;
  const pricing = pricingFor(exp, lang);
  const perGroup = pricing.unit === "group";
  const first = pricing.rows[0];
  // Group-priced products headline the per-person figure, with the group total beside it.
  const consultOnly = !!exp.consultationOnly;
  const headlinePrice = consultOnly ? D.consultOnlyH : perGroup ? yen(first.perPerson) : pricing.visitRates ? [D.fromPrice,exp.price].filter(Boolean).join(" ")+(D.fromSuffix??"") : exp.price;
  const headlineCondition = consultOnly ? D.consultOnlyPrice : perGroup ? D.totalForParty(yen(first.total), first.party) : T.perPersonUnit;
  const plans = pricing.plans ?? [];
  const eg = pricing.extraGuest;
  const supplementPlans = pricing.planMode === "supplement";
  const ticketPlans = pricing.planMode === "perPerson";
  const namedPlans = ticketPlans && pricing.planNoun === "plan";

  const highlights = (exp.highlights ?? D.defaultHighlights.map((h, i) => ({ ...h, icon: (["group", "spark", "interpreter"] as const)[i] })));
  const schedule: { time: string; title: string; body?: string; img?: string }[] =
    exp.schedule ?? exp.itinerary.map((step) => {
      const [time, ...rest] = step.split(" — ");
      return { time, title: rest.join(" — ") };
    });
  // Locale FAQs preserve the source ordering; identify the booking question
  // through the English source so no language can keep the old pay=confirmed text.
  const bookingFaqIndex = catalogFor("en").experiences.find(v => v.slug === exp.slug)?.faq?.findIndex(f => f.q === "How does booking work?" || f.q === "How long until the date is confirmed?");
  const geikoCancellation = exp.slug === "evening-with-geiko" ? GEIKO_CANCELLATION_COPY[lang] : undefined;
  const bookingFacts = live && !preview && !editedFaq && !provisional && !exp.consultationOnly && !estimateOnly &&
    (teaOptions.includes(exp.slug) || exp.slug === geiko || plannedActivity(exp))
    ? activityFacts(exp, lang, kyotoFacts(exp, lang, experienceFacts(exp, lang), "detail"), "detail") : undefined;
  const baseFaq = [...(exp.faq ?? []).map((f, i) => !editedFaq && provisional && i === bookingFaqIndex ? { ...f, a: `${P.note} ${P.refund}` } : f), ...(exp.skipSiteFaq ? [] : D.siteFaq.flatMap((f, i) => exp.interpreter === false && i === 0 ? [] : [i === 1 && geikoCancellation ? { ...f, a: geikoCancellation.booking } : provisional && i === 1 ? { ...f, a: `${P.note} ${P.refund}` } : f]))];
  const faq = lang === "en" && live && !preview && !editedFaq && !provisional && !exp.pricePending && !exp.consultationOnly
    ? addTripQuestions(exp, baseFaq) : baseFaq;
  const defaultFlow = exp.flow ?? D.flow;
  const flow = provisional ? P.flow : geikoCancellation ? [...defaultFlow.slice(0, -1), { title: geikoCancellation.title, body: geikoCancellation.flow }] : defaultFlow;
  const cancellation = exp.cancellation ?? cancellationFor(lang);
  const ctaLabel = provisional ? P.cta : live ? D.requestAvailability : T.comingSoonCta;
  const avail = estimateOnly ? kohgenCalendar() : exp.availability;
  const conditions = [
    { Icon: MapPin, text: city.title },
    { Icon: Clock3, text: exp.duration },
    { Icon: Users, text: exp.group },
    { Icon: Languages, text: exp.langTag ?? T.interpreterGuide },
  ];
  const booking = {
    slug: exp.slug, title: exp.title,
    provisionalCheckout: provisional, consultationOnly: consultOnly || undefined,
    ...bookingSchedule(estimateOnly ? { ...exp, availability: avail } : exp, EXPERIENCE_PRODUCTS[exp.slug]),
    cancellationText: cancellation, cancellationCutoffTime:exp.cancellationCutoffTime, cancellationTiers: exp.cancellationTiers,
    minGuests: exp.partySize?.min ?? 1,
    defaultGuests: exp.slug === "kohgen-ueno-incense" ? 1 : undefined,
    listedMax: pricing.visitRates ? pricing.rows.length : provisional ? EXPERIENCE_PRODUCTS[exp.slug].max : eg?.upTo ?? (perGroup && pricing.rows.length ? Math.max(...pricing.rows.map((r) => r.party)) : Math.min(exp.partySize?.max ?? 12, 12)),
    maxGuests: exp.partySize?.max,
    dates: avail?.dates, interpreter: exp.interpreter,
    studentRate: exp.slug === "kohgen-ueno-incense" ? { label: kohgenDetails[lang].studentLabel, price: 8250 } : undefined,
    notesLabel: exp.notesLabel, notesHint: exp.notesHint, replyNote: exp.replyNote, perk: exp.perk?.short,
    ctaLabel: provisional ? P.cta : exp.cta?.label ?? (EXPERIENCE_PRODUCTS[exp.slug] ? teaCopy[lang].quote : undefined), ctaNote: provisional ? P.note : exp.cta?.note ?? (EXPERIENCE_PRODUCTS[exp.slug] ? teaCopy[lang].flow : undefined), timeLabel: exp.timeLabel,
  };
  const fmtDay = new Intl.DateTimeFormat(DATE_LOCALES[lang], { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

  return (
    <main className="subpage detail-page xp xp2" lang={lang}>
      <SiteHeader variant="solid" lang={lang} />
      <Breadcrumbs trail={[
        { label: T.home, href: langHome(lang) },
        // A city with nothing listed yet has no page to link to (e.g. while in preview).
        { label: city.title, href: cityBySlug(exp.city, lang) ? `/${lang}/${city.slug}/` : undefined },
        { label: exp.title },
      ]} />

      <BookingProvider experience={booking} pricing={live || estimateOnly ? pricing : undefined} lang={lang}>
        {preview && <p className="xp-preview-banner" role="status">{D.previewBanner}{estimateOnly && <> · {exp.price} · {exp.bookingNotice} {exp.galleryNote}</>}</p>}
        {/* ① Title block */}
        <header className="xp-head">
          {!live && !estimateOnly && <p className="soon-flag">{T.comingSoon}</p>}
          <h1>{exp.title}</h1>
          {exp.perk && <p className="xp-perk"><b>{exp.perk.badge}</b><span>{exp.perk.short}</span></p>}
          {hasReviews && <p className="xp-head-rating"><RatingSummary experience={exp.slug} lang={lang} href="#reviews" size={15} /></p>}
        </header>

        {/* ② Photos: grid on wide screens, swipe track on phones; both open the all-photos sheet */}
        <section className="xp-mv" aria-label={D.gallery}>
          <div className="xp-hero-photo">
            <HeroCarousel photos={photos} lang={lang}>
              {!live && !estimateOnly && <span className="soon-badge">{T.comingSoon}</span>}
              {live && exp.perk && <span className="perk-badge">{exp.perk.badge}</span>}
            </HeroCarousel>
          </div>
          {extra}
          <Gallery photos={photos} lang={lang} note={estimateOnly ? undefined : exp.galleryNote} />
          {/* the facts (city, length, group, language) sit under the photos, so the title leads straight to them */}
          <ul className="xp-conditions">
            {conditions.map(({ Icon, text }) => <li key={text}><Icon size={14} /> {text}</li>)}
          </ul>
        </section>

        <div className="xp-cols">
          <aside className="xp-side">
            {live || estimateOnly ? <BookingCard lang={lang} headline={headlinePrice} estimateOnly={estimateOnly ? { compare: D.plansH, cutoff: estimateOnly.cutoff, studentLabel: estimateOnly.studentLabel, studentPrice: 8250 } : undefined} /> : (
              <div className="bk-card">
                <p className="soon-flag">{exp.bookingPaused ? exp.bookingNotice : exp.pricePending ? exp.price : T.comingSoon}</p>
                {!exp.bookingPaused && <p className="xp-note">{T.comingSoonBody}</p>}
                {!bookingUnavailable && <a className="bk-cta" href="#request-form">{T.comingSoonCta}</a>}
              </div>
            )}
          </aside>
          <div className="xp-main">
            {bookingFacts ? <BookingFacts facts={bookingFacts} lang={lang} /> :
              <ExperienceFacts exp={estimateOnly ? { ...exp, bookingNotice: exp.price + " " + T.perPersonUnit } : exp} lang={lang} />}
            {/* ③ Overview */}
            <section className="xp-section" id="overview">
              <h2>{D.overviewH}</h2>
              <p className="xp-lede">{exp.tagline}</p>
              {exp.overview?.map((p) => <p key={p} className="xp-overview-p">{p}</p>)}
              <ul className="xp-overview-facts">
                {avail && <li><CalendarDays size={15} /><span>{[avail.dates ? D.availSelected : avail.daily ? D.availDaily : "", `${exp.timeLabel ?? D.availStart} ${avail.startTimes.length > 3 ? `${avail.startTimes[0]}–${avail.startTimes[avail.startTimes.length - 1]}` : avail.startTimes.join(" / ")}`].filter(Boolean).join(" · ")}</span></li>}
                {exp.includedShort && <li><Sparkles size={15} /><span>{exp.includedShort}</span></li>}
                {exp.taxIncluded && <li><ShieldCheck size={15} /><span>{D.taxIncluded}</span></li>}
                {avail && <li><Clock3 size={15} /><span>{estimateOnly?.cutoff ?? (avail.cutoffHours ? D.availCutoffHours(avail.cutoffHours) : D.availCutoff(avail.cutoffDays, avail.cutoffTime))}</span></li>}
                {plans.length > 0 && !ticketPlans && <li><Users size={15} /><span>{D.performerNote}</span></li>}
              </ul>
              {exp.overviewFigure && (
                <figure className="xp-overview-fig">
                  <img src={exp.overviewFigure.img} {...responsive(exp.overviewFigure.img, "half")} alt={exp.overviewFigure.alt} loading="lazy" />
                  {exp.overviewFigure.caption && <figcaption>{exp.overviewFigure.caption}</figcaption>}
                </figure>
              )}
            </section>

            {live && !preview && <GuestVoice exp={exp} lang={lang} />}
            {/* ④ Plans (plan-priced products) */}
            {plans.length > 0 && (eg || supplementPlans || ticketPlans) && (
              <section className="xp-section" id="pricing">
                <h2>{ticketPlans && !namedPlans ? D.ticketsH : D.plansH}</h2>
                {namedPlans ? exp.plansLead && <p className="plan-compare-lead">{exp.plansLead}</p> : <p className="plan-compare-lead">{supplementPlans ? D.plansLeadSupplement : ticketPlans ? D.plansLeadPerPerson : D.plansLead}</p>}
                {/* Supplement plans: the party-size table is the price; plans add a flat amount. */}
                {supplementPlans && <PriceTable pricing={pricing} D={D} perGroup={perGroup} lang={lang} />}
                <ul className="plan-compare">
                  {plans.map((p) => (
                    <li key={p.id} className={p.recommended ? "rec" : ""}>
                      <span className="plan-compare-label">{p.label}{p.recommended && <em>{D.recommended}</em>}</span>
                      <span className="plan-compare-what"><b>{p.performers}</b><small>{p.blurb}</small></span>
                      <span className="plan-compare-price">{supplementPlans
                        ? (p.supplement ? <span><Fx>{`+${yen(p.supplement)}`}</Fx></span> : <small>{D.planBase}</small>)
                        : ticketPlans ? <span><Fx>{yen(p.regular)}</Fx><span className="from-suffix">{T.perPerson}</span></span>
                        : <>{D.fromPrice && <small>{D.fromPrice}</small>}<span><Fx>{yen(p.regular)}</Fx>{D.fromSuffix && <span className="from-suffix">{D.fromSuffix}</span>}</span></>}</span>
                    </li>
                  ))}
                </ul>
                <div className="plan-notes">
                  {eg && <p><Fx>{D.extraGuestNote(yen(eg.regular), yen(eg.peak), eg.upTo)}</Fx>{pricing.highSeason ? ` · ${D.highSeasonH}: ${pricing.highSeason.window}` : ""}</p>}
                  {exp.slug === "evening-with-geiko"
                    ? exp.goodToKnow.map((note) => <p key={note}>{note}</p>)
                    : supplementPlans && <p>{D.planSupplementNote}</p>}
                  {pricing.moreOnRequest && <p>{D.sixPlus((eg?.upTo ?? Math.max(...pricing.rows.map((r) => r.party))) + 1)}</p>}
                  {exp.taxIncluded && <p>{D.taxIncluded}. {D.noPayment}</p>}
                </div>
                <AddOnList pricing={pricing} D={D} />
              </section>
            )}

            {/* Travel support: childcare at the hotel while the guests are at this experience */}
            <SupportBanner lang={lang} />

            {/* ④″ Consultation-only products: the partner's published fee list, with the coupon column */}
            {consultOnly && exp.feeTable && (
              <section className="xp-section" id="pricing">
                <h2>{exp.feeTable.heading}</h2>
                <p className="xp-lede xp-fee-lead">{exp.feeTable.lead}</p>
                <table className="xp-pricing xp-fees">
                  <thead><tr><th>{D.feeTreatmentCol}</th><th>{D.feeClinicCol}</th>{exp.perk?.percent && <th className="coupon">{D.feeCouponCol(exp.perk.percent)}</th>}</tr></thead>
                  <tbody>
                    {exp.feeTable.items.map((it, i) => {
                      const off = (n: number) => Math.round(n * (1 - (exp.perk?.percent ?? 0) / 100));
                      const span = (n: number, f: (n: number) => number) => it.upTo ? `${yen(f(n))}–${yen(f(it.upTo))}` : yen(f(n));
                      return (
                        <tr key={i}>
                          <td><b>{it.name}</b>{it.detail && <small>{it.detail}</small>}</td>
                          <td><Fx>{span(it.yen, (n) => n)}</Fx></td>
                          {exp.perk?.percent && <td className="coupon"><Fx>{span(it.yen, off)}</Fx></td>}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="xp-pricing-note">{exp.feeTable.note}</p>
                <FxNote lang={lang} />
              </section>
            )}

            {/* ④′ Flat pricing table (products without plans) */}
            {plans.length === 0 && !bookingUnavailable && !consultOnly && (
              <section className="xp-section" id="pricing">
                <h2>{D.pricingH}</h2>
                <PriceTable pricing={pricing} D={D} perGroup={perGroup} lang={lang} />
                <AddOnList pricing={pricing} D={D} />
              </section>
            )}

            {/* ⑤ Included */}
            {(exp.included || exp.notIncluded) && (
              <section className="xp-section">
                <h2>{plans.length > 0 ? D.allPlansInclude : D.includedH}</h2>
                <div className="xp-included">
                  {exp.included && (
                    <div>
                      {plans.length > 0 && <h3>{D.includedH}</h3>}
                      <ul className="check-list">{exp.included.map((i) => <li key={i}><span className="tick">✓</span><span>{i}</span></li>)}</ul>
                    </div>
                  )}
                  {exp.notIncluded && (
                    <div>
                      <h3>{D.notIncludedH}</h3>
                      <ul className="check-list muted">{exp.notIncluded.map((i) => <li key={i}><span className="tick">—</span><span>{i}</span></li>)}</ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ⑤′ Dietary needs the kitchen can meet */}
            {exp.dietary && exp.dietary.length > 0 && (
              <section className="xp-section" id="dietary">
                <h2>{D.dietaryH}</h2>
                <p className="xp-dietary-lead">{D.dietaryLead}</p>
                <ul className="xp-dietary">
                  {exp.dietary.map((k) => {
                    const Icon = k === "vegetarian" ? Leaf : k === "glutenFree" ? WheatOff : k === "steakSet" ? Beef : UtensilsCrossed;
                    return (
                      <li key={k}>
                        <span className="xp-dietary-icon"><Icon size={20} /></span>
                        <span className="xp-dietary-copy"><b>{D.dietaryLabels[k] ?? k}</b><small><Check size={12} /> {D.dietaryOk}</small></span>
                      </li>
                    );
                  })}
                </ul>
                <p className="xp-dietary-note">{D.dietaryOther}</p>
              </section>
            )}

            {/* ⑥ Highlights */}
            <section className="xp-section">
              <h2>{D.highlightsH}</h2>
              <div className="xp-highlights">
                {highlights.map((h) => {
                  const Icon = HIGHLIGHT_ICONS[h.icon as keyof typeof HIGHLIGHT_ICONS] ?? Sparkles;
                  return (
                    <div className="xp-highlight" key={h.title}>
                      <Icon size={20} />
                      <b>{h.title}</b>
                      <p>{h.body}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Artist introductions for the three Amazing Japan Lounge programmes. */}
            {(["nihonbashi-japanese-dance-salon", "nihonbashi-english-rakugo-salon", "nihonbashi-shamisen-salon"].includes(exp.slug)) && exp.master?.bio && (
              <section className="xp-section" id="artists">
                <h2>{exp.master!.title}</h2>
                <p className="xp-overview-p">{exp.master!.bio}</p>
              </section>
            )}

            {/* ⑥′ The teacher, in their own words */}
            {exp.teacher && (
              <section className="xp-section" id="teacher">
                <h2>{D.teacherH}</h2>
                <div className="xp-teacher">
                  <img src={exp.teacher.img} {...responsive(exp.teacher.img, "half")} alt={exp.teacher.alt} loading="lazy" />
                  <div>
                    <ul className="xp-teacher-creds">{exp.teacher.credentials.map((c) => <li key={c}><Check size={14} /> {c}</li>)}</ul>
                    <blockquote>{exp.teacher.comment}</blockquote>
                  </div>
                </div>
              </section>
            )}

            {live && !preview && <PhotoStory exp={exp} lang={lang} />}
            {/* ⑪ Reviews — real ones when they exist; until then, how they are collected */}
            {hasReviews && (
              <section className="xp-section" id="reviews">
                <h2>{T.reviewsH}</h2>
                <ReviewSummaryPanel experience={exp.slug} lang={lang} />
                <ReviewList reviews={reviews} lang={lang} />
              </section>
            )}
            {samples.length > 0 && (
              <section className="xp-section" id="reviews">
                <h2>{T.reviewsH}</h2>
                <p className="xp-sample-note">{D.reviewsSampleNote}</p>
                <ReviewList reviews={samples} lang={lang} />
              </section>
            )}

            {/* ⑦ Video — only when an asset exists */}
            {video && (
              <section className="xp-section xp-video" id="video">
                <h2>{D.seeExperience}</h2>
                <VideoFacade video={video} title={exp.title} />
              </section>
            )}

            {/* ⑧ Schedule */}
            <section className="xp-section">
              <h2>{D.scheduleH}</h2>
              {exp.interactionTime && exp.interactionTime !== exp.duration && (
                <p className="xp-note">{exp.interactionNote ?? D.interactionNote(exp.duration, exp.interactionTime)}</p>
              )}
              {exp.schedule && avail && (
                <p className="xp-note xp-note-sample">{exp.scheduleNote ?? D.scheduleSample(avail.startTimes.includes("18:00") ? "18:00" : avail.startTimes[0])}</p>
              )}
              <ol className="xp-timeline">
                {schedule.map((st) => (
                  <li key={st.time + st.title}>
                    <span className="xp-time">{st.time}</span>
                    <div>
                      <b>{st.title}</b>
                      {st.body && <p>{st.body}</p>}
                      {st.img && <img src={st.img} {...responsive(st.img, "half")} alt="" loading="lazy" />}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* ⑨ When it runs */}
            {avail && (
              <section className="xp-section">
                <h2>{D.availH}</h2>
                <div className="xp-avail-box">
                  <dl>
                    {avail.dates ? (
                      <div><dt>{D.availDatesH}</dt><dd>
                        <DateList
                          items={avail.dates.map((d) => ({ date: d.date, label: fmtDay.format(new Date(`${d.date}T00:00:00Z`)), times: d.times.join(" / ") }))}
                          more={D.availDatesMore} less={D.availDatesLess}
                        />
                        <small className="xp-dates-note">{D.availDatesNote}{exp.availabilityNote && ` ${exp.availabilityNote}`}</small>
                      </dd></div>
                    ) : (
                      <div><dt>{D.availDays}</dt><dd>{[avail.daily ? D.availDaily : "", estimateOnly?.days ?? exp.availabilityNote ?? ""].filter(Boolean).join(" · ") || "—"}</dd></div>
                    )}
                    {!avail.dates && <div><dt>{exp.timeLabel ?? D.availStart}</dt><dd className="xp-times">{avail.startTimes.map((st) => <span key={st}>{st}</span>)}</dd></div>}
                    <div><dt>{D.availCutoffH}</dt><dd>{estimateOnly?.cutoff ?? (avail.cutoffHours ? D.availCutoffHours(avail.cutoffHours) : D.availCutoff(avail.cutoffDays, avail.cutoffTime))}</dd></div>
                  </dl>
                </div>
              </section>
            )}

            {/* ⑩ Venue */}
            <section className="xp-section">
              <h2>{exp.venue?.heading ?? D.venueH}</h2>
              {exp.venue?.lead && <p className="xp-note">{exp.venue.lead}</p>}
              <div className="xp-venue">
                {exp.map && (
                  <figure className="xp-map">
                    <iframe
                      src={`https://maps.google.com/maps?q=${"query" in exp.map ? encodeURIComponent(exp.map.query) : `${exp.map.lat},${exp.map.lng}`}&z=${exp.map.zoom ?? 15}&hl=${lang === "zh-tw" ? "zh-TW" : lang}&output=embed`}
                      title={D.venueH} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen
                    />
                    <figcaption><MapPin size={13} /> {exp.mapNote ?? D.mapNote}</figcaption>
                  </figure>
                )}
                <div className="xp-venue-cols">
                  <div>
                    <h3>{exp.venue?.knownHeading ?? D.venueKnownH}</h3>
                    <ul className="know-list">
                      {(exp.venue?.known ?? [exp.area, T.meetOnSite]).map((k) => <li key={k}>{k}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3>{exp.venue?.afterHeading ?? D.venueAfterH}</h3>
                    <ul className="know-list">
                      {(exp.venue?.afterBooking ?? [T.meetingChip(exp.area)]).map((k) => <li key={k}>{k}</li>)}
                    </ul>
                  </div>
                </div>
                {(exp.venue?.img ?? photos[1]?.img) && (
                  <figure className="xp-venue-photo">
                    <img src={exp.venue?.img ?? photos[1].img} alt={exp.venue?.alt ?? photos[1]?.alt ?? ""} loading="lazy" />
                    {venueCaption && <figcaption>{venueCaption}</figcaption>}
                  </figure>
                )}
              </div>
            </section>

            <ExperienceAccess exp={exp} lang={lang} />

            {/* ⑫ FAQ */}
            <section className="xp-section">
              <h2>{D.faqH}</h2>
              <div className="faq-list">
                {faq.map((f) => (
                  <details key={f.q}><summary>{f.q}</summary><p style={{whiteSpace:"pre-line"}}>{faqAnswer(f.a, lang)}</p></details>
                ))}
              </div>
            </section>

            {/* ⑬ Flow, cancellation, request */}
            <section className="xp-section xp-request" id="request">
              <h2>{D.flowH}</h2>
              {(!exp.bookingPaused || estimateOnly) && <ol className="xp-flow">
                {flow.map((f, i) => <li key={f.title}><span>{i + 1}</span><div><b>{f.title}</b><p>{f.body}</p></div></li>)}
              </ol>}
              <h3 className="xp-cancel-h">{D.cancellationH}</h3>
              <CancellationTable exp={exp} text={cancellation} lang={lang} />

              {exp.perk && <div className="xp-perk-banner"><b>{exp.perk.badge}</b><div><strong>{exp.perk.short}</strong><small>{exp.perk.body}</small></div></div>}
              {estimateOnly ? <a className="bk-cta" href="#booking">{estimateOnly.estimate}</a> : exp.bookingPaused ? <p className="xp-note">{exp.bookingNotice}</p> : <BookingRequestHeading lang={lang} defaultTitle={provisional ? P.heading : live ? exp.cta?.heading ?? D.requestH : T.comingSoonCta} />}
              {!provisional && !exp.bookingPaused && <p className="xp-note">{live ? exp.cta?.lead ?? D.requestLead : T.comingSoonBody}</p>}
              {!bookingUnavailable && <EnquiryForm kind="guest" lang={lang} fallbackEmail={CONTACT_EMAIL} experience={{ slug: exp.slug, title: exp.title }} />}
            </section>

            {live && !preview && <RelatedExperiences exp={exp} lang={lang} rows={rows} />}
            {reading.length > 0 && (
              <section className="xp-section xp-reading">
                <h2>{T.articleOnThis}</h2>
                <div className="article-links">
                  {reading.map((a) => (
                    <Link key={a.slug} href={`/${lang}/journal/${a.slug}/`}>
                      <img src={a.img} {...responsive(a.img, "tile")} alt={a.alt} loading="lazy" />
                      <span>
                        <b>{a.copy[lang]!.title}</b>
                        <small>{articleDate(a.date, lang)} · {T.readMinutes(a.minutes)}</small>
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <SupportBanner lang={lang} place="end" />
          </div>

        </div>
        {estimateOnly && <StickyRequestBar price={headlinePrice} condition={headlineCondition} label={estimateOnly.estimate} lang={lang} watchHero="#booking" watchTarget="#booking" />}
        {!bookingUnavailable && <StickyRequestBar price={headlinePrice} condition={headlineCondition} label={provisional ? P.cta : live ? exp.cta?.label ?? D.requestCta : ctaLabel} lang={lang} watchHero="#booking" watchTarget="#request-form" />}
      </BookingProvider>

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

      {!preview && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(withKyotoFacts(experienceJsonLd(exp, lang, faq), bookingFacts)) }} />}
      <SiteFooter lang={lang} />
    </main>
  );
}

function TourDetail({ tour, lang }: { tour: Tour; lang: Lang }) {
  const T = t(lang);
  const city = cityBySlug(tour.city, lang)!;
  const { experiences } = catalogFor(lang);
  const url = `/${lang}/tours/${tour.slug}/`;
  const inCity = experiences.filter((e) => e.city === tour.city).slice(0, 4);

  return (
    <main className="subpage detail-page" lang={lang}>
      <SiteHeader variant="solid" lang={lang} />
      <Breadcrumbs trail={[
        { label: T.home, href: langHome(lang) },
        { label: T.breadcrumbTours, href: `/${lang}/tours/` },
        { label: tour.title },
      ]} />

      <section className="detail-gallery single">
        <img className="gallery-main" src={tour.img} {...responsive(tour.img, "full")} alt={tour.alt} fetchPriority="high" />
      </section>

      <div className="detail-layout">
        <article className="detail-main">
          <h1>{tour.title}</h1>
          <p className="detail-tagline">{tour.tagline}</p>
          <div className="detail-tags">
            <span><Clock3 size={13} /> {tour.duration}</span>
            <span><MapPin size={13} /> {city.title}</span>
            <span><Languages size={13} /> {T.licensedGuide}</span>
            <span><Users size={13} /> {tour.group}</span>
          </div>

          <section>
            <h2>{T.yourDay}</h2>
            <p>{tour.description}</p>
          </section>

          <section>
            <h2>{T.buildAround}</h2>
            <p>{T.buildBody(city.title)}</p>
            <ul className="know-list">
              {inCity.map((e) => <li key={e.slug}><Link href={`/${lang}/${e.city}/${e.slug}/`}>{e.title}</Link> — {e.duration}, {T.from} <Fx>{e.price}</Fx></li>)}
            </ul>
          </section>

          <section>
            <h2>{T.cancellationH}</h2>
            <p>{cancellationFor(lang)}</p>
          </section>
        </article>

        <aside className="detail-aside">
          <BookingBox price={tour.price} unit={T.perGroup} experienceSlug={tour.slug} lang={lang} bookingType={tour.bookingType} />
          <div className="aside-help">
            <b>{T.questions}</b>
            <p>{T.questionsBody}</p>
          </div>
        </aside>
      </div>

      <section className="more-in">
        <h2>{T.experiencesIn(city.title)}</h2>
        <div className="more-grid">
          {inCity.map((e) => (
            <Link key={e.slug} href={`/${lang}/${e.city}/${e.slug}/`}>
              <img src={e.img} {...responsive(e.img, "card")} alt={e.alt} loading="lazy" />
              <b>{e.title}</b>
              <small>{e.duration} · {T.from} <Fx>{listPrice(e, lang).price}</Fx> {listPrice(e, lang).unit === "group" ? T.perGroupShort : T.perPerson}{listPrice(e, lang).party ? ` · ${listPrice(e, lang).party}` : ""}</small>
            </Link>
          ))}
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: serializeJsonLd(productJsonLd(tour.title, tour.tagline, tour.img, url, tour.price)),
      }} />
      <SiteFooter lang={lang} />
    </main>
  );
}
