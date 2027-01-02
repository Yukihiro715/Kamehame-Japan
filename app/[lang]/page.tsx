import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePage } from "@/components/site/home-page";
import { homeData } from "@/lib/home-data";
import { isLang, LANGS, type Lang } from "@/lib/i18n";
import { socialMeta, withAlternates } from "@/lib/seo";

interface Props { params: Promise<{ lang: string }> }

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

const META: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "KAMEHAME JAPAN | Curated experiences in Japan",
    description: "Hands-on experiences in Japan with local experts: tea ceremony, geiko evenings in Kyoto, kendo, cooking classes, crafts and golf. Prices in yen; book or enquire online.",
  },
  ko: {
    title: "KAMEHAME JAPAN | 일본 현지 문화 체험과 여행 가이드",
    description: "현지 전문가와 함께하는 일본 체험: 다도, 교토 게이코와의 저녁, 검도, 요리 교실, 공예, 골프. 요금은 엔화로 안내하며 온라인으로 예약하거나 문의할 수 있습니다.",
  },
  es: {
    title: "KAMEHAME JAPAN | Experiencias seleccionadas en Japón",
    description: "Experiencias prácticas en Japón con expertos locales: ceremonia del té, veladas con geiko en Kioto, kendo, clases de cocina, artesanía y golf. Precios en yenes; reserva o consulta en línea.",
  },
  ja: {
    title: "KAMEHAME JAPAN | 厳選した日本の体験",
    description: "その道の専門家と過ごす、厳選した日本の体験。茶道、京都の芸妓・舞妓との夕べ、剣道、料理教室、工芸、ゴルフなど。料金は日本円で明示し、オンラインで予約・お問い合わせいただけます。",
  },
  fr: {
    title: "KAMEHAME JAPAN | Expériences sélectionnées au Japon",
    description: "Des expériences au Japon avec des experts locaux : cérémonie du thé, soirées avec des geiko à Kyoto, kendo, cours de cuisine, artisanat et golf. Prix en yens ; réservation ou demande en ligne.",
  },
  "zh-tw": {
    title: "KAMEHAME JAPAN | 精選的日本體驗",
    description: "與在地專家一起體驗日本：茶道、京都藝妓之夜、劍道、料理教室、工藝與高爾夫。價格以日圓標示，可線上預約或洽詢。",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const meta = META[lang];
  return withAlternates(
    socialMeta({ lang, ...meta, path: lang === "en" ? "/" : `/${lang}/` }),
    { en: "/",
  ko: "/ko/", es: "/es/", ja: "/ja/", fr: "/fr/", "zh-tw": "/zh-tw/" },
  );
}

export default async function LangHome({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { popular, golfLanding, busFromYen } = await homeData(lang);
  return <HomePage lang={lang} popular={popular} golfLanding={golfLanding} busFromYen={busFromYen} />;
}
