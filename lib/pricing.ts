// Pricing derived for the detail page and the booking card.
//
// Two shapes of product share one view: plan-based experiences (a price per
// plan for a base party, extra guests each, regular and peak season) and
// flat per-group tables, plus per-person products that get a reference table.
// `rows` always describes the entry plan so summaries ("From ¥… for 2 guests")
// read the same whichever shape the catalog entry uses.

import type { Experience, ExperienceVariant } from "@/lib/catalog";
import { GOLF_ARRANGEMENT_EXTRA_JPY, GOLF_ARRANGEMENT_FEE_JPY } from "@/lib/golf-prices";
import { t, type Lang } from "@/lib/i18n";

export interface PriceRow { party: number; total: number; perPerson: number }

export interface PlanView {
  id: string; label: string; name: string; performers: string; blurb: string;
  regular: number; peak: number; recommended: boolean;
  /** Supplement plans: the flat amount added to the party-size table (0 for the base plan). */
  supplement?: number;
}

// Per guest by party size. Apply to the visit date (Japan), never the purchase date.
export const yakushimaDiveRates: Record<string, number[]> = {
  "yakushima-discover-scuba-one-dive": [16500, 15000, 14500, 14500],
  "yakushima-discover-scuba-extended-dive": [22000, 21000, 19500, 19000],
  "yakushima-discover-scuba-two-dives": [26500, 25500, 24000, 22000],
};
export interface PricingView {
  visitRates?: { from: string; before: number };
  unit: "group" | "person";
  rows: PriceRow[];
  highSeason?: { rows: PriceRow[]; window: string };
  /** True when the venue takes larger parties than the table shows. */
  moreOnRequest: boolean;
  plans?: PlanView[];
  /** "supplement": plans are flat amounts on top of `rows` / `highSeason` (see Experience.pricing.plans). */
  /** "perPerson": each plan is a per-person price (e.g. ticket types); the table shows the cheapest. */
  planMode?: "supplement" | "perPerson";
  /** Per-person plans labelled "Plan" instead of "Ticket". */
  planNoun?: "plan";
  extraGuest?: { regular: number; peak: number; included: number; upTo: number };
  peakWindows?: { from: string; to: string }[];
  addOns?: { id: string; name: string; description: string; price?: number; priceFrom?: boolean; /** Priced per guest (multiplied by the party size). */ perGuest?: boolean }[];
  /** Per-person products: the price per guest and the largest party it covers. */
  perPerson?: number;
  maxGuests?: number;
  /** A smaller party pays as this many guests. */
  minCharge?: number;
  /** Extra charge for a one-guest booking; the advertised per-person rate stays unchanged. */
  soloSupplement?: number;
}

const yenFormat = new Intl.NumberFormat("en-US");
export const yen = (n: number) => `¥${yenFormat.format(n)}`;

/** "{n} golfers" → "2 golfers" (two-plan page copy). */
export const countOf = (template: string, n: number) =>
  (n === 1 ? template.replace(/\{n\}(\s+)([A-Za-zÀ-ÿ]+)s\b/, "{n}$1$2") : template).replace("{n}", String(n));

/** "From ¥125,000" / "1名 ¥125,000〜", as the language puts it; `approx`
 *  adds the rounded-figure word ("From approx. ¥96,667", "1名 約¥96,667〜"). */
export const fromPrice = (copy: { from: string; approx?: string; fromSuffix?: string }, price: number, approx = false) => {
  const lead = [copy.from, approx ? copy.approx : ""].filter(Boolean).join(" ");
  // "約" sits against the figure ("1名 約¥96,667〜"); every other lead takes a space.
  const gap = lead && !/[約约]$/.test(lead) ? " " : "";
  return `${lead}${gap}${yen(price)}${copy.fromSuffix ?? ""}`;
};

/** "¥45,000" → 45000 */
const parseYen = (s: string) => Number(s.replace(/[^\d]/g, "")) || 0;

const MONTHS: Record<Lang, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ko: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
  ja: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
  "zh-tw": ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
};

export function windowLabel(windows: { from: string; to: string }[], lang: Lang): string {
  const m = MONTHS[lang];
  const fmt = (md: string) => {
    const [mm, dd] = md.split("-").map(Number);
    return lang === "ja" || lang === "zh-tw" ? `${m[mm - 1]}${dd}日` : `${dd} ${m[mm - 1]}`;
  };
  const sep = lang === "ja" || lang === "zh-tw" ? "〜" : "–";
  return windows.map((w) => `${fmt(w.from)}${sep}${fmt(w.to)}`).join(lang === "ja" || lang === "zh-tw" ? "、" : ", ");
}

