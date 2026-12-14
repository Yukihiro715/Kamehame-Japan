import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brand } from "@/components/site/brand";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { CurrencySwitcher } from "@/components/site/currency-switcher";
import { SiteNavigation } from "./site-navigation";
import { TOURS_PUBLISHED } from "@/lib/catalog";
import { t, type Lang } from "@/lib/i18n";

export function SiteHeader({ variant = "overlay", lang = "en", languageLinks }: {
  variant?: "overlay" | "solid";
  lang?: Lang;
  languageLinks?: Partial<Record<Lang, string>>;
}) {
  const T = t(lang);
  const navigation: [string, string][] = [
    [T.navExperiences, `/${lang}/experiences/`],
    [T.navSupport, `/${lang}/support/`],
    ...(TOURS_PUBLISHED ? [[T.navTours, `/${lang}/tours/`] as [string, string]] : []),
    [T.journalH, `/${lang}/journal/`],
    [T.navFaq, `/${lang}/faq/`],
    [T.contactH, `/${lang}/contact/`],
    [T.navApproach, `/${lang}/about/`],
  ];
  return (
    <header className={`site-header ${variant === "solid" ? "solid" : ""}`}>
      <Brand lang={lang} />
      <nav className="desktop-nav" aria-label="Primary navigation">
        {navigation.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
      </nav>
      <div className="header-tools">
        <LanguageSwitcher lang={lang} links={languageLinks} />
        <CurrencySwitcher lang={lang} />
        <Button asChild className="header-cta"><Link href={`/${lang}/experiences/`}>{T.findExperience}</Link></Button>
        <Sheet>
          <SheetTrigger asChild>
            <Button className="menu-button" size="icon" variant="outline" aria-label="Open menu"><Menu size={20} /></Button>
          </SheetTrigger>
          <SheetContent className="mobile-menu">
            <SheetTitle><Brand lang={lang} /></SheetTitle>
            <SiteNavigation lang={lang} />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
