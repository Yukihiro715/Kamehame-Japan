import { activityFacts, beginnerNote } from "@/lib/activity-planning";
import { experienceFacts, FACT_COPY } from "@/lib/experience-seo";
import { planningCopy } from "@/lib/kyoto-planning";
import { notFound } from "next/navigation";
import { catalogFor, categoryBySlug, cityBySlug } from "@/lib/catalog";
import { isLang, langHome, LANGS, t } from "@/lib/i18n";
import { socialMeta, withAlternates } from "@/lib/seo";
import { publications } from "@/lib/venue-publications";
import { guideForProduct, guidePath } from "@/lib/guide-paths";
import { guideTitle, guideLead, compareLabel, dojoCities, groupNote } from "@/lib/guide-copy";
import { teaCopy } from "@/lib/kyoto-tea";
import { listPrice } from "@/lib/pricing";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "./breadcrumb";
import { Gallery } from "./gallery";
import { HeroCarousel } from "./hero-carousel";
import { Choices, publicChoices } from "./experience-choices";
import { Fx } from "./money";
import "./guide-links.css";

export type GuideProps = {params: Promise<{lang:string}>};
type Kind = "kendo" | "ramen";
export async function activityMeta({params}:GuideProps, kind:Kind) {
  const {lang}=await params;
  if (!isLang(lang)) return {};
  const x=catalogFor(lang).experiences.find(e=>guideForProduct(e.slug)===kind);
  return withAlternates(socialMeta({lang,title:guideTitle[kind][lang]+" | KAMEHAME JAPAN",
    description:guideLead[kind][lang],path:guidePath(lang,kind),image:x?.img}),
    Object.fromEntries(LANGS.map(l=>[l,guidePath(l,kind)])));
}

export async function ActivityGuide({params,kind}:GuideProps & {kind:Kind}) {
  const {lang}=await params;
  if (!isLang(lang)) notFound();
  const items=publicChoices(lang,await publications()).filter(x=>guideForProduct(x.slug)===kind);
  if (!items.length) notFound();
  const groups=items.filter(x=>x.slug.endsWith("-kendo-experience-tour"));
  const classes=items.filter(x=>!groups.includes(x));
  const hero=classes[0] ?? groups[0];
  const photos=[{img:hero.img,alt:hero.alt},...hero.gallery];
  const otherClass = classes.find(x=>x.img!==hero.img && !photos.some(p=>p.img===x.img));
  if (otherClass && photos.length<5) photos.push({img:otherClass.img,alt:otherClass.alt});
  const T=t(lang), title=guideTitle[kind][lang];
  return <main className="subpage detail-page xp xp2 tea-guide" lang={lang}>
    <SiteHeader variant="solid" lang={lang} />
    <Breadcrumbs trail={[{label:T.home,href:langHome(lang)},{label:kind==="kendo" && lang==="en" ? "Kendo" : categoryBySlug(kind,lang)?.title ?? T.articleRelatedH,href:`/${lang}/${kind}/`},{label:title}]} />
    <header className="xp-head">
      <h1>{title}</h1>
      <p>{guideLead[kind][lang]}</p>
      <nav className="guide-nav" aria-label={title}>
        {!!classes.length && <a href="#compare-experiences">{compareLabel[kind][lang]}</a>}
        {!!groups.length && <a href="#dojo-cities">{dojoCities[lang]}</a>}
      </nav>
    </header>
    <section className="xp-mv" aria-label={T.detail.gallery}>
      <div className="xp-hero-photo"><HeroCarousel photos={photos} lang={lang}/></div>
      <Gallery photos={photos} lang={lang} note={kind==="ramen" && otherClass ? title : hero.title}/>
    </section>
    <div className="tea-body">
      <p className="xp-note">{kind === "kendo" && beginnerNote[lang] + " "}{planningCopy[lang].tea}</p>
      {!!classes.length && <Choices lang={lang} items={classes} guide={kind}/>}
      {!!groups.length && <section id="dojo-cities" className="guide-cities">
        <h2>{dojoCities[lang]}</h2><p>{groupNote[lang]}</p>
        <div>{groups.map(x=>{
          const rate=listPrice(x,lang);
          const rows=activityFacts(x,lang,experienceFacts(x,lang).filter(z=>z.name===FACT_COPY[lang].price),"compare").slice(1);
          return <a className="guide-city" key={x.slug} href={`/${lang}/${x.city}/${x.slug}/`}>
            <strong>{cityBySlug(x.city,lang)?.title ?? x.title}</strong>
            <span>{x.duration} · {x.ages}</span>
            <span>{x.group}</span>
            <span>{T.from} <Fx>{rate.price}</Fx> {rate.unit==="group"?T.perGroupShort:T.perPerson}</span>
            {rows.map(r => <span key={r.name}>{r.name} · <Fx>{r.value.replaceAll("\n"," / ")}</Fx></span>)}
            <b>{teaCopy[lang].see}</b>
          </a>;
        })}</div>
      </section>}
    </div>
    <SiteFooter lang={lang}/>
  </main>;
}