/** True when the month-day of `iso` falls inside any window (windows may wrap the year end). */
export function isPeak(iso: string, windows?: { from: string; to: string }[]): boolean {
  if (!windows?.length || iso.length < 10) return false;
  const md = iso.slice(5, 10);
  return windows.some((w) => (w.from <= w.to ? md >= w.from && md <= w.to : md >= w.from || md <= w.to));
}

export function pricingFor(exp: Experience, lang: Lang): PricingView {
  const size = exp.partySize ?? { min: 1, max: 6 };
  const pr = exp.pricing;
  const dive = yakushimaDiveRates[exp.slug];
  if (Array.isArray(dive)) {
    const before = parseYen(exp.price);
    const rows = dive.map((price, index) => {
      const perPerson = Math.max(price, before);
      return { party: index + 1, total: perPerson * (index + 1), perPerson };
    });
    return { unit: "person", rows, visitRates: { from: "2027-01-01", before }, moreOnRequest: true, maxGuests: size.max };
  }

  // Party-size table plus flat plan supplements (e.g. the geiko evening: a
  // base table by party, then +¥ for live shamisen or a second performer).
  if (exp.priceUnit === "group" && pr?.tiers && pr.plans) {
    const text = exp.planText ?? {};
    const toRows = (t: { party: number; total: number }[]) => t.map((r) => ({ party: r.party, total: r.total, perPerson: Math.round(r.total / r.party) }));
    const rows = toRows(pr.tiers);
    const hs = pr.highSeason;
    const hsRows = hs ? toRows(hs.tiers) : undefined;
    const plans: PlanView[] = pr.plans.map((p) => {
      const sup = p.supplement ?? 0;
      return {
        id: p.id, supplement: sup, recommended: !!p.recommended,
        regular: rows[0].total + sup, peak: (hsRows?.[0].total ?? rows[0].total) + sup,
        label: text[p.id]?.label ?? p.id, name: text[p.id]?.name ?? exp.title,
        performers: text[p.id]?.performers ?? "", blurb: text[p.id]?.blurb ?? "",
      };
    });
    return {
      unit: "group",
      rows,
      highSeason: hs && hsRows ? { rows: hsRows, window: windowLabel(hs.windows, lang) } : undefined,
      moreOnRequest: size.max > Math.max(...rows.map((r) => r.party)),
      plans, planMode: "supplement", peakWindows: hs?.windows, addOns: exp.addOns,
    };
  }

  if (exp.priceUnit === "group" && pr?.plans && pr.extraGuest) {
    const eg = pr.extraGuest;
    const text = exp.planText ?? {};
    const plans: PlanView[] = pr.plans.map((p) => ({
      id: p.id, regular: p.regular ?? 0, peak: p.peak ?? p.regular ?? 0, recommended: !!p.recommended,
      label: text[p.id]?.label ?? p.id, name: text[p.id]?.name ?? exp.title,
      performers: text[p.id]?.performers ?? "", blurb: text[p.id]?.blurb ?? "",
    }));
    const base = plans[0];
    const table = (price: number, extra: number) =>
      Array.from({ length: eg.upTo - eg.included + 1 }, (_, i) => {
        const party = eg.included + i;
        const total = price + (party - eg.included) * extra;
        return { party, total, perPerson: Math.round(total / party) };
      });
    const windows = pr.peakWindows ?? [];
    return {
      unit: "group",
      rows: table(base.regular, eg.regular),
      highSeason: windows.length ? { rows: table(base.peak, eg.peak), window: windowLabel(windows, lang) } : undefined,
      moreOnRequest: size.max > eg.upTo,
      plans, extraGuest: eg, peakWindows: windows, addOns: exp.addOns,
    };
  }

  if (exp.priceUnit === "group" && pr?.tiers) {
    const rows = pr.tiers.map((t) => ({ party: t.party, total: t.total, perPerson: Math.round(t.total / t.party) }));
    const hs = pr.highSeason;
    return {
      unit: "group",
      rows,
      highSeason: hs && {
        rows: hs.tiers.map((t) => ({ party: t.party, total: t.total, perPerson: Math.round(t.total / t.party) })),
        window: windowLabel(hs.windows, lang),
      },
      moreOnRequest: size.max > Math.max(...rows.map((r) => r.party)),
      peakWindows: hs?.windows,
      addOns: exp.addOns,
    };
  }

  // Per-person ticket types: each plan is a price per guest; the reference
  // table and the headline use the cheapest, the estimate the chosen plan.
  if (pr?.plans?.length) {
    const text = exp.planText ?? {};
    const plans: PlanView[] = pr.plans.map((p) => ({
      id: p.id, regular: p.regular ?? 0, peak: p.peak ?? p.regular ?? 0, recommended: !!p.recommended,
      label: text[p.id]?.label ?? p.id, name: text[p.id]?.name ?? exp.title,
      performers: text[p.id]?.performers ?? "", blurb: text[p.id]?.blurb ?? "",
    }));
    const cheapest = Math.min(...plans.map((p) => p.regular));
    // Parties above twelve are quoted individually (the booking box's listed maximum), so the table stops there.
    const listed = Math.min(size.max, 12);
    const parties = [...new Set([size.min, 2, 4, listed].filter((n) => n >= size.min && n <= listed))].sort((a, b) => a - b);
    return {
      unit: "person",
      rows: parties.map((party) => ({ party, total: cheapest * party, perPerson: cheapest })),
      minCharge: 1, moreOnRequest: size.max > listed,
      plans, planMode: "perPerson", planNoun: pr.planNoun, addOns: exp.addOns,
      perPerson: cheapest, maxGuests: size.max,
    };
  }

  // Per person: a short reference table across the party range.
  const unit = parseYen(exp.price);
  const minCharge = pr?.minCharge ?? 1;
  const parties = pr?.soloSupplement || pr?.allParties
    ? Array.from({ length: size.max - size.min + 1 }, (_, i) => size.min + i)
    : [...new Set([size.min, 2, 4, size.max].filter((n) => n >= size.min && n <= size.max))].sort((a, b) => a - b);
  return {
    unit: "person",
    rows: parties.map((party) => {
      const total = unit * Math.max(party, minCharge) + (party === 1 ? pr?.soloSupplement ?? 0 : 0);
      return { party, total, perPerson: Math.round(total / party) };
    }),
    minCharge,
    soloSupplement: pr?.soloSupplement,
    moreOnRequest: false,
    addOns: exp.addOns,
    perPerson: unit,
    maxGuests: size.max,
  };
}

