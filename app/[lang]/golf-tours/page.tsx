import { GolfPlanNav } from "@/components/site/golf-plan-nav";
import { golfHref, golfPlans } from "@/lib/golf-plans";
import { serializeJsonLd, absolute } from "@/lib/seo";
import { JOURNAL_COPY } from "@/lib/journal-copy";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { groupGolfCopy } from "@/lib/group-golf";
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
import { responsive } from "@/lib/responsive-image";

/** Compare shared bus, custom and group golf in the same locale. */
interface Props { params: Promise<{ lang: string }> }

export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return withAlternates(
    socialMeta({ lang, title: golfPlans[lang].label + " | " + golfPlans[lang].heading + " | KAMEHAME JAPAN", description: golfPlans[lang].lede, path: `/${lang}/golf-tours/` }),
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
  const trip = groupGolfCopy[lang];
  const cards = [
    { href:golfHref(lang,"bus"), img:"/images/golf-gallery-02-golf-swing.webp" },
    { href:golfHref(lang,"custom"), img:"/images/golf-gallery-07-fuji-fairway.webp" },
    { href:golfHref(lang,"group"), img:"/images/golf-gallery-06-golf-cart.webp" },
  ];
  // The four-player example is the same Tokyo-area estimate as the booking guide.
  const prices = [fromPrice, yen(24500), ""];
  const topics = [C.ride, C.cost, C.dates, C.play, C.booking];
  const headings = [C.rows[2], C.rows[3], C.rows[1], C.rows[4], C.rows[5]];
  const articles = articlesForExperience("mt-fuji-golf-day", lang, 3);
  return (
    <>
      <SiteHeader variant="solid" lang={lang} />
      <GolfPlanNav lang={lang} current="compare" />
      <main className="gb gl-trips" lang={lang}>
        <header className="gl-cover">
          <div>
            <p className="gl-kicker">KAMEHAME JAPAN &nbsp; / &nbsp; GOLF</p>
            <h1>{lang === "ja" ? <><span>日本で楽しむ</span><wbr/><span>ゴルフ旅</span></> : C.label}</h1>
            <p>{C.lede}</p>
          </div>
          <img src="/images/golf-gallery-01-fuji-aerial.webp" {...responsive("/images/golf-gallery-01-fuji-aerial.webp", "full")} alt="" fetchPriority="high" />
        </header>

        <section className="gb-wrap gl-planner" id="choose" aria-labelledby="gl-opt-h">
          <div className="gl-picker">
            <h2 id="gl-opt-h">{C.heading}</h2>
            <fieldset>
              <legend>{C.players}</legend>
              {C.filters.map((text,i) => <label key={text}>
                <input type="radio" name="golf-party" value={["all","solo","small","four","large"][i]} defaultChecked={i===0} />
                <span>{text}</span>
              </label>)}
            </fieldset>
          </div>
          <p className="gl-advice">{C.guide}</p>
          <div className="gl-deck" aria-live="polite">
            {cards.map(({href,img},i) => <Link key={href} href={href} className="gl-offer">
              <div className="gl-scene"><img src={img} {...responsive(img, "tile")} alt=""/></div>
              <div className="gl-copy">
                <span className="gl-count">{C.sizes[i]}</span>
                {i === 2 && <span className="gl-count gl-four">{C.fourDays}</span>}
                <h3>{C.names[i]}</h3>
                <p>{C.who[i]}</p>
              </div>
              <div className="gl-amount">
                <strong>{i===0 && !fromPrice ? C.dates[0] : C.price[i].replace("{price}",prices[i])}</strong>
                <span>{C.conditions[i]}</span>
              </div>
              <span className="gl-action">{C.cta[i]}</span>
            </Link>)}
          </div>
        </section>

        <section className="gl-facts" aria-labelledby="gl-cmp-h">
          <div className="gb-wrap gl-split">
            <div>
              <h2 id="gl-cmp-h">{C.select}</h2>
              <p>{C.extra}</p>
              <GolfGuideSampleLink lang={lang} href={cards[1].href+"#sample-guide"} />
            </div>
            <div className="faq-list gl-topics">
              {topics.map((row,i) => <details key={headings[i]} open={i===0}>
                <summary>{headings[i]}</summary>
                <dl>{row.map((v,j) => <div key={cards[j].href}>
                  <dt><Link href={cards[j].href}>{C.tabs[j+1]}</Link></dt>
                  <dd>{v}</dd>
                </div>)}</dl>
              </details>)}
              <details>
                <summary>{C.guideCost}</summary>
                <GolfTravelComparison lang={lang} />
              </details>
            </div>
          </div>
        </section>

        <section className="gb-wrap gl-feature" aria-labelledby="gl-trip-title">
          <img src="/images/group-golf-mountain.webp" {...responsive("/images/group-golf-mountain.webp", "half")} alt={trip.photos.split("|")[0]} loading="lazy" />
          <div>
            <p className="gl-kicker">{C.names[2]}</p>
            <h2 id="gl-trip-title">{lang === "ja" ? "6名で巡る3日間" : trip.sample}</h2>
            <ol>{[trip.firstTitle,trip.secondTitle,trip.thirdTitle].map((title,i) =>
              <li key={title}><span>DAY 0{i+1}</span>{title}</li>)}</ol>
            <Link className="gl-story-link" href={cards[2].href+"#overview"}>{C.storyCta}</Link>
          </div>
        </section>
        <div className="gb-wrap gl-feedback"><GolfLandingReviews lang={lang} /></div>
        {articles.length > 0 && <section className={`${journalStyles.section} gb-wrap`} aria-labelledby="golf-reading-heading">
          <h2 id="golf-reading-heading">{JOURNAL_COPY[lang].planningGuides}</h2>
          <ul className={journalStyles.list}>{articles.map((article) => <li key={article.slug}><Link href={`/${lang}/journal/${article.slug}/`}><span>{article.copy[lang]!.title}</span></Link></li>)}</ul>
          <Link className={journalStyles.all} href={`/${lang}/journal/`}>{JOURNAL_COPY[lang].all} </Link>
        </section>}
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@type": "CollectionPage", name: C.heading, description: C.lede, url: absolute(`/${lang}/golf-tours/`), inLanguage: lang, mainEntity: { "@type": "ItemList", itemListElement: cards.map(({href},i) => ({ "@type":"ListItem", position:i+1, name:C.names[i], url:absolute(href) })) } }) }} />
      <SiteFooter lang={lang} />
    </>
  );
}
