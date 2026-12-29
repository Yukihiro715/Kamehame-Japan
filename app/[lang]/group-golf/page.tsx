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

const gallery = ["/images/golf-gallery-01-fuji-aerial.webp","/images/golf-gallery-02-golf-swing.webp","/images/golf-gallery-06-golf-cart.webp","/images/golf-gallery-04-japanese-lunch.webp","/images/golf-gallery-11-transfer-minivan.webp"];
type Props = { params: Promise<{ lang: string }> };
export function generateStaticParams() { return LANGS.map(lang => ({ lang })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = copy[lang];
  const meta = withAlternates(socialMeta({lang, title: c.title + " | KAMEHAME JAPAN", description: c.intro, path: `/${lang}/group-golf/`, image: gallery[0]}),
    Object.fromEntries(LANGS.map(l => [l, `/${l}/group-golf/`])));
  return { ...meta, robots: { index: false, follow: false, nocache: true } };
}

export default async function GroupGolf({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = copy[lang], T = t(lang);
  const courses = c.places.split("|");
  const days = [c.first, c.second, c.third];
  const photos = gallery.map((img,i) => ({ img, alt: c.photos.split("|")[i] }));
  return <main className="subpage detail-page xp xp2 sp" lang={lang}>
    <SiteHeader variant="solid" lang={lang} />
    <Breadcrumbs trail={[{ label:T.home, href:langHome(lang) }, {label:c.title}]} />
    <p className="xp-preview-banner" role="status">{c.preview}</p>
    <header className="xp-head"><h1>{c.title}</h1><p className="xp-lede">{c.intro}</p></header>
    <section className="xp-mv" aria-label={T.detail.gallery}>
      <div className="xp-hero-photo"><HeroCarousel photos={photos} lang={lang}/></div>
      <Gallery photos={photos} lang={lang}/>
      <ul className="xp-conditions"><li><Users size={14} aria-hidden />{c.people}</li><li><Flag size={14} aria-hidden />{c.rounds}</li><li><MapPin size={14} aria-hidden />{[...new Set(c.places.split("|"))].join(" · ")}</li></ul>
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
          <ol className="xp-flow">{courses.map((name,i) =>
            <li key={i}><span>{i+1}</span><div><b>{name}</b><p>{days[i]}</p></div></li>)}</ol>
        </section>
        <section className="xp-section xp-request" id="request-form">
          <h2>{c.cta}</h2><p className="xp-note">{c.note}</p>
          <EnquiryForm kind="guest" lang={lang} fallbackEmail={CONTACT_EMAIL} groupGolf={{preview:true, rounds:c.count, hint:c.hint}}/>
        </section>
      </div>
    </div>
    <SiteFooter lang={lang}/>
  </main>;
}