export interface Quote { total: number; peak: boolean; base: number; extraCount: number; extraEach: number }

/** Fixed-price extras chosen in the form, for the estimate: per-guest extras
 *  are multiplied by the party; "from" prices and unpriced extras add nothing
 *  (they are confirmed with the quote). */
export function addOnTotal(view: PricingView, chosen: string[], guests: number): number {
  return (view.addOns ?? []).reduce((sum, a) => chosen.includes(a.id) && a.price && !a.priceFrom ? sum + a.price * (a.perGuest ? guests : 1) : sum, 0);
}

/** Price of a plan for a party on a date (or, for per-person products, the
 *  party's total). Null when the party is larger than the listed range
 *  (quoted individually) or there is nothing to price. */
export function quote(view: PricingView, planId: string, guests: number, iso?: string): Quote | null {
  if (view.visitRates) {
    const row = view.rows.find(r => r.party === guests);
    if (!row) return null;
    const total = iso && iso < view.visitRates.from ? guests * view.visitRates.before : row.total;
    return { total, peak: false, base: total, extraCount: 0, extraEach: 0 };
  }
  if (view.planMode === "perPerson") {
    const plan = view.plans?.find((p) => p.id === planId) ?? view.plans?.[0];
    if (!plan || (view.maxGuests && guests > view.maxGuests)) return null;
    const total = plan.regular * guests;
    return { total, peak: false, base: total, extraCount: 0, extraEach: 0 };
  }
  if (!view.plans?.length && view.unit === "person" && view.perPerson) {
    if (view.maxGuests && guests > view.maxGuests) return null;
    const total = view.perPerson * Math.max(guests, view.minCharge ?? 1) + (guests === 1 ? view.soloSupplement ?? 0 : 0);
    return { total, peak: false, base: total, extraCount: 0, extraEach: 0 };
  }
  // Flat group table: the row for this party size (high-season table when the
  // date falls in it), plus the chosen plan's flat supplement where plans are
  // supplements rather than separate price lists.
  if ((!view.plans?.length || view.planMode === "supplement") && view.unit === "group") {
    const peak = !!iso && !!view.highSeason && !!view.peakWindows?.length && isPeak(iso, view.peakWindows);
    const row = (peak ? view.highSeason!.rows : view.rows).find((r) => r.party === guests);
    const sup = view.plans?.find((p) => p.id === planId)?.supplement ?? 0;
    return row ? { total: row.total + sup, peak, base: row.total, extraCount: sup ? 1 : 0, extraEach: sup } : null;
  }
  const plan = view.plans?.find((p) => p.id === planId);
  const eg = view.extraGuest;
  if (!plan || !eg || guests > eg.upTo) return null;
  const peak = !!iso && isPeak(iso, view.peakWindows);
  const base = peak ? plan.peak : plan.regular;
  const extraEach = peak ? eg.peak : eg.regular;
  const extraCount = Math.max(0, guests - eg.included);
  return { total: base + extraCount * extraEach, peak, base, extraCount, extraEach };
}

