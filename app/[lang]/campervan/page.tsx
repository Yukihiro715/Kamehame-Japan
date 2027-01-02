import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "@/components/site/breadcrumb";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { HeroCarousel } from "@/components/site/hero-carousel";
import { Gallery } from "@/components/site/gallery";
import { CONTACT_EMAIL } from "@/lib/contact";
import { isLang, langHome, LANGS, t } from "@/lib/i18n";
import { socialMeta, withAlternates } from "@/lib/seo";

import { Yen } from "@/components/site/money";
import { campervan as copy, guide, rates, travelGuide } from "@/lib/campervan";
import { Users, Flag, MapPin } from "lucide-react";

const gallery = ["/images/fuji5.webp", "/images/fuji2.webp", "/images/fuji1.webp", "/images/fuji0.webp", "/images/fuji4.webp"];
type Props = { params: Promise<{ lang: string }> };
export function generateStaticParams() { return LANGS.map(lang => ({ lang })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = copy[lang];
  return withAlternates(socialMeta({lang, title: c.title + " | KAMEHAME JAPAN", description: c.intro, path: `/${lang}/campervan/`, image: gallery[0]}),
    Object.fromEntries(LANGS.map(l => [l, `/${l}/campervan/`])));
}

export default async function Campervan({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = copy[lang], T = t(lang);
  const prices = guide[lang];
  const info = travelGuide[lang];
  const [included, quoted, extra, local] = info.costs;
  const suffix = lang === "ja" || lang === "ko" || lang === "zh-tw";
  const captions = [prices.photo, c.photos[1], c.photos[2], c.photos[0], c.photos[4]];
  const photos = gallery.map((img,i) => ({ img, alt: captions[i] }));
  return <main className="subpage detail-page xp xp2 sp" lang={lang}>
    <SiteHeader variant="solid" lang={lang} />
    <Breadcrumbs trail={[{ label:T.home, href:langHome(lang) }, {label:c.title}]} />
    <header className="xp-head"><h1>{c.title}</h1><p className="xp-lede">{c.intro}</p></header>
    <section className="xp-mv" aria-label={T.detail.gallery}>
      <div className="xp-hero-photo"><HeroCarousel photos={photos} lang={lang}/></div>
      <Gallery photos={photos} lang={lang}/>
      <ul className="xp-conditions"><li><Users size={14} aria-hidden />{c.duration}</li><li><Flag size={14} aria-hidden />{c.mode}</li><li><MapPin size={14} aria-hidden />{c.route}</li></ul>
    </section>
    <div className="xp-cols">
      <aside className="xp-side">
        <div className="bk-card sp-card" id="booking">
          <b className="bk-quote-heading sp-card-title">{prices.heading}</b>
          <p className="sp-card-body">{prices.unit}</p>
          <dl style={{margin:0}}>
            {rates.map((rate,i) => (
              <div key={rate} style={{display:"flex",flexWrap:"wrap",alignItems:"baseline",justifyContent:"space-between",gap:"4px 10px",padding:"12px 0",borderTop:"1px solid var(--border)"}}>
                <dt style={{fontSize:14}}>{prices.tiers[i]}</dt>
                <dd style={{margin:0,marginLeft:"auto",fontWeight:700,fontSize:17,fontVariantNumeric:"tabular-nums"}}>
                  {!suffix && <small>{prices.from}</small>}<Yen n={rate}/>{suffix && <small>{prices.from}</small>}
                </dd>
              </div>
            ))}
          </dl>
          <p className="sp-card-body">{prices.note} {c.process}</p>
          <a className="bk-cta" href="#request-form">{c.cta}</a>
        </div>
      </aside>
      <div className="xp-main">
        <section className="xp-section" id="overview">
          <h2>{info.stay}</h2>
          <p className="xp-overview-p">{info.base}</p>
          <h2 className="xp-sub">{c.sample}</h2>
          {c.days.map(([name, text], i) => (
            <article key={name} className="xp-section">
              <p className="xp-note"><b>DAY 0{i+1}</b> · {info.timing[i]}</p>
              <h2>{name}</h2>
              <div className="xp-venue-cols">
                <figure className="xp-overview-fig" style={{marginTop:0}}>
                  <img src={photos[[1,2,4][i]].img} alt={photos[[1,2,4][i]].alt} loading="lazy"
                    style={{aspectRatio:"4 / 3",objectFit:"cover"}} />
                </figure>
                <div>
                  <p className="xp-overview-p" style={{marginTop:0}}>{text}</p>
                  <p className="xp-overview-p">{info.extras[i]}</p>
                </div>
              </div>
            </article>
          ))}
        </section>
        <section className="xp-section" id="costs">
          <h2>{info.budget}</h2>
          <div className="xp-included">
            <div><h3>{included}</h3><ul className="know-list">{quoted.map(item => <li key={item}>{item}</li>)}</ul></div>
            <div><h3>{extra}</h3><ul className="know-list">{local.map(item => <li key={item}>{item}</li>)}</ul></div>
          </div>
          <p className="xp-included-note">{c.details}</p>
        </section>
        <section className="xp-section" id="faq">
          <h2>{info.faq}</h2>
          <div className="faq-list">
            {info.questions.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>
        <section className="xp-section xp-request" id="request-form">
          <h2>{c.cta}</h2><p className="xp-note">{c.process}</p>
          <EnquiryForm kind="guest" lang={lang} fallbackEmail={CONTACT_EMAIL}
            camper={{ age:c.age, licence:c.licence, note:c.note, title:c.title }}/>
        </section>
      </div>
    </div>
    <SiteFooter lang={lang}/>
  </main>;
}
