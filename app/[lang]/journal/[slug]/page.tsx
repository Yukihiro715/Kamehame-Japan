import snippets from "@/lib/search-snippets.json";
import { articleGuide } from "@/lib/guide-paths";
import { GuideLink, listedGuides } from "@/components/site/guide-links";
import { publications } from "@/lib/venue-publications";
import { JournalTracking } from "@/components/site/journal-tracking";
import { ownAggregateFor } from "@/lib/published-reviews";
import { ArticleDiagram, Contents } from "@/components/site/journal-ui";
import styles from "@/components/site/journal-ui.module.css";
import { journalInfo, labels, suggestions } from "@/lib/journal-cards";
import { Fragment } from "react";
import { golfStories } from "@/components/site/journal-golf-stories";
import { experienceFacts, FACT_COPY } from "@/lib/experience-seo";
import { serializeJsonLd } from "@/lib/seo";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "@/components/site/breadcrumb";
import { articleBySlug, articleDate, articlesFor } from "@/lib/articles";
import { higashiyamaTeaComparison, TEA_COMPARISON_SLUG } from "@/lib/tea-journal-comparison";
import { catalogFor, SITE_ORIGIN } from "@/lib/catalog";
import { isLang, langHome, LANGS, t } from "@/lib/i18n";
import { JOURNAL_COPY } from "@/lib/journal-copy";
import { listPrice } from "@/lib/pricing";
import { absolute, socialMeta, withAlternates } from "@/lib/seo";
import { responsive } from "@/lib/responsive-image";

interface Props { params: Promise<{ lang: string; slug: string }> }
const headingId = (index: number) => `section-${index}`;


// Keep the block indexes stable for bookmarks, even when answers are grouped.
const faqTitle = /^(?:자주 묻는 질문|よくある質問|予約前によくある質問|常見問題|預約前常見問題|FAQ|Frequently asked questions|Questions before booking|Questions fréquentes|Questions avant de réserver|Preguntas frecuentes|Preguntas antes de reservar)$/i;
const sourceTitle = /^(?:출처|出典|参考資料|資料來源|Sources\b|Fuentes\b|References\b|Références\b)/i;
const titleKey = (title: string) => title.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();

// Authored article copy only. Retain inline citations in paragraphs, tables and FAQ answers.
function inlineLinks(text: string) {
  return text.split(/(\[[^\]\n]+\]\((?:https:\/\/|\/(?!\/))[^)\s]+\))/g).map((part, i) => {
    if (i % 2 === 0) return part;
    const end = part.indexOf("](");
    return <a key={i} className="underlined-link" href={part.slice(end+2,-1)}>{part.slice(1,end)}</a>;
  });
}

function Question({question, answers}: {question: string; answers: string[]}) {
  return (
    <details className={styles.faq}>
      <summary><h3>{question}</h3></summary>
      {answers.flatMap(answer => answer.split("\n\n")).map((text, i) => <p key={i}>{inlineLinks(text)}</p>)}
    </details>
  );
}

export function generateStaticParams() {
  return LANGS.flatMap((lang) => articlesFor(lang).map((a) => ({ lang, slug: a.slug })));
}

/** The site name follows a headline only when both fit in a search result (about 60 Latin or 32 CJK characters). */
const articleTitle = (headline: string, lang: string) =>
  headline.length > (lang === "ja" || lang === "zh-tw" || lang === "ko" ? 32 : 60) ? headline : `${headline} | KAMEHAME JAPAN`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const article = articleBySlug(slug, lang);
  if (!article) return {};
  const c = article.copy[lang]!;
  const path = `/${lang}/journal/${slug}/`;
  const copy = (snippets as Record<string, { title: string; description: string }>)[path];
  return withAlternates(
    socialMeta({
      lang,
      // A long headline already fills a search result: the site name would only be cut off.
      title: articleTitle(copy?.title ?? c.title, lang),
      description: copy?.description ?? c.description ?? c.standfirst,
      path,
      image: article.img,
      type: "article",
    }),
    Object.fromEntries(LANGS.filter((l) => article.copy[l]).map((l) => [l, `/${l}/journal/${slug}/`])),
  );
}

