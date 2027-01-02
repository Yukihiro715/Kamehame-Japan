import { activityFacts } from "@/lib/activity-planning";
import { planningCopy, kyotoFacts } from "@/lib/kyoto-planning";
import { guideList } from "@/lib/experience-seo";
import { serializeJsonLd } from "@/lib/seo";
import Link from "next/link";
import { guideForProduct } from "@/lib/guide-paths";
import { compareLabel } from "@/lib/guide-copy";
import { GuideLink } from "./guide-links";
import { type Experience, catalogFor, isLive } from "@/lib/catalog";
import { type Lang, t } from "@/lib/i18n";
import { type Publication, bySlug, applyListing, manual } from "@/lib/venue-publications";
import { FACT_COPY, experienceFacts } from "@/lib/experience-seo";
import { teaCopy, teaPath, teaOptions, garden, privateRoom, annex, geiko } from "@/lib/kyoto-tea";
import { pricingFor, yen } from "@/lib/pricing";
import { Fx } from "./money";
import { ratingReviewsFor } from "@/lib/published-reviews";
import { RatingSummary } from "./reviews";
import "./experience-choices.css";
import { responsive } from "@/lib/responsive-image";

const targetLang = (lang: Lang, x: Experience) =>
  teaOptions.includes(x.slug) && x.slug !== privateRoom && lang !== "ko" ? "en" : lang;
const href = (lang: Lang, x: Experience) => `/${targetLang(lang,x)}/${x.city}/${x.slug}/`;
// The private room has a local booking form but its description can still be the English fallback.
function suffix(lang: Lang, x: Experience) {
  if (lang === "en" || !teaOptions.includes(x.slug)) return "";
  const englishText = x.slug === privateRoom && lang !== "ko" &&
    catalogFor(lang).experiences.find(e => e.slug === x.slug)?.title ===
    catalogFor("en").experiences.find(e => e.slug === x.slug)?.title;
  return targetLang(lang, x) !== lang || englishText ? " (" + planningCopy[lang].english + ")" : "";
}

const translations = {
  ja: [
    ["東山の貸切茶室","八坂の塔近くの畳の茶室。季節の和菓子と抹茶を味わい、自分で一服点てます。","貸切 1〜5名"],
    ["龍安寺近くの庭園茶室","庭を眺めながら、亭主の点てた抹茶と自分で点てた一服を味わえます。椅子もご用意できます。","貸切 1〜10名"],
    ["東山の別館","少人数向けの畳の茶室と、車椅子でも利用できる団体向けのテーブル席があります。","貸切 2〜5名、9〜20名は要見積もり"],
    ["東山の相席茶道","観光の合間に、ほかの旅行者と一緒に和菓子と抹茶を楽しめる相席プランです。","相席 1〜8名"],
  ],
  es: [
    ["Salón privado en Higashiyama","Prepara matcha y prueba un dulce de temporada cerca de la pagoda Yasaka.","Privado, 1–5 personas"],
    ["Casa de té con jardín","Toma el té junto a Ryoan-ji con vistas al jardín. Hay sillas disponibles.","Privado, 1–10 personas"],
    ["Anexo de Higashiyama","Tatami para grupos pequeños y mesas accesibles en silla de ruedas para grupos grandes.","2–5 en privado o 9–20 con presupuesto"],
    ["Sesión compartida en Higashiyama","Comparte la sesión con otros viajeros cerca de la pagoda Yasaka.","1–8 personas en total"],
  ],
  fr: [
    ["Salon privé à Higashiyama","Préparez votre matcha et goûtez une douceur de saison près de la pagode Yasaka.","Privé, 1 à 5 personnes"],
    ["Maison de thé avec jardin","Prenez le thé face au jardin près de Ryoan-ji. Des chaises sont disponibles.","Privé, 1 à 10 personnes"],
    ["Annexe de Higashiyama","Tatami en petit comité ou tables accessibles en fauteuil roulant pour les groupes.","2 à 5 en privé ou 9 à 20 sur devis"],
    ["Séance partagée à Higashiyama","Partagez la cérémonie avec d’autres voyageurs près de la pagode Yasaka.","1 à 8 personnes au total"],
  ],
  "zh-tw": [
    ["東山包場茶室","在八坂塔附近的榻榻米茶室品嚐當季和菓子，親手刷抹茶。","包場 1–5 人"],
    ["龍安寺附近的庭園茶室","欣賞庭園風光，品嚐主人和自己刷的抹茶。可提供座椅。","包場 1–10 人"],
    ["東山別館","小團體可選榻榻米茶室，大團體可選方便輪椅出入的桌椅席。","包場 2–5 人，9–20 人另行報價"],
    ["東山合席茶道","在八坂塔附近與其他旅客一同品嚐抹茶及和菓子。","合席共 1–8 人"],
  ],
};
export function localTea(x: Experience, lang: Lang): Experience {
  if (lang === "ko" || lang === "en") return x;
  const [title,tagline,group] = translations[lang][teaOptions.indexOf(x.slug)];
  const age = x.slug === teaOptions[3] ? 6 : 4;
  const minutes = x.slug === garden ? 50 : 45;
  return {...x,title,tagline,group,alt:title,
    ages:lang==="ja"?age+"歳以上":lang==="zh-tw"?age+" 歲以上":age+"+",
    duration: minutes + (lang==="ja"?"分":lang==="zh-tw"?" 分鐘":" min")};
}
export function publicChoices(lang: Lang, rows: Publication[]) {
  // Don’t advertise paused, preview or custom-priced listings with stale catalogue data.
  return catalogFor(lang).experiences.filter(x => {
    const row = bySlug(rows, x.slug);
    return isLive(x) && !x.bookingPaused && !x.pricePending && !x.variants &&
      (!row || (!row.paused && !manual(row)));
  }).map(x => applyListing(x, bySlug(rows, x.slug)));
}

