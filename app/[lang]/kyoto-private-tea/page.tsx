import { notFound } from "next/navigation";
import { isLang, langHome, LANGS, t } from "@/lib/i18n";
import { cityBySlug } from "@/lib/catalog";
import { teaCopy, teaOptions, garden, teaPath, geiko } from "@/lib/kyoto-tea";
import { publications } from "@/lib/venue-publications";
import { socialMeta, withAlternates } from "@/lib/seo";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "@/components/site/breadcrumb";
import { HeroCarousel } from "@/components/site/hero-carousel";
import { Gallery } from "@/components/site/gallery";
import { Choices, publicChoices, TeaExamples, localTea } from "@/components/site/experience-choices";

type Props = { params: Promise<{lang: string}> };
export const generateStaticParams = () => LANGS.map(lang => ({lang}));
export async function generateMetadata({params}: Props) {
  const {lang} = await params;
  if (!isLang(lang)) return {};
  const c = teaCopy[lang];
  return withAlternates(socialMeta({lang, title: c.title + " | KAMEHAME JAPAN", description: c.intro,
    path: teaPath(lang), image: "/images/tea-kyoto-garden-hero.jpg"}),
    Object.fromEntries(LANGS.map(l => [l,teaPath(l)])));
}

export default async function KyotoPrivateTea({params}: Props) {
  const {lang} = await params;
  if (!isLang(lang)) notFound();
  const c = teaCopy[lang], T = t(lang), rows = await publications();
  const local = publicChoices(lang,rows);
  const english = lang === "en" ? local : publicChoices("en", rows);
  const items = teaOptions.flatMap(slug => {
    const x = local.find(e => e.slug === slug) ?? english.find(e => e.slug === slug);
    return x ? [localTea(x,lang)] : [];
  });
  if (!items.length) notFound();
  const hero = items.find(e => e.slug === garden) ?? items[0];
  const photos = [{img:hero.img,alt:hero.alt},...hero.gallery];
  const dinner = local.find(e => e.slug === geiko);
  return <main className="subpage detail-page xp xp2 tea-guide" lang={lang}>
    <SiteHeader variant="solid" lang={lang} />
    <Breadcrumbs trail={[{label:T.home,href:langHome(lang)},
      {label:cityBySlug("kyoto",lang)?.title ?? "Kyoto",href:`/${lang}/kyoto/`},{label:c.choose}]} />
    <header className="xp-head"><h1>{c.title}</h1><p>{c.intro}</p>
      <a className="bk-cta" href="#groups">{c.guide}</a>
    </header>
    <section className="xp-mv" aria-label={T.detail.gallery}>
      <div className="xp-hero-photo"><HeroCarousel photos={photos} lang={lang} /></div>
      <Gallery photos={photos} lang={lang} note={hero.title} />
    </section>
    <div className="tea-body">
      <TeaExamples items={items} lang={lang} />
      <Choices items={items} lang={lang} />
      {dinner && <aside className="tea-pair"><p>{c.together}</p>
        <a href={`/${lang}/kyoto/${geiko}/`}>{dinner.title}</a></aside>}
    </div>
    <SiteFooter lang={lang} />
  </main>;
}
