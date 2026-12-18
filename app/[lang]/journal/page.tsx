import { JournalBrowser } from "@/components/site/journal-ui";
import { journalInfo, labels } from "@/lib/journal-cards";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "@/components/site/breadcrumb";
import { articleDate, articlesFor } from "@/lib/articles";
import { isLang, langHome, LANGS, t } from "@/lib/i18n";
import { socialMeta, withAlternates } from "@/lib/seo";

interface Props { params: Promise<{ lang: string }> }

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const T = t(lang);
  return withAlternates(
    socialMeta({
      lang,
      title: `${T.journalH} | KAMEHAME JAPAN`,
      description: T.journalLead,
      path: `/${lang}/journal/`,
    }),
    Object.fromEntries(LANGS.map((l) => [l, `/${l}/journal/`])),
  );
}

export default async function JournalIndex({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const T = t(lang);
  const articles = articlesFor(lang);

  return (
    <main className="subpage detail-page" lang={lang}>
      <SiteHeader variant="solid" lang={lang} />
      <Breadcrumbs trail={[{ label: T.home, href: langHome(lang) }, { label: T.journalH }]} />

      <div className="prose-layout wide">
        <article className="detail-main">
          <h1>{T.journalH}</h1>
          <p className="detail-tagline">{T.journalLead}</p>

          {articles.length === 0 ? (
            <div className="journal-empty">
              <BookOpen size={20} />
              <div>
                <b>{T.journalEmptyH}</b>
                <p>{T.journalEmpty}</p>
                <Link className="underlined-link" href={`/${lang}/experiences/`}>{T.journalEmptyCta}</Link>
              </div>
            </div>
          ) : (
            <JournalBrowser ui={labels[lang]} cards={articles.map(a=>{
              const c=a.copy[lang]!;
              const info=journalInfo(a,lang);
              const aliases: Record<string,string> = {
                "kansai-airport-to-namba-icoca":"KIX ICOCA Rapi:t Rapit Nankai Osaka Namba Kansai airport express 関空 ラピート 南海 難波 なんば 大阪 關西機場 空港急行 aeropuerto aeropuerto de Kansai aéroport du Kansai",
                "shiratani-unsuikyo-hike-yakushima":"Yakushima Shiratani Unsuikyo Unsuikyō Taikoiwa Taiko Iwa Moss Forest 鹿児島 白谷雲水峡 白谷雲水峽 太鼓岩 苔むす森 苔蘚森林 hike randonnée senderismo",
                "english-rakugo-tokyo-comparison":"rakugo rakugo show English storytelling Japanese comedy Tokyo Tokio Nihonbashi Asakusa Ryogoku Ryōgoku Edo-Tokyo Museum conte japonais humour comedia japonesa cuentacuentos 時そば 落語 らくご 英語落語 浅草 淺草 日本橋 江戸東京博物館 江戶東京博物館 両国 兩國",
                "lost-and-found-tokyo":"lost found lost property missing luggage wallet phone passport Tokyo Tokio JR East metro haneda taxi findchat find chat koban iidabashi objetos perdidos objets trouvés objet perdu bagages equipaje cartera portefeuille 忘れ物 落とし物 落し物 遺失物 紛失 東京 交番 失物招領 掉東西 錢包 護照 手機",
                "shinkansen-luggage-rules":"shinkansen luggage baggage suitcase smart ex smartex oversized 160cm 161cm equipaje maleta bagages valise 特大荷物 特大行李 スーツケース 新幹線",
                "yuki-onsen-day-trip-from-hiroshima":"yuki yuuki onsen hot springs hiroshima konnyaku konjac salamander bus aguas termales bains 湯来 湯來 温泉 溫泉 こんにゃく 蒟蒻 広島 廣島",
                "tokyo-cooking-classes":"sushi soba ramen 寿司 すし 蕎麦 そば ラーメン 拉麵 壽司",
                "nihonbashi-tokyo-half-day-itinerary":"shamisen 三味線 日本橋 貨幣博物館 Tokyo",
                "your-name-in-japanese-kanji-tokyo":"calligraphy 書道 筆文字 新宿 shinjuku",
                "tobe-pottery-matsuyama-shipping":"ehime shikoku dogo 愛媛 砥部焼 砥部燒 四国 四國 道後温泉",
                "choosing-tea-ceremony-kyoto":"matcha 抹茶 茶道 京都",
                "booking-a-maiko-evening":"geisha geiko maiko 舞妓 芸妓 京都",
                "choosing-kendo-experience-japan":"kendo kendō 剣道 劍道",
                "golf-near-mount-fuji-from-tokyo":"富士山 東京 Mt Fuji",
              };
              const keywords=[c.keywords ?? "", aliases[a.slug] ?? "", a.slug.replaceAll("-"," "), c.standfirst, info.tip,
                ...c.body.filter((x): x is string=>typeof x==="string" && x.startsWith("## ")),
              ].join(" ");
              return {slug:a.slug, name:info.name, title:c.title, image:a.img, href:`/${lang}/journal/${a.slug}/`,
                date:articleDate(a.date,lang), time:T.readMinutes(a.minutes), tags:info.tags,rank:info.rank, keywords};
            })} />
          )}
        </article>
      </div>

      <SiteFooter lang={lang} />
    </main>
  );
}