/** Price view of one alternative on a two-plan page: its package table by
 *  party size. Any party size outside the table is quoted. */
export function pricingForVariant(exp: Experience, v: ExperienceVariant, lang: Lang): PricingView {
  return pricingFor({ ...exp, pricing: { ...(exp.pricing ?? {}), tiers: v.tiers, plans: undefined, highSeason: undefined } }, lang);
}

/** Per-person figure of a group price, for display only: rounded, and
 *  flagged as approximate when it does not divide exactly (three golfers). */
export const perPersonOf = (total: number, n: number) => ({ perPerson: Math.round(total / n), approximate: total % n !== 0 });

/** The booking service's fee in its parts: "¥15,000 for one golfer" / "¥15,000 + ¥5,000 × 2 additional golfers",
 *  from the options copy (`feeBase`, `feeBreakdown`); "" when the copy has no such line (the package). */
export function golfFeeBreakdown(copy: { feeBase?: string; feeBreakdown?: string }, n: number): string {
  const base = yen(GOLF_ARRANGEMENT_FEE_JPY), extra = yen(GOLF_ARRANGEMENT_EXTRA_JPY);
  if (n <= 1) return (copy.feeBase ?? "").replace("{base}", base);
  const k = n - 1;
  // "golfer|golfers": the word before the bar for one additional golfer, the word after it for more
  const words = (copy.feeBreakdown ?? "").replace(/(\S+)\|(\S+)/, (_, one: string, many: string) => (k === 1 ? one : many));
  return words.replace("{base}", base).replace("{extra}", extra).replace("{n}", String(k));
}

/** The package total for a party size, or null when that size is quoted. */
export const tierTotal = (tiers: { party: number; total: number }[], n: number) => tiers.find((t) => t.party === n)?.total ?? null;

/** "¥96,667" / "approx. ¥96,667" / "約¥96,667" — the figure with the rounded-figure word when needed. */
export const approxPrice = (copy: { approx: string }, price: number, approximate: boolean) =>
  `${approximate ? copy.approx + (/[約约]$/.test(copy.approx) ? "" : " ") : ""}${yen(price)}`;

/** "¥87,500 / person" / "1名あたり ¥87,500": the per-person figure as a reference beside a fixed total, never "From". */
export const perPersonRefText = (copy: { approx: string; perPersonRef: string }, price: number, approximate: boolean) =>
  copy.perPersonRef.replace("{price}", approxPrice(copy, price, approximate));

export interface ListPrice { price: string; unit: "person" | "group"; /** "Based on 4 golfers · ¥330,000 per group" */ note?: string; /** "4 golfers" — for tiles too small for the note */ party?: string }

/** The price a listing card or tile shows. Products sold by area and party
 *  size (golf) show the lowest per-person figure at the pre-selected party
 *  size, with the party and the group total beside it, so the card and the
 *  page open on the same numbers; everything else shows the catalog price. */
export function listPrice(exp: Experience, lang: Lang): ListPrice {
  const vc = exp.variantCopy;
  if (exp.variants?.length && vc) {
    // A fee for the group (the golf booking service): the lowest fee, for the smallest party, with the rule beside it.
    if (exp.priceUnit === "group") {
      const n = exp.partySize?.min ?? 1;
      const totals = exp.variants.map((v) => tierTotal(v.tiers, n)).filter((x): x is number => x !== null);
      if (totals.length) return { price: yen(Math.min(...totals)), unit: "group", note: vc.options.feeRule, party: countOf(vc.options.golfers, n) };
    }
    const n = exp.partySize?.default ?? exp.partySize?.min ?? 2;
    const totals = exp.variants.map((v) => tierTotal(v.tiers, n)).filter((x): x is number => x !== null);
    if (totals.length) {
      const total = Math.min(...totals);
      const pp = perPersonOf(total, n);
      const party = countOf(vc.options.golfers, n);
      return { price: approxPrice(vc.options, pp.perPerson, pp.approximate), unit: "person", note: t(lang).listBasedOn(party, yen(total)), party };
    }
  }
  if (exp.priceUnit === "group") {
    const row = pricingFor(exp, lang).rows[0];
    if (row) {
      const party = t(lang).detail.estimateFor(row.party);
      return { price: yen(row.perPerson), unit: "person", note: t(lang).listBasedOn(party, yen(row.total)), party };
    }
  }
  return { price: exp.price, unit: exp.priceUnit ?? "person" };
}
