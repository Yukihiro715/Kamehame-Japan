import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { golfHref, golfPlans, type GolfPage } from "@/lib/golf-plans";

export function GolfPlanNav({ lang, current }: { lang:Lang; current:GolfPage }) {
  const copy = golfPlans[lang];
  return <nav className="gl-plan-nav" aria-label={copy.label}>
    {(["compare", "bus", "custom", "group"] as const).map((page,i) =>
      page === current
        ? <span key={page} aria-current="page">{copy.tabs[i]}</span>
        : <Link key={page} href={golfHref(lang,page)}>{copy.tabs[i]}</Link>
    )}
  </nav>;
}
