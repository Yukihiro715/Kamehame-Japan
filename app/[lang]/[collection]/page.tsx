import snippets from "@/lib/search-snippets.json";
import {cards,publications} from "@/lib/venue-publications"
import { serializeJsonLd } from "@/lib/seo";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "@/components/site/breadcrumb";
import { ListingCard } from "@/components/site/listing-card";
import { ListingGrid } from "@/components/site/listing-grid";
import { articleDate, articlesForCollection } from "@/lib/articles";
import { terraceCopy, terraceName, terracePath } from "@/lib/bamboo-sky-terrace";
import { catalogFor } from "@/lib/catalog";
import { PRIVATE_GOLF_EXPERIENCE, verifiedGolfAggregate, verifiedPrivateGolfReviews, withPrivateGolfRating } from "@/lib/site-golf-reviews-context";
import { collectionSlugs, getCollection } from "@/lib/collections";
import { golfpaqEnabled } from "@/lib/golfpaq-env";
import { GuideStrip, listedGuides } from "@/components/site/guide-links";
import { collectionGuides } from "@/lib/guide-paths";
import { isLang, langHome, LANGS, t } from "@/lib/i18n";
import { socialMeta, withAlternates } from "@/lib/seo";
import sportsStyles from "./sports.module.css";
import { responsive } from "@/lib/responsive-image";

interface Props { params: Promise<{ lang: string; collection: string }> }

