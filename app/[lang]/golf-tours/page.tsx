import { GolfPlanNav } from "@/components/site/golf-plan-nav";
import { golfHref, golfPlans } from "@/lib/golf-plans";
import { serializeJsonLd, absolute } from "@/lib/seo";
import { JOURNAL_COPY } from "@/lib/journal-copy";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Bus, Flag, Users } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { GolfLandingReviews } from "@/components/site/golf-landing-reviews";
import { GolfGuideSampleLink } from "@/components/site/golf-guide-sample";
import journalStyles from "@/components/site/golf-journal-links.module.css";
import { GolfTravelComparison } from "@/components/site/golf-travel-choice";
import { golfpaqEnabled } from "@/lib/golfpaq-env";
import { publicToursFrom, readGolfpaqSnapshot, yen } from "@/lib/golfpaq";
import { isLang, LANGS } from "@/lib/i18n";
import { socialMeta, withAlternates } from "@/lib/seo";
import { articlesForExperience } from "@/lib/articles";

/** Compare shared bus, custom and group golf in the same locale. */
interface Props { params: Promise<{ lang: string }> }

export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return withAlternates(
    socialMeta({ lang, title: golfPlans[lang].heading + " | KAMEHAME JAPAN", description: golfPlans[lang].lede, path: `/${lang}/golf-tours/` }),
    Object.fromEntries(LANGS.map((l) => [l, `/${l}/golf-tours/`])),
  );
}

export default async function GolfToursPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  if (!(await golfpaqEnabled())) notFound();
  const C = golfPlans[lang];

  // Keep the price tied to available inventory.
  let fromPrice = "";
  try {
    const { env } = await import("cloudflare:workers");
    const { tours } = publicToursFrom(await readGolfpaqSnapshot((env as { READY_STATE?: Parameters<typeof readGolfpaqSnapshot>[0] }).READY_STATE));
    const open = tours.filter((t) => !t.soldOut).map((t) => t.perPersonYen);
    if (open.length) fromPrice = yen(Math.min(...open));
  } catch { /* show dates instead of an unverified fare */ }
  const cards = [
    { href:golfHref(lang,"bus"), img:"/images/golf-bus/bus-card.webp", Icon:Bus },
    { href:golfHref(lang,"custom"), img:"/images/golf-gallery-07-fuji-fairway.webp", Icon:Flag },
    { href:golfHref(lang,"group"), img:"/images/group-golf-mountain.webp", Icon:Users },
  ];
  const table = [C.sizes, C.dates, C.ride, C.cost, C.play, C.booking];
  return (
    <>
      <SiteHeader variant="solid" lang={lang} />
      <GolfPlanNav lang={lang} current="compare" />
      <main className="gb gl gl-plans" lang={lang}>
        <section className="gb-hero gl-hero">
          <img src="/images/golf-gallery-01-fuji-aerial.webp" alt="" fetchPriority="high" />
          <div className="gb-hero-text">
            <p className="gb-eyebrow">KAMEHAME JAPAN · GOLF</p>
            <h1>{C.label}</h1>
            <p className="gb-hero-lede">{C.lede}</p>
          </div>
        </section>
        <section className="gl-options" id="choose" aria-labelledby="gl-opt-h">
          <div className="gb-wrap">
            <h2 id="gl-opt-h">{C.heading}</h2>
            <div className="gl-hero-cards gl-three">
              {cards.map(({href,img,Icon},i) => <Link className="gl-hcard" key={href} href={href}>
                <img src={img} alt="" />
                <span className="gl-hcard-tag">{C.sizes[i]}</span>
                <div>
                  <h2><Icon size={17} aria-hidden />{C.names[i]}</h2>
                  <p className="gl-hcard-who">{C.who[i]}</p>
                  {(i !== 0 || fromPrice) && <p className="gl-hcard-price">{C.price[i].replace("{price}",fromPrice)}</p>}
                  <span className="gb-btn gb-btn-small">{C.cta[i]}</span>
                </div>
              </Link>)}
            </div>
            <p className="gl-options-note">{C.guide}</p>
            <GolfLandingReviews lang={lang} />
            <p className="gl-options-note"><GolfGuideSampleLink lang={lang} href={cards[1].href+"#sample-guide"} /></p>
          </div>
        </section>
        <section className="gl-compare" aria-labelledby="gl-cmp-h">
          <div className="gb-wrap">
            <h2 id="gl-cmp-h">{C.select}</h2>
            <table className="gl-table gl-matrix">
              <thead><tr><th scope="col" />{C.names.map((name,i) => <th scope="col" key={name}><Link href={cards[i].href}>{name}</Link></th>)}</tr></thead>
              <tbody>{table.map((row,i) => <tr key={C.rows[i]}>
                <th scope="row">{C.rows[i]}</th>
                {row.map((v,j) => <td key={j} data-plan={C.tabs[j+1]}>{v}</td>)}
              </tr>)}</tbody>
            </table>
            <p className="gl-options-note">{C.extra}</p>
          </div>
        </section>
        <section className="gl-estimate">
          <div className="gb-wrap"><GolfTravelComparison lang={lang} /></div>
        </section>
        <section className="gl-choose" aria-label={C.select}>
          <div className="gb-wrap">
            <div className="gl-choose-grid gl-three">
              {cards.map(({href},i) => <div className="gl-choose-card" key={href}>
                <p>{C.sizes[i]} · {C.names[i]}</p>
                <Link className="gb-btn gb-btn-outline" href={href}>{C.cta[i]}</Link>
              </div>)}
            </div>
          </div>
        </section>
        {articlesForExperience("mt-fuji-golf-day", lang, 3).length > 0 && <section className={`${journalStyles.section} gb-wrap`} aria-labelledby="golf-reading-heading">
          <h2 id="golf-reading-heading">{JOURNAL_COPY[lang].planningGuides}</h2>
          <ul className={journalStyles.list}>{articlesForExperience("mt-fuji-golf-day", lang, 3).map((article) => <li key={article.slug}><Link href={`/${lang}/journal/${article.slug}/`}><span>{article.copy[lang]!.title}</span><ArrowRight size={18} aria-hidden="true" /></Link></li>)}</ul>
          <Link className={journalStyles.all} href={`/${lang}/journal/`}>{JOURNAL_COPY[lang].all} <ArrowRight size={16} /></Link>
        </section>}
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@type": "CollectionPage", name: C.heading, description: C.lede, url: absolute(`/${lang}/golf-tours/`), inLanguage: lang, mainEntity: { "@type": "ItemList", itemListElement: cards.map(({href},i) => ({ "@type":"ListItem", position:i+1, name:C.names[i], url:absolute(href) })) } }) }} />
      <SiteFooter lang={lang} />
    </>
  );
}