export default async function ArticlePage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const article = articleBySlug(slug, lang);
  if (!article) notFound();
  const c = article.copy[lang]!;
  const T = t(lang);
  const J = JOURNAL_COPY[lang];
  const ui = labels[lang];
  const info = journalInfo(article, lang);
  const relatedReading = suggestions(article, articlesFor(lang), lang);
  const isGolf = article.experiences.includes("mt-fuji-golf-day");
  const author = article.editorial?.author ?? "KAMEHAME JAPAN";
  const updatedLabel = { ja: "更新", en: "Updated",
  ko: "수정일", es: "Actualizado", fr: "Mise à jour", "zh-tw": "更新" }[lang];
  const teaGuide = article.slug === TEA_COMPARISON_SLUG;
  const rest = teaGuide && lang === "en"
    ? c.body.slice(c.body.findIndex((item) => item === "## Decide what the visit should include"))
    : c.body;
  const creditsLabel = article.slug === "haneda-airport-wrong-terminal" ? {
    ja: "写真クレジット", en: "Photo credits", es: "Créditos de las fotos",
    fr: "Crédits photo", "zh-tw": "照片來源", ko: "사진 출처",
  }[lang] : null;
  const body = teaGuide ? [...higashiyamaTeaComparison(lang), ...rest] : rest;
  // Preserve existing deep links when inserting illustrations.
  let figures = 0;
  const sectionId = body.map((item, i) => {
    if (typeof item !== "string" && item.type === "figure") figures++;
    return headingId(i - figures);
  });
  const headings = body.flatMap((block, index) => typeof block === "string" && block.startsWith("## ") ? [{ title: block.slice(3), id: sectionId[index] }] : []);

  let section = "";
  let subheading = "";
  let answerIndex: number | undefined;
  const questions = new Map<number, {question: string; answers: string[]}>();
  const context = body.map((item, i) => {
    let isAnswer = false;
    if (typeof item !== "string") {
      answerIndex = undefined;
    } else if (item.startsWith("## ")) {
      section = item.slice(3).trim();
      subheading = "";
      answerIndex = undefined;
    } else if (item.startsWith("### ")) {
      subheading = item.slice(4).trim();
      if (sourceTitle.test(subheading)) {
        section = subheading;
        answerIndex = undefined;
      } else answerIndex = (faqTitle.test(section) || ((article.slug === "incense-making-workshop-tokyo" || article.slug === "osaka-to-kyoto-special-rapid-icoca") && section.endsWith("よくある質問")) || article.slug === "tokyo-private-onsen-day-use-nerima") ? i : undefined;
    } else if (answerIndex !== undefined) {
      const group: {question: string; answers: string[]} = questions.get(answerIndex) ?? {question: subheading, answers: []};
      group.answers.push(item);
      questions.set(answerIndex, group);
      if (article.slug === "kyoto-knife-making-workshop-arashiyama" || article.slug === "kyoto-geisha-dinner-with-kids" || article.slug === "tokyo-private-onsen-day-use-nerima") answerIndex = undefined;
      isAnswer = true;
    } else if (!subheading && faqTitle.test(section)) {
      // Older guides keep a question and an answer in one paragraph.
      const pair = item.match(/^(.+?[?？])\s*([\s\S]+)$/);
      if (pair) questions.set(i, {question: pair[1], answers: [pair[2]]});
    }
    return { section, subheading, isAnswer };
  });

  const numbers = new Map(headings.map((h,index)=>[h.id,index+1] as const));
  const match = articleGuide(slug);
  const guide = match && listedGuides([match[0]],await publications()).length ? match : undefined;
  const inlineGuide = guide && <GuideLink lang={lang} kind={guide[0]} topic={guide[1]} spot="body"/>;
  // Insert between sections without changing the existing heading IDs or FAQ schema.
  const inlineAt = headings.length > 1 ? headings[1].id : undefined;
  const stories = await golfStories(slug, lang);
  const beforeHeading = new Map(headings.map((h, index) => [h.id, stories.get(index)] as const));
  const { experiences } = catalogFor(lang);
  const related = article.experiences
    .map((s) => experiences.find((e) => e.slug === s))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  const action = {ja:"希望日時・料金を確認する",en:"Check dates and prices",es:"Consultar fechas y precios",fr:"Voir les dates et tarifs",ko:"희망 날짜와 요금 확인","zh-tw":"查看日期與費用"}[lang];
  const bookingCard = (e: (typeof experiences)[number], label = action, href = `/${lang}/${e.city}/${e.slug}/`) => {
    const rating = ownAggregateFor(e.slug);
    const price = listPrice(e, lang);
    return (
      <Link className="article-cta-card" href={href} style={{overflowWrap:"anywhere"}}>
                    <img src={e.img} {...responsive(e.img, "card")} alt={e.alt} loading="lazy" />
                    <span className="article-cta-copy">
                      <b>{e.title}</b>
                      <small>{e.duration} · {e.area}</small>
                      {e.slug === "arashiyama-japanese-knife-workshop" && <small>{e.ages} · {{ja:"初心者可",en:"Beginners welcome",ko:"초보자 가능",es:"Apto para principiantes",fr:"Débutants bienvenus","zh-tw":"初學者可參加"}[lang]} · {e.langTag}</small>}
                      <em>{T.from} {price.price} {price.unit === "group" ? T.perGroupShort : T.perPerson}{price.party ? ` · ${price.party}` : ""}</em>
                      {rating && <small>★ {rating.average} / 5 ({rating.count})</small>}
                      <span className="underlined-link" style={{display:"block",marginTop:6,fontSize:14}}>{label}</span>
                    </span>
                    <ArrowRight className="article-cta-arrow" size={20} />
                  </Link>
    );
  };
  const compared = article.comparison ? catalogFor("en").experiences
    .filter(e => e.category === article.comparison!.category && (!article.comparison!.city || e.city === article.comparison!.city))
    .map(e => ({ ...(experiences.find(local => local.slug === e.slug) ?? e), contentLang: experiences.some(local => local.slug === e.slug) ? lang : "en" as const })) : [];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${absolute(`/${lang}/journal/${slug}/`)}#article`,
    headline: c.title,
    description: c.description ?? c.standfirst,
    image: absolute(article.img),
    datePublished: article.date,
    author: { "@type": "Organization", name: author, url: absolute(`/${lang}/about/`) },
    dateModified: article.updated ?? article.date,
    inLanguage: lang,
    publisher: { "@id": `${SITE_ORIGIN}/#organization` },
    about: related.map(e => ({ "@id": `${absolute(`/${lang}/${e.city}/${e.slug}/`)}#experience` })),
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    mainEntityOfPage: absolute(`/${lang}/journal/${slug}/`),
  };

  return (
    <main className="subpage detail-page" lang={lang}>
      <SiteHeader variant="solid" lang={lang} />
      <Breadcrumbs trail={[
        { label: T.home, href: langHome(lang) },
        { label: T.journalH, href: `/${lang}/journal/` },
        { label: c.title },
      ]} />

      <section className="detail-gallery single">
        <img className="gallery-main" src={article.img} {...responsive(article.img, "full")} alt={article.alt} fetchPriority="high" />
      </section>

      <div className="prose-layout">
        <article className="detail-main">
          <JournalTracking slug={slug} lang={lang} products={experiences.map(e => `/${lang}/${e.city}/${e.slug}`)} />
          <p className="journal-meta">{articleDate(article.date, lang)} · {T.readMinutes(article.minutes)}{article.updated && <> · {updatedLabel} <time dateTime={article.updated}>{articleDate(article.updated, lang)}</time></>}</p>
          <p className="journal-byline">{J.by} <Link href={`/${lang}/about/`}>{author}</Link>{isGolf && <> · {J.planningNotes}</>}</p>
          <h1>{c.title}</h1>
          <aside className={styles.brief}><small>{ui.brief} · {info.tags.join(" / ")}</small>{info.tip}</aside>
          {info.tip !== c.standfirst && <p className="detail-tagline">{c.standfirst}</p>}
          {article.editorial && !creditsLabel && <p className="journal-image-note">{inlineLinks(article.editorial.imageCaption)}</p>}
          {headings.length > 0 && <Contents items={headings} label={J.contents} hint={ui.jump} />}

          <div className={["kyoto-geisha-maiko-photos", "haneda-airport-wrong-terminal", "himeji-castle-and-kendo-in-one-day", "japan-plug-adapter-and-100v", "osaka-dotonbori-ramen-class-times", "missed-nozomi-shinkansen-tokyo"].includes(article.slug) ? `article-body ${styles.stableAnchors}` : "article-body"}>
            {!inlineAt && inlineGuide}
            {body.map((block, i) => {
              const { section, subheading, isAnswer } = context[i];
              if (isAnswer) return null;
              const question = questions.get(i);
              if (question) return <Question key={i} {...question} />;
              if (typeof block === "string" && block.startsWith("### ")) return <h3 key={i} className={styles.subhead}>{block.slice(4)}</h3>;
              if (typeof block === "string") return block.startsWith("## ")
                ? <Fragment key={i}>{inlineAt === sectionId[i] && inlineGuide}{beforeHeading.get(sectionId[i])}{(numbers.get(sectionId[i]) ?? 0)>1 && <a className={styles.return} href="#contents">↑ {ui.back}</a>}<h2 className={styles.anchor} id={sectionId[i]} tabIndex={-1}><span className={styles.number} aria-hidden="true">{String(numbers.get(sectionId[i])).padStart(2,"0")}</span>{block.slice(3)}</h2></Fragment>
                : block.split("\n\n").map((paragraph, n) => <p key={`${i}-${n}`} className={sourceTitle.test(section) ? styles.reference : undefined}>{inlineLinks(paragraph)}</p>);
              if (block.type === "youtube") return (
                <figure key={i} className={styles.video}>
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(block.videoId)}?playsinline=1`}
                    title={block.title}
                    loading="lazy"
                    allow="encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                  <figcaption>
                    <a className="underlined-link" href={`https://www.youtube.com/watch?v=${encodeURIComponent(block.videoId)}`}>{block.label}</a>
                  </figcaption>
                </figure>
              );
              if (block.type === "gallery") return (
                <figure className={styles.photoset} key={i}>
                  <div>{block.images.map(image => (
                    <img key={image.src} src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
                  ))}</div>
                  <figcaption>{block.caption}</figcaption>
                </figure>
              );
              if (block.type === "figure") return (
                <figure key={i} style={{ margin: "1.7rem auto", maxWidth: block.width === 500 ? 390 : block.width }}>
                  <img src={block.src} alt={block.alt} width={block.width} height={block.height} loading="lazy" decoding="async" referrerPolicy="no-referrer" style={{ display: "block", width: "100%", height: "auto" }} />
                  {!creditsLabel && <figcaption style={{ fontSize: "0.9rem", lineHeight: 1.65, marginTop: 10 }}>
                    {block.caption}
                    <small style={{ display: "block", marginTop: 4, overflowWrap: "anywhere" }}>
                      <a style={{ textDecoration: "underline" }} href={block.source}>{block.credit} · Wikimedia Commons</a>
                      {" · "}{block.license ? <a style={{ textDecoration: "underline" }} href={`https://creativecommons.org/licenses/by-sa/${block.license}/`}>CC BY-SA {block.license}</a> : "Public domain"}
                    </small>
                  </figcaption>}
                </figure>
              );
              if (block.type === "example") {
                const lines = block.lines.map((line, j) => <Fragment key={j}>{j > 0 && <br />}{!j && !block.quote ? <strong lang="ja">{line}</strong> : line}</Fragment>);
                return block.quote ? <blockquote key={i}>{lines}</blockquote> : <p key={i}>{lines}</p>;
              }
              if (block.type === "list" && block.ordered) return <ol className={styles.steps} key={i}>{block.items.map(item => <li key={item}>{inlineLinks(item)}</li>)}</ol>;
              if (block.type === "list") return <ul key={i} className={sourceTitle.test(section) ? styles.reference : undefined}>{block.items.map(item => <li key={item}>{inlineLinks(item)}</li>)}</ul>;
              if (block.type === "photos") return (
                <div key={i} style={{ display: "grid", gap: 20, marginBlock: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))" }}>
                  {block.photos.map(photo => photo.href === photo.src && photo.src.startsWith("/images/") ? (
                    <ArticleDiagram key={photo.src} src={photo.src} alt={photo.alt} label={photo.label} lang={lang} />
                  ) : (
                    <Link key={photo.href} href={photo.href} style={{ display: "block" }}>
                      <img src={photo.src} alt={photo.alt} width={2400} height={1600} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: 8 }} />
                      <span className="underlined-link">{photo.label}</span>
                    </Link>
                  ))}
                </div>
              );
              if (block.type === "link" && !block.text && !sourceTitle.test(section)) {
                const product = experiences.find(e => {
                  const path = `/${lang}/${e.city}/${e.slug}/`;
                  return block.href === path || block.href === SITE_ORIGIN + path;
                });
                const previous = body[i - 1];
                if (product) return <div className="article-cta" key={i} data-journal-slot={previous && typeof previous !== "string" && previous.type === "table" ? "after_table" : "inline_card"}>
                  {bookingCard(product, block.label, block.href)}
                </div>;
              }
              if (block.type === "link") return (
                <p key={i} className={sourceTitle.test(section) ? styles.reference : "article-inline-link"}>
                  {block.text}{block.text && " "}<a href={block.href}>{block.label}</a>
                </p>
              );
              const rowLinks = "rowLinks" in block && Array.isArray(block.rowLinks) ? block.rowLinks : undefined;
              const peers = "rowHeader" in block && block.rowHeader === false;
              const hasTitle = block.caption && ![section, subheading].some(h => titleKey(h) === titleKey(block.caption));
              return (
                <div key={i} className={styles.tableGroup}>
                  {hasTitle && <div className={styles.tableTitle}>{block.caption}</div>}
                  <div className={`article-table-scroll ${styles.tableFrame}`} role="region" aria-label={block.caption} tabIndex={0}>
                    <table className="article-table" aria-label={block.caption}>
                      <thead><tr>{block.headings.map((h, col) => <th key={col} scope="col">{h}</th>)}</tr></thead>
                      <tbody>{block.rows.map((row, rowIndex) => (
                        <tr key={rowIndex}>{row.map((cell, col) => {
                          const href = col === 0 ? rowLinks?.[rowIndex] : undefined;
                          const value = href ? <a className="underlined-link" href={href}>{cell}</a> : inlineLinks(cell);
                          return col === 0 && !peers ? <th scope="row" key={col}>{value}</th>
                            : <td className={peers ? styles.peer : undefined} key={col}>{value}</td>;
                        })}</tr>
                      ))}</tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>

          {creditsLabel && article.editorial && (
            <details style={{ fontSize: "0.875rem", lineHeight: 1.6, overflowWrap: "anywhere" }}>
              <summary style={{ cursor: "pointer", padding: "12px 0" }}>{creditsLabel}</summary>
              <ul style={{ paddingInlineStart: "1.25rem" }}>
                <li>{inlineLinks(article.editorial.imageCaption.split(" · ").slice(0, 2).join(" · "))}</li>
                {body.map(block => typeof block !== "string" && block.type === "figure" && (
                  <li key={block.src}>
                    {block.alt} · <a className="underlined-link" href={block.source}>{block.credit} / Wikimedia Commons</a>
                  </li>
                ))}
              </ul>
              <div>{inlineLinks(article.editorial.imageCaption.split(" · ").slice(2).join(" · "))}</div>
            </details>
          )}

          {compared.length > 0 && <div className="article-table-scroll" role="region" aria-label={c.title} tabIndex={0}>
            <table className="article-table" aria-label={c.title}><thead><tr><th scope="col">{T.articleRelatedH}</th><th scope="col">{FACT_COPY[lang].area}</th><th scope="col">{FACT_COPY[lang].duration}</th><th scope="col">{FACT_COPY[lang].language}</th><th scope="col">{FACT_COPY[lang].ages}</th><th scope="col">{FACT_COPY[lang].price}</th></tr></thead>
            <tbody>{compared.map(e => <tr key={e.slug}><th scope="row"><Link href={`/${e.contentLang}/${e.city}/${e.slug}/`} hrefLang={e.contentLang}>{e.title}{e.contentLang !== lang ? " (English)" : ""}</Link></th><td>{e.area}</td><td>{e.duration}</td><td>{e.langTag ?? (e.interpreter === false ? "—" : T.interpreterGuide)}</td><td>{e.ages}</td><td>{experienceFacts(e, e.contentLang).find(f => f.name === FACT_COPY[e.contentLang].price)?.value}</td></tr>)}</tbody></table>
          </div>}

          {guide && <GuideLink lang={lang} kind={guide[0]} spot="end"/>}
          {article.cta && <section className="article-booking">{article.cta.text && <><h2>{isGolf ? J.plan : T.articleRelatedH}</h2><p>{article.cta.text}</p></>}<Link className="underlined-link" href={article.cta.href}>{article.cta.label} <ArrowRight size={18} /></Link></section>}



          {article.editorial?.note && <aside className="article-editorial-note" aria-label={J.editorial}><b>{J.about}</b><p>{article.editorial.note}</p></aside>}

          {!article.cta && slug !== "kyoto-knife-making-workshop-arashiyama" && related.length > 0 && (
            <section className="prose-closing">
              <h2>{T.articleRelatedH}</h2>
              <div className="article-cta">
                {related.map((e) => (
                  <Fragment key={e.slug}>{bookingCard(e)}</Fragment>
                ))}
              </div>
            </section>
          )}

          {slug === "english-rakugo-tokyo-comparison" && (
            <p>
              <Link className="underlined-link" href={`/${lang}/tokyo/kohgen-ueno-incense/`}>
                {{
                  ja: "浅草と上野を巡るなら、香源上野店でお香を作る4つの講座もチェック",
                  en: "Visiting Ueno as well as Asakusa? Explore four incense workshops at Kohgen Ueno",
                  es: "Si también visitas Ueno, descubre los cuatro talleres de incienso de Kohgen Ueno",
                  fr: "Vous visitez aussi Ueno ? Découvrez les quatre ateliers d’encens de Kohgen Ueno",
                  ko: "아사쿠사와 우에노를 함께 둘러본다면 고겐 우에노점의 향 만들기 강좌 4가지를 살펴보세요",
                  "zh-tw": "走訪淺草和上野時，也可以看看香源上野店的四種製香課程",
                }[lang]}
              </Link>
            </p>
          )}

          {headings.length>0 && <a className={styles.return} href="#contents">↑ {ui.back}</a>}
          {relatedReading.length>0 && <section className={styles.more}>
            <h2>{ui.related}</h2>
            {relatedReading.map(a=><Link key={a.slug} href={`/${lang}/journal/${a.slug}/`}>
              <img src={a.img} {...responsive(a.img, "thumb")} alt="" loading="lazy" />
              <span>{journalInfo(a,lang).name}<small>{journalInfo(a,lang).tags.join(" · ")} · {T.readMinutes(a.minutes)}</small></span>
              <ArrowRight size={18} aria-hidden="true"/>
            </Link>)}
          </section>}
          <p className="journal-back">
            <Link className="underlined-link" href={`/${lang}/journal/`}>{T.journalAll} <ArrowRight /></Link>
          </p>
        </article>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <SiteFooter lang={lang} />
    </main>
  );
}
