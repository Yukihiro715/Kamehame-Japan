import type { Metadata } from "next";
import { HomePage } from "@/components/site/home-page";
import { homeData } from "@/lib/home-data";
import { socialMeta, withAlternates } from "@/lib/seo";

export const metadata: Metadata = withAlternates(
  socialMeta({
    lang: "en",
    title: "KAMEHAME JAPAN | Curated experiences in Japan",
    description:
      "Hands-on experiences in Japan with local experts: tea ceremony, geiko evenings in Kyoto, kendo, cooking classes, crafts and golf. Prices in yen; book or enquire online.",
    path: "/",
  }),
  { en: "/", es: "/es/", ja: "/ja/", fr: "/fr/", "zh-tw": "/zh-tw/" },
);

export default async function Home() {
  const { popular, golfLanding, busFromYen } = await homeData("en");
  return <HomePage lang="en" popular={popular} golfLanding={golfLanding} busFromYen={busFromYen} />;
}
