import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { catalogFor, TOURS_PUBLISHED } from "@/lib/catalog";
import { t, type Lang } from "@/lib/i18n";
import styles from "./site-navigation.module.css";

const copy = {
  ko: ["지역별로 찾기", "체험 파트너 신청"],
  en: ["By destination", "Become a host"],
  ja: ["エリアから探す", "体験パートナー募集"],
  es: ["Por destino", "Ofrece tu experiencia"],
  fr: ["Par destination", "Proposer une expérience"],
  "zh-tw": ["依地區探索", "成為體驗合作夥伴"],
};

export function SiteNavigation({ lang, footer = false }: { lang: Lang; footer?: boolean }) {
  const T = t(lang);
  const { cities } = catalogFor(lang);
  const [destinations, partner] = copy[lang];
  return (
    <nav className={footer ? styles.footer : styles.drawer}>
      <div className={styles.explore}>
        <Link href={`/${lang}/experiences/`}>{T.navExperiences}<ArrowRight /></Link>
        <details>
          <summary>{destinations}<ChevronDown /></summary>
          <div className={styles.cities}>
            {cities.map(c => <Link key={c.slug} href={`/${lang}/${c.slug}/`}>{c.title}</Link>)}
          </div>
        </details>
        {TOURS_PUBLISHED && <Link href={`/${lang}/tours/`}>{T.navTours}<ArrowRight /></Link>}
        <Link href={`/${lang}/campervan/`}>{{en:"Mt. Fuji by campervan",ja:"富士山キャンピングカー旅",es:"Fuji en autocaravana",fr:"Fuji en camping-car","zh-tw":"富士山露營車自駕",ko:"후지산 캠핑카 여행"}[lang]}<ArrowRight /></Link>
        <Link href={`/${lang}/support/`}>{T.navSupport}<ArrowRight /></Link>
        <Link href={`/${lang}/journal/`}>{T.journalH}<ArrowRight /></Link>
      </div>
      <div className={styles.help}>
        <Link href={`/${lang}/faq/`}>{T.navFaq}</Link>
        <Link href={`/${lang}/contact/`}>{T.contactH}</Link>
        <Link href={`/${lang}/about/`}>{T.footerAbout}</Link>
        {footer && <Link href={`/${lang}/trade/`}>{T.contactTradeCta}</Link>}
      </div>
      <Link className={styles.partner} href="/partners/">{partner}<ArrowRight /></Link>
    </nav>
  );
}