export function generateStaticParams() {
  return LANGS.flatMap((lang) => collectionSlugs.map((collection) => ({ lang, collection })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, collection } = await params;
  if (!isLang(lang)) return {};
  const data = getCollection(collection, lang);
  if (!data) return {};
  const path = `/${lang}/${collection}/`;
  const copy = (snippets as Record<string, { title: string; description: string }>)[path];
  return withAlternates(
    socialMeta({
      lang,
      title: `${copy?.title ?? data.h1} | KAMEHAME JAPAN`,
      description: copy?.description ?? data.lead,
      path,
      image: data.heroImg,
    }),
    Object.fromEntries(LANGS.map((l) => [l, `/${l}/${collection}/`])),
  );
}

export default async function CollectionPage({ params }: Props) {
  const { lang, collection } = await params;
  if (!isLang(lang)) notFound();
  const data = getCollection(collection, lang);
  if (!data) notFound();
  const T = t(lang);
  const sportsOverview = collection === "sports" && lang === "en";
  const golfRating = data.items.some(i => i.slug === PRIVATE_GOLF_EXPERIENCE) ? verifiedGolfAggregate(await verifiedPrivateGolfReviews()) : null;
  const busTours = (collection === "golf" || collection === "sports") && await golfpaqEnabled();
  const changes = await publications();
  const items = cards(data.items,changes,lang,collection==="experiences").map(item => {
    const rated = withPrivateGolfRating(item, golfRating);
    if (!sportsOverview || !busTours || item.slug !== PRIVATE_GOLF_EXPERIENCE) return rated;
    return {
      ...rated,
      href: "/en/golf-tours/",
      title: "Golf in Japan",
      line: "Shared bus tours from Tokyo or custom tee-time booking.",
      photos: [item.img],
      priceYen: null,
      isPrivate: false,
      comparison: { action: "Compare Golf Options", ratingContext: "Custom booking" },
    };
  });

  // Articles attached to any experience in this city or category.
  const { experiences, cities } = catalogFor(lang);
  const reading = articlesForCollection(collection, lang, (slug) => experiences.find((e) => e.slug === slug));
  // Hero eyebrow: only the cities this city or category actually runs in.
  const inCollection = experiences.filter((e) => e.city === collection || e.category === collection);
  const heroCities = inCollection.length ? cities.filter((c) => inCollection.some((e) => e.city === c.slug)) : cities;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faq.map((f) => ({
      "@type": "Question", name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <main className="subpage" lang={lang}>
      <SiteHeader variant="solid" lang={lang} />

      <Breadcrumbs trail={[{ label: T.home, href: langHome(lang) }, { label: data.crumb }]} />

      <section className={`collection-hero${sportsOverview ? ` ${sportsStyles.hero}` : ""}`}>
        <img src={data.heroImg} {...responsive(data.heroImg, "full")} alt={data.heroAlt} fetchPriority="high" />
        <div className="collection-hero-copy">
          {!sportsOverview && <p className="eyebrow"><span /> {T.eyebrowHero(heroCities.map((c) => c.title))}</p>}
          <h1>{data.h1}</h1>
        </div>
      </section>

      <section className={`collection-body${sportsOverview ? ` ${sportsStyles.body}` : ""}`}>
        <GuideStrip kinds={listedGuides(collectionGuides(collection),changes)} lang={lang} spot="collection"/>
        {busTours && !sportsOverview ? (
          <div className="gb-two-inline">
            <p className="eyebrow"><span /> Two ways to play golf in Japan</p>
            <div className="gb-two-inline-grid">
              <div><h2>1. Shared Bus Golf Tours</h2><p>18-hole golf with round-trip shared bus from Tokyo on published dates. Ideal for solo golfers and pairs. No private guide.</p>
                <Link className="underlined-link" href={`/${lang}/golf-bus/`}>Browse dates &amp; prices <ArrowRight size={15}/></Link> · <Link className="underlined-link" href={`/${lang}/golf-tours/`}>Compare both <ArrowRight size={15}/></Link></div>
              <div><h2>2. Custom Golf Booking</h2><p>Choose your own course and tee time. Travel independently or ask us for a private-transfer introduction.</p>
                <Link className="underlined-link" href={`/${lang}/tokyo/mt-fuji-golf-day/`}>Plan a custom round <ArrowRight size={15}/></Link></div>
            </div>
          </div>
        ) : null}
        {/* The listing itself: count, sort, grid/list and in-place filters (components/site/listing-grid.tsx).
            The city and interest pages stay as crawlable links under "also explore". */}
        {sportsOverview && items.length === 1 ? (
          <div className={`lg-items ${sportsStyles.single}`}>
            <ListingCard item={items[0]} lang={lang} eager />
          </div>
        ) : <ListingGrid items={items} lang={lang} />}

        {!sportsOverview && <p className="collection-lead below">{data.lead}</p>}
        {collection === "kyoto" && (
          <div className="contact-route">
            <h2>{terraceName}</h2>
            <p>{terraceCopy[lang].lead}</p>
            <Link className="underlined-link" href={terracePath(lang)}>{terraceCopy[lang].details} <ArrowRight size={15} /></Link>
          </div>
        )}
        {/* Crawlable links to the city and interest pages this listing overlaps with. */}
        <div className="refine-row below" aria-label={T.refine}>
          <span className="refine-label">{T.refine}</span>
          {data.refine.map((r) => <Link className="chip" key={r.href + r.label} href={r.href}>{r.label}</Link>)}
        </div>

        {reading.length > 0 && (
          <section className="collection-journal">
            <div className="section-heading horizontal">
              <h2>{T.journalForCollection}</h2>
              <Link className="underlined-link" href={`/${lang}/journal/`}>{T.journalAll} <ArrowRight /></Link>
            </div>
            <div className="journal-grid">
              {reading.map((a) => (
                <Link className="journal-card" key={a.slug} href={`/${lang}/journal/${a.slug}/`}>
                  <img src={a.img} {...responsive(a.img, "tile")} alt={a.alt} loading="lazy" />
                  <div>
                    <p className="journal-meta">{articleDate(a.date, lang)} · {T.readMinutes(a.minutes)}</p>
                    <h3>{a.copy[lang]!.title}</h3>
                    <p>{a.copy[lang]!.standfirst}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="collection-seo">
          <div>
            <h2>{data.about.heading}</h2>
            <p>{data.about.body}</p>
          </div>
          <div className="collection-faq">
            <h2>{T.frequentlyAsked}</h2>
            {data.faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="also-explore">
          <h2>{T.alsoExplore}</h2>
          <div>
            {data.explore.map((r) => <Link className="chip" key={r.href + r.label} href={r.href}>{r.label} <ArrowRight size={13} /></Link>)}
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@graph": [faqJsonLd, { "@type": "ItemList", name: data.h1, itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.title, url: new URL(item.href, "https://kamehame-japan.com").href })) }] }) }} />
      <SiteFooter lang={lang} />
    </main>
  );
}