export function TeaExamples({ items, lang }: { items: Experience[]; lang: Lang }) {
  const c = teaCopy[lang];
  const options = [
    { slug: privateRoom, guests: 2, label: c.pair },
    { slug: garden, guests: 8, label: c.eight },
    { slug: annex, guests: 12, label: c.twelve },
  ];
  return <section className="tea-examples" id="groups">
    <h2>{c.guide}</h2><p>{c.lead}</p>
    <p className="tea-request-note">{planningCopy[lang].tea}</p>
    <div>{options.map(({slug,guests,label}) => {
      const x = items.find(e => e.slug === slug);
      if (!x || (x.partySize?.max && x.partySize.max < guests)) return null;
      const amount = pricingFor(x,lang).rows.find(r => r.party === guests)?.total;
      const picture = (slug === annex ? x.gallery.find(i => i.img.includes("annex-tables"))
        : slug === garden ? x.gallery.find(i => i.img.includes("garden-room")) : undefined) ?? x;
      return <a key={slug} hrefLang={targetLang(lang,x)} href={href(lang,x) + "?guests=" + guests + "#booking"}>
        <img src={picture.img} {...responsive(picture.img, "half")} alt={picture.alt} loading="lazy" />
        <div><h3>{label}</h3><span>{x.duration} · {x.ages}</span>
        {amount ? <p>{c.total} <strong><Fx>{yen(amount)}</Fx></strong></p> : <p>{t(lang).detail.quoteIndividually}</p>}
        <b>{amount ? c.see : c.quote}{suffix(lang,x)}</b></div>
      </a>;
    })}</div>
  </section>;
}

export function Choices({ items, lang, current, guide }: { items: Experience[]; lang: Lang; current?: string; guide?: "kendo" | "ramen" }) {
  const c = teaCopy[lang], f = FACT_COPY[lang];
  if (!items.length || (current && items.length < 2)) return null;
  return <section className="xp-section xp-choices" id="compare-experiences">
    {!current && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(guideList(items,x=>href(lang,x)))}}/>}
    <h2>{guide ? compareLabel[guide][lang] : current ? c.compare : c.choose}</h2>
    <div className="choice-grid">{items.map(x => {
      const url = href(lang,x), self = current === x.slug;
      const basic = experienceFacts(x,lang).filter(z => z.name === f.price || z.name === f.group || z.name === f.cutoff);
      const facts = activityFacts(x,lang,kyotoFacts(x,lang,basic,"compare"),"compare");
      const languageHint = self ? "" : suffix(lang,x);
      const pricing = pricingFor(x,lang);
      const pair = pricing.rows.find(row => row.party === 2);
      const peak = pricing.highSeason?.rows.find(row => row.party === 2);
      const D = t(lang).detail;
      return <article key={x.slug}>
        <img loading="lazy" alt={x.alt} src={x.img} {...responsive(x.img, "half")} />
        <div><h3>{x.title}</h3>
          <span>{x.duration} · {x.ages}</span>
          <RatingSummary lang={lang} experience={x.slug} href={self ? "#reviews" : url+"#reviews"} />
          <p>{x.tagline}</p>
          {guide === "ramen" && !!x.availability?.startTimes.length &&
            <div className="guide-starts"><strong>{D.availStart}</strong> {x.availability.startTimes.join(" · ")}</div>}
          <dl>{facts.map(z => z.name === f.price && pair && pricing.unit === "group" && !x.consultationOnly && !pricing.visitRates
            ? <div key={z.name}><dt>{D.estimateH} · {D.estimateFor(2)}</dt><dd>
              {peak && D.seasonRegular + " "}<Fx>{yen(pair.total)}</Fx>
              {peak && <><br />{D.seasonPeak} <Fx>{yen(peak.total)}</Fx></>}
            </dd></div>
            : <div key={z.name}><dt>{z.name}</dt><dd>{z.name === f.price || z.value.includes("¥") ? <Fx>{z.value}</Fx> : z.value}</dd></div>)}</dl>
          <a className="choice-action" href={self ? "#booking" : url} hrefLang={self ? undefined : targetLang(lang,x)}
            aria-label={c.see + " · " + x.title + languageHint}>{c.see}{languageHint}</a>
        </div>
      </article>;
    })}</div>
  </section>;
}

