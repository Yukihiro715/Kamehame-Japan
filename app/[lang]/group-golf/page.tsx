import { GolfPlanNav } from "@/components/site/golf-plan-nav";
import { golfHref, golfPlans } from "@/lib/golf-plans";
import Link from "next/link";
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

import { groupGolfCopy as copy } from "@/lib/group-golf";
import { Users, Flag, MapPin } from "lucide-react";
import { responsive } from "@/lib/responsive-image";

const gallery = ["/images/group-golf-mountain.webp","/images/group-golf-hills.webp","/images/group-golf-woodland.webp","/images/golf-gallery-04-japanese-lunch.webp","/images/golf-gallery-11-transfer-minivan.webp"];
type Props = { params: Promise<{ lang: string }> };
export function generateStaticParams() { return LANGS.map(lang => ({ lang })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = copy[lang];
  return withAlternates(socialMeta({lang, title: c.title + " | KAMEHAME JAPAN", description: c.intro, path: `/${lang}/group-golf/`, image: gallery[0]}),
    Object.fromEntries(LANGS.map(l => [l, `/${l}/group-golf/`])));
}

export default async function GroupGolf({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = copy[lang], T = t(lang);
  const courses = c.places.split("|");
  const days = [
    { title: c.firstTitle, text: c.first, pickup: "06:00", tee: "08:45 / 08:52", img: gallery[1], alt: c.photos.split("|")[1] },
    { title: c.secondTitle, text: c.second, pickup: "05:45", tee: "08:36 / 08:44", img: gallery[0], alt: c.photos.split("|")[0] },
    { title: c.thirdTitle, text: c.third, pickup: "06:45", tee: "09:15 / 09:22", img: gallery[2], alt: c.photos.split("|")[2] },
  ];
  const photos = gallery.map((img,i) => ({ img, alt: c.photos.split("|")[i] }));
  return <main className="subpage detail-page xp xp2 sp" lang={lang}>
    <SiteHeader variant="solid" lang={lang} />
    <GolfPlanNav lang={lang} current="group" />
    <Breadcrumbs trail={[{ label:T.home, href:langHome(lang) }, {label:c.title}]} />
    <header className="xp-head"><h1>{c.title}</h1><p className="xp-lede">{c.intro}</p></header>
    <section className="xp-mv" aria-label={T.detail.gallery}>
      <div className="xp-hero-photo"><HeroCarousel photos={photos} lang={lang}/></div>
      <Gallery photos={photos} lang={lang}/>
      <ul className="xp-conditions"><li><Users size={14} aria-hidden />{c.people}</li><li><Flag size={14} aria-hidden />{c.rounds}</li><li><MapPin size={14} aria-hidden />{golfPlans[lang].sampleArea} · {[...new Set(c.places.split("|"))].join(" · ")}</li></ul>
    </section>
    <div className="xp-cols">
      <aside className="xp-side">
        <div className="bk-card sp-card" id="booking">
          <b className="bk-quote-heading sp-card-title">{c.quote}</b>
          <p className="sp-card-body">{c.details}</p>
          <a className="bk-cta" href="#request-form">{c.cta}</a>
        </div>
      </aside>
      <div className="xp-main">
        <section className="xp-section" id="overview">
          <h2>{c.sample}</h2><p className="xp-lede">{c.overview}</p>
          <p className="xp-note">{c.disclaimer}</p>
          {days.map((day,i) => (
            <article key={day.title} className="xp-section">
              <p className="xp-note"><b>DAY 0{i+1} · {courses[i]}</b></p>
              <h2>{day.title}</h2>
              <div className="xp-venue-cols">
                <div className="xp-overview-fig">
                  <img src={day.img} {...responsive(day.img, "half")} alt={day.alt} loading="lazy" />
                </div>
                <div>
                  <p className="xp-overview-p">{day.text}</p>
                  <ul className="xp-overview-facts">
                    <li><MapPin size={16} aria-hidden/><div>{c.pickup}<br/><b>{day.pickup}</b></div></li>
                    <li><Flag size={16} aria-hidden/><div>{c.tee}<br/><b>{day.tee}</b></div></li>
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </section>
        <section className="xp-section xp-request" id="request-form">
          <h2>{c.cta}</h2><p className="xp-note">{c.note}</p>
          <div className="gl-next">
            <Link className="gl-option-link" href={golfHref(lang,"custom")}>{golfPlans[lang].customLink}</Link>
            <Link className="gl-option-link" href={golfHref(lang,"bus")}>{golfPlans[lang].busLink}</Link>
          </div>
          <EnquiryForm kind="guest" lang={lang} fallbackEmail={CONTACT_EMAIL} groupGolf={{rounds:c.count, hint:c.hint}}/>
        </section>
      </div>
    </div>
    <SiteFooter lang={lang}/>
  </main>;
}
