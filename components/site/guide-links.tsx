import { guideForProduct } from "@/lib/guide-paths";
import { catalogFor, isLive } from "@/lib/catalog";
import { bySlug, manual, type Publication } from "@/lib/venue-publications";
import type { Lang } from "@/lib/i18n";
import { type Guide, type GuideSpot, type ReadingTopic, guidePath } from "@/lib/guide-paths";
import { compareLabel, guideLead, guideTitle, picksTitle } from "@/lib/guide-copy";
import "./guide-links.css";
import { responsive } from "@/lib/responsive-image";

export function listedGuides(kinds:Guide[], rows:Publication[]) {
  if (!kinds.length) return [];
  return kinds.filter(kind => catalogFor("en").experiences.some(x=>{
    if (!isLive(x) || x.variants || x.bookingPaused || x.pricePending || guideForProduct(x.slug)!==kind) return false;
    const row=bySlug(rows,x.slug);
    return !row || (!row.paused && !manual(row));
  }));
}

const image: Record<Guide,string> = {
  tea:"/images/tea-kyoto-garden-hero.jpg",
  kendo:"/images/kendo-match.jpg",
  ramen:"/images/ramen-fresh-noodles.jpg",
};

type LinkProps = { lang:Lang; kind:Guide; topic?:ReadingTopic; spot:GuideSpot };

export function GuideLink({lang,kind,spot,topic=kind}: LinkProps) {
  const link = <a className={"guide-promo guide-"+spot} data-guide={kind} data-spot={spot} href={guidePath(lang,kind)}>
    {spot !== "body" && <img src={image[kind]} {...responsive(image[kind], "card")} alt="" loading="lazy" />}
    <span className="guide-text">
      {spot !== "body" && <strong>{guideTitle[kind][lang]}</strong>}
      {(spot === "body" || spot === "home" || spot === "collection") && <span>{guideLead[topic][lang]}</span>}
      <b>{compareLabel[kind][lang]}</b>
    </span>
  </a>;
  return spot === "body" || spot === "end" ? <aside className="guide-in-article">{link}</aside> : link;
}
export function GuideStrip({lang,kinds,spot}:{lang:Lang;kinds:Guide[];spot:"home"|"collection"}) {
  if (!kinds.length) return null;
  return <section className={"guide-strip guide-strip-"+spot} aria-label={picksTitle[lang]}>
    {spot === "home" && <h2>{picksTitle[lang]}</h2>}
    <div className={"guide-grid guide-count-"+kinds.length}>
      {kinds.map(kind=><GuideLink lang={lang} kind={kind} key={kind} spot={spot}/>)}
    </div>
  </section>;
}