export function RelatedExperiences({ exp, lang, rows }: { exp: Experience; lang: Lang; rows: Publication[] }) {
  const c = teaCopy[lang], kyotoTea = exp.city === "kyoto" && exp.category === "tea-ceremony";
  if (exp.variants || exp.category === "golf") return null;
  const pool = publicChoices(lang,rows);
  const same = pool.filter(x => x.category === exp.category && x.slug !== exp.slug);
  const others = exp.slug === geiko ? pool.filter(x => [garden,privateRoom].includes(x.slug)) :
    [...same.filter(x => x.city === exp.city), ...same.filter(x => x.city !== exp.city)].slice(0,3);
  const guide = guideForProduct(exp.slug);
  if (!guide && !others.length && !kyotoTea && exp.slug !== geiko) return null;
  return <>
    {guide && guide !== "tea" && <GuideLink kind={guide} lang={lang} spot="detail"/>}
    {(kyotoTea || exp.slug === geiko) && pool.some(x => teaOptions.includes(x.slug)) &&
      <aside className="tea-pair"><p>{c.together}</p>
        <Link href={teaPath(lang)} data-guide="tea" data-spot="detail">{exp.slug === geiko ? c.more : c.choose}</Link>
        {kyotoTea && pool.some(x => x.slug === geiko) &&
          <Link href={`/${lang}/kyoto/${geiko}/`}>{pool.find(x => x.slug === geiko)?.title}</Link>}
      </aside>}
    <Choices lang={lang} current={exp.slug} items={[exp,...others]} />
  </>;
}

export function GuestVoice({exp,lang}: {exp: Experience; lang: Lang}) {
  if (!["geisha","tea-ceremony","kendo","ramen"].includes(exp.category)) return null;
  const review = ratingReviewsFor(exp.slug).find(r => r.verified || r.source === "venue");
  if (!review) return null;
  const T = t(lang);
  return <figure className="choice-voice">
    <blockquote>{review.i18n?.[lang]?.body ?? review.body}</blockquote>
    <figcaption>{review.author} · {review.source === "venue" ? T.detail.reviewsVenueNote : T.detail.reviewsVerifiedNote}
      {" · "}<a href="#reviews">{T.detail.reviewsSummaryLink}</a>
    </figcaption>
  </figure>;
}

export function PhotoStory({ exp, lang }: { exp: Experience; lang: Lang }) {
  if (!["ramen","kendo","geisha","tea-ceremony"].includes(exp.category)) return null;
  // Use the experience's own published images and descriptions, never sample reviews.
  const photos = exp.gallery.filter(p => p.caption || (p.alt && p.alt !== exp.title));
  if (photos.length < 2) return null;
  const picks = [photos[0], photos[Math.floor(photos.length/2)], photos[photos.length-1]];
  return <section className="xp-section photo-story">
    <h2>{teaCopy[lang].story}</h2>
    <div>{Array.from(new Map(picks.map(p => [p.img,p])).values()).map(p =>
      <figure key={p.img}><img loading="lazy" src={p.img} {...responsive(p.img, "half")} alt={p.alt} />
        <figcaption>{p.caption || p.alt}</figcaption></figure>)}</div>
    {exp.galleryNote && <p className="xp-note">{exp.galleryNote}</p>}

  </section>;
}
