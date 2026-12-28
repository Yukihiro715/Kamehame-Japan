import { YUKI_WEEKLY_CLOSURE_MOVES } from "./booking-window";
import { koreanCopy } from "./korean";
import type { ScheduleSeason } from "@/lib/booking-window";
// Catalog of cities, categories, experiences and guided tours.
// Prices, durations and operating conditions are placeholders pending
// confirmation with each partner venue (see CLAUDE_HANDOFF.md). Venue
// names and exact addresses stay private until a booking is confirmed.

export type CitySlug = "tokyo" | "kyoto" | "osaka" | "nagoya" | "okinawa" | "kanazawa" | "himeji" | "matsuyama" | "yakushima" | "hiroshima" | "hakuba" | "shiga" | "niigata" | "tokushima" | "yamaguchi";

/** How a booking is confirmed. Instant products are bookable straight from the
 *  calendar; request products are held until the venue confirms the date. */
export type BookingType = "instant" | "request";

/** Whether an experience is backed by a signed partner ("live"), is still a
 *  placeholder awaiting one ("soon"), or is built and waiting for sign-off
 *  ("preview": reachable by its URL for review, never listed, never indexed,
 *  and the only status allowed to show sample reviews). Undefined counts as "soon". */
export type ExperienceStatus = "live" | "soon" | "preview";
export const isLive = (e: { status?: ExperienceStatus }) => e.status === "live";
export const isPreview = (e: { status?: ExperienceStatus }) => e.status === "preview";

/** Whether placeholder ("soon") experiences appear on the site at all. While
 *  false, catalogFor() returns only signed experiences, and only the cities
 *  and categories that still have one — so nothing is listed that cannot be
 *  booked. The placeholder entries stay in the data for when a partner signs:
 *  set their status to "live" (or flip this on to show the planned range with
 *  "Coming soon" labels). The sitemap generator reads this flag too. */
export const PLACEHOLDERS_PUBLISHED = false;

export interface Category {
  slug: string;
  title: string;
  tag: string;
  mark: string;
  img: string;
  lead: string;
}

export interface City {
  slug: CitySlug;
  title: string;
  jp: string;
  img: string;
  lead: string;
}

/** One of several products sold on a single page (e.g. a golf day near Tokyo
 *  or in the Mt. Fuji region): the visitor picks one, and the prices, the
 *  photo order and the request follow the choice. Text fields are per
 *  locale; the prices, photo and pre-selected time come from the English
 *  catalog (see lib/golf-prices.ts for the golf numbers). */
export interface ExperienceVariant {
  id: string;
  /** "Tokyo Area Golf Day" — the request, the emails, the summary line */
  title: string;
  /** "Tokyo Area" — the card title, the sticky bar, the photo labels */
  short: string;
  /** One line under the card title, e.g. "Golf courses near Tokyo" */
  tagline: string;
  /** Whole-group package prices by party size; any other size is quoted. */
  tiers: { party: number; total: number }[];
  /** The photo shown first when this variant is chosen. */
  img: string; alt: string;
  /** Pre-selected start/departure time for this variant. */
  defaultTime?: string;
}

/** Copy for the two-plan page (golf): the first view, the one options panel,
 *  the sections and the single request form. All text, authored per locale.
 *  Strings with {n}, {price} or {total} are templates (plain text so they can
 *  cross to client components). */
/** The twelve items of the golf inclusion grid; which icon each shows and whether it is
 *  covered is fixed in components/site/golf-inclusions.tsx, the words come from each locale. */
export type GolfInclusionId = "round" | "clubs" | "shoes" | "transfer" | "driver" | "assistant" | "cart" | "locker" | "bath" | "lunch" | "taxes" | "wear";

export interface VariantPageCopy {
  /** Benefit chips under the photos, e.g. "Private hotel transfers". */
  benefits: string[];
  /** Breadcrumb tail, e.g. "Private Golf Day". */
  crumb: string;
  /** Note under the photos (example courses, views depend on the weather). */
  photoNote: string;
  /** What the package covers, as an icon grid: twelve items, the one it does not cover marked. */
  inclusions: {
    heading: string; sub: string; includedLabel: string; notIncludedLabel: string;
    items: { id: GolfInclusionId; label: string; note?: string }[];
    /** Under the grid: bring your own wear and gloves; shoes and clubs are provided. */
    footnote: string;
    /** Cart rules and clubhouse facilities vary by course. */
    courseNote: string;
    /** The things that stay extra: food and drink beyond lunch, personal purchases, a caddie. */
    alsoNot: string;
  };
  /** The private transfer section: the car, the driver and the assistant, door to door. */
  transfer: {
    heading: string; body: string;
    photo: { img: string; alt: string };
    /** A second, supporting photo (the driver) when one is available. */
    photo2?: { img: string; alt: string };
    points: { title: string; body: string }[];
    /** The vehicle shown is an example; the model on the day may vary. */
    note: string;
  };
  /** The one place where the party size and the area are chosen. */
  /** The booking service's "other area": the form asks where in Japan. */
  otherArea?: { label: string; hint: string };
  /** The booking service on phones: the short card under the photos, and the three-line check above the form. */
  summary?: { lines: string[]; beforeH: string; before: string[] };
  options: {
    heading: string; golfersLegend: string; areaLegend: string;
    /** "{n} golfers" */
    golfers: string;
    /** Words around the per-person price: `from` before it ("From" / "1名"), `approx` for a
     *  rounded figure ("approx." / "約"), `perPerson` after it ("/ person"), `fromSuffix` after it ("〜"). */
    from: string; approx: string; perPerson: string; fromSuffix?: string;
    /** "{total} total · {n} golfers" */
    total: string;
    /** "{total} total" */
    totalShort: string;
    /** "{price} / person" — the per-person figure as a reference beside a fixed total (no "From"). */
    perPersonRef: string;
    customQuote: string;
    /** "Preferred course · {n} golfers" */
    customQuoteLine: string;
    /** The booking service's larger groups (five or more, quoted): the "5 or more" pill, the headline and
     *  line in place of the fee, the note under the cards, and the row label in the fee table. */
    moreGolfers?: string; largePartyQuote?: string; largePartyLine?: string; largePartyNote?: string; largePartyRow?: string;
    /** The booking service's group fee, led by the total: "{base} for one golfer", "{base} + {extra} × {n} additional golfer|golfers"
     *  (the word after "|" for more than one), and the rule in a sentence for listing cards. */
    feeBase?: string; feeBreakdown?: string; feeRule?: string;
    /** One line under the cards: what both packages include. */
    includes: string;
    /** Under the cards: recommended-course package, confirmed before payment. */
    note: string;
    /** The reassurance under the cards: the course, tee time and total are proposed for approval before payment. */
    assure: { heading: string; body: string };
    /** Replaces it while a specific course is requested in the form. */
    customNote: string;
    /** Under the button: no payment required to enquire. */
    ctaNote: string;
    /** Link to the read-only price table. */
    allPrices: string;
  };
  intro: { heading: string; guideNote: string };
  day: { steps: { title: string; body: string }[]; note: string; timingsH: string; bookingH: string };
  prices: { heading: string; only: string; golfersCol: string; perPersonCol: string; totalCol: string; approxNote: string; notes: string[] };
  form: {
    summaryH: string; change: string;
    steps: { dates: string; course: string; hotel: string; group: string; contact: string };
    departure: string; noPreference: string;
    specificCourse: string; specificCourseNote: string; specificCourseQuote: string; courseName: string; courseUrl: string;
    pickup: string; pickupHint: string; hotelUndecided: string; hotelArea: string; hotelAreaHint: string;
    experience: string; experienceSelect: string; experienceOpts: { casual: string; regular: string; experienced: string; unsure: string };
    handicap: string; handicapHint: string;
    /** "Rental clubs & shoes" — the heading of the per-golfer rows. */
    rentalH: string;
    rental: string; rentalOpts: { required: string; own: string; unsure: string };
    /** Under the rental heading: clubs are ¥5,000 per golfer and included; own clubs deduct that much. */
    rentalNote: string;
    /** "Own clubs × {n}: −{amount}" and the label of the deducted total, in the form summary. */
    ownClubsLine: string; ownClubsTotal: string;
    /** Shoe size per golfer: a size in cm, own shoes, or "later". */
    shoes: string; shoeOpts: { own: string; unsure: string }; /** "{n} cm" */ shoeSize: string;
    handed: string; handedOpts: { right: string; left: string; unsure: string };
    /** "Golfer {n}" */
    golferN: string;
    clubSpecs: string; clubSpecsHint: string;
    whatsapp: string; whatsappHint: string; requests: string; requestsHint: string;
    extras: string; extrasNote: string; notForFour: string;
    confirmH: string; confirmNote: string; perPersonRef: string; package: string; recommendedCourse: string;
    cta: string; note: string; terms: string;
    /** Shown on the confirmation page after sending. */
    sentNote: string;
  };
  headings: { about: string; included: string; day: string; faq: string; terms: string; request: string };
}

export interface Experience {
  slug: string;
  city: CitySlug;
  category: string;
  title: string;
  tagline: string;
  duration: string;
  price: string;
  /** Review-only product whose selling price has not been agreed. */
  pricePending?: boolean;
  /** Temporarily unavailable even when the review URL remains accessible. */
  bookingPaused?: boolean;
  bookingNotice?: string;
  /** Medical consultation booked without a price: the fee is decided at the
   *  consultation and paid at the clinic, so no amount is shown anywhere in
   *  the booking display (card, sticky bar, form, listing, structured data).
   *  `price` stays as an internal indicative figure only. */
  consultationOnly?: boolean;
  group: string;
  ages: string;
  area: string;
  img: string;
  alt: string;
  /** Listing-card and tile photo when the page's first photo is not the best thumbnail (e.g. a text banner). */
  thumb?: string;
  gallery: { img: string; alt: string; caption?: string; /** Two-plan pages: the variant this photo shows. */ area?: string }[];
  /** Pricing unit: per person (default) or per group. */
  priceUnit?: "person" | "group";
  /** "request" when the venue confirms the date before the booking is final. */
  bookingType?: BookingType;
  /** "soon" until a venue has actually signed for this experience. Placeholder
   *  listings stay visible so the range is clear, but they are labelled and
   *  cannot be booked. Only set "live" once the partner's terms are loaded. */
  status?: ExperienceStatus;
  /** Overrides the site-wide cancellation policy when the venue's terms differ. */
  cancellation?: string;
  /** Stepped cancellation fees: each step applies from `until` days before the date
   *  (counted in Japan time) down to the next step. Rendered as a table. */
  cancellationTiers?: { until: number; rate: number }[];
  /** Exact Japan-time cutoff for the first (free) cancellation tier. */
  cancellationCutoffTime?: string;
  /** Dietary needs the kitchen can meet on request (keys of the i18n dietary labels). */
  dietary?: string[];
  /** False when no interpreter guide comes with the product (the teacher runs it
   *  in English): hides the interpreter choice and the "Interpreter guide" tag. */
  interpreter?: boolean;
  /** Replaces the "Interpreter guide" condition tag, e.g. "Taught in English". */
  langTag?: string;
  /** Request-form notes field, when the product needs something specific from guests. */
  notesLabel?: string;
  /** Product-specific response expectation, when the generic 24-hour promise does not apply. */
  replyNote?: string;
  /** A benefit for booking through us (e.g. a coupon the confirmation carries),
   *  stated plainly in the booking card, the venue list and the FAQ. */
  perk?: { badge: string; short: string; body: string; percent?: number };
  /** A fee list for a consultation-only product: the partner's published fees
   *  (tax included) with, when `perk.percent` is set, the fee after the coupon. */
  feeTable?: { heading: string; lead: string; items: { name: string; detail?: string; yen: number; upTo?: number }[]; note: string };
  notesHint?: string;
  /** Replaces the site-wide booking steps (written for the geiko evening). */
  flow?: { title: string; body: string }[];
  /** Leaves out the site-wide FAQ entries (interpreter, request, transport). */
  skipSiteFaq?: boolean;
  /** The person who teaches or hosts, in their own words. No name on purpose
   *  where the partner's brand must not be searchable. */
  teacher?: { img: string; alt: string; credentials: string[]; comment: string };
  whatYoullDo: string[];
  /** Optional: clinic/consultation pages do not necessarily have a host profile. */
  master?: { title: string; bio: string; quote: string };
  itinerary: string[];
  goodToKnow: string[];
  story: { heading: string; body: string };

  // ---- Detail-page structure. Structural fields (numbers, media, flags) are
  // authored once in the English catalog and merged into every locale by
  // catalogFor(); locale files only carry text. ----------------------------

  /** Smallest and largest party the venue takes (and the pre-selected size, default two). Drives the pricing table. */
  partySize?: { min: number; max: number; default?: number };
  /** Party-size pricing. `tiers` are whole-group totals in yen; a per-person
   *  figure is derived for display. Absent for per-person products, where the
   *  table is derived from `price` × party. */
  pricing?: {
    /** Whole-group totals by party size (products priced as a flat table). */
    tiers?: { party: number; total: number }[];
    /** Per-person products: show every party size from min to max in the reference table (default: min, 2, 4, max). */
    allParties?: boolean;
    /** Rate that applies inside `windows`; only the tiers actually confirmed. */
    highSeason?: { tiers: { party: number; total: number }[]; windows: { from: string; to: string }[] };
    /** Plan-based products: each plan is a price for a base party (`extraGuest.included`),
     *  regular and peak season; further guests add `extraGuest` each up to `upTo`,
     *  and larger parties are quoted. Plan names and blurbs live in `planText`. */
    plans?: {
      id: string;
      /** Plan-priced products: the plan's price for the base party (regular / peak season). */
      regular?: number; peak?: number;
      recommended?: boolean;
      /** Supplement plans: a flat amount added to the party-size table (`tiers` /
       *  `highSeason`) whatever the party size, e.g. a live musician. 0 for the base plan. */
      supplement?: number;
    }[];
    /** Per-person plans that are plans rather than ticket types (labels read "Plan", not "Ticket"). */
    planNoun?: "plan";
    extraGuest?: { regular: number; peak: number; included: number; upTo: number };
    peakWindows?: { from: string; to: string }[];
    /** Per-person products: a smaller party pays as this many guests (e.g. a solo guest pays for two). */
    minCharge?: number;
    /** Per-person products: additional charge when exactly one guest attends. */
    soloSupplement?: number;
  };
  /** Localised lead above the plan comparison for per-person plans with `planNoun: "plan"`. */
  plansLead?: string;
  /** Localised text for `pricing.plans`, keyed by plan id. */
  planText?: Record<string, { label: string; name: string; performers: string; blurb: string }>;
  /** Optional extras chosen in the request form. No `price` means "on request". */
  addOns?: { id: string; name: string; description: string; price?: number; /** The price is the lowest of several (shown as "From …"). */ priceFrom?: boolean;
    /** Priced per guest (the form multiplies by the party size). */ perGuest?: boolean;
    /** Not offered to larger parties than this. */ maxParty?: number }[];
  /** Experience video. Absent until an asset exists; the whole video section,
   *  the "Watch the experience" link and its anchor are omitted when absent. */
  video?: {
    kind: "youtube" | "vimeo" | "mp4";
    /** YouTube/Vimeo id, or the mp4 URL. */
    src: string;
    poster: string;
    aspect: "16/9" | "9/16" | "4/3" | "1/1";
  };
  /** Note shown beside the gallery, e.g. that the room or dishes vary by date. */
  galleryNote?: string;
  /** Operating pattern from the partner sheet: which days it runs, the start
   *  times offered, and the booking cutoff (days before, Japan-time clock). */
  availability?: {
    daily: boolean;
    /** Every start time the product uses (for dated products: the union of the dates' times). */
    startTimes: string[];
    cutoffDays: number; cutoffTime: string;
    /** Exact booking cutoff measured in hours before each session. */
    cutoffHours?: number;
    maxAdvanceMonths?: number;
    scheduleSeason?: ScheduleSeason;
    /** Pre-selected start time in the booking box (default: 18:00 if offered, else the first). */
    defaultTime?: string;
    closed?: { from: string; to: string }[];
    /** Weekly closing days, 0 = Sunday … 6 = Saturday (e.g. [2] for Tuesdays). */
    closedWeekdays?: number[];
    weeklyClosureMoves?: { from: string; to: string }[];
    /** Runs on Saturdays and Sundays only (the date picker closes weekdays). */
    weekendsOnly?: boolean;
    /** First date that can be requested (ISO), e.g. a partner taking guests from a future month. */
    openFrom?: string;
    /** Products that run on announced dates only (e.g. a teacher's calendar
     *  released every three months): the open dates and each date's start times. */
    dates?: { date: string; times: string[] }[];
  };
  /** One line for the price block: what the headline price buys, e.g.
   *  "Private room · Meal and drinks · English interpreter". Localised. */
  includedShort?: string;
  /** True when tax and service charge are inside the headline price. */
  taxIncluded?: boolean;
  /** Localised line for closures (e.g. "Closed over the New Year holidays"). */
  availabilityNote?: string;
  /** Approximate landmark coordinates or an operator-approved exact place/address query. */
  map?: { lat: number; lng: number; zoom?: number } | { query: string; zoom?: number };
  /** Two-plan pages: the alternatives, the pre-selected one and the page copy. */
  variants?: ExperienceVariant[];
  defaultVariant?: string;
  variantCopy?: VariantPageCopy;
  /** Page <title> and meta description when they should not derive from `title` / `tagline`. */
  seoTitle?: string;
  metaDescription?: string;
  /** Three value cards. Falls back to the site-wide trio when absent. */
  highlights?: { title: string; body: string; icon: "group" | "chat" | "interpreter" | "dance" | "meal" | "photo" | "brush" | "car" | "flag" | "spark" }[];
  /** Confirmed with the venue. Absent means "not confirmed" and nothing is
   *  claimed — never "all inclusive" by default. */
  included?: string[];
  notIncluded?: string[];
  /** Vertical timeline. Falls back to `itinerary` (time — text) when absent. */
  schedule?: { time: string; title: string; body?: string; img?: string }[];
  /** Time actually spent with the practitioner, when shorter than `duration`. */
  interactionTime?: string;
  /** Further overview paragraphs under the lead (`tagline`). */
  overview?: string[];
  /** A full-width picture at the end of the overview, shown uncropped. */
  overviewFigure?: { img: string; alt: string; caption?: string };
  /** Replaces the generic "N in total, M with your host" line when the host needs naming. */
  interactionNote?: string;
  /** Replaces the generic map caption, e.g. to say what the pin marks. */
  mapNote?: string;
  /** What is known before booking vs. shared only in the confirmation. */
  venue?: {
    /** Heading and lead for the venue section when the site-wide "The venue" does not fit (e.g. a course arranged per request). */
    heading?: string; lead?: string;
    /** Column headings, when "now" / "once confirmed" is not the right split. */
    knownHeading?: string; afterHeading?: string;
    known: string[]; afterBooking: string[]; img?: string; alt?: string;
    /** "none": the photo is the venue itself; no "example venue" caption. */
    caption?: "none";
  };
  /** Product-specific wording around the request: the button (card, sticky bar
   *  and form), the trust line under it, and the request section's heading and lead. */
  cta?: { label: string; note?: string; heading?: string; lead?: string };
  /** Replaces "Preferred start time" when the time means something else, e.g. departure from the hotel. */
  timeLabel?: string;
  /** Replaces the sample-start note above the schedule. */
  scheduleNote?: string;
  /** Product-specific questions, confirmed with the venue. Site-level
   *  questions (interpreter, dietary, booking flow) are appended by the page. */
  faq?: { q: string; a: string }[];
}

/** Fields that are authored once (English) and shared by every locale. */
export type StructuralKeys = "partySize" | "pricing" | "video" | "status" | "bookingType" | "priceUnit" | "pricePending" | "bookingPaused" | "consultationOnly" | "thumb" | "availability" | "map" | "taxIncluded" | "cancellationTiers" | "cancellationCutoffTime" | "dietary" | "interpreter" | "skipSiteFaq";

export interface Tour {
  slug: string;
  city: CitySlug;
  /** "request" when the date is confirmed with the operator before booking is final. */
  bookingType?: BookingType;
  title: string;
  tagline: string;
  duration: string;
  price: string;
  group: string;
  img: string;
  alt: string;
  description: string;
}

// Used for absolute URLs in structured data.
export const SITE_ORIGIN = "https://kamehame-japan.com";

/** Guided tours arrange transport between sites, which makes them 旅行業
 *  (travel agency business) rather than a standalone experience. Our operating
 *  partner holds a 旅行サービス手配業 registration, which is business-to-business
 *  only, so tours stay unpublished until a 旅行業 registration is in place.
 *  The tour data below is kept intact: flip this flag to restore them
 *  everywhere — listings, detail pages, navigation, sitemap and cross-sell. */
export const TOURS_PUBLISHED = false;

export const CANCELLATION = "Free cancellation up to 7 days before the experience. Full refund if the session is cancelled by the venue.";

export const cities: City[] = [
  {
    slug: "tokyo", title: "Tokyo", jp: "東京", img: "/images/city-tokyo.jpg",
    lead: "Tokyo keeps its traditions close, a few streets from the neon. We start with a private brush-calligraphy class in Shinjuku: kanji chosen for the meaning of your name, taught in English by a brush-lettering teacher. From Tokyo, there is also a golf day near Mt. Fuji, with a private car from your hotel, and a hands-on ramen class a few minutes from Shibuya. More Tokyo experiences are on the way.",
  },
  {
    slug: "kyoto", title: "Kyoto", jp: "京都", img: "/images/city-kyoto.jpg",
    lead: "Discover a different side of Kyoto through its living traditions. Spend a private evening with a geiko or maiko — dinner, a dance and conversation in your own room — with more Kyoto experiences in food, craft and special access on the way.",
  },
  {
    slug: "osaka", title: "Osaka", jp: "大阪", img: "/images/city-osaka.jpg",
    lead: "Osaka is Japan's kitchen, and Dotonbori is where it cooks loudest. We start right in the middle of it with a hands-on ramen class: noodles from scratch, three broths side by side, taught in English. More Osaka experiences are on the way.",
  },
  {
    slug: "nagoya", title: "Nagoya", jp: "名古屋", img: "/images/city-nagoya.jpg",
    lead: "Nagoya is the city that built modern Japan's industry and keeps a castle at its centre. We begin with the kendo tour, run on weekday afternoons in a dojo arranged for your date by instructors of fifth to seventh dan. More Nagoya experiences are on the way.",
  },
  {
    slug: "okinawa", title: "Okinawa", jp: "沖縄", img: "/images/city-okinawa.jpg",
    lead: "Okinawa has the history of its own kingdom, its own music and a slower clock. We begin with the kendo tour, run on weekday afternoons in a dojo arranged for your date near Naha. More Okinawa experiences are on the way.",
  },
  {
    slug: "kanazawa", title: "Kanazawa", jp: "金沢", img: "/images/city-kanazawa.jpg",
    lead: "Kanazawa kept its samurai quarter, its teahouse districts and its gold leaf through the centuries that flattened other cities. We begin with the kendo tour, run on weekday mornings in a dojo arranged for your date. More Kanazawa experiences are on the way.",
  },
  {
    slug: "himeji", title: "Himeji", jp: "姫路", img: "/images/city-himeji.jpg",
    lead: "Himeji is the white castle, the finest left standing in Japan, and a city that lives in its shadow. We begin with the kendo tour, run on weekday mornings in a dojo arranged for your date. More Himeji experiences are on the way.",
  },
  {
    slug: "matsuyama", title: "Matsuyama", jp: "松山", img: "/images/city-matsuyama.jpg",
    lead: "Matsuyama is Dogo Onsen, one of Japan's oldest hot springs, a castle on a hill and the home of Tobe ware, the region's blue-and-white porcelain. We begin at a working Tobe-ware kiln in the hills outside the city, with the wheel, hand-building and painting in one session. More Matsuyama experiences are on the way.",
  },
  {
    slug: "yakushima", title: "Yakushima", jp: "屋久島", img: "/images/city-yakushima.jpg",
    lead: "Yakushima is an island of cedars thousands of years old, moss forests that inspired Princess Mononoke, and clear water where sea turtles live. We begin with guided hikes to Jomon Sugi and through Shiratani Unsuikyo, and with snorkelling and discover dives off the island's north tip.",
  },
  {
    slug: "hiroshima", title: "Hiroshima", jp: "広島", img: "/images/city-hiroshima.jpg",
    lead: "Hiroshima is the floating torii of Miyajima, the Peace Memorial, and hills behind the city where hot-spring villages keep old food crafts alive. We begin in Yuki Onsen, an hour from the centre, with konnyaku made by hand under a local master.",
  },
  {
    slug: "hakuba", title: "Hakuba", jp: "白馬", img: "/images/city-hakuba.jpg",
    lead: "Hakuba, at the foot of the Northern Alps, gets some of the deepest snow in Japan. Winter exists beyond the lifts too, in forests where the snow lies untouched. We begin with a guided snowshoe walk for people who do not ski.",
  },
  {
    slug: "shiga", title: "Shiga", jp: "滋賀", img: "/images/city-shiga.jpg",
    lead: "Shiga, east of Kyoto, is the lake at the centre of Japan and the pottery town of Shigaraki in the hills behind it, where kilns have fired the local clay for eight hundred years. We begin with a full day at a family kiln, making two tea bowls from design to firing.",
  },
  {
    slug: "niigata", title: "Niigata", jp: "新潟", img: "/images/city-niigata.jpg",
    lead: "Niigata, two hours north of Tokyo by Shinkansen, is rice country on the Sea of Japan, and in its middle sit Tsubame and Sanjo, the towns that forge much of Japan's knives and tools. We begin at the anvil in Sanjo, where you hammer glowing iron into a Japanese nail or put the edge on your own knife.",
  },
  {
    slug: "tokushima", title: "Tokushima", jp: "徳島", img: "/images/city-tokushima.jpg",
    lead: "Tokushima, on the island of Shikoku, is steep green valleys, the Yoshino river and villages that still make things the slow way. We begin in Handa, below Mount Tsurugi, where a family of noodle makers has you part the hanging somen by hand and taste it fresh.",
  },
  {
    slug: "yamaguchi", title: "Yamaguchi", jp: "山口", img: "/images/city-yamaguchi.jpg",
    lead: "Yamaguchi sits at the western tip of Honshu, between the Sea of Japan and the Seto Inland Sea. We begin in Tonomi, a quiet old port on the Inland Sea coast of Hofu, where an indigo studio in a house close to a hundred years old has you dye cloth in vats fermented the traditional way.",
  },
];

export const categories: Category[] = [
  { slug: "golf", title: "Golf", tag: "Sport", mark: "球", img: "/images/golf-gallery-01-fuji-aerial.webp",
    lead: "Golf in Japan has its own customs and some of the country's finest views. A private golf day in the Mt. Fuji region, with your course and tee time arranged for you, a private car from your Tokyo hotel and English-speaking support." },
  { slug: "wellness", title: "Wellness", tag: "Wellness", mark: "湯", img: "/images/clinic-courtyard.webp", lead: "Wellness" },
  { slug: "sushi", title: "Sushi", tag: "Food", mark: "寿", img: "/images/cat-sushi.jpg",
    lead: "Sushi in Japan is a craft measured in decades, not recipes. These small-group masterclasses put you behind the counter with working chefs in Tokyo and Kyoto — shaping, seasoning and tasting as they do, with an interpreter guide beside you." },
  { slug: "sumo", title: "Sumo", tag: "Traditional", mark: "相", img: "/images/cat-sumo.jpg",
    lead: "Sumo is Japan's oldest living sport, and its daily reality is far more intimate than the arena. Watch morning practice at a working stable at close range and understand the discipline behind the ceremony, with your guide quietly explaining every ritual." },
  { slug: "tea-ceremony", title: "Tea ceremony", tag: "Traditional", mark: "茶", img: "/images/cat-tea.jpg",
    lead: "The tea ceremony distils Japanese hospitality into a single bowl. Sit with a practising tea master, learn the gestures, and share a quiet hour where every movement has meaning — translated gently, never interrupted." },
  { slug: "kimono", title: "Kimono", tag: "Traditional", mark: "着", img: "/images/cat-kimono.jpg",
    lead: "A kimono is worn architecture — silk, season and posture in agreement. Be dressed properly by professional stylists in Tokyo or Kyoto, then walk gardens and lantern-lit lanes that were made to be seen from inside one." },
  { slug: "geisha", title: "Geisha", tag: "Traditional", mark: "芸", img: "/images/geiko-dance.webp",
    lead: "An evening with a geiko is Kyoto's most guarded invitation. Share conversation, dance and seasonal cuisine in a private setting, with an interpreter who lets the exchange flow naturally in your language." },
  { slug: "swordsmith", title: "Swordsmith", tag: "Traditional", mark: "刀", img: "/images/cat-sword.jpg",
    lead: "The Japanese sword is a thousand years of metallurgy in a single curve. Visit a working forge, watch a licensed swordsmith fold steel the traditional way, and hold history — guided and translated throughout." },
  { slug: "anime-nail-art", title: "Anime nail art", tag: "Pop culture", mark: "爪", img: "/images/cat-nail.jpg",
    lead: "Tokyo's nail artists treat a fingernail like a canvas. Bring your favourite character or design and leave with wearable fan art by an artist who does this every day — a lighter, playful side of Japanese craft." },
  { slug: "idol", title: "Idol live", tag: "Pop culture", mark: "推", img: "/images/idol-live-venue.webp",
    lead: "Idol groups in Japan grow up in live houses: a few hundred fans, a low stage, penlights and calls. A ticket to a real evening performance in Tokyo, standing on the same floor as the regulars." },
  { slug: "calligraphy", title: "Calligraphy", tag: "Arts & crafts", mark: "書", img: "/images/kanji-works-table.jpg",
    lead: "A brush, black ink and one character. Learn the strokes from a teacher, choose kanji that carry your name's meaning, and take home a piece you made yourself." },
  { slug: "ramen", title: "Ramen", tag: "Food", mark: "麺", img: "/images/ramen-noodle-machine.jpg",
    lead: "Ramen is Japan's everyday comfort food, and the quickest way to understand it is to make it: noodles from scratch, the broth, the bowl. Small hands-on classes in Tokyo and Osaka, taught in English." },
  { slug: "kendo", title: "Kendo", tag: "Traditional", mark: "剣", img: "/images/kendo-match.jpg",
    lead: "Kendo is the samurai's sword turned into a discipline: a bow, the footwork, a strike that unites spirit, sword and body. Train in a working Tokyo dojo with an instructor who teaches in English, or spend a quieter hour with the Nihon Kendo Kata and the words the samurai left behind." },
  { slug: "samurai", title: "Samurai", tag: "Traditional", mark: "侍", img: "/images/tate-swords-window.jpg",
    lead: "The samurai left Tokyo its old post towns, its sword schools and a code of conduct that still shapes manners here. Walk a historic district in samurai dress, or learn tate, the choreographed sword combat of Japanese stage and film, with a professional performer." },
  { slug: "rakugo", title: "Rakugo", tag: "Traditional", mark: "噺", img: "/images/rakugo-performer.jpg",
    lead: "Rakugo is Japan's comic storytelling: one performer, a fan and a hand towel, and a whole cast of characters. Hear it performed in English in Asakusa, then walk the district where Tokyo's popular entertainment grew up." },
  { slug: "performing-arts", title: "Performing arts", tag: "Traditional", mark: "舞", img: "/images/ajl-dance-hero.jpg",
    lead: "Japan's stage arts were made for small rooms before they were made for theatres. These salon sessions in Tokyo put a professional dancer or musician a few metres from your seat, with time to talk, to try it yourself and to take a photo together." },
  { slug: "cooking", title: "Cooking", tag: "Food", mark: "料", img: "/images/kichijoji-chef-counter.jpg",
    lead: "Japanese home and restaurant cooking, taught hands-on by professional chefs: sushi rice, rolls and nigiri, fermented seasonings and the dishes built on them. Small classes where you cook, then sit down to eat." },
  { slug: "ninja", title: "Ninja", tag: "Traditional", mark: "忍", img: "/images/ninja-arashiyama-hero.jpg",
    lead: "The ninja were scouts and survivors, and their skills ran from the blowpipe and the throwing star to breathing and stillness. Try the tools in a Kyoto studio, cast your own shuriken, or sit down to the meditation practice behind the legend in Tokyo." },
  { slug: "knife-making", title: "Knife making", tag: "Arts & crafts", mark: "包", img: "/images/knife-arashiyama-hero.jpg",
    lead: "The Japanese kitchen knife is the sword's quieter descendant. In a workshop in Arashiyama, sharpen a blade on a whetstone, fit its handle and take home a knife you finished yourself." },
  { slug: "snow", title: "Snow", tag: "Nature", mark: "雪", img: "/images/partner-listings/hakuba-snowshoe/walking-cedars.webp",
    lead: "Japan's winters are deep, and the quietest way into them is on foot. Guided snowshoe walks and other snow-country experiences for people who do not ski, with everything taught from the first step." },
  { slug: "hiking", title: "Hiking", tag: "Nature", mark: "山", img: "/images/partner-listings/yakushima-jomonsugi/jomon-sugi.webp",
    lead: "Japan's forests are best met on foot with someone who knows them. Guided hikes in small groups, from a half day among moss-covered boulders to a full day's walk to a cedar thousands of years old." },
  { slug: "sea", title: "Sea", tag: "Nature", mark: "海", img: "/images/partner-listings/yakushima-sea/snorkel-turtle-snorkeller.webp",
    lead: "Clear water, reefs and sea turtles, with a guide in the water beside you. Snorkelling for first-timers and non-swimmers, and discover dives with no licence needed." },
  { slug: "kintsugi", title: "Kintsugi", tag: "Arts & crafts", mark: "継", img: "/images/partner-listings/tokyo-kintsugi/finished-cup.webp",
    lead: "The craft of mending broken ceramics with lacquer and dressing the seam in gold. Workshops with working kintsugi artisans, from a lacquer-free hour for families to real urushi and gold powder." },
  { slug: "metalwork", title: "Metalwork", tag: "Arts & crafts", mark: "錺", img: "/images/partner-listings/kyoto-metal-chasing/finished-amulet.webp",
    lead: "Kazari-kanagu, the chased and gilded metal fittings of Japan's temples, shrines and altars. Bench sessions with the artisans who make them: hammer, punch and copper." },
  { slug: "dyeing", title: "Indigo dyeing", tag: "Arts & crafts", mark: "藍", img: "/images/partner-listings/yamaguchi-indigo/dye-vat.webp",
    lead: "Natural indigo, fermented in the vat the old way. Workshops where you dye cloth with your own hands and take it home." },
  { slug: "pottery", title: "Pottery", tag: "Arts & crafts", mark: "陶", img: "/images/partner-listings/matsuyama-pottery/wheel-instruction.webp",
    lead: "Every kiln in Japan has its own clay, its own glaze and its own blue. Sit at the wheel beside a working potter, build and paint by hand, and have what you made fired in that kiln and sent on to you." },
];

export const experiences: Experience[] = [
  {
    // Golf partner's condition sheet 2026-10-06 (costs internal); v4 brief
    // 2026-10-10: one page, two areas, published prices for two to four golfers
    // (lib/golf-prices.ts), a specific course quoted individually, one request
    // form. The guide assists and does not play.
    slug: "mt-fuji-golf-day", city: "tokyo", category: "golf", bookingType: "request", status: "live",
    title: "Private Golf Day from Tokyo",
    seoTitle: "Private Golf Day from Tokyo | Mt. Fuji & Tokyo Area | KAMEHAME JAPAN",
    metaDescription: "Private golf near Tokyo or Mt. Fuji for 2–4 golfers. Hotel transfers with driver, green fees, golf cart, rental clubs and shoes, lunch and English-speaking assistance included.",
    tagline: "Play 18 holes near Tokyo or in the Mt. Fuji region, with private hotel transfers, green fees, golf cart, rental clubs and shoes, lunch and English-speaking assistance arranged for you.",
    overview: [
      "Play 18 holes near Tokyo or in the Mt. Fuji region. We arrange your course, a premium private car with its own driver, the golf cart, rental clubs and shoes, with English-speaking assistance for a smooth start to your round.",
      "Your English-speaking assistant helps with check-in, rental arrangements and communication at the clubhouse. Your group plays the round independently; the assistant does not normally play or accompany you on the course.",
    ],
    duration: "Full day, hotel to hotel", price: "¥250,000", priceUnit: "group", group: "Private car and assistant · 2–4 golfers", ages: "Ages 18+", area: "Tokyo area or Mt. Fuji region (pick-up at your Tokyo hotel)",
    img: "/images/golf-gallery-01-fuji-aerial.webp", alt: "Snow-capped Mt. Fuji above a sweeping mountain golf course, seen from the air",
    // Ten photos supplied by the owner (2026-10-15): one fixed set for both areas, the hero first; the operator confirms the actual course, meals and facilities with each proposal.
    // 11 (2026-10-15): the transfer car with its chauffeur, supplied by the owner (IMAGE_CREDITS.md), last in the set.
    gallery: [
      { img: "/images/golf-gallery-02-golf-swing.webp", alt: "A golfer in a blue shirt finishing a tee shot on a tree-lined course" },
      { img: "/images/golf-gallery-03-clubhouse-lobby.webp", alt: "A clubhouse lobby with a timber ceiling and a reception desk" },
      { img: "/images/golf-gallery-04-japanese-lunch.webp", alt: "A Japanese golf-club lunch: sushi, grilled fish and side dishes" },
      { img: "/images/golf-gallery-05-bath.webp", alt: "A spacious clubhouse bath with a garden view through its windows" },
      { img: "/images/golf-gallery-06-golf-cart.webp", alt: "Four golfers riding together in a golf cart" },
      { img: "/images/golf-gallery-07-fuji-fairway.webp", alt: "A green fairway with snow-capped Mt. Fuji beyond the trees" },
      { img: "/images/golf-gallery-08-lounge.webp", alt: "A bright clubhouse lounge with tall windows onto the course" },
      { img: "/images/golf-gallery-09-tonkatsu-lunch.webp", alt: "A tonkatsu lunch set at a clubhouse restaurant" },
      { img: "/images/golf-gallery-10-golf-course.webp", alt: "A course with bunkers and distant hills under a clear sky" },
      { img: "/images/golf-gallery-11-transfer-minivan.webp", alt: "A chauffeur in a dark suit holding the door of a black premium minivan at a clubhouse entrance, golf bags beside it" },
    ],
    // Four golfers pre-selected: the lowest per-person figure, with the group total beside it.
    partySize: golfPartySize(),
    pricing: { tiers: golfTiers("tokyo") },
    variants: [
      {
        id: "tokyo", title: "Tokyo Area Golf Day", short: "Tokyo Area", tagline: "Golf courses near Tokyo",
        tiers: golfTiers("tokyo"),
        img: "/images/golf-gallery-10-golf-course.webp", alt: "A course with bunkers and distant hills under a clear sky",
        defaultTime: "07:00",
      },
      {
        id: "fuji", title: "Mt. Fuji Golf Day", short: "Mt. Fuji Area", tagline: "Golf in the Mt. Fuji region",
        tiers: golfTiers("fuji"),
        img: "/images/golf-gallery-01-fuji-aerial.webp", alt: "Snow-capped Mt. Fuji above a sweeping mountain golf course, seen from the air",
        defaultTime: "06:00",
      },
    ],
    defaultVariant: "fuji",
    availability: { daily: true, startTimes: ["05:00", "05:30", "06:00", "06:30", "07:00", "07:30", "08:00"], defaultTime: "06:00", cutoffDays: 3, cutoffTime: "18:00" },
    taxIncluded: true,
    interpreter: false,
    langTag: "English-speaking golf assistant",
    skipSiteFaq: true,
    timeLabel: "Preferred departure time",
    scheduleNote: "Sample timings for a 6:00 departure to the Mt. Fuji region; a course near Tokyo is usually nearer. Choose any departure between 5:00 and 8:00 when you enquire; we propose a tee time to match, and the rest of the day moves with the confirmed course, tee time and traffic.",
    cta: {
      label: "Check Availability",
      note: "No payment required to enquire.",
      heading: "Request Availability",
      lead: "Tell us your date, your hotel and your golfers. No payment is required now.",
    },
    includedShort: "Private transfers with driver · 18 holes, cart, clubs and shoes · Lunch and English-speaking support",
    cancellation: "Days are counted to the date of your round, Japan time; free cancellation ends at 6:00 pm JST seven days before. The date can be changed up to 14 days before if another tee time is free, and the number of golfers reduced up to 7 days before. If the course closes for weather, it decides on the day and you are refunded everything except costs already incurred, such as the car if it has already set out.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 2, rate: 50 }, { until: 0, rate: 100 }],
    included: [
      "Private round-trip hotel transfers in a premium vehicle with a dedicated driver",
      "18-hole green fees and course booking (our recommended course)",
      "Golf cart",
      "Rental golf clubs (standard set) and rental golf shoes",
      "English-speaking assistant: transfers, check-in and rental arrangements",
      "Locker room and bath at the clubhouse",
      "Clubhouse lunch within the meal allowance",
      "Taxes and standard service charges",
    ],
    notIncluded: [
      "Golf wear and gloves (bring your own)",
      "Additional food and drinks",
      "Premium equipment and personal purchases",
      "A playing guide or course caddie, unless specifically arranged",
    ],
    addOns: [
      // Partner terms 2026-10-06: film ¥80,000 per group of 2–3 (not for 4; can be
      // added on the day), marker ¥5,000 per golfer (confirmed 2 weeks ahead); +20%.
      { id: "highlight-film", name: "Highlight film of your day", description: "A short film of your round, shot on the day and delivered about a week later. ¥96,000 per group of two or three golfers (not available for parties of four). You can also decide on the day.", price: 96000, maxParty: 3 },
      { id: "kanji-marker", name: "Ball marker with your name in kanji", description: "Handed to you on the day. ¥6,000 per golfer. Order it when you book — it needs your booking confirmed at least two weeks before your date.", price: 6000, perGuest: true },
    ],
    schedule: [
      { time: "05:55", title: "Meet in your hotel lobby", body: "Your assistant and driver meet you five minutes before the departure time you chose." },
      { time: "06:00", title: "Leave Tokyo", body: "Typically one to one and a half hours by private car to a course near Tokyo; about two hours to the Mt. Fuji region, depending on the course and traffic." },
      { time: "07:30–08:00", title: "Arrive and check in", body: "Your assistant checks you in, sorts the rental clubs and shoes and explains the course and the clubhouse customs." },
      { time: "Tee off", title: "Your round", body: "Your group plays the 18 holes at its own pace, with a golf cart." },
      { time: "Lunch", title: "Clubhouse lunch", body: "Included within the package allowance. Depending on the course, lunch comes between the two nines or after the round." },
      { time: "Afternoon", title: "Back to your hotel", body: "A bath at the clubhouse if you like, then the car takes you back to Tokyo." },
    ],
    venue: {
      heading: "Your course, personally arranged",
      knownHeading: "Before you pay", afterHeading: "After you book",
      known: ["The proposed course and its tee time, sent with your quote", "The final price for your party", "Pick-up and drop-off at your hotel in Tokyo, departing at the time you choose between 5:00 and 8:00"],
      afterBooking: ["Where to meet in your hotel lobby — with your confirmation", "Your assistant's name and phone number, and the car and driver details — the day before your round"],
    },
    flow: [
      { title: "Send your request", body: "Choose your area and group size, then tell us your date, hotel and golfers in the form. Sending the request costs nothing and books nothing." },
      { title: "Review your proposal", body: "We confirm your request within 24 hours. The proposed course, tee time, included services and final price usually follow within one business day; for requests sent at the weekend, the tee time may be confirmed on Monday." },
      { title: "Pay to confirm the arrangements", body: "Accept the proposal and pay through the link we send; cancellation terms start then." },
    ],
    faq: [
      { q: "Which course will we play?", a: "For our recommended-course package, we select a suitable course in your chosen area for your date and group size. You will receive the course name and tee time before payment." },
      { q: "Can I request a specific course?", a: "Yes. Select “Request a specific golf course” in the form and enter the course name. We will check availability and send a separate quote. Access to private or members-only clubs is not guaranteed." },
      { q: "Are there published prices for three or four golfers?", a: "Yes. Our recommended-course packages have published group prices for two, three and four golfers. Select your group size to see the per-person reference price and the exact group total." },
      { q: "Is the price per person or per group?", a: "The main price is shown per person for your selected group size. The full group total appears directly below it. For three golfers, the per-person amount is rounded for reference; the group total is the amount used for the package price." },
      { q: "Are weekend green fees included?", a: "The standard starting prices apply to recommended-course packages on regular weekdays and weekends. If no suitable course is available at that rate, we will propose alternatives and confirm any revised price before payment." },
      { q: "Is payment required when I send the form?", a: "No. We first check availability and share the course, tee time, included services and final price. Payment is requested only after you accept the proposal." },
      { q: "Will the assistant play with us?", a: "No. Your assistant assists with local arrangements and clubhouse procedures. Your group plays independently. A playing guide or course caddie is not included in the standard package." },
      { q: "Will we see Mt. Fuji?", a: "Mt. Fuji views depend on the selected course and the weather and cannot be guaranteed. The Tokyo Area package does not include a promise of Mt. Fuji views." },
      { q: "When and where do you pick us up?", a: "At your hotel in Tokyo, at the departure time you choose between 5:00 and 8:00. A course near Tokyo is typically one to one and a half hours away; the Mt. Fuji region about two hours, depending on the course and traffic. Tell us the hotel in your request; if it is not decided yet, give us the approximate area and confirm the name later." },
      { q: "Which departure time should we choose?", a: "An earlier departure means an earlier tee time and more of the afternoon free; a later departure means a later tee off and a later return. If you have no preference, choose “No preference” and we propose a tee time to match the course." },
      { q: "Can we play as a group of two?", a: "Yes — two golfers is the standard package. We prioritise courses that accept two golfers; any pairing requirements are explained before you confirm." },
      { q: "Is there a dress code?", a: "Most Japanese clubs ask for smart clothing on arrival — a jacket is still customary at many — and a collared shirt on the course. We tell you the confirmed course's rules with your proposal, and your assistant explains the rest on the day." },
      { q: "Are clubs and shoes included? What about gloves?", a: "Yes. A standard set of rental clubs and rental golf shoes are included: tell us each golfer's handedness and any preferences in the form, and each golfer's shoe size in the same step. Rental clubs are ¥5,000 per golfer and already in the price; a golfer who brings their own clubs pays ¥5,000 less. Golf wear and gloves are not provided, so bring your own." },
      { q: "Is a golf cart included? What about the clubhouse facilities?", a: "Yes. The cart fee is included, as are the locker room and bath at the clubhouse. Cart type and whether carts may drive on the fairway vary by course; we confirm the details of your course with your proposal." },
      { q: "Who can join?", a: "Golfers aged 18 and over, two to four per booking, all at the published package prices." },
      { q: "What if it rains?", a: "If the course closes for weather, the course decides on the day; you are refunded everything except costs already incurred, such as the car if it has already set out." },
      { q: "What if we are late?", a: "The car waits 15 minutes at your hotel. After that we may miss the tee time and not be able to play, and the cancellation terms apply as for a no-show." },
      { q: "How far ahead should we book?", a: "At least 30 days ahead if you can — the earlier you enquire, the wider the choice of courses and tee times. Requests close at 6:00 pm JST three days before; within seven days of the date we can confirm only if a tee time can still be found." },
    ],
    variantCopy: {
      benefits: ["Private transfers with driver", "18 holes & golf cart", "English-speaking assistant", "Clubs, shoes & lunch included"],
      crumb: "Private Golf Day",
      photoNote: "Example courses shown. Your course is confirmed before payment. Mt. Fuji views depend on the course and weather.",
      inclusions: {
        heading: "What's Included in Your Golf Day",
        sub: "From hotel pick-up to your final putt, we take care of every detail.",
        includedLabel: "Included", notIncludedLabel: "Not included",
        items: [
          { id: "round", label: "18-Hole Golf Round", note: "Green fees at our recommended course" },
          { id: "clubs", label: "Golf Club Rental", note: "Standard set, right- or left-handed · ¥5,000 per golfer, included · −¥5,000 per golfer if you bring your own" },
          { id: "shoes", label: "Golf Shoe Rental", note: "Tell us your sizes" },
          { id: "transfer", label: "Premium Private Transfer", note: "Round trip, your hotel to the course and back" },
          { id: "driver", label: "Private Driver", note: "With you for the whole day" },
          { id: "assistant", label: "English Assistant", note: "Transfers, check-in and rentals" },
          { id: "cart", label: "Golf Cart", note: "Cart fee included" },
          { id: "locker", label: "Locker Room", note: "At the clubhouse" },
          { id: "bath", label: "Bath", note: "At clubhouses that have one; confirmed with your course" },
          { id: "lunch", label: "Lunch", note: "At the clubhouse, within the allowance" },
          { id: "taxes", label: "Taxes & Service Fees", note: "No surprises at the clubhouse" },
          { id: "wear", label: "Golf Wear Rental", note: "Bring your own wear and gloves" },
        ],
        footnote: "Please bring your own golf wear and gloves. Golf shoes and clubs are provided. Bringing your own clubs? We deduct ¥5,000 per golfer from the price.",
        courseNote: "Cart type, cart rules and clubhouse facilities vary by course; the details of your confirmed course come with your proposal.",
        alsoNot: "Not included: food and drinks beyond lunch, personal purchases, and a playing guide or course caddie (available on request).",
      },
      transfer: {
        heading: "Travel in Comfort, From Door to Door",
        body: "Enjoy private round-trip transfers between your hotel and the golf course in a premium vehicle, with a dedicated driver and English-speaking assistance. Relax and enjoy the journey while we take care of the details.",
        photo: { img: "/images/golf-transfer-car.webp", alt: "A chauffeur holding the door of a black premium minivan at a clubhouse entrance, golf bags ready beside it" },
        points: [
          { title: "Hotel pick-up and drop-off", body: "Round trip between your Tokyo hotel and the course, departing at the time you choose between 5:00 and 8:00." },
          { title: "Your own driver", body: "A dedicated driver for the day. The car stays at the course while you play and takes you straight back afterwards." },
          { title: "English-speaking assistant", body: "Rides with you, handles check-in and the rentals, and is on hand at the clubhouse. The round itself is yours." },
        ],
        note: "The vehicle shown is an example of the premium minivan class we use; the model on the day may vary.",
      },
      options: {
        heading: "Choose your golf day", golfersLegend: "Golfers", areaLegend: "Area", golfers: "{n} golfers",
        from: "From", approx: "approx.", perPerson: " / person",
        total: "{total} total · {n} golfers", totalShort: "{total} total", perPersonRef: "{price} / person",
        customQuote: "Custom quote", customQuoteLine: "Specific course · {n} golfers",
        includes: "Includes private transfers with driver, 18 holes, golf cart, rental clubs and shoes, English-speaking assistance, locker room, bath and lunch.",
        note: "Recommended-course package. Course, tee time and final price confirmed before payment.",
        assure: { heading: "Know Your Golf Course Before You Pay", body: "We'll propose a suitable golf course, available tee time and total price for your approval before payment. Your tee time will be secured once your booking is confirmed, subject to availability." },
        customNote: "A specific course is quoted individually. Untick it in the form to see the package price again.",
        ctaNote: "No payment required to enquire.",
        allPrices: "View all group prices",
      },
      intro: {
        heading: "Your private golf day, arranged.",
        guideNote: "Your English-speaking assistant helps with check-in, rental arrangements and communication at the clubhouse. Your group plays the round independently; the assistant does not normally play or accompany you on the course.",
      },
      day: {
        steps: [
          { title: "Hotel pick-up", body: "Your assistant and driver meet you in the lobby at the departure time you chose, and the private car takes you to the course." },
          { title: "Check-in, clubs & shoes", body: "Your assistant handles check-in, sorts your rental clubs and shoes, and explains the clubhouse customs." },
          { title: "18 holes & clubhouse lunch", body: "Your group plays at its own pace, with a golf cart. Lunch is included within the allowance — between the nines or after the round, depending on the course." },
          { title: "Bath & return to your hotel", body: "Freshen up in the clubhouse bath, then the private car brings you back to your hotel in Tokyo." },
        ],
        note: "Departure, lunch arrangements and return time depend on the confirmed course, tee time and traffic.",
        timingsH: "Sample timings",
        bookingH: "How booking works",
      },
      prices: {
        heading: "View all group prices",
        only: "Recommended-course packages only. Prices are the total for your private group.",
        golfersCol: "Golfers", perPersonCol: "Per person", totalCol: "Group total",
        approxNote: "Per-person amounts are for reference and rounded for three golfers; the group total is the package price.",
        notes: [
          "Standard starting prices apply on regular weekdays and weekends. If no suitable course is available at that rate, we propose alternatives and confirm any revised price before payment.",
          "Rental clubs (¥5,000 per golfer) are included in every package. Golfers who bring their own clubs pay ¥5,000 less each; tell us in the form and the total updates.",
          "A specific course requested by you is quoted individually.",
          "Nothing is paid when you request availability. You pay only after accepting the proposed course, tee time and final price.",
        ],
      },
      form: {
        summaryH: "Your selection", change: "Change",
        steps: { dates: "Date & departure", course: "Golf course", hotel: "Hotel / pick-up", group: "Golfers & rental clubs", contact: "Contact" },
        departure: "Preferred departure time", noPreference: "No preference",
        specificCourse: "Request a specific golf course (custom quote)",
        specificCourseNote: "Our team normally selects the course. Requesting a specific course requires a separate quote.",
        specificCourseQuote: "We check availability at that course and send a separate quote. Access to private or members-only clubs is not guaranteed.",
        courseName: "Preferred course name", courseUrl: "Course website or location (optional)",
        pickup: "Hotel / pick-up location in Tokyo", pickupHint: "e.g. Park Hyatt Tokyo, Shinjuku",
        hotelUndecided: "Hotel not decided yet", hotelArea: "Approximate hotel area (optional)", hotelAreaHint: "e.g. Shinjuku, Ginza, near Tokyo Station",
        experience: "Golf experience", experienceSelect: "Select…",
        experienceOpts: { casual: "Casual", regular: "Regular", experienced: "Experienced", unsure: "Not sure" },
        handicap: "Handicap (optional)", handicapHint: "e.g. 12 and 20, or none",
        rentalH: "Rental clubs & shoes",
        rental: "Rental clubs", rentalOpts: { required: "Required", own: "Bringing own (−¥5,000)", unsure: "Not sure" },
        rentalNote: "Rental clubs are ¥5,000 per golfer and included in the price. Bring your own and we deduct ¥5,000 per golfer.",
        ownClubsLine: "Own clubs × {n}: −{amount}", ownClubsTotal: "Total with your own clubs",
        shoes: "Shoe size", shoeOpts: { own: "Own shoes", unsure: "Size later" }, shoeSize: "{n} cm",
        handed: "Handedness", handedOpts: { right: "Right-handed", left: "Left-handed", unsure: "Not sure" },
        golferN: "Golfer {n}",
        clubSpecs: "Preferred club specifications (optional)", clubSpecsHint: "e.g. regular flex, a ladies' set — or decide later",
        whatsapp: "WhatsApp number (optional)", whatsappHint: "With country code, e.g. +44 7700 900123",
        requests: "Special requests (optional)", requestsHint: "Dietary needs for lunch, transfer or playing requests, anything else we should know",
        extras: "Optional extras", extrasNote: "Added to the package price and confirmed with your proposal.", notForFour: "Not available for parties of four",
        confirmH: "Before you send", confirmNote: "Package price for our recommended course; extras shown separately.",
        perPersonRef: "reference", package: "Package", recommendedCourse: "Our recommended course",
        cta: "Send Golf Day Request",
        note: "No payment now.",
        terms: "Booking & cancellation terms",
        sentNote: "Your booking is not confirmed yet. We will contact you with the proposed arrangements and payment instructions.",
      },
      headings: { about: "Your private golf day, arranged.", included: "What's included", day: "A day on the course", faq: "Frequently asked questions", terms: "Booking & cancellation terms", request: "Request Availability" },
    },
    whatYoullDo: ["Ride from your hotel to the course in a private car", "Play 18 holes near Tokyo or in the Mt. Fuji region, the day's details arranged for you", "Lunch at the clubhouse", "Ride back to Tokyo"],
    master: { title: "Your English-speaking assistant", bio: "An English-speaking assistant from our golf partner who rides with you, handles check-in, rental clubs and shoes and the clubhouse procedures, and is on hand while you play. The assistant does not play the round.", quote: "" },
    itinerary: ["05:55 — Meet in your hotel lobby (five minutes before your departure)", "06:00 — Leave Tokyo", "07:30–08:00 — Arrive and check in", "Tee off — Your round", "Lunch — At the clubhouse", "Afternoon — Back to your hotel"],
    goodToKnow: ["Ages 18 and over; two to four golfers per booking, all at published package prices.", "Pick-up from your Tokyo hotel at the departure time you choose, between 5:00 and 8:00.", "Clubhouse dress: smart clothing on arrival, a collared shirt on the course; the confirmed course's rules come with your proposal.", "Rental clubs, golf shoes and the cart are included; bring your own golf wear and gloves.", "A specific course requested by you is quoted individually."],
    story: { heading: "Golf, the Japanese way", body: "In Japan golf comes with its own rituals: the jacket on arrival, the care taken of the course, the unhurried lunch. Near Tokyo or in sight of Mt. Fuji on a clear morning, it is a different game." },
  },
  {
    // 貸切温泉ホームスパ 石神癒 (Nerima, Tokyo): the herbal bath-salt workshop
    // plus a private hot-spring bath. Rebuilt 2026-10-23 from the partner's
    // condition sheet (confirmed by the operator 2026-10-11) and its terms
    // page. Wholesale ¥14,400 per person incl. tax; the sale price follows
    // the owner's rule (wholesale + ¥4,500 ad cost, 20% margin, rounded up
    // to ¥500 incl. tax). The owner set the one-guest rate to ¥24,000 on 2026-12-08. Children's prices
    // are quoted individually. Cancellation from the operator's current terms
    // was the spa's own; 2026-10-23 the owner set KAMEHAME's standard
    // instead (free until 7 days before, then the full price) and ruled out
    // date changes. Late arrival, extensions, treatments and the damage fee
    // follow the spa's terms (options are paid in cash on the day). The operator's
    // name and address stay off the page until the owner decides; the sheet
    // allows the name. Camera monitoring of the bath is disclosed and still
    // to be agreed. Listing and group prices approved by the owner, 2026-11-07.
    slug: "nerima-herbal-bath-private-spa", city: "tokyo", category: "wellness", bookingType: "request", status: "live",
    title: "Herbal Bath Blending & Private Hot-Spring Spa in Nerima, Tokyo",
    tagline: "Make a fragrant sachet and three packs of your own herbal bath blend, steep one, and settle into a private hot-spring bath, a low-temperature herbal sauna and tea in a home spa reserved for your group alone. About three and a half hours, one group a day, in a quiet corner of Tokyo.",
    overview: [
      "A home spa in Nerima that takes one group a day. You start at the work table: a sachet of Japanese cypress and aromatic herbs, then three packs of your own herbal bath blend, mixed by hand with the staff showing you how. One pack is steeped in two litres of hot water and goes into the bath; the other two go home with you.",
      "Then the slow part. Wash, soak for about thirty minutes in the private hot-spring bath, change into a yukata, and take the rest of the time as you like: a nap, the herbal tea and spring water that come with the room, or a meal you brought along. The staff speak Japanese and work with translated materials and translation tools; a dedicated interpreter is not included.",
    ],
    duration: "About 3.5 hours", price: "¥24,000", priceUnit: "group", group: "Private · 1–3 guests", ages: "Children by prior arrangement, with a guardian", area: "Tokyo (Nerima)",
    img: "/images/nerima-herbal-bath.webp", alt: "The private bath and tea space of the home spa",
    thumb: "/images/nerima-herbal-bath-thumb.webp",
    gallery: [],
    galleryNote: "The operator's photo of the bath and tea space. More photos of the workshop are to come from the operator.",
    partySize: { min: 1, max: 3, default: 2 },
    pricing: { tiers: [{ party: 1, total: 24000 }, { party: 2, total: 42000 }, { party: 3, total: 60000 }] },
    availability: { daily: false, startTimes: ["11:00", "16:30"], defaultTime: "11:00", cutoffDays: 2, cutoffTime: "18:00", closedWeekdays: [2], maxAdvanceMonths: 3 },
    timeLabel: "Preferred start time",
    availabilityNote: "Sessions start at 11:00 or 16:30; normally closed on Tuesdays. One group a day, so each date is checked with the spa. Requests close two days before the date; dates up to three months ahead.",
    scheduleNote: "The order is the spa's; the staff set the pace. Please be at the building entrance 5 to 10 minutes before your start time.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese host · translated materials and translation tools",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price. A confirmed date cannot be changed: cancel and send a new request. Arriving late shortens your session without a refund; more than about 15 minutes late may count as a cancellation. If the spa has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Sachet and three bath packs · Private hot-spring bath and herbal sauna · Yukata, towels, tea",
    highlights: [
      { icon: "brush", title: "Blend something of your own", body: "A fragrant sachet and three packs of herbal bath salts, mixed by hand with the staff's guidance; two packs go home with you." },
      { icon: "group", title: "One group a day", body: "The spa takes a single party per day, so the bath, the sauna and the rest room are yours for the whole visit." },
      { icon: "spark", title: "Time to do nothing", body: "After the bath there is time for tea, a nap or a meal you brought, before you change and check out." },
    ],
    included: [
      "Materials for the sachet and three herbal bath packs",
      "Herbs for the low-temperature herbal sauna",
      "Staff guidance with translated explanations",
      "Private use of the hot-spring bath and the room",
      "Rental yukata, towels and sheets; soap, shampoo, cosmetics and amenities",
      "Herbal tea and hot-spring drinking water",
      "Packaging to take your bath blends home",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the spa (the address comes with your confirmation)",
      "An interpreter guide (by arrangement, quoted separately)",
      "Meals and drinks beyond the tea and water (you may bring your own food)",
      "Extensions (¥2,000 per hour) and extra treatments (from ¥8,000 per hour), purchases, and a handling fee from ¥10,000 if the facilities are damaged or soiled",
    ],
    schedule: [
      { time: "0:00", title: "Welcome and the room", body: "How the rooms, the bath and the sauna work." },
      { time: "0:15", title: "Your sachet", body: "Japanese cypress and aromatic herbs, mixed and tied by hand." },
      { time: "0:40", title: "Three herbal bath packs", body: "Blend the herbs for your bath; one pack is steeped in two litres of hot water for today, two are packed to take home." },
      { time: "1:15", title: "The bath", body: "Set the water, wash, and soak for about thirty minutes in the private hot-spring bath, with herbal tea or spring water to hand." },
      { time: "2:00", title: "Yukata and rest", body: "Dry off, change into a yukata, and take the time as you like: the herbal sauna, tea, a nap or your own meal." },
      { time: "3:25", title: "Change and check out", body: "Start changing five minutes before the end, then call the staff." },
      { time: "3:30", title: "End of the session" },
    ],
    venue: {
      known: ["A private home spa in Nerima, Tokyo — the exact address comes with your confirmation", "Your group alone: no other guests share the space, one group a day", "Normally closed on Tuesdays", "Meet at the building entrance 5 to 10 minutes before your start time", "Following guidance from the public health centre, safety cameras are installed in some parts of the facility. There are no cameras in the bathroom, changing area or toilet. Live footage is checked only when needed for safety; no footage is recorded or stored."],
      afterBooking: ["The spa's name, address and directions", "Arrival instructions and a phone number for the day"],
      img: "/images/nerima-herbal-bath.webp", alt: "The private bath",
    },
    notesLabel: "Allergies to herbs or fragrances, children's ages, health concerns and anything else (optional)",
    notesHint: "e.g. one of us is pregnant; a child of eight joins; we would like an interpreter",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date, 11:00 or 16:30, and how many of you there are, with children's ages and any allergies." },
      { title: "We reply within 24 hours", body: "The spa takes one group a day, so we check your date first, then confirm the price for your group and the booking conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "Is this a private experience?", a: "Yes. The spa takes one group a day, of one to three guests; larger groups can be asked about." },
      { q: "How much is it?", a: "Group totals, tax included: ¥24,000 for one guest, ¥42,000 for two guests, or ¥60,000 for three guests. Includes the sachet, the three bath packs, the private bath, the herbal sauna, yukata, towels and tea. Children are quoted individually: tell us their ages when you request." },
      { q: "Is English spoken?", a: "The staff speak Japanese and use translated written materials and translation tools. An interpreter guide can be arranged for an extra charge; ask when you request." },
      { q: "Can children join?", a: "Yes, with a guardian, by prior arrangement. Tell us their ages and how many; the spa confirms participation and the price. Mixed bathing in the private bath is for children up to six." },
      { q: "Can we take the bath blends home?", a: "Yes: two of the three packs you make go home with you, packed on the day. Postal delivery is not offered." },
      { q: "Can we bring food?", a: "Yes. Herbal tea and hot-spring drinking water are provided; you may bring your own meal for the rest time." },
      { q: "Are there cameras in the private areas?", a: "No. There are no cameras in the bathroom, changing area or toilet, and guests are not filmed while bathing or changing. Following guidance from the public health centre, safety cameras are installed in some other parts of the facility. Live footage is checked only when needed for safety; no footage is recorded or stored." },
      { q: "Who should check with us first?", a: "Anyone pregnant, with a chronic condition, a heart condition or high blood pressure, or who is unwell: the spa asks for a doctor's clearance. This is a relaxation experience, not a medical treatment." },
      { q: "What is the cancellation policy?", a: "Free until 7 days before the date; from 6 days before, including no-shows, the full price. A confirmed date cannot be changed. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the date confirmation, the price for your group and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Make a Japanese cypress and aromatic sachet", "Blend three packs of herbal bath salts and steep one for your bath", "Soak in a private hot-spring bath, then try the low-temperature herbal sauna", "Rest in a yukata with tea, and take your blends home"],
    master: { title: "Your hosts", bio: "The spa's staff guide the workshop and explain the bath and the sauna, in Japanese with translated materials and translation tools. A dedicated interpreter is not included.", quote: "" },
    itinerary: ["0:00 — Welcome and the room", "0:15 — Your sachet", "0:40 — Three herbal bath packs", "1:15 — The bath", "2:00 — Yukata and rest", "3:25 — Change and check out", "3:30 — End of the session"],
    goodToKnow: ["About 3.5 hours; sessions at 11:00 or 16:30, normally closed Tuesdays; one group a day.", "One to three guests; children with a guardian by prior arrangement, quoted individually.", "Tell us about herb or fragrance allergies, pregnancy or health conditions when you request.", "Japanese-speaking staff with translated materials. Bring a meal if you like; tea and water are provided."],
    story: { heading: "Make, bathe, rest", body: "A slower afternoon in Tokyo: aromatic ingredients in your hands, hot-spring water, a sauna scented with the herbs you chose, and nobody else in the building." },
  },

  {
    // Kyoto aesthetic clinic in a ryokan-style building (introduced 2026-11,
    // via the inbound beauty-medicine group). Every item on its menu is a
    // medical treatment under free (self-pay) practice, so this page is written
    // to the medical advertising guideline: treatment names, indicative fees,
    // risks and the self-pay notes only; no testimonials, no results, no
    // before/after, no superlatives. Guests pay the clinic on the day; we only
    // relay the request and the consultation. The clinic's name may appear
    // (agreed 2026-11); its address, phone, operating company and the doctor's
    // name stay off the page (the doctor profile below is a placeholder until
    // the clinic supplies its own). Photos are the clinic's own, from its site.
    // No amount is shown in the booking display (`consultationOnly`); the FAQ
    // keeps the indicative fees the guideline asks for. Released 2026-11-13;
    // the doctor profile stays off until the clinic supplies its own.
    slug: "kyoto-ryokan-beauty-clinic", city: "kyoto", category: "wellness", bookingType: "request", status: "live", consultationOnly: true,
    title: "A Beauty Clinic Day at Jakuchu-an Clinic, Kyoto",
    tagline: "Jakuchu-an Clinic is a doctor-led aesthetic clinic in southern Kyoto that receives four parties a day in a quiet ryokan-style house with a pine courtyard. Single-visit treatments chosen with the doctor at your consultation: NMN and glutathione drips, Filorga skin-quality injections, pico-laser toning, botulinum and hyaluronic-acid injections. Self-pay treatment; the fee is confirmed after the consultation and paid at the clinic.",
    overview: [
      "Named after the Edo painter Itō Jakuchū, whose works hang in its rooms, the clinic occupies a traditional-style house in Fushimi, south of central Kyoto, with a courtyard planted with pines and a corridor that leads you from the entrance to a private treatment room. Four parties a day, so you are never kept waiting with others. A doctor sees you first: skin, concerns, medical history, and what can sensibly be done in one visit before you travel on.",
      "Treatments are medical, under Japanese free (self-pay) practice, and chosen with the doctor on the day. Typical single-visit choices are an NMN or glutathione drip, Filorga skin-quality injections (NCTF 135HA), pico-laser toning, botulinum injections and hyaluronic-acid fillers. Regenerative treatments are offered by the clinic under plans notified to the Ministry of Health, Labour and Welfare; they usually need more than one visit and are discussed at consultation, not booked from this page. Staff explain in English and Chinese, and consent forms are provided in your language.",
    ],
    duration: "About 1.5 to 2.5 hours", price: "¥33,000", priceUnit: "person", group: "Private rooms · 1–2 guests per booking", ages: "Ages 18+", area: "Kyoto (Fushimi)",
    img: "/images/clinic-entrance.webp", alt: "The entrance of Jakuchu-an Clinic: a wooden sign beside a pine and the stepping-stone path to the house",
    gallery: [
      { img: "/images/clinic-courtyard.webp", alt: "The clinic's courtyard: stepping stones through white gravel between pines and camellias" },
      { img: "/images/clinic-stones.webp", alt: "Stepping stones and a stone lantern in the clinic's courtyard" },
      { img: "/images/clinic-screens.webp", alt: "Reproductions of Itō Jakuchū's bird-and-flower paintings in the clinic's corridor" },
      { img: "/images/clinic-lounge.webp", alt: "The waiting lounge: a sofa by paper screens, with a view of the courtyard" },
      { img: "/images/clinic-corridor.webp", alt: "The corridor from the entrance to the treatment rooms" },
      { img: "/images/clinic-gate.webp", alt: "The clinic's gate and tiled roof from the street" },
    ],
    galleryNote: "Photos by Jakuchu-an Clinic.",
    partySize: { min: 1, max: 2, default: 1 },
    availability: { daily: false, startTimes: ["10:00", "11:30", "14:00", "16:00"], defaultTime: "11:30", cutoffDays: 1, cutoffTime: "18:00", closedWeekdays: [0, 3] },
    timeLabel: "Preferred consultation time",
    availabilityNote: "Consultations from 10:00 to 16:00; the clinic is closed on Sundays and Wednesdays and takes four parties a day, so each date is checked with the clinic. Requests close at 18:00 Japan time the day before.",
    scheduleNote: "A sample visit. The doctor decides the order and what is suitable for you; some treatments need a second visit, which the clinic will say at consultation.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English and Chinese spoken · consent forms in your language",
    skipSiteFaq: true,
    cta: {
      label: "Request a consultation",
      note: "No payment now. You pay the clinic on the day, after the consultation, with a 5% coupon from your confirmation.",
      heading: "Request a consultation",
      lead: "Tell us your date, how many of you there are and what you have in mind. The clinic confirms the appointment; nothing is paid until you have seen the doctor.",
    },
    feeTable: {
      heading: "Main single-visit treatments and fees",
      lead: "The clinic's published fees, tax included, for the treatments that finish in one visit, and what they come to with the KAMEHAME JAPAN coupon. The doctor decides with you which, if any, suit you; you pay the clinic after the consultation.",
      items: [
        { name: "Filorga skin-quality injection", detail: "NCTF 135HA, one session", yen: 35200 },
        { name: "NMN drip, 100 mg", detail: "about 60 minutes", yen: 44000 },
        { name: "NMN drip, 300 mg", yen: 88000 },
        { name: "Pico-laser toning", detail: "full face, one session", yen: 46200 },
        { name: "Pico double", detail: "toning + fractional, one session", yen: 68200 },
        { name: "Pico spot", detail: "one spot up to 10 mm", yen: 15400, upTo: 22000 },
        { name: "Botulinum injection", detail: "forehead, glabella, crow's feet, chin, philtrum or mouth corners, per area", yen: 33000 },
        { name: "Botulinum injection, jaw (masseter)", yen: 88000 },
        { name: "Micro-botulinum lift", detail: "full face", yen: 110000, upTo: 132000 },
        { name: "Hyaluronic-acid filler", detail: "lips, 1 syringe", yen: 55000 },
        { name: "Hyaluronic-acid filler", detail: "nose or chin, 1 syringe", yen: 88000 },
      ],
      note: "Fees as published by the clinic in November 2026; the clinic may revise them. Two or more botulinum areas in one visit are discounted by the clinic separately. Regenerative treatments (PRP, VFD, stem-cell therapy) need more than one visit and are discussed at consultation only. All treatments are medical procedures with risks and possible side effects, explained by the doctor before you decide.",
    },
    notesLabel: "What you would like to discuss, allergies, medication, pregnancy or health conditions (optional)",
    notesHint: "e.g. a drip and skin toning before our flight; one of us takes blood thinners",
    replyNote: "We confirm the appointment with the clinic, usually within one business day",
    perk: {
      badge: "5% OFF", percent: 5,
      short: "5% off the treatment fee when you book through KAMEHAME JAPAN",
      body: "Your confirmation comes with a coupon worth 5% of the treatment fee. Show it at the clinic when you pay; it applies to the treatment decided at your consultation.",
    },
    cancellation: "The appointment itself is free to cancel or change up to the day before, Japan time. Treatments are decided and paid at the clinic, so there is nothing to refund if you decide against a treatment after the consultation. A missed appointment without notice may mean the clinic declines a new booking.",
    cancellationTiers: [{ until: 1, rate: 0 }, { until: 0, rate: 0 }],
    includedShort: "Doctor's consultation · Private treatment room · English and Chinese explanations and consent forms",
    highlights: [
      { icon: "spark", title: "A doctor first, then the treatment", body: "Every visit starts with a consultation: your skin, your history, your plans, and what is reasonable in a single visit." },
      { icon: "group", title: "Four parties a day", body: "The house takes four bookings a day, each in a private room, so the visit is unhurried." },
      { icon: "brush", title: "Treatments that finish in one visit", body: "Drips, Filorga skin-quality injections, pico-laser toning and botulinum or hyaluronic-acid injections can be done in one appointment; the doctor says which suit you and what downtime to expect." },
    ],
    included: [
      "The doctor's consultation and skin check",
      "A private treatment room for your appointment",
      "Explanations in English or Chinese, and consent forms in your language",
      "Aftercare instructions to take with you",
    ],
    notIncluded: [
      "The treatments themselves: chosen with the doctor and paid at the clinic (self-pay practice; indicative fees below)",
      "Transport to the clinic (the address comes with your confirmation; about 20 minutes by train from Kyoto Station)",
      "Prescribed skincare or medication to take home",
      "A second visit, where a treatment needs one",
    ],
    schedule: [
      { time: "0:00", title: "Arrival and consultation", body: "Through the courtyard to the consultation room. The doctor reviews your skin and history and explains the options, their fees and their risks." },
      { time: "0:30", title: "Your treatment", body: "Carried out by the doctor or under the doctor's direction in a private room: a drip takes about 30 to 60 minutes; injections or laser toning about 20 to 45 minutes each." },
      { time: "1:30", title: "Aftercare and payment", body: "Aftercare explained in your language; payment at the clinic by card or cash." },
      { time: "2:00", title: "End of the visit" },
    ],
    venue: {
      known: ["Jakuchu-an Clinic: a ryokan-style house with a pine courtyard in Fushimi, southern Kyoto — the exact address comes with your confirmation", "Four parties a day, each in a private room", "Closed on Sundays and Wednesdays", "All treatments are medical procedures carried out under free (self-pay) practice in Japan"],
      afterBooking: ["The clinic's address and directions", "The appointment time and a phone number for the day", "A 5% coupon for the treatment fee, to show at the clinic", "A short medical questionnaire to fill in before you come"],
      img: "/images/clinic-courtyard.webp", alt: "The courtyard of Jakuchu-an Clinic",
    },
    flow: [
      { title: "Send a consultation request", body: "Pick a date and time, say how many of you there are, and what you have in mind. It costs nothing." },
      { title: "The clinic confirms the appointment", body: "We check the date with the clinic and send you the confirmation, the address, your 5% coupon and a short questionnaire, usually within one business day." },
      { title: "Consultation, then treatment, then pay", body: "The doctor confirms what suits you and the exact fee before anything is done. You pay the clinic on the day, showing the coupon. Nothing is charged through KAMEHAME JAPAN." },
    ],
    faq: [
      { q: "What does it cost?", a: "The consultation is included in the appointment. Treatments are self-pay (not covered by insurance) and priced by the clinic; the main single-visit fees are listed above (Filorga injection ¥35,200, NMN drip from ¥44,000, pico-laser toning ¥46,200, botulinum from ¥33,000 per area, hyaluronic acid from ¥55,000, tax included), and the coupon takes 5% off them. The doctor confirms the exact fee at consultation and you pay at the clinic." },
      { q: "How does the 5% coupon work?", a: "Guests who book through KAMEHAME JAPAN receive a coupon with their confirmation worth 5% of the treatment fee. Show it at the clinic when you pay. It applies to the treatment decided at your consultation; the consultation itself is included in the appointment." },
      { q: "Are the treatments medical?", a: "Yes. Everything on the clinic's menu is a medical procedure performed by or under a doctor, under Japanese free (self-pay) practice. Each carries risks and possible side effects, such as redness, swelling, bruising, pain or, rarely, an allergic reaction; the doctor explains them for the treatment you choose, and some drips and injectables use products not approved for that use in Japan or your home country." },
      { q: "Can I have a stem-cell or regenerative treatment?", a: "The clinic offers regenerative treatments under plans notified to the Ministry of Health, Labour and Welfare. They are discussed at consultation, usually need more than one visit and are not booked from this page." },
      { q: "Is English spoken?", a: "Yes. The clinic's staff explain in English and Chinese, and consent forms and aftercare instructions are provided in your language. An interpreter guide is not needed." },
      { q: "Is there downtime?", a: "It depends on the treatment. Drips have none; injections and laser toning can leave redness, small marks or slight swelling for a day or two. Tell the clinic about flights, sun exposure and events planned for the days after, and the doctor will advise." },
      { q: "Who cannot be treated?", a: "Guests under 18, and anyone who is pregnant or breastfeeding or has certain conditions or medication, may not be eligible for some or all treatments; please mention these when you request so the clinic can say in advance." },
      { q: "What if I decide against treatment after the consultation?", a: "That is fine. You pay only for what is done; there is no charge for deciding not to proceed." },
      { q: "What is the cancellation policy?", a: "The appointment is free to cancel or change until the day before, Japan time. Please tell us as early as you can: the clinic takes four parties a day." },
    ],
    whatYoullDo: ["A consultation with the clinic's doctor", "A single-visit treatment chosen with the doctor, in a private room", "Aftercare explained in your language"],
    itinerary: ["0:00 — Arrival and consultation", "0:30 — Your treatment", "1:30 — Aftercare and payment", "2:00 — End of the visit"],
    goodToKnow: ["Consultations from 10:00 to 16:00; closed Sundays and Wednesdays; four parties a day.", "Ages 18+. Tell us about pregnancy, medication, allergies and health conditions when you request.", "Treatments are medical and self-pay; fees are confirmed by the doctor and paid at the clinic. Nothing is charged through KAMEHAME JAPAN.", "Plan the visit with your onward travel in mind: some treatments have a day or two of redness."],
    story: { heading: "A quiet house, a doctor, one visit", body: "Kyoto's beauty clinics are usually on upper floors of city buildings. This one is a house with a courtyard, four parties a day, and a doctor who takes the time to say what is worth doing in a single visit." },
  },

  {
    // Tokyo calligraphy teacher; the partner's own brand is deliberately not
    // shown (guests would find it and book around us). Built from the condition
    // sheet, 2026-09; live since 2026-09-24; repriced to ¥21,500 on 2026-11-14. Dates come from the
    // teacher's lesson calendar and are replaced every three months: ◎ slots have
    // the studio booked; ▲ slots need the studio booked when a request comes in.
    // The calendar has two tables (■ teacher/space, ★ summary); a slot is open
    // when either marks it ◎ or ▲ (teacher, 2026-09-30).
    slug: "kanji-name-calligraphy", city: "tokyo", category: "calligraphy", bookingType: "request", status: "live",
    title: "Your Name in Kanji: Brush Calligraphy Class in Tokyo",
    tagline: "Create a one-of-a-kind kanji artwork inspired by your own name, in a private class in Tokyo. Before the day we ask about your name and its meaning, and the teacher prepares three kanji for you; you choose the one that feels most like you and turn it into art with brush and ink.",
    overview: ["This is not a calligraphy class about writing perfectly or following strict rules. What matters is what your kanji means to you, and expressing it in your own way.", "You start by exploring how the brush moves — lines, dry-brush texture, the moods of ink. Then you choose a style, Cute, Bold or Elegant, and develop your character with one-to-one guidance from the teacher. No experience with brushes or kanji is needed.", "A red seal completes the piece, and it goes home with you: a kanji chosen for you and shaped by your own hands — a piece of art from your time in Tokyo, not just a souvenir."],
    overviewFigure: { img: "/images/kanji-styles.jpg", alt: "Style examples: six kanji brushed in the Cute, Bold and Elegant styles", caption: "The three styles to choose from — Cute, Bold and Elegant (examples)." },
    duration: "About 2 hours", price: "¥21,500", priceUnit: "person", group: "Private · 2–4 guests", ages: "Ages 10+", area: "Tokyo (Shinjuku)",
    img: "/images/kanji-hero-results.jpg", alt: "Two guests smiling with the kanji they brushed in a Tokyo calligraphy class",
    gallery: [
      { img: "/images/kanji-teacher-demo.jpg", alt: "The teacher demonstrates a stroke while a guest practises beside her" },
      { img: "/images/kanji-guests-works.jpg", alt: "Two guests holding their finished kanji, 灯 (light) and 夢 (dream)" },
      { img: "/images/kanji-finished-stand.jpg", alt: "A finished 夢 (dream) on its wooden stand, ready to take home" },
      { img: "/images/kanji-works-table.jpg", alt: "Finished pieces laid out to dry, each with a red seal" },
      { img: "/images/kanji-brush-focus.jpg", alt: "A guest concentrating on his final piece" },
      { img: "/images/kanji-teacher-yume.jpg", alt: "The teacher holding 夢 (dream), brushed in a playful style" },
      { img: "/images/kanji-writing-together.jpg", alt: "Two guests practising at a shared table" },
      { img: "/images/kanji-teacher-guides.jpg", alt: "The teacher guiding a guest's practice sheet" },
      { img: "/images/kanji-teacher-shows.jpg", alt: "The teacher showing a finished character" },
      { img: "/images/kanji-brush-closeup.jpg", alt: "Close-up of a brush on practice paper" },
      { img: "/images/kanji-teacher-check.jpg", alt: "The teacher checking a guest's practice sheets" },
      { img: "/images/kanji-table-setup.jpg", alt: "Brush, ink and inkstone beside a finished 舞 (dance)" },
      { img: "/images/kanji-teacher-seal.jpg", alt: "The teacher with a finished piece and the box of red seals" },
      { img: "/images/kanji-studio.jpg", alt: "The bright studio with a long shared table" },
    ],
    partySize: { min: 2, max: 4 },
    pricing: { minCharge: 2 },
    // 2026-10-07: every day is open to requests (the owner wants to see
    // whether bookings come in); the teacher's calendar is checked per request.
    // Dated availability can come back by restoring `dates` here.
    availability: { daily: true, startTimes: ["10:30", "13:30", "15:30"], cutoffDays: 2, cutoffTime: "18:00" },
    taxIncluded: true,
    interpreter: false,
    langTag: "Taught in English",
    skipSiteFaq: true,
    includedShort: "Teacher-led class · All tools · Your finished piece + stand",
    cancellation: "Days are counted to the date of the class, Japan time. Date changes follow the same scale, if another date has room. The studio is booked by the hour, so arriving late shortens practice rather than extending the class. If the teacher has to cancel, you hear by 17:00 the day before and receive a full refund.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    highlights: [
      { icon: "chat", title: "Three kanji prepared for you", body: "Before the class we ask about your name and its meaning. The teacher prepares three characters for you; on the day you choose the one that feels most like you." },
      { icon: "brush", title: "Art, not a handwriting test", body: "Choose a style — Cute, Bold or Elegant — and make the character your own. No experience with brushes or kanji needed." },
      { icon: "photo", title: "A piece you take home", body: "Your final work on a shikishi board, sealed with a red stamp and set on a wooden stand — made and handed over the same day." },
      { icon: "group", title: "Just your group", body: "Classes are not shared with other guests: two to four people, one teacher, one long table." },
    ],
    included: [
      "A two-hour class led by the teacher in simple English",
      "All tools for the class: brush, ink, inkstone, felt mat and practice paper — and an apron",
      "Your finished piece on a shikishi board, with a wooden display stand to take home",
      "The red seal on your work, and time for photos at the end",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the studio (meet on site)",
      "The teacher's postcards and prints, on sale at the studio if you would like one",
    ],
    teacher: {
      img: "/images/kanji-teacher-portrait.jpg", alt: "Your teacher, holding a character she brushed",
      credentials: ["7 years of experience teaching Japanese brush lettering art", "Over 25 years of experience in pastel art, watercolor painting, and various other forms of art and craft"],
      comment: "Brushes, ink, and kanji each have a unique beauty and depth that are deeply rooted in Japanese culture. Through this experience, I hope you will enjoy discovering Japanese culture while freely expressing yourself by putting your name, feelings, or personal meaning into a single kanji character. Even if it is your first time, I will guide you carefully and provide personalized support so that everyone can enjoy the experience with confidence.",
    },
    schedule: [
      { time: "10:30", title: "Welcome", body: "What the class involves, and an introduction to the brush, ink and paper." },
      { time: "10:50", title: "Brush practice and choosing your kanji", body: "Get to know the brush — lines, dry-brush texture, the moods of ink — and learn what each of your three kanji means; choose the one that feels like you.", img: "/images/kanji-brush-closeup.jpg" },
      { time: "11:10", title: "Your style: Cute, Bold or Elegant", body: "Choose the direction you like and practise it, with one-to-one guidance from the teacher.", img: "/images/kanji-teacher-demo.jpg" },
      { time: "11:40", title: "Your final piece", body: "A full-size practice run, then the final version on a shikishi board.", img: "/images/kanji-brush-focus.jpg" },
      { time: "12:00", title: "Seal, sharing and photos", body: "The red seal goes on; show each other your work and take photos.", img: "/images/kanji-guests-works.jpg" },
      { time: "12:15", title: "Time to spare", body: "Extra practice, or a chat with the teacher before you go.", img: "/images/kanji-teacher-yume.jpg" },
      { time: "12:30", title: "End of the class" },
    ],
    venue: {
      known: ["A rental studio in Shinjuku, Tokyo — the exact address comes with your confirmation", "Tables and chairs; a bright room with a long shared table", "Meet the teacher at the studio 5 minutes before the start", "Ink stains: wear clothes you don't mind marking — aprons are provided"],
      afterBooking: ["The studio's name and address", "Directions from the nearest station", "The teacher's contact for the day"],
      img: "/images/kanji-studio.jpg", alt: "The studio with its long shared table",
    },
    notesLabel: "Everyone's name and what it means, if you know — plus anything the teacher should know (optional)",
    notesHint: "e.g. Emma — \"whole, universal\"; Liam — \"strong-willed protector\". One of us is left-handed…",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date and a start time. Add each guest's name and its meaning if you know it." },
      { title: "We reply within 24 hours", body: "With whether the class is free on that date, the price and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. We then ask for what the teacher needs: every guest's name and its meaning, nationality, and a phone number for the day." },
    ],
    faq: [
      { q: "Do I need any experience?", a: "No. The class starts with the basic strokes, and the teacher adjusts the pace to your group." },
      { q: "My handwriting isn't neat. Does that matter?", a: "Not at all. The class isn't about writing perfectly: it's about what the kanji means to you and expressing it your way. You choose a style — Cute, Bold or Elegant — and the teacher guides you step by step." },
      { q: "How do you choose kanji for a name that isn't Japanese?", a: "By meaning. Before the class we ask what your name means and where it comes from, as far as you know. The teacher prepares three characters that carry that meaning or image, and explains each one on the day. If you would rather not use your name, tell us a word instead — light, dream, courage." },
      { q: "What do I take home?", a: "Your final piece on a shikishi board, sealed with a red stamp, and a wooden stand to display it." },
      { q: "Which language is the class taught in?", a: "English — the teacher runs the class herself in simple English." },
      { q: "Can children join?", a: "From age 10, because the class uses real ink. Children pay the adult price." },
      { q: "I'm travelling alone. Can I join?", a: "Bookings require at least two participants. The private class welcomes groups of two to four guests." },
      { q: "What should I wear?", a: "Clothes you don't mind getting ink on. Aprons are provided." },
      { q: "Can we book at short notice?", a: "Requests close at 6:00 pm JST two days before. The teacher and the studio are booked when your request comes in, so we confirm once both are free for your date — for a class in the next few days, only if they still are." },
      { q: "How does booking work?", a: "Choose a date and send a request; we reply within 24 hours with the price and conditions. Sending the request costs nothing. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
      { q: "What if we are late?", a: "The studio is booked by the hour, so the class ends on time and practice is shorter. Tell us as soon as you know you are running late." },
      { q: "Is transport included?", a: "No. You meet the teacher at the studio in Shinjuku; the address and directions come with your confirmation." },
    ],
    whatYoullDo: ["Learn the basic brush strokes", "Choose kanji that carry your name's meaning", "Brush your final piece on a shikishi board", "Take it home, sealed and on its stand"],
    master: { title: "Your teacher", bio: "Your teacher teaches fude-moji — expressive brush lettering — in Tokyo and runs every class herself.", quote: "" },
    itinerary: ["10:30 — Welcome", "10:50 — Brush practice and choosing your kanji", "11:10 — Your style: Cute, Bold or Elegant", "11:40 — Your final piece", "12:00 — Seal, sharing and photos", "12:15 — Time to spare"],
    goodToKnow: ["Ages 10 and over; children pay the adult price.", "Wear clothes you don't mind marking; aprons are provided.", "Taught in simple English."],
    story: { heading: "Why a name in kanji", body: "Kanji carry meaning, not just sound. Choosing characters for a name is how many Japanese parents name their children — and it turns a souvenir into something that is actually about you." },
  },
  {
    // Ramen-making class near Shibuya, from the partner's OTA listing
    // (2026-10-10). Sale price ¥26,500 per person set by the owner (2026-10-16, was ¥25,000); the
    // partner's name, address, cost, session times, party limits and
    // cancellation terms are still to be confirmed, so the page stays in
    // "preview" until they are. Photos are the partner's own, via its listing.
    slug: "shibuya-ramen-class", city: "tokyo", category: "ramen", bookingType: "request", status: "live",
    title: "Ramen Making Class near Shibuya, Tokyo",
    tagline: "Knead, roll and cut fresh noodles, prepare chicken chashu, then finish three small bowls — tonkotsu, shoyu and miso — and taste them side by side. A 90-minute hands-on class in a small ramen kitchen a few minutes from Shibuya.",
    overview: [
      "Ramen is Japan's everyday comfort food, and this is the quickest way to understand it: make it. In a small teaching kitchen near Shibuya you turn flour and water into noodles by hand, pass the dough through a noodle machine, and finish three small bowls so you can compare the three great broths in one sitting.",
      "The class is run in English and takes about 90 minutes. Everything is provided — ingredients, aprons, tools — and you eat what you make at the end. Vegetarian and vegan options are offered as separate plans rather than included in the standard price; let us know your preference so we can confirm the available plan and its price before payment. A halal-friendly broth may also be arranged with advance notice, with any supplement quoted separately.",
    ],
    duration: "90 minutes", price: "¥26,500", priceUnit: "person", group: "Small class · 1–16 guests", ages: "Ages 6+ (younger children may watch with a parent)", area: "Tokyo (a few minutes from Shibuya)",
    img: "/images/ramen-noodle-machine.jpg", alt: "Two guests feeding a sheet of dough through a hand-cranked noodle machine, fresh noodles falling into the tray",
    gallery: [
      { img: "/images/ramen-dough.jpg", alt: "Gloved hands bringing flour and water together into a dough in a steel bowl" },
      { img: "/images/ramen-fresh-noodles.jpg", alt: "Two guests holding handfuls of the noodles they have just cut" },
      { img: "/images/ramen-boiling.jpg", alt: "A guest lifting freshly boiled noodles from the basket, bowls lined up behind" },
    ],
    galleryNote: "Photos from the partner's kitchen.",
    // Partner sheet 2026-10: every day at 11:00 / 13:30 / 16:00 / 18:30, up to 16 per session, booking by the day before.
    partySize: { min: 1, max: 16 },
    availability: { daily: true, startTimes: ["11:00", "13:30", "16:00", "18:30"], cutoffDays: 1, cutoffTime: "18:00" },
    scheduleNote: "Timings counted from the start of your session; the class runs about 90 minutes.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Taught in English",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the class, Japan time; free cancellation ends 30 days before. The date can be changed once, free of charge, up to 14 days before if another session has room; from 14 days before, a smaller group is charged in full. Private sessions and groups of 20 or more: free cancellation ends 45 days before, half the price from 44 to 29 days before, the full price from 28 days before. If the kitchen has to cancel, you hear by the day before and receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 30, rate: 0 }, { until: 14, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "90-minute class · All ingredients and tools · The ramen you make",
    highlights: [
      { icon: "brush", title: "Noodles from scratch", body: "Flour, water and your own hands: knead the dough, roll it through the noodle machine and cut your noodles." },
      { icon: "meal", title: "Three bowls, three styles", body: "Tonkotsu, shoyu and miso in small bowls, finished with chicken chashu and toppings, so you can taste the differences side by side." },
      { icon: "chat", title: "Taught in English", body: "A small kitchen, an instructor who explains each step in English, and no experience needed." },
      { icon: "group", title: "Vegetarian, vegan and halal-friendly on request", body: "Tell us your dietary needs before booking. Vegetarian and vegan options have separate plan prices, confirmed before payment; a halal-friendly broth may be arranged in advance with a separately quoted supplement." },
    ],
    included: [
      "A 90-minute hands-on class in English",
      "All ingredients, tools and an apron",
      "The ramen you make, and a drink with it",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the kitchen (meet on site)",
      "Additional food and drinks ordered on the day",
      "A halal-friendly broth: a supplement, confirmed with your quote",
    ],
    schedule: [
      { time: "0:00", title: "Welcome and aprons on", body: "Meet your instructor, wash up and hear how the class runs." },
      { time: "0:10", title: "The dough", body: "Bring flour and water together and knead until the dough comes right." },
      { time: "0:30", title: "Roll and cut", body: "Pass the dough through the noodle machine, then cut your noodles.", img: "/images/ramen-noodle-machine.jpg" },
      { time: "0:50", title: "Chashu and toppings", body: "Prepare chicken chashu and the toppings while the broths come up to heat." },
      { time: "1:05", title: "Three bowls", body: "Boil your noodles and assemble tonkotsu, shoyu and miso bowls." },
      { time: "1:15", title: "Eat", body: "Taste the three styles side by side and compare notes with your instructor." },
      { time: "1:30", title: "End of the class" },
    ],
    venue: {
      known: ["A small ramen teaching kitchen in Tokyo, a few minutes from Shibuya — the exact address comes with your confirmation", "Wheelchair and stroller accessible; infants need their own seat", "Arrive 15 minutes before the start: the kitchen can wait at most 5 to 10 minutes after the start, so later arrivals cannot join the session", "Flour in the air and shared equipment: not recommended for anyone with coeliac disease or a severe wheat or gluten allergy", "Allergens handled in the kitchen: wheat, egg, milk, soy, pork, chicken, beef and gelatin — tell us about allergies when you request"],
      afterBooking: ["The kitchen's name, address and entrance instructions", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/ramen-fresh-noodles.jpg", alt: "Two guests holding their freshly cut noodles in the teaching kitchen",
    },
    notesLabel: "Dietary needs and requests (optional)",
    notesHint: "e.g. one of us is vegetarian; a halal-friendly bowl for two; allergies we should know about",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date and a start time — 11:00, 13:30, 16:00 or 18:30 — and tell us how many of you there are. Say if anyone needs a vegetarian, vegan or halal-friendly bowl." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The kitchen's address and entrance instructions come with your confirmation." },
    ],
    faq: [
      { q: "Do I need any cooking experience?", a: "No. The instructor shows every step, and the dough is forgiving. If you can knead, you can make noodles." },
      { q: "What do we actually make?", a: "Fresh noodles from scratch, chicken chashu, and three small bowls — tonkotsu, shoyu and miso — finished with toppings, so you can taste the three styles side by side. Vegetarian, vegan and halal-friendly bowls differ in content." },
      { q: "Is there a vegetarian, vegan or halal option?", a: "Yes, but vegetarian and vegan options are separate plans, not included in the standard class price. We confirm their availability and price before payment. A halal-friendly broth may be possible with advance notice and a separately quoted supplement; tell us when requesting your date. This experience is not halal-certified. Pork- and alcohol-free arrangements may be available on request; confirm suitability with the operator before payment." },
      { q: "Which language is the class in?", a: "English. The instructor runs the class in English and Japanese." },
      { q: "Can children join?", a: "From about age 6. Younger children cannot take part but may watch alongside a parent; the kitchen is stroller accessible. Children pay the adult price." },
      { q: "I'm travelling alone. Can I join?", a: "Yes, from one guest." },
      { q: "Can groups book?", a: "Up to 16 guests share a session. Larger groups and private sessions are quoted individually." },
      { q: "Can we book at short notice?", a: "Yes, until 6:00 pm JST the day before, if the session still has room. Sessions run every day at 11:00, 13:30, 16:00 and 18:30." },
      { q: "What is the cancellation policy?", a: "Free cancellation ends 30 days before the class; from 29 to 14 days before, half the price; from 13 days before, the full price. The date can be changed once, free, up to 14 days before if another session has room. Private sessions and groups of 20 or more: free cancellation ends 45 days before; from 44 to 29 days before, half the price; from 28 days before, the full price, with one free date change up to 29 days before." },
      { q: "I have a wheat or gluten allergy.", a: "The class is not recommended for anyone with coeliac disease or a severe wheat or gluten allergy: there is flour in the air and the equipment is shared." },
      { q: "What if we are late?", a: "Please arrive 15 minutes before the start. To keep every session on time, the kitchen can wait at most 5 to 10 minutes after the start, after which you cannot join; we will try to move you to another session, which may carry a rescheduling fee." },
      { q: "Is transport included?", a: "No. You meet at the kitchen, a few minutes from Shibuya; the address and directions come with your confirmation." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the session time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Knead, roll and cut fresh noodles", "Prepare chicken chashu and the toppings", "Finish three small bowls: tonkotsu, shoyu and miso", "Eat what you made"],
    master: { title: "Your instructor", bio: "A ramen cook who teaches small classes in English in a dedicated kitchen near Shibuya.", quote: "" },
    itinerary: ["0:00 — Welcome and aprons on", "0:10 — The dough", "0:30 — Roll and cut", "0:50 — Chashu and toppings", "1:05 — Three bowls", "1:15 — Eat", "1:30 — End of the class"],
    goodToKnow: ["About 90 minutes; every day at 11:00, 13:30, 16:00 and 18:30; arrive 15 minutes early.", "From about age 6; younger children may watch with a parent. Children pay the adult price.", "Not recommended for coeliac disease or a severe wheat or gluten allergy.", "Taught in English."],
    story: { heading: "Three broths, one bowl at a time", body: "Tonkotsu, shoyu and miso are the three words every ramen menu in Japan turns on. Making the noodles yourself and tasting the three side by side is the fastest way to know which one is yours." },
  },
  {
    // Ramen-making class in Dotonbori, Osaka: the same operator's second kitchen, from its OTA listing; the partner sheet's conditions were written for this venue
    // (2026-10-10). Sale price ¥26,500 per person set by the owner (2026-10-16, was ¥25,000); the
    // partner's name, address, cost, session times, party limits and
    // cancellation terms are still to be confirmed, so the page stays in
    // "preview" until they are. Photos are the partner's own, via its listing.
    slug: "dotonbori-ramen-class", city: "osaka", category: "ramen", bookingType: "request", status: "live",
    title: "Ramen Making Class in Dotonbori, Osaka",
    tagline: "Knead, roll and cut fresh noodles, prepare chicken chashu, then finish three small bowls — tonkotsu, shoyu and miso — and taste them side by side. A 90-minute hands-on class in a small ramen kitchen in the middle of Dotonbori.",
    overview: [
      "Ramen is Japan's everyday comfort food, and this is the quickest way to understand it: make it. In a small teaching kitchen in Dotonbori, Osaka's loudest food street, you turn flour and water into noodles by hand, pass the dough through a noodle machine, and finish three small bowls so you can compare the three great broths in one sitting.",
      "The class is run in English and takes about 90 minutes. Everything is provided — ingredients, aprons, tools — and you eat what you make at the end. Vegetarian and vegan options are offered as separate plans rather than included in the standard price; let us know your preference so we can confirm the available plan and its price before payment. A halal-friendly broth may also be arranged with advance notice, with any supplement quoted separately.",
    ],
    duration: "90 minutes", price: "¥26,500", priceUnit: "person", group: "1–16 in a regular class · 17+ guests by enquiry", ages: "Ages 6+ (younger children may watch with a parent)", area: "Osaka (Dotonbori)",
    img: "/images/ramen-osaka-boiling.jpg", alt: "Two guests lifting freshly boiled noodles from the baskets at the counter of the teaching kitchen",
    gallery: [
      { img: "/images/ramen-osaka-toppings.jpg", alt: "Trays of toppings laid out for the bowls: soft-boiled eggs, bamboo shoots, nori, sweetcorn and spring onion" },
      { img: "/images/ramen-osaka-group.jpg", alt: "A small class holding up the sheets of dough they have just rolled, beside the noodle machines" },
      { img: "/images/ramen-noodle-machine.jpg", alt: "Two guests feeding a sheet of dough through a hand-cranked noodle machine, fresh noodles falling into the tray" },
      { img: "/images/ramen-dough.jpg", alt: "Gloved hands bringing flour and water together into a dough in a steel bowl" },
    ],
    galleryNote: "Photos from the partner's kitchens in Osaka and Tokyo.",
    // Partner sheet 2026-10: every day at 11:00 / 13:30 / 16:00 / 18:30, up to 16 per session, booking by the day before.
    partySize: { min: 1, max: 16 },
    availability: { daily: true, startTimes: ["11:00", "13:30", "16:00", "18:30"], cutoffDays: 1, cutoffTime: "18:00" },
    scheduleNote: "Timings counted from the start of your session; the class runs about 90 minutes.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Taught in English",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the class, Japan time; free cancellation ends 30 days before. The date can be changed once, free of charge, up to 14 days before if another session has room; from 14 days before, a smaller group is charged in full. Private sessions and groups of 20 or more: free cancellation ends 45 days before, half the price from 44 to 29 days before, the full price from 28 days before. If the kitchen has to cancel, you hear by the day before and receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 30, rate: 0 }, { until: 14, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "90-minute class · All ingredients and tools · The ramen you make",
    highlights: [
      { icon: "brush", title: "Noodles from scratch", body: "Flour, water and your own hands: knead the dough, roll it through the noodle machine and cut your noodles." },
      { icon: "meal", title: "Three bowls, three styles", body: "Tonkotsu, shoyu and miso in small bowls, finished with chicken chashu and toppings, so you can taste the differences side by side." },
      { icon: "chat", title: "Taught in English", body: "A small kitchen, an instructor who explains each step in English, and no experience needed." },
      { icon: "group", title: "Vegetarian, vegan and halal-friendly on request", body: "Tell us your dietary needs before booking. Vegetarian and vegan options have separate plan prices, confirmed before payment; a halal-friendly broth may be arranged in advance with a separately quoted supplement." },
    ],
    included: [
      "A 90-minute hands-on class in English",
      "All ingredients, tools and an apron",
      "The ramen you make, and a drink with it",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the kitchen (meet on site)",
      "Additional food and drinks ordered on the day",
      "A halal-friendly broth: a supplement, confirmed with your quote",
    ],
    schedule: [
      { time: "0:00", title: "Welcome and aprons on", body: "Meet your instructor, wash up and hear how the class runs." },
      { time: "0:10", title: "The dough", body: "Bring flour and water together and knead until the dough comes right." },
      { time: "0:30", title: "Roll and cut", body: "Pass the dough through the noodle machine, then cut your noodles.", img: "/images/ramen-noodle-machine.jpg" },
      { time: "0:50", title: "Chashu and toppings", body: "Prepare chicken chashu and the toppings while the broths come up to heat." },
      { time: "1:05", title: "Three bowls", body: "Boil your noodles and assemble tonkotsu, shoyu and miso bowls." },
      { time: "1:15", title: "Eat", body: "Taste the three styles side by side and compare notes with your instructor." },
      { time: "1:30", title: "End of the class" },
    ],
    venue: {
      known: ["A small ramen teaching kitchen in Dotonbori, Osaka, a few minutes' walk from Namba station — the exact address comes with your confirmation", "Not wheelchair or stroller accessible; infants need their own seat", "Arrive 15 minutes before the start: the kitchen can wait at most 5 to 10 minutes after the start, so later arrivals cannot join the session", "Flour in the air and shared equipment: not recommended for anyone with coeliac disease or a severe wheat or gluten allergy", "Allergens handled in the kitchen: wheat, egg, milk, soy, pork, chicken, beef and gelatin — tell us about allergies when you request"],
      afterBooking: ["The kitchen's name, address and entrance instructions", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/ramen-osaka-group.jpg", alt: "A small class with their rolled sheets of dough in the Dotonbori teaching kitchen",
    },
    notesLabel: "Dietary needs and requests (optional)",
    notesHint: "e.g. one of us is vegetarian; a halal-friendly bowl for two; allergies we should know about",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date and a start time — 11:00, 13:30, 16:00 or 18:30 — and tell us how many of you there are. Say if anyone needs a vegetarian, vegan or halal-friendly bowl." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The kitchen's address and entrance instructions come with your confirmation." },
    ],
    faq: [
      { q: "Do I need any cooking experience?", a: "No. The instructor shows every step, and the dough is forgiving. If you can knead, you can make noodles." },
      { q: "What do we actually make?", a: "Fresh noodles from scratch, chicken chashu, and three small bowls — tonkotsu, shoyu and miso — finished with toppings, so you can taste the three styles side by side. Vegetarian, vegan and halal-friendly bowls differ in content." },
      { q: "Is there a vegetarian, vegan or halal option?", a: "Yes, but vegetarian and vegan options are separate plans, not included in the standard class price. We confirm their availability and price before payment. A halal-friendly broth may be possible with advance notice and a separately quoted supplement; tell us when requesting your date. This experience is not halal-certified. Pork- and alcohol-free arrangements may be available on request; confirm suitability with the operator before payment." },
      { q: "Which language is the class in?", a: "English. The instructor runs the class in English and Japanese." },
      { q: "Can children join?", a: "From about age 6. Younger children cannot take part but may watch alongside a parent; the kitchen is not stroller accessible. Children pay the adult price." },
      { q: "I'm travelling alone. Can I join?", a: "Yes, from one guest." },
      { q: "Can groups book?", a: "Yes. Regular online requests cover 1–16 guests. For 17 or more guests, please contact us for a group quotation rather than choosing 16 in the form. The venue can accommodate groups of approximately 40, subject to date, staffing and arrangements; private sessions are quoted individually." },
      { q: "Can we book at short notice?", a: "Yes, until 6:00 pm JST the day before, if the session still has room. Sessions run every day at 11:00, 13:30, 16:00 and 18:30." },
      { q: "What is the cancellation policy?", a: "Free cancellation ends 30 days before the class; from 29 to 14 days before, half the price; from 13 days before, the full price. The date can be changed once, free, up to 14 days before if another session has room. Private sessions and groups of 20 or more: free cancellation ends 45 days before; from 44 to 29 days before, half the price; from 28 days before, the full price, with one free date change up to 29 days before." },
      { q: "I have a wheat or gluten allergy.", a: "The class is not recommended for anyone with coeliac disease or a severe wheat or gluten allergy: there is flour in the air and the equipment is shared." },
      { q: "What if we are late?", a: "Please arrive 15 minutes before the start. To keep every session on time, the kitchen can wait at most 5 to 10 minutes after the start, after which you cannot join; we will try to move you to another session, which may carry a rescheduling fee." },
      { q: "Is transport included?", a: "No. You meet at the kitchen in Dotonbori, a few minutes' walk from Namba station; the address and directions come with your confirmation." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the session time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Knead, roll and cut fresh noodles", "Prepare chicken chashu and the toppings", "Finish three small bowls: tonkotsu, shoyu and miso", "Eat what you made"],
    master: { title: "Your instructor", bio: "A ramen cook who teaches small classes in English in a dedicated kitchen in Dotonbori.", quote: "" },
    itinerary: ["0:00 — Welcome and aprons on", "0:10 — The dough", "0:30 — Roll and cut", "0:50 — Chashu and toppings", "1:05 — Three bowls", "1:15 — Eat", "1:30 — End of the class"],
    goodToKnow: ["About 90 minutes; every day at 11:00, 13:30, 16:00 and 18:30; arrive 15 minutes early.", "From about age 6; younger children may watch with a parent. Children pay the adult price.", "Not recommended for coeliac disease or a severe wheat or gluten allergy.", "Taught in English.", "For parties of 17 or more, ask us for a quote; groups of approximately 40 can be considered subject to confirmation."],
    story: { heading: "Three broths, one bowl at a time", body: "Tonkotsu, shoyu and miso are the three words every ramen menu in Japan turns on. Making the noodles yourself and tasting the three side by side is the fastest way to know which one is yours." },
  },
  {
    // Evening idol live in a small Tokyo live house, sold as a KAMEHAME ticket
    // (organiser's terms, 2026-11). The public copy leaves the group and venue unnamed. Selling prices: standard
    // ¥12,000, front ¥19,000 per person, tax included; the ¥700 drink charge
    // is paid at the door. Cost prices stay out of the repository.
    slug: "tokyo-idol-live-night", city: "tokyo", category: "idol", bookingType: "request", status: "live",
    title: "An Evening at a Tokyo Idol Live",
    tagline: "A ticket to a real idol concert in a small Tokyo live house: six-piece harmonies, choreographed dance, costume changes and a floor of fans with penlights who know every call. Not a show staged for visitors; this is the local scene as it is, and you stand in it.",
    overview: [
      "Idol culture is one of the things Tokyo does that nowhere else quite does, and the place to see it is not an arena but a live house: a few hundred people, a low stage, lights two metres above your head. The group sings and dances through a set of about two hours, changes costume more than once, and the crowd answers with calls and penlights in the group's colours.",
      "We arrange your ticket for one evening performance and send it to you digitally. Choose a standard ticket for the rear of the floor, where you can watch the whole room work, or a front ticket for the forward area closest to the stage. There is no guide and no English at the venue; we tell you what to expect before you go, and you take it from there like everyone else in the room.",
    ],
    duration: "About 2 hours", price: "¥12,000", priceUnit: "person", group: "1–8 guests · shared floor", ages: "All ages (children with an adult)", area: "Tokyo (Shinjuku / Shibuya / Ikebukuro area)",
    img: "/images/idol-live-group.webp", alt: "Six members in matching frilled costumes pointing skyward as the crowd cheers",
    gallery: [
      { img: "/images/idol-live-venue.webp", alt: "A Tokyo live house seen from the floor: penlights raised towards a stage lit in blue" },
      { img: "/images/idol-live-solo-pink.webp", alt: "A member singing beside a wall of pastel balloons" },
      { img: "/images/idol-live-solo-blue.webp", alt: "A member in a blue costume reaching out to the audience" },
      { img: "/images/idol-live-solo-red.webp", alt: "A member in red singing in front of an animated screen" },
      { img: "/images/idol-live-group-2.webp", alt: "The whole group on stage, penlights glowing in the front rows" },
    ],
    galleryNote: "Photos supplied by the organiser. The group, the venue and the set list vary by date.",
    partySize: { min: 1, max: 8 },
    // Organiser's calendar; we check whether there is a performance on the
    // requested date. Three days' notice so the ticket can be issued.
    availability: { daily: false, startTimes: ["18:30"], cutoffDays: 3, cutoffTime: "18:00" },
    availabilityNote: "Requests are accepted for any day. We check whether a show is running and tickets are available before sending a payment link.",
    timeLabel: "Doors open",
    taxIncluded: true,
    interpreter: false,
    langTag: "Performed in Japanese",
    skipSiteFaq: true,
    includedShort: "Admission for one evening · Digital ticket · Standard or front area",
    cancellation: "Tickets are issued for a specific date, so a confirmed booking cannot be cancelled, changed or refunded. If the organiser cancels the performance, you receive a full refund.",
    pricing: { plans: [{ id: "standard", regular: 12000 }, { id: "front", regular: 19000 }] },
    planText: {
      standard: { label: "Standard", name: "Standard ticket", performers: "Rear of the floor", blurb: "The main floor behind the front area: the whole room, the stage and the crowd in view." },
      front: { label: "Front", name: "Front area ticket", performers: "Closest to the stage", blurb: "The forward area nearest the stage, among the most committed fans." },
    },
    highlights: [
      { icon: "dance", title: "A working idol group, up close", body: "Singing, choreographed dance and costume changes from a group that plays Tokyo's live houses every week, on a stage a few metres from you." },
      { icon: "group", title: "The same floor as the fans", body: "No tourist section. You stand among the regulars, learn the calls as you go, and see how an idol live actually works." },
      { icon: "spark", title: "Standard or front", body: "A standard ticket for the rear of the floor at ¥12,000, or a front ticket for the area closest to the stage at ¥19,000, per person, tax included." },
      { icon: "photo", title: "Families welcome", body: "No age restriction; children come with an adult. You may leave at any point in the evening." },
    ],
    included: [
      "Admission to one evening performance (standard area; front area with the front ticket)",
      "A digital ticket in your name, sent before the day and shown at the door",
      "Our briefing on the venue, the running order and what to expect",
      "Tax included",
    ],
    notIncluded: [
      "The drink charge of ¥700 per person, paid at the door (standard at Japanese live houses)",
      "Transport to the venue (go straight to the confirmed venue)",
      "A guide or interpreter: there is no English support at the venue",
    ],
    schedule: [
      { time: "18:30", title: "Doors open", body: "Show your digital ticket at the entrance and pay the ¥700 drink charge. Take your place on the floor: the rear with a standard ticket, the forward area with a front ticket." },
      { time: "19:00", title: "The show begins", body: "The exact start time is on your ticket; most evenings start within half an hour of doors. The group opens with its best-known songs and the room answers.", img: "/images/idol-live-solo-blue.webp" },
      { time: "19:45", title: "Costume changes, calls and penlights", body: "Solo and unit numbers, a costume change or two, and the calls the regulars know by heart. Clap along; nobody minds if you miss one.", img: "/images/idol-live-solo-pink.webp" },
      { time: "20:30", title: "Finale", body: "The whole group back on stage for the closing songs.", img: "/images/idol-live-group-2.webp" },
      { time: "21:00", title: "End", body: "About two hours in all. Leave earlier whenever you like." },
    ],
    scheduleNote: "A typical evening with doors at 18:30. The running order varies by date; the confirmed start time comes with your ticket.",
    venue: {
      known: ["A small live house in Tokyo, in the Shinjuku, Shibuya or Ikebukuro area; the venue is fixed for each date and its address comes with your confirmation", "A standing floor with a low stage; the show runs about two hours", "A drink charge of ¥700 per person is paid at the door", "The performance is in Japanese; there is no English support at the venue"],
      afterBooking: ["The venue's address and nearest station", "Your digital ticket, to show at the door", "The confirmed doors and start time for your date"],
      img: "/images/idol-live-venue.webp", alt: "The live house seen from the floor",
    },
    notesLabel: "Anything we should know (optional)",
    notesHint: "e.g. first time at a Japanese live house; two children aged 8 and 11…",
    flow: [
      { title: "Choose a date and send your request", body: "Pick the date, your party size and the ticket type. Sending the request costs nothing." },
      { title: "We confirm the performance within 24 hours", body: "We check that there is a show on your date and that tickets are available, and reply with the total and the venue area." },
      { title: "Pay to confirm; your ticket follows", body: "Your booking is confirmed when your payment arrives. Your digital ticket, the venue's address and the start time come before the day." },
    ],
    faq: [
      { q: "Which group performs?", a: "A working idol group that plays Tokyo's live houses regularly. The line-up is confirmed for each date; the venue's address comes with your confirmation." },
      { q: "What is the difference between a standard and a front ticket?", a: "A standard ticket (¥12,000) is for the rear of the floor; a front ticket (¥19,000) is for the forward area closest to the stage. Both are standing. Everyone in your party takes the same type." },
      { q: "What is the ¥700 drink charge?", a: "Japanese live houses charge every guest a drink fee at the door, in exchange for one drink. It is not included in the ticket price." },
      { q: "Is there any English at the venue?", a: "No. The performance and the announcements are in Japanese and the staff may not speak English. We brief you before the day on where to go and what to expect; once inside, you follow the room." },
      { q: "Can children come?", a: "Yes, with an adult; there is no age restriction. It is loud and everyone stands, so bring ear protection for young children." },
      { q: "Do I need to know the calls?", a: "No. Clap and wave a penlight if you like; the regulars will show you the rest. Penlights are sometimes sold at the venue, but they are not required." },
      { q: "Can I take photos?", a: "Rules differ by group and by date and are announced at the venue. Assume no photos or video during the performance unless staff say otherwise." },
      { q: "Can I book for one person?", a: "Yes. Tickets are sold per person, from one guest up to eight; for a larger group, send the request and we check with the organiser." },
      { q: "Can we book at short notice?", a: "Requests close at 6:00 pm Japan time three days before the date, so the ticket can be issued. For an earlier date, send the request anyway and we tell you whether it is still possible." },
      { q: "What if I cancel?", a: "Tickets are issued for a specific date, so once your booking is confirmed it cannot be cancelled, changed or refunded. If the organiser cancels the performance, you receive a full refund." },
    ],
    whatYoullDo: ["Stand on the floor of a Tokyo live house with the local fans", "Watch a working idol group sing, dance and change costume", "Choose the rear of the floor or the area closest to the stage", "Leave with a side of Tokyo most visitors only read about"],
    itinerary: ["18:30 — Doors open", "19:00 — The show begins", "19:45 — Costume changes, calls and penlights", "20:30 — Finale", "21:00 — End"],
    goodToKnow: ["Standing throughout; wear comfortable shoes.", "Loud: ear protection is a good idea for young children.", "The drink charge of ¥700 per person is paid at the door.", "Performed in Japanese; no English support at the venue."],
    story: { heading: "Why a live house, not an arena", body: "Idol groups in Japan grow up in rooms like this one, playing to a few hundred people who come back week after week. The big stages come later, if at all. An evening on the floor of a live house is the scene as it really is: the group a few metres away, the fans who know every song, and the energy that the arenas try to reproduce." },
  },
  {
    // Kendo Spirit (Nihonbashi dojo), from its public pages and PR photos.
    // Cancellation (2026-10-23, owner): KAMEHAME's standard (free until 7 days
    // before, then the full price), the stricter of ours and the dojo's own
    // 24-hour rule. No
    // condition sheet yet: the sale price, start times and wholesale terms are
    // placeholders (docs/EMAIL_TEMPLATES.md §I). The partner's brand and the
    // founder's name stay off the page so guests cannot book around us.
    // 2026-10-18: re-checked against the partner's public pages; the child
    // (6–15: ¥15,000) and senior (65+: ¥18,000) public rates are now in the FAQ.
    slug: "nihonbashi-kendo-experience", city: "tokyo", category: "kendo", bookingType: "request", status: "live",
    title: "Kendo Experience in a Nihonbashi Dojo, Tokyo",
    tagline: "Put on the armour, take up the shinai and train in a working Tokyo dojo: the history and etiquette of kendo, footwork, the swing, striking practice and a match to finish — against the other guests, then the instructor. Two hours, taught in English, from age six.",
    overview: [
      "Kendo is the samurai's sword turned into a discipline, and this is the real thing: a working dojo in Nihonbashi where visitors learn kendo with an instructor. You start with how kendo came to be and why every exchange begins and ends with a bow, then learn the footwork, the grip and the swing, and put them together in striking practice until spirit, sword and body land as one.",
      "The last part is a match. You face the other guests, then the instructor, in full protective armour. Nobody needs to have held a sword before; the session is built for beginners and adjusted to each person's age and fitness. The dojo lends everything — uniform, armour and shinai — and photographs the session for you.",
    ],
    duration: "About 2 hours", price: "¥26,500", priceUnit: "person", group: "Small class · 1–8 guests", ages: "Ages 6+ (reduced rates for ages 6–15 and 65+)", area: "Tokyo (Nihonbashi)",
    img: "/images/kendo-match.jpg", alt: "A guest in kendo uniform squaring up to the armoured instructor with shinai raised, in a wooden-floored dojo",
    gallery: [
      { img: "/images/kendo-grip.jpg", alt: "The instructor correcting a guest's grip on the shinai, swords crossed" },
      { img: "/images/kendo-sparring.jpg", alt: "Two guests in full armour sparring, shinai crossed at close range" },
      { img: "/images/kendo-shinai.jpg", alt: "A smiling guest in a dark kendo uniform holding her shinai ready" },
      { img: "/images/kendo-family-bow.jpg", alt: "A family of three kneeling in kendo uniforms on the dojo floor" },
      { img: "/images/kendo-men.jpg", alt: "A guest with a checked tenugui tied on his head holding the men helmet before putting it on" },
      { img: "/images/kendo-child.jpg", alt: "A child in armour raising the shinai over his head to strike at the instructor" },
    ],
    galleryNote: "Photos from the dojo.",
    partySize: { min: 1, max: 8 },
    scheduleNote: "Timings counted from the start of your session; the parts shift a little with the group.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Taught in English",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. A confirmed date can be moved within the free period if another session has room — ask as early as you can. If the dojo has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "2-hour session · Uniform, armour and shinai · Photos and video of your session",
    highlights: [
      { icon: "chat", title: "Begins and ends with a bow", body: "Kendo's etiquette is not decoration. You learn why the bow comes first and what it asks of you, and the rest of the session makes sense from there." },
      { icon: "brush", title: "The fundamentals, properly", body: "Footwork, stance, grip and swing, the way they have been refined and passed down: the fastest route to a strike that counts." },
      { icon: "group", title: "A real match to finish", body: "In full armour, you face the other guests and then challenge the instructor. Win or lose, that is where the lesson lands." },
      { icon: "photo", title: "Taught in English, photographed for you", body: "The instructor runs the session in English and Japanese. The dojo takes photos and video and sends you the files." },
    ],
    included: [
      "A two-hour session in a working dojo, in English (and Japanese)",
      "Kendo uniform, protective armour and shinai, all lent on site",
      "Photos and video taken by the dojo during your session",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the dojo (meet on site; the address and a photo guide from the building entrance come with your confirmation)",
      "A private session for your group only, quoted on request",
    ],
    schedule: [
      { time: "0:00", title: "Change and meet the instructor", body: "Into the uniform, then an introduction to kendo: its history, its spirit and the rules of a match." },
      { time: "0:15", title: "Etiquette and the bow", body: "Why kendo bows, and how to do it properly." },
      { time: "0:30", title: "Spirit, footwork and the swing", body: "The kiai that carries a strike, the sliding footwork that keeps you grounded, and how to hold and swing the shinai.", img: "/images/kendo-grip.jpg" },
      { time: "1:05", title: "Striking practice", body: "Put spirit, footwork and swing together and strike for real." },
      { time: "1:25", title: "The match", body: "In full armour: bouts with the other guests, then your challenge to the instructor.", img: "/images/kendo-sparring.jpg" },
      { time: "1:40", title: "A demonstration", body: "The instructor shows what kendo looks like after years of training." },
      { time: "1:50", title: "Photos and changing" },
      { time: "2:00", title: "End of the session" },
    ],
    venue: {
      known: ["A working kendo dojo on an upper floor of a building in Nihonbashi, Chūō-ku — six to seven minutes on foot from Ningyōchō, Mitsukoshimae and Shin-Nihombashi stations, 18 minutes from Tokyo Station; the exact address comes with your confirmation", "Changing rooms and lockers on site; come in everyday clothes, the uniform is provided", "Parts of the etiquette are done kneeling on the floor — a chair is provided if that is difficult", "Spectators are welcome", "The session is run for beginners and kendo's injury rate is low; two of the dojo's instructors hold advanced first-aid certification"],
      afterBooking: ["The dojo's address and a Google Maps link", "A photo guide from the building entrance to the dojo", "A phone number for the day"],
      img: "/images/kendo-practice.jpg", alt: "The instructor guiding a guest's shinai in the dojo",
    },
    notesLabel: "Ages, kendo experience and anything the instructor should know (optional)",
    notesHint: "e.g. two adults and a ten-year-old; one of us has practised kendo; a chair for the seated etiquette",
    flow: [
      { title: "Choose a date and send your request", body: "Tell us your date, a preferred time of day and how many of you there are, with everyone's age. Say if anyone has practised kendo before." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The dojo's address and the photo guide to the entrance come with your confirmation." },
    ],
    faq: [
      { q: "Do I need any kendo experience?", a: "No. The session is designed for complete beginners: the instructor takes you from how to hold the shinai to the basic strikes. Experienced practitioners are welcome too and get more out of the match." },
      { q: "What do we actually do?", a: "The history, spirit and rules of kendo; etiquette and the bow; footwork, grip and swing; striking practice; then a match against the other guests and the instructor, and a short demonstration." },
      { q: "Is everything provided?", a: "Yes. Uniform, protective armour and shinai are lent at no extra cost. Come in everyday clothes; there are changing rooms and lockers." },
      { q: "Which language is the session in?", a: "English. The instructor teaches in English and Japanese." },
      { q: "Can I join alone?", a: "Yes, from one guest. Many guests come on their own." },
      { q: "Can children join?", a: "From age 6, provided they can follow the instructor's directions safely; for children aged 6–15 or guests aged 65 and over, tell us everyone's age and request a quote before paying. The standard adult rate is ¥26,500. Younger children cannot join a shared session; a private session can be arranged instead." },
      { q: "Is this a samurai show?", a: "No. It is not a costume or role-play experience. You train in a real dojo, in the kendo that is practised in Japan today, and learn where its traditions come from." },
      { q: "How large is the class?", a: "Up to eight guests share a session. Larger groups, and a private session for your party only, are quoted individually." },
      { q: "I am not sporty. Can I keep up?", a: "Yes. The session is adjusted to each person's age and fitness, and there is no need to perform every movement perfectly. Older guests join regularly; where the etiquette involves kneeling, a chair is provided." },
      { q: "Can we take photos?", a: "Yes, as long as they do not disturb the other guests. The dojo also photographs and films the session and sends you the files." },
      { q: "Can friends come and watch?", a: "Yes, spectators are welcome." },
      { q: "What is the cancellation policy?", a: "Free until 7 days before the date; from 6 days before, including no-shows, the full price. The date can be moved within the free period if another session has room. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Learn where kendo comes from and why it begins and ends with a bow", "Footwork, grip and swing, then striking practice", "Put on full armour and face the other guests in a match", "Challenge the instructor, then watch a demonstration"],
    master: { title: "Your instructor", bio: "The dojo's founder began kendo at five in Osaka, finished runner-up in the prefectural high-school championship and taught visitors from abroad for years before opening this dojo in 2025 to pass on kendo in English. He or one of the dojo's instructors runs your session.", quote: "Kendo begins and ends with respect." },
    itinerary: ["0:00 — Change and meet the instructor", "0:15 — Etiquette and the bow", "0:30 — Spirit, footwork and the swing", "1:05 — Striking practice", "1:25 — The match", "1:40 — A demonstration", "1:50 — Photos and changing", "2:00 — End of the session"],
    goodToKnow: ["About two hours; come in everyday clothes, everything else is lent.", "From age 6; reduced rates for ages 6–15 and 65+.", "Up to eight guests share a session; private sessions on request.", "Taught in English."],
    story: { heading: "Rei ni hajimari, rei ni owaru", body: "Kendo begins with a bow and ends with a bow. The phrase is the first thing a child learns in a Japanese dojo and the last thing a master lets go of. Two hours is not long enough to understand it — but it is long enough to feel why it is there." },
  },
  {
    // Kendo Spirit's second programme in the same dojo: the Nihon Kendo Kata
    // and the words of the samurai, one hour, no sparring. Same placeholders.
    slug: "nihonbashi-bushido-experience", city: "tokyo", category: "kendo", bookingType: "request", status: "live",
    title: "Bushido Experience in a Tokyo Dojo: the Nihon Kendo Kata",
    tagline: "An hour in a working Nihonbashi dojo with the Nihon Kendo Kata — formal sword forms that preserve principles inherited from Japan's swordsmanship traditions — and the words the samurai left behind. No armour, no sparring, no single right answer: a quiet hour to find your own.",
    overview: [
      "This is not a samurai show, and the dojo is clear that it is not meant to be fun in the usual sense. Bushido has no single correct answer. What you take from the forms and the words the samurai left behind will be different for everyone, and the hour is built to let you find out what that is.",
      "It moves through three things. Tradition: the Nihon Kendo Kata, performed with a wooden sword, which explore principles inherited from Japan's swordsmanship traditions through a fixed sequence of movements — why the bow, why the distance, why this is more than practising with a sword. Words: the sayings the samurai handed down, read with the thoughts behind them. Reflection: what you feel, and how you read it. The session is in English, there is no strenuous exercise, and the dojo photographs it for you.",
    ],
    duration: "About 1 hour", price: "¥16,500", priceUnit: "person", group: "Small class · 2–8 guests", ages: "Ages 15+", area: "Tokyo (Nihonbashi)",
    img: "/images/bushido-20261022-3.jpg", alt: "Two practitioners demonstrating a standing sword form without armour",
    gallery: [
      { img: "/images/bushido-20261022-1.jpg", alt: "Two practitioners bowing to each other on the dojo floor" },
      { img: "/images/bushido-20261022-2.jpg", alt: "Two practitioners demonstrating a paired sword form while kneeling" },
      { img: "/images/bushido-20261022-4.jpg", alt: "Two practitioners practising a seated sword movement" },
      { img: "/images/bushido-20261022-5.jpg", alt: "An instructor demonstrating a seated sword movement" },
      { img: "/images/bushido-20261022-6.jpg", alt: "An instructor and two participants seated for quiet reflection" },
    ],
    galleryNote: "Photos from the dojo.",
    partySize: { min: 2, max: 8 },
    scheduleNote: "About an hour; the order of the three parts varies with the group.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Taught in English",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. A confirmed date can be moved within the free period if another session has room — ask as early as you can. If the dojo has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "1-hour session · Uniform and wooden sword · Photos of your session",
    highlights: [
      { icon: "brush", title: "Tradition: the Nihon Kendo Kata", body: "Formal sword forms that preserve principles inherited from Japan's swordsmanship traditions, performed with a wooden sword. Not a competition — a way of imagining the hearts of those who left them." },
      { icon: "chat", title: "Words", body: "The samurai also left words. Read with the thoughts behind them, they come a little closer than a translation can." },
      { icon: "spark", title: "Reflection", body: "There is no answer outside yourself. What do you feel, and how do you read it? The hour leaves room for that." },
      { icon: "photo", title: "In English, without strain", body: "The session is taught in English, involves no strenuous exercise, and the dojo photographs it for you." },
    ],
    included: [
      "A one-hour session in a working dojo, in English (and Japanese)",
      "Kendo uniform and wooden sword, lent on site",
      "Photos and video taken by the dojo during your session",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the dojo (meet on site; the address and a photo guide from the building entrance come with your confirmation)",
      "A private session for your group only, quoted on request",
    ],
    schedule: [
      { time: "0:00", title: "Change and begin", body: "Into the uniform, a bow, and what Bushido is — and what it is not." },
      { time: "0:10", title: "Tradition", body: "The Nihon Kendo Kata with a wooden sword: the bow, the distance, the forms.", img: "/images/bushido-20261022-2.jpg" },
      { time: "0:35", title: "Words", body: "Sayings the samurai left behind, and the thoughts that were poured into them." },
      { time: "0:50", title: "Reflection", body: "A few minutes of quiet, then your own reading of what you have done." },
      { time: "1:00", title: "End of the session" },
    ],
    venue: {
      known: ["A working kendo dojo on an upper floor of a building in Nihonbashi, Chūō-ku — six to seven minutes on foot from Ningyōchō, Mitsukoshimae and Shin-Nihombashi stations, 18 minutes from Tokyo Station; the exact address comes with your confirmation", "Changing rooms and lockers on site; come in everyday clothes, the uniform is provided", "Parts of the etiquette are done kneeling on the floor — a chair is provided if that is difficult", "Spectators are welcome", "No strenuous exercise: the hour centres on the kata"],
      afterBooking: ["The dojo's address and a Google Maps link", "A photo guide from the building entrance to the dojo", "A phone number for the day"],
      img: "/images/bushido-20261022-6.jpg", alt: "An instructor and two participants seated for quiet reflection",
    },
    notesLabel: "Anything the instructor should know (optional)",
    notesHint: "e.g. one of us has practised kendo; a chair for the seated parts; we would like to join as a single guest",
    flow: [
      { title: "Choose a date and send your request", body: "Tell us your date, a preferred time of day and how many of you there are. Sessions take two or more guests; a single guest can ask and we check with the dojo." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The dojo's address and the photo guide to the entrance come with your confirmation." },
    ],
    faq: [
      { q: "What is the Bushido Experience?", a: "An hour that explores the samurai's values through the Nihon Kendo Kata and the words they left behind, and leaves you to reflect on what Bushido means to you." },
      { q: "What do we actually do?", a: "Practise the Nihon Kendo Kata with a wooden sword, read words the samurai handed down, and take a few minutes to reflect." },
      { q: "What is the Nihon Kendo Kata?", a: "Formal sword forms that preserve principles inherited from Japan's swordsmanship traditions. It is not about competition: it teaches the bow, the distance and the state of mind the samurai valued." },
      { q: "Do I need any kendo experience?", a: "No. The session is open to complete beginners." },
      { q: "Is it physically demanding?", a: "No. The hour centres on the kata and involves no strenuous exercise, so it suits most guests. Where the etiquette involves kneeling, a chair is provided." },
      { q: "Is there a correct answer to Bushido?", a: "No. What you take from the forms and the words will be different for everyone; that is the point." },
      { q: "Is this a samurai show?", a: "No. You do not dress up and act as a samurai. You explore Bushido through the kata and the words, in a real dojo." },
      { q: "Can I join alone?", a: "Sessions are booked for two or more guests. If you would like to join on your own, say so in your request and we check with the dojo for a date that works." },
      { q: "How is this different from the Kendo Experience?", a: "Bushido is the philosophy of the samurai; kendo is the modern martial art that carries its spirit. This hour asks why those traditions were kept; the two-hour Kendo Experience puts you in armour to practise them." },
      { q: "Which language is the session in?", a: "English. The instructor teaches in English and Japanese." },
      { q: "Can we take photos?", a: "Yes, as long as they do not disturb the other guests. The dojo also photographs and films the session and sends you the files." },
      { q: "What is the cancellation policy?", a: "Free until 7 days before the date; from 6 days before, including no-shows, the full price. The date can be moved within the free period if another session has room. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Perform the Nihon Kendo Kata with a wooden sword", "Read the words the samurai left behind, with the thoughts behind them", "Sit with what you felt, and find your own reading of Bushido"],
    master: { title: "Your instructor", bio: "The dojo's founder began kendo at five in Osaka and has taught visitors from abroad for years; he opened this dojo in 2025 to pass on kendo and Bushido in English, and runs this hour himself or with one of the dojo's instructors.", quote: "Our role is not to define the meaning. It is to imagine the hearts of those who left these forms behind." },
    itinerary: ["0:00 — Change and begin", "0:10 — Tradition: the Nihon Kendo Kata", "0:35 — Words", "0:50 — Reflection", "1:00 — End of the session"],
    goodToKnow: ["About an hour; no strenuous exercise. Come in everyday clothes.", "Ages 15 and over. Sessions take two or more guests; a single guest can ask.", "Up to eight guests share a session; private sessions on request.", "Taught in English."],
    story: { heading: "A sword with no opponent", body: "The Nihon Kendo Kata explore principles inherited from Japan's swordsmanship traditions through a sequence of formal movements. Two people, wooden swords, fixed forms — and no winner. What is left when nobody wins is the question the hour is about." },
  },
  {
    // Tea ceremony in Yotsuya, from the host's public listing on Airbnb
    // (docs/EMAIL_TEMPLATES.md §J); the host and the gallery are not named on
    // the page. 2026-10-22: the host's own photos (Drive, 写真・動画) replace
    // the placeholders, and the price table follows the host's correction of
    // the same day. 2026-10-23: the owner set the sale price by the house
    // rule (host's public rate + ¥4,500 ad cost at a 20% margin, rounded up
    // to ¥500) because the host has given no wholesale rate: 1 guest ¥17,000,
    // 2–4 guests ¥15,500 each, 5–10 guests ¥14,000 each (the host's proposed
    // ¥8,800 / ¥7,700 / ¥6,600). Still to agree with the host.
    slug: "yotsuya-tea-ceremony", city: "tokyo", category: "tea-ceremony", bookingType: "request", status: "live",
    title: "Tea Ceremony in a Yotsuya Tearoom, Tokyo",
    tagline: "Ninety minutes with a tea teacher of the Sōhen school in a small Yotsuya tearoom: the history and etiquette, entering the room the traditional way, a full tea performance, then a bowl of matcha you whisk yourself and a few minutes of quiet. Taught in English, from age five.",
    overview: [
      "The tea ceremony distils Japanese hospitality into a single bowl, and this is a chance to sit inside it rather than watch from the door. Your host is the third generation of her family to teach tea: licensed as an instructor of the Sōhen school in 1993, more than forty years in the practice, and teaching several hundred students a month. She has welcomed visitors from abroad to this tearoom for years.",
      "The ninety minutes follow the shape of a real gathering. You meet at the gallery in Yotsuya, learn how the ceremony came to be and the etiquette of a guest, enter the tearoom the traditional way, and watch the host prepare tea — every movement with a reason. Then you whisk a bowl yourself, under her guidance, and sit for a short meditation before questions and photographs. In English, for a group of up to ten, with socks the only thing to bring.",
    ],
    duration: "About 1.5 hours", price: "¥17,500", priceUnit: "group", group: "Small class · 1–10 guests", ages: "Ages 5+", area: "Tokyo (Yotsuya, Shinjuku-ku)",
    img: "/images/tea-yotsuya-drink.jpg", alt: "A guest drinking matcha in the tearoom",
    gallery: [
      { img: "/images/tea-yotsuya-tatami.jpg", alt: "The host kneeling before guests seated on the tatami of the tearoom" },
      { img: "/images/tea-yotsuya-class.jpg", alt: "The host in a kimono guiding a class of guests whisking matcha at a long wooden table" },
      { img: "/images/tea-yotsuya-whisking.jpg", alt: "Guests whisking their own bowls of matcha at the table" },
      { img: "/images/tea-yotsuya-bowl.jpg", alt: "A bowl of freshly whisked matcha on the tatami" },
      { img: "/images/tea-yotsuya-host.jpg", alt: "Portrait of the host smiling in a white kimono" },
      { img: "/images/tea-yotsuya-guests.jpg", alt: "Guests sitting with their bowls on the tatami" },
      { img: "/images/tea-yotsuya-host-bow.jpg", alt: "The host bowing at the start of the gathering" },
    ],
    galleryNote: "Photos from the host's tearoom in Yotsuya.",
    partySize: { min: 1, max: 10, default: 2 },
    // Owner-approved prices from confirmed wholesale costs (2026-11-14):
    // 1–3 guests ¥17,500 each; 4–10 guests ¥16,000 each.
    pricing: { tiers: [{ party: 1, total: 17500 }, { party: 2, total: 35000 }, { party: 3, total: 52500 }, { party: 4, total: 64000 }, { party: 5, total: 80000 }, { party: 6, total: 96000 }, { party: 7, total: 112000 }, { party: 8, total: 128000 }, { party: 9, total: 144000 }, { party: 10, total: 160000 }] },
    taxIncluded: true,
    interpreter: false,
    langTag: "Taught in English",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. If the host has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "90-minute session · Two bowls of matcha · Jonamagashi sweets · In English",
    highlights: [
      { icon: "chat", title: "A teacher, not a demonstration", body: "Three generations of tea in one family, a Sōhen-school licence since 1993 and several hundred students a month: your host explains as she goes, in English." },
      { icon: "brush", title: "Enter the room the proper way", body: "The crawl-through door, the alcove, the order of looking: the etiquette of a guest, learnt by doing it." },
      { icon: "meal", title: "A bowl you whisk yourself", body: "After the host's full performance, you prepare matcha with your own hands, with her guidance." },
      { icon: "spark", title: "A few minutes of quiet", body: "A short meditation closes the gathering, before questions and photographs." },
    ],
    included: [
      "A ninety-minute session in English",
      "Two bowls of matcha, including the bowl you whisk yourself",
      "Jonamagashi (traditional Japanese fresh confectionery)",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the tearoom (meet at the gallery in Yotsuya; the address comes with your confirmation)",
    ],
    schedule: [
      { time: "0:00", title: "Meet at the gallery", body: "A small gallery in Yotsuya; the tearoom is inside." },
      { time: "0:10", title: "History and etiquette", body: "How the tea ceremony came to be, and how a guest behaves." },
      { time: "0:25", title: "Entering the tearoom", body: "Through the small door, the traditional way." },
      { time: "0:35", title: "The host's temae", body: "A full tea performance, bowl by bowl.", img: "/images/tea-yotsuya-temae.jpg" },
      { time: "1:00", title: "Your own bowl", body: "Whisk matcha yourself, under the host's guidance." },
      { time: "1:15", title: "Meditation, questions and photos", body: "A few minutes of quiet, then anything you want to ask." },
      { time: "1:30", title: "End of the session" },
    ],
    venue: {
      known: ["A small tearoom inside a gallery in Yotsuya, Shinjuku-ku, a short walk from Yotsuya station — the exact address comes with your confirmation", "Sitting is on tatami; bring socks (the only thing to bring)", "Light activity, beginner level; from age 5", "Up to ten guests share a session"],
      afterBooking: ["The gallery's name and address", "Directions from Yotsuya station", "A phone number for the day"],
      img: "/images/tea-yotsuya-tatami.jpg", alt: "The tearoom, with guests seated on the tatami",
    },
    notesLabel: "Dietary needs, children's ages and anything the host should know (optional)",
    notesHint: "e.g. one of us is vegetarian; a child of six joins; we have never sat on tatami",
    flow: [
      { title: "Choose a date and send your request", body: "Tell us your date, a preferred time in the afternoon and how many of you there are, with children's ages." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The gallery's address comes with your confirmation." },
    ],
    faq: [
      { q: "Do I need to know anything about tea?", a: "No. The host explains the history and the etiquette as you go, and the session is built for first-time guests." },
      { q: "What do we actually do?", a: "Learn the history and the etiquette, enter the tearoom the traditional way, watch the host's full performance, whisk a bowl of matcha yourself, then sit for a short meditation before questions and photographs." },
      { q: "Which language is the session in?", a: "English." },
      { q: "Can children join?", a: "Yes, from age 5. For guests aged 5–18, tell us their ages so we can quote the applicable child or youth rate before payment." },
      { q: "Do we sit on the floor?", a: "Yes, on tatami. Socks are the one thing to bring; the host can suggest a more comfortable way to sit if kneeling is difficult." },
      { q: "How large is the group?", a: "Up to ten guests share a session. Larger groups are quoted individually." },
      { q: "How is the price worked out?", a: "Per person, with a lower rate for groups: ¥17,500 per person for one to three guests, and ¥16,000 per person for four to ten guests. Tax is included." },
      { q: "What is the cancellation policy?", a: "Free until 7 days before the date; from 6 days before, including no-shows, the full price. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Learn the history of the ceremony and the etiquette of a guest", "Enter the tearoom the traditional way", "Watch a full temae, then whisk your own bowl of matcha", "Sit for a short meditation before questions and photographs"],
    master: { title: "Your host", bio: "The third generation of her family to teach tea, licensed as an instructor of the Sōhen school in 1993, with more than forty years in the practice. She teaches several hundred students a month and has welcomed visitors from abroad to this tearoom since the early days of hosted experiences.", quote: "One time, one meeting. This bowl of tea will never happen again." },
    itinerary: ["0:00 — Meet at the gallery", "0:10 — History and etiquette", "0:25 — Entering the tearoom", "0:35 — The host's temae", "1:00 — Your own bowl", "1:15 — Meditation, questions and photos", "1:30 — End of the session"],
    goodToKnow: ["About ninety minutes; light activity, beginner level.", "From age 5. Up to ten guests share a session.", "Sitting is on tatami; bring socks.", "Taught in English."],
    story: { heading: "One time, one meeting", body: "Ichigo ichie — this gathering, with these people, happens exactly once — is the heart of the tea ceremony. Everything in the room, from the scroll to the single flower, is chosen for this day. The bowl you whisk is part of it." },
  },
  {
    // SAMURAI TRIP (Park For Us Inc.): the kendo experience tour it runs in
    // Tokyo and other cities, from its e-mail of 2026-10-06 to us and its
    // public site (docs/EMAIL_TEMPLATES.md §K). Prices are its wholesale
    // adult retail rate including tax. Listing approved 2026-10-20;
    // operator identity remains private.
    slug: "tokyo-kendo-experience-tour", city: "tokyo", category: "kendo", bookingType: "request", status: "live",
    title: "Kendo Experience Tour in Tokyo with Dan-ranked Instructors",
    tagline: "A two-hour kendo session for groups of two to two hundred, led by instructors of fifth to seventh dan: into the armour, the bowing ceremony, what the samurai lived by, striking practice and a match. Weekday mornings in a working dojo in Arakawa, Tokyo; also run in Osaka, Kyoto and other cities.",
    overview: [
      "This is the kendo tour that schools, companies and travelling families book when the whole group wants to hold a sword. It is run by an operator that has taken visitors into Japanese dojos since 2016 under the supervision of the All Japan Kendo Federation, with instructors who hold fifth to seventh dan and more than thirty years of kendo, and it scales from a couple to a coachload: every participant is dressed in armour, bows the way a dojo bows, learns what the samurai lived by, practises strikes and ends with a match.",
      "Sessions run on weekday mornings, usually from 10:00, in a working kendo dojo in Higashi-Nippori, Arakawa, about ten to twelve minutes on foot from JR Uguisudani station. The session is in English and Japanese; uniform, armour and shinai are lent, and you leave with a tenugui towel. The same tour runs in Osaka, Kyoto, Nagoya, Okinawa, Kanazawa and Himeji — tell us where you will be.",
    ],
    duration: "About 1.5 to 2 hours", price: "¥27,500", priceUnit: "person", group: "Groups · 2–200 guests", ages: "Ages 9+ (reduced rate for ages 9–13)", area: "Tokyo (Arakawa, near Uguisudani station)",
    img: "/images/kendotour-line.jpg", alt: "A row of guests in kendo uniforms holding shinai out in front of them in a dojo, instructors beyond",
    gallery: [
      { img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up with shinai in a bright hall" },
      { img: "/images/kendotour-grip.jpg", alt: "A smiling instructor correcting a guest's grip, shinai crossed overhead" },
      { img: "/images/kendotour-sparring.jpg", alt: "Two guests in full armour sparring on the dojo floor while the group watches" },
      { img: "/images/kendotour-laugh.jpg", alt: "A guest in armour laughing as he clashes shinai with the instructor" },
      { img: "/images/kendotour-briefing.jpg", alt: "A group in kendo uniforms seated on the floor listening to the instructor's explanation" },
      { img: "/images/kendotour-seiza.jpg", alt: "Guests in dark uniforms kneeling in a row with eyes closed" },
    ],
    galleryNote: "Photos from the operator's tours.",
    partySize: { min: 2, max: 13 },
    scheduleNote: "Timings counted from the start of your session; the operator sets the exact flow for your group's size.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English and Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the session, Japan time. Free cancellation ends 15 days before; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment has been ordered for your group, the number of participants cannot be reduced for a refund. Groups of 70 or more book at least a month ahead, and their free cancellation ends a month before the date. If the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 7, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "2-hour session · Full armour and shinai · Dan-ranked instructor · Tenugui to keep",
    highlights: [
      { icon: "group", title: "From two to two hundred", body: "The same session for a couple or a whole school year: every participant in armour, instructors added as the group grows." },
      { icon: "chat", title: "Instructors of fifth to seventh dan", body: "Kendo teachers with more than thirty years of practice, explaining in English and Japanese what the samurai lived by and why the dojo bows." },
      { icon: "brush", title: "Armour, bow, strike, match", body: "Dressing in the armour, the bowing ceremony, striking practice and a match to finish, in a working dojo." },
      { icon: "flag", title: "Tokyo, and six other cities", body: "Weekday mornings in Tokyo; the tour also runs in Osaka, Kyoto, Nagoya, Okinawa, Kanazawa and Himeji on request." },
    ],
    included: [
      "A session of about two hours led by dan-ranked instructors, in English and Japanese",
      "Kendo uniform, protective armour and shinai, all lent on site",
      "The dojo in Arakawa",
      "A tenugui towel to keep, and a bottle of water for groups of up to ten",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the venue (the meeting point comes with your confirmation)",
      "Interpreters for languages other than English and Japanese — bring your own, or ask us",
    ],
    schedule: [
      { time: "0:00", title: "Into the armour", body: "Uniform, hakama and the protective armour, fitted with the instructors' help." },
      { time: "0:20", title: "The bowing ceremony", body: "How a dojo begins, and why." },
      { time: "0:30", title: "What the samurai lived by", body: "A short talk on the samurai, kendo and the spirit behind the bow.", img: "/images/kendotour-briefing.jpg" },
      { time: "0:45", title: "Striking practice", body: "Footwork, the swing and the strike, repeated until they land together." },
      { time: "1:20", title: "The match", body: "Bouts between participants in full armour, with the instructors refereeing.", img: "/images/kendotour-sparring.jpg" },
      { time: "1:45", title: "Closing bow, photos and changing" },
      { time: "2:00", title: "End of the session" },
    ],
    venue: {
      known: ["A working kendo dojo in Higashi-Nippori, Arakawa, about 10–12 minutes on foot from the north exit of JR Uguisudani station — the dojo's name and exact meeting point come with your confirmation", "Weekday mornings, usually starting at 10:00; no weekends or Japanese public holidays", "Changing space on site; come in everyday clothes, the uniform is provided", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "Private sessions for six adults or more, or for the price of six adults"],
      afterBooking: ["The venue's name, address and meeting point", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up in the hall",
    },
    notesLabel: "Everyone's age, and anything the instructors should know (optional)",
    notesHint: "e.g. two adults and two children of 10 and 12; a school group of 30; we would like Osaka instead of Tokyo",
    flow: [
      { title: "Choose a weekday and send your request", body: "Tell us your date, how many of you there are with everyone's age, and the city if it is not Tokyo. We check the date with the operator." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; the operator then books the venue, the instructors and the equipment, and cancellation terms start.  Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
    ],
    faq: [
      { q: "Do I need any kendo experience?", a: "No. The session is run for beginners of every age and fitness level; the instructors take you from dressing in the armour to a match." },
      { q: "What do we actually do?", a: "Put on the uniform and armour, take part in the bowing ceremony, hear what the samurai lived by, practise strikes, and finish with a match between participants." },
      { q: "When does it run?", a: "Weekday mornings, usually from 10:00. The tour does not run on weekends or Japanese public holidays, so plan for a weekday. The exact start time follows the venue and is confirmed with your quote." },
      { q: "Where is the venue?", a: "A working kendo dojo in Higashi-Nippori, Arakawa, about 10–12 minutes on foot from JR Uguisudani station (north exit). The dojo's name and the meeting point come with your confirmation." },
      { q: "Can children join?", a: "From age 9. Children aged 9 to 13 pay a reduced rate; from 14, the adult rate. Tell us everyone's age in your request and the quote applies it." },
      { q: "How large can the group be?", a: "From two to two hundred. Groups of 14 or more are quoted individually, with lighter equipment options (uniform and shinai without armour, or shinai only) and more instructors." },
      { q: "Can we have the session to ourselves?", a: "Yes, for six adults or more, or for the price of six adults." },
      { q: "Which languages?", a: "English and Japanese. For another language, bring your own interpreter or ask us." },
      { q: "Does the tour run outside Tokyo?", a: "Yes: Osaka, Kyoto, Nagoya, Okinawa, Kanazawa and Himeji. Tell us the city in your request; Nagoya and Okinawa sessions start in the early afternoon." },
      { q: "Anything we should know before we come?", a: "Follow the instructors' and staff's directions throughout: the dojo is a place of training, so keep voices down and leave what you find there untouched. Take off earrings and other accessories when you change. The men, the helmet, is hard to wear over glasses and can damage them, so remove them or wear contact lenses. Valuables stay with you inside the dojo. Never swing or strike with the shinai carelessly, and take care with partners who are smaller than you. Equipment comes in limited sizes; if nothing fits safely, the instructors offer an adapted programme. Don't push yourself: drink water and rest when you need to. The session is in English and Japanese; for other languages, bring your own interpreter." },
      { q: "Why do you need our height and gender?", a: "To prepare armour and uniforms in the right sizes. Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the session; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment is ordered, a smaller group is not refunded. Groups of 70 or more: free cancellation ends a month before." },
      { q: "How does booking work?", a: "Choose a weekday and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send; the operator then books the venue, instructors and equipment, and cancellation terms start." },
    ],
    whatYoullDo: ["Dress in kendo uniform and full armour", "Take part in the bowing ceremony and hear what the samurai lived by", "Practise footwork, the swing and the strike", "Finish with a match between participants, refereed by the instructors"],
    master: { title: "Your instructors", bio: "Kendo teachers of fifth to seventh dan with more than thirty years of practice, working for an operator that has brought visitors into Japanese dojos since 2016 and has been recognised with national tourism awards. The founder began kendo at five and competed through university and corporate kendo before starting the tour.", quote: "Unify your spirit, mind the manners, and kendo stays with you for life." },
    itinerary: ["0:00 — Into the armour", "0:20 — The bowing ceremony", "0:30 — What the samurai lived by", "0:45 — Striking practice", "1:20 — The match", "1:45 — Closing bow, photos and changing", "2:00 — End of the session"],
    goodToKnow: ["About 1.5 to 2 hours, weekday mornings (no weekends or public holidays), in a dojo in Arakawa near Uguisudani station.", "From age 9; reduced rate for ages 9–13. Two to two hundred guests.", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "English and Japanese."],
    story: { heading: "Ki, ken, tai", body: "A strike only counts in kendo when spirit, sword and body arrive together — ki-ken-tai-itchi. The instructors say it in the first ten minutes and you spend the rest of the session finding out what it means with your own hands." },
  },
  {
    // SAMURAI TRIP (Park For Us Inc.): the kendo experience tour it runs in
    // Osaka and other cities, from its e-mail of 2026-10-06 to us and its
    // public site (docs/EMAIL_TEMPLATES.md §K). Prices are its wholesale
    // adult retail rate including tax. Listing approved 2026-10-20;
    // operator identity remains private.
    slug: "osaka-kendo-experience-tour", city: "osaka", category: "kendo", bookingType: "request", status: "live",
    title: "Kendo Experience Tour in Osaka with Dan-ranked Instructors",
    tagline: "A two-hour kendo session for groups of two to two hundred, led by instructors of fifth to seventh dan: into the armour, the bowing ceremony, what the samurai lived by, striking practice and a match. Weekday mornings in a Osaka dojo arranged for your date; also run in Tokyo, Kyoto and other cities.",
    overview: [
      "This is the kendo tour that schools, companies and travelling families book when the whole group wants to hold a sword. It is run by an operator that has taken visitors into Japanese dojos since 2016 under the supervision of the All Japan Kendo Federation, with instructors who hold fifth to seventh dan and more than thirty years of kendo, and it scales from a couple to a coachload: every participant is dressed in armour, bows the way a dojo bows, learns what the samurai lived by, practises strikes and ends with a match.",
      "Sessions run on weekday mornings, usually from 10:00, in a working dojo or hall in Osaka that the operator chooses for your date from venues within thirty to fifty minutes of the city centre. The session is in English and Japanese; uniform, armour and shinai are lent, and you leave with a tenugui towel. The same tour runs in Tokyo, Kyoto, Nagoya, Okinawa, Kanazawa and Himeji — tell us where you will be.",
    ],
    duration: "About 1.5 to 2 hours", price: "¥27,500", priceUnit: "person", group: "Groups · 2–200 guests", ages: "Ages 9+ (reduced rate for ages 9–13)", area: "Osaka (dojo chosen for your date)",
    img: "/images/kendotour-line.jpg", alt: "A row of guests in kendo uniforms holding shinai out in front of them in a dojo, instructors beyond",
    gallery: [
      { img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up with shinai in a bright hall" },
      { img: "/images/kendotour-grip.jpg", alt: "A smiling instructor correcting a guest's grip, shinai crossed overhead" },
      { img: "/images/kendotour-sparring.jpg", alt: "Two guests in full armour sparring on the dojo floor while the group watches" },
      { img: "/images/kendotour-laugh.jpg", alt: "A guest in armour laughing as he clashes shinai with the instructor" },
      { img: "/images/kendotour-briefing.jpg", alt: "A group in kendo uniforms seated on the floor listening to the instructor's explanation" },
      { img: "/images/kendotour-seiza.jpg", alt: "Guests in dark uniforms kneeling in a row with eyes closed" },
    ],
    galleryNote: "Photos from the operator's tours.",
    partySize: { min: 2, max: 13 },
    scheduleNote: "Timings counted from the start of your session; the operator sets the exact flow for your group's size.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English and Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the session, Japan time. Free cancellation ends 15 days before; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment has been ordered for your group, the number of participants cannot be reduced for a refund. Groups of 70 or more book at least a month ahead, and their free cancellation ends a month before the date. If the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 7, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "2-hour session · Full armour and shinai · Dan-ranked instructor · Tenugui to keep",
    highlights: [
      { icon: "group", title: "From two to two hundred", body: "The same session for a couple or a whole school year: every participant in armour, instructors added as the group grows." },
      { icon: "chat", title: "Instructors of fifth to seventh dan", body: "Kendo teachers with more than thirty years of practice, explaining in English and Japanese what the samurai lived by and why the dojo bows." },
      { icon: "brush", title: "Armour, bow, strike, match", body: "Dressing in the armour, the bowing ceremony, striking practice and a match to finish, in a working dojo." },
      { icon: "flag", title: "Osaka, and six other cities", body: "Weekday mornings in Osaka; the tour also runs in Tokyo, Kyoto, Nagoya, Okinawa, Kanazawa and Himeji on request." },
    ],
    included: [
      "A session of about two hours led by dan-ranked instructors, in English and Japanese",
      "Kendo uniform, protective armour and shinai, all lent on site",
      "The dojo or hall, arranged for your date",
      "A tenugui towel to keep, and a bottle of water for groups of up to ten",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the venue (the meeting point comes with your confirmation)",
      "Interpreters for languages other than English and Japanese — bring your own, or ask us",
    ],
    schedule: [
      { time: "0:00", title: "Into the armour", body: "Uniform, hakama and the protective armour, fitted with the instructors' help." },
      { time: "0:20", title: "The bowing ceremony", body: "How a dojo begins, and why." },
      { time: "0:30", title: "What the samurai lived by", body: "A short talk on the samurai, kendo and the spirit behind the bow.", img: "/images/kendotour-briefing.jpg" },
      { time: "0:45", title: "Striking practice", body: "Footwork, the swing and the strike, repeated until they land together." },
      { time: "1:20", title: "The match", body: "Bouts between participants in full armour, with the instructors refereeing.", img: "/images/kendotour-sparring.jpg" },
      { time: "1:45", title: "Closing bow, photos and changing" },
      { time: "2:00", title: "End of the session" },
    ],
    venue: {
      known: ["A working kendo dojo or sports hall in Osaka, chosen by the operator for your date from venues within thirty to fifty minutes of the city centre — the meeting point comes with your confirmation; the venue itself cannot be chosen", "Weekday mornings, usually starting at 10:00; no weekends or Japanese public holidays", "Changing space on site; come in everyday clothes, the uniform is provided", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "Private sessions for six adults or more, or for the price of six adults"],
      afterBooking: ["The venue's name, address and meeting point", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up in the hall",
    },
    notesLabel: "Everyone's age, and anything the instructors should know (optional)",
    notesHint: "e.g. two adults and two children of 10 and 12; a school group of 30; we would like Kyoto instead of Osaka",
    flow: [
      { title: "Choose a weekday and send your request", body: "Tell us your date, how many of you there are with everyone's age, and the city if it is not Osaka. We check the date with the operator." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; the operator then books the venue, the instructors and the equipment, and cancellation terms start.  Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
    ],
    faq: [
      { q: "Do I need any kendo experience?", a: "No. The session is run for beginners of every age and fitness level; the instructors take you from dressing in the armour to a match." },
      { q: "What do we actually do?", a: "Put on the uniform and armour, take part in the bowing ceremony, hear what the samurai lived by, practise strikes, and finish with a match between participants." },
      { q: "When does it run?", a: "Weekday mornings, usually from 10:00. The tour does not run on weekends or Japanese public holidays, so plan for a weekday. The exact start time follows the venue and is confirmed with your quote." },
      { q: "Where is the venue?", a: "A kendo dojo or hall in Osaka within thirty to fifty minutes of the city centre, chosen by the operator for your date; the meeting point comes with your confirmation. The venue cannot be chosen." },
      { q: "Can children join?", a: "From age 9. Children aged 9 to 13 pay a reduced rate; from 14, the adult rate. Tell us everyone's age in your request and the quote applies it." },
      { q: "How large can the group be?", a: "From two to two hundred. Groups of 14 or more are quoted individually, with lighter equipment options (uniform and shinai without armour, or shinai only) and more instructors." },
      { q: "Can we have the session to ourselves?", a: "Yes, for six adults or more, or for the price of six adults." },
      { q: "Which languages?", a: "English and Japanese. For another language, bring your own interpreter or ask us." },
      { q: "Does the tour run outside Osaka?", a: "Yes: Tokyo, Kyoto, Nagoya, Okinawa, Kanazawa and Himeji. Tell us the city in your request; Nagoya and Okinawa sessions start in the early afternoon." },
      { q: "Anything we should know before we come?", a: "Follow the instructors' and staff's directions throughout: the dojo is a place of training, so keep voices down and leave what you find there untouched. Take off earrings and other accessories when you change. The men, the helmet, is hard to wear over glasses and can damage them, so remove them or wear contact lenses. Valuables stay with you inside the dojo. Never swing or strike with the shinai carelessly, and take care with partners who are smaller than you. Equipment comes in limited sizes; if nothing fits safely, the instructors offer an adapted programme. Don't push yourself: drink water and rest when you need to. The session is in English and Japanese; for other languages, bring your own interpreter." },
      { q: "Why do you need our height and gender?", a: "To prepare armour and uniforms in the right sizes. Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the session; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment is ordered, a smaller group is not refunded. Groups of 70 or more: free cancellation ends a month before." },
      { q: "How does booking work?", a: "Choose a weekday and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send; the operator then books the venue, instructors and equipment, and cancellation terms start." },
    ],
    whatYoullDo: ["Dress in kendo uniform and full armour", "Take part in the bowing ceremony and hear what the samurai lived by", "Practise footwork, the swing and the strike", "Finish with a match between participants, refereed by the instructors"],
    master: { title: "Your instructors", bio: "Kendo teachers of fifth to seventh dan with more than thirty years of practice, working for an operator that has brought visitors into Japanese dojos since 2016 and has been recognised with national tourism awards. The founder began kendo at five and competed through university and corporate kendo before starting the tour.", quote: "Unify your spirit, mind the manners, and kendo stays with you for life." },
    itinerary: ["0:00 — Into the armour", "0:20 — The bowing ceremony", "0:30 — What the samurai lived by", "0:45 — Striking practice", "1:20 — The match", "1:45 — Closing bow, photos and changing", "2:00 — End of the session"],
    goodToKnow: ["About 1.5 to 2 hours, weekday mornings (no weekends or public holidays); the venue is chosen for your date.", "From age 9; reduced rate for ages 9–13. Two to two hundred guests.", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "English and Japanese."],
    story: { heading: "Ki, ken, tai", body: "A strike only counts in kendo when spirit, sword and body arrive together — ki-ken-tai-itchi. The instructors say it in the first ten minutes and you spend the rest of the session finding out what it means with your own hands." },
  },
  {
    // SAMURAI TRIP (Park For Us Inc.): the kendo experience tour it runs in
    // Kyoto and other cities, from its e-mail of 2026-10-06 to us and its
    // public site (docs/EMAIL_TEMPLATES.md §K). Prices are its wholesale
    // adult retail rate including tax. Listing approved 2026-10-20;
    // operator identity remains private.
    slug: "kyoto-kendo-experience-tour", city: "kyoto", category: "kendo", bookingType: "request", status: "live",
    title: "Kendo Experience Tour in Kyoto with Dan-ranked Instructors",
    tagline: "A two-hour kendo session for groups of two to two hundred, led by instructors of fifth to seventh dan: into the armour, the bowing ceremony, what the samurai lived by, striking practice and a match. Weekday mornings in a Kyoto dojo arranged for your date; also run in Tokyo, Osaka and other cities.",
    overview: [
      "This is the kendo tour that schools, companies and travelling families book when the whole group wants to hold a sword. It is run by an operator that has taken visitors into Japanese dojos since 2016 under the supervision of the All Japan Kendo Federation, with instructors who hold fifth to seventh dan and more than thirty years of kendo, and it scales from a couple to a coachload: every participant is dressed in armour, bows the way a dojo bows, learns what the samurai lived by, practises strikes and ends with a match.",
      "Sessions run on weekday mornings, usually from 10:00, in a working dojo or hall in Kyoto that the operator chooses for your date from venues within thirty to fifty minutes of the city centre. The session is in English and Japanese; uniform, armour and shinai are lent, and you leave with a tenugui towel. The same tour runs in Tokyo, Osaka, Nagoya, Okinawa, Kanazawa and Himeji — tell us where you will be.",
    ],
    duration: "About 1.5 to 2 hours", price: "¥27,500", priceUnit: "person", group: "Groups · 2–200 guests", ages: "Ages 9+ (reduced rate for ages 9–13)", area: "Kyoto (dojo chosen for your date)",
    img: "/images/kendotour-line.jpg", alt: "A row of guests in kendo uniforms holding shinai out in front of them in a dojo, instructors beyond",
    gallery: [
      { img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up with shinai in a bright hall" },
      { img: "/images/kendotour-grip.jpg", alt: "A smiling instructor correcting a guest's grip, shinai crossed overhead" },
      { img: "/images/kendotour-sparring.jpg", alt: "Two guests in full armour sparring on the dojo floor while the group watches" },
      { img: "/images/kendotour-laugh.jpg", alt: "A guest in armour laughing as he clashes shinai with the instructor" },
      { img: "/images/kendotour-briefing.jpg", alt: "A group in kendo uniforms seated on the floor listening to the instructor's explanation" },
      { img: "/images/kendotour-seiza.jpg", alt: "Guests in dark uniforms kneeling in a row with eyes closed" },
    ],
    galleryNote: "Photos from the operator's tours.",
    partySize: { min: 2, max: 13 },
    scheduleNote: "Timings counted from the start of your session; the operator sets the exact flow for your group's size.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English and Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the session, Japan time. Free cancellation ends 15 days before; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment has been ordered for your group, the number of participants cannot be reduced for a refund. Groups of 70 or more book at least a month ahead, and their free cancellation ends a month before the date. If the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 7, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "2-hour session · Full armour and shinai · Dan-ranked instructor · Tenugui to keep",
    highlights: [
      { icon: "group", title: "From two to two hundred", body: "The same session for a couple or a whole school year: every participant in armour, instructors added as the group grows." },
      { icon: "chat", title: "Instructors of fifth to seventh dan", body: "Kendo teachers with more than thirty years of practice, explaining in English and Japanese what the samurai lived by and why the dojo bows." },
      { icon: "brush", title: "Armour, bow, strike, match", body: "Dressing in the armour, the bowing ceremony, striking practice and a match to finish, in a working dojo." },
      { icon: "flag", title: "Kyoto, and six other cities", body: "Weekday mornings in Kyoto; the tour also runs in Tokyo, Osaka, Nagoya, Okinawa, Kanazawa and Himeji on request." },
    ],
    included: [
      "A session of about two hours led by dan-ranked instructors, in English and Japanese",
      "Kendo uniform, protective armour and shinai, all lent on site",
      "The dojo or hall, arranged for your date",
      "A tenugui towel to keep, and a bottle of water for groups of up to ten",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the venue (the meeting point comes with your confirmation)",
      "Interpreters for languages other than English and Japanese — bring your own, or ask us",
    ],
    schedule: [
      { time: "0:00", title: "Into the armour", body: "Uniform, hakama and the protective armour, fitted with the instructors' help." },
      { time: "0:20", title: "The bowing ceremony", body: "How a dojo begins, and why." },
      { time: "0:30", title: "What the samurai lived by", body: "A short talk on the samurai, kendo and the spirit behind the bow.", img: "/images/kendotour-briefing.jpg" },
      { time: "0:45", title: "Striking practice", body: "Footwork, the swing and the strike, repeated until they land together." },
      { time: "1:20", title: "The match", body: "Bouts between participants in full armour, with the instructors refereeing.", img: "/images/kendotour-sparring.jpg" },
      { time: "1:45", title: "Closing bow, photos and changing" },
      { time: "2:00", title: "End of the session" },
    ],
    venue: {
      known: ["A working kendo dojo or sports hall in Kyoto, chosen by the operator for your date from venues within thirty to fifty minutes of the city centre — the meeting point comes with your confirmation; the venue itself cannot be chosen", "Weekday mornings, usually starting at 10:00; no weekends or Japanese public holidays", "Changing space on site; come in everyday clothes, the uniform is provided", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "Private sessions for six adults or more, or for the price of six adults"],
      afterBooking: ["The venue's name, address and meeting point", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up in the hall",
    },
    notesLabel: "Everyone's age, and anything the instructors should know (optional)",
    notesHint: "e.g. two adults and two children of 10 and 12; a school group of 30; we would like Osaka instead of Kyoto",
    flow: [
      { title: "Choose a weekday and send your request", body: "Tell us your date, how many of you there are with everyone's age, and the city if it is not Kyoto. We check the date with the operator." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; the operator then books the venue, the instructors and the equipment, and cancellation terms start.  Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
    ],
    faq: [
      { q: "Do I need any kendo experience?", a: "No. The session is run for beginners of every age and fitness level; the instructors take you from dressing in the armour to a match." },
      { q: "What do we actually do?", a: "Put on the uniform and armour, take part in the bowing ceremony, hear what the samurai lived by, practise strikes, and finish with a match between participants." },
      { q: "When does it run?", a: "Weekday mornings, usually from 10:00. The tour does not run on weekends or Japanese public holidays, so plan for a weekday. The exact start time follows the venue and is confirmed with your quote." },
      { q: "Where is the venue?", a: "A kendo dojo or hall in Kyoto within thirty to fifty minutes of the city centre, chosen by the operator for your date; the meeting point comes with your confirmation. The venue cannot be chosen." },
      { q: "Can children join?", a: "From age 9. Children aged 9 to 13 pay a reduced rate; from 14, the adult rate. Tell us everyone's age in your request and the quote applies it." },
      { q: "How large can the group be?", a: "From two to two hundred. Groups of 14 or more are quoted individually, with lighter equipment options (uniform and shinai without armour, or shinai only) and more instructors." },
      { q: "Can we have the session to ourselves?", a: "Yes, for six adults or more, or for the price of six adults." },
      { q: "Which languages?", a: "English and Japanese. For another language, bring your own interpreter or ask us." },
      { q: "Does the tour run outside Kyoto?", a: "Yes: Tokyo, Osaka, Nagoya, Okinawa, Kanazawa and Himeji. Tell us the city in your request; Nagoya and Okinawa sessions start in the early afternoon." },
      { q: "Anything we should know before we come?", a: "Follow the instructors' and staff's directions throughout: the dojo is a place of training, so keep voices down and leave what you find there untouched. Take off earrings and other accessories when you change. The men, the helmet, is hard to wear over glasses and can damage them, so remove them or wear contact lenses. Valuables stay with you inside the dojo. Never swing or strike with the shinai carelessly, and take care with partners who are smaller than you. Equipment comes in limited sizes; if nothing fits safely, the instructors offer an adapted programme. Don't push yourself: drink water and rest when you need to. The session is in English and Japanese; for other languages, bring your own interpreter." },
      { q: "Why do you need our height and gender?", a: "To prepare armour and uniforms in the right sizes. Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the session; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment is ordered, a smaller group is not refunded. Groups of 70 or more: free cancellation ends a month before." },
      { q: "How does booking work?", a: "Choose a weekday and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send; the operator then books the venue, instructors and equipment, and cancellation terms start." },
    ],
    whatYoullDo: ["Dress in kendo uniform and full armour", "Take part in the bowing ceremony and hear what the samurai lived by", "Practise footwork, the swing and the strike", "Finish with a match between participants, refereed by the instructors"],
    master: { title: "Your instructors", bio: "Kendo teachers of fifth to seventh dan with more than thirty years of practice, working for an operator that has brought visitors into Japanese dojos since 2016 and has been recognised with national tourism awards. The founder began kendo at five and competed through university and corporate kendo before starting the tour.", quote: "Unify your spirit, mind the manners, and kendo stays with you for life." },
    itinerary: ["0:00 — Into the armour", "0:20 — The bowing ceremony", "0:30 — What the samurai lived by", "0:45 — Striking practice", "1:20 — The match", "1:45 — Closing bow, photos and changing", "2:00 — End of the session"],
    goodToKnow: ["About 1.5 to 2 hours, weekday mornings (no weekends or public holidays); the venue is chosen for your date.", "From age 9; reduced rate for ages 9–13. Two to two hundred guests.", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "English and Japanese."],
    story: { heading: "Ki, ken, tai", body: "A strike only counts in kendo when spirit, sword and body arrive together — ki-ken-tai-itchi. The instructors say it in the first ten minutes and you spend the rest of the session finding out what it means with your own hands." },
  },
  {
    // SAMURAI TRIP (Park For Us Inc.): the kendo experience tour it runs in
    // Nagoya and other cities, from its e-mail of 2026-10-06 to us and its
    // public site (docs/EMAIL_TEMPLATES.md §K). Prices are its wholesale
    // adult retail rate including tax. Listing approved 2026-10-20;
    // operator identity remains private.
    slug: "nagoya-kendo-experience-tour", city: "nagoya", category: "kendo", bookingType: "request", status: "live",
    title: "Kendo Experience Tour in Nagoya with Dan-ranked Instructors",
    tagline: "A two-hour kendo session for groups of two to two hundred, led by instructors of fifth to seventh dan: into the armour, the bowing ceremony, what the samurai lived by, striking practice and a match. Weekday afternoons in a Nagoya dojo arranged for your date; also run in Tokyo, Osaka and other cities.",
    overview: [
      "This is the kendo tour that schools, companies and travelling families book when the whole group wants to hold a sword. It is run by an operator that has taken visitors into Japanese dojos since 2016 under the supervision of the All Japan Kendo Federation, with instructors who hold fifth to seventh dan and more than thirty years of kendo, and it scales from a couple to a coachload: every participant is dressed in armour, bows the way a dojo bows, learns what the samurai lived by, practises strikes and ends with a match.",
      "Sessions run on weekday afternoons, usually from 13:30, in a working dojo or hall in Nagoya that the operator chooses for your date from venues within thirty to fifty minutes of the city centre. The session is in English and Japanese; uniform, armour and shinai are lent, and you leave with a tenugui towel. The same tour runs in Tokyo, Osaka, Kyoto, Okinawa, Kanazawa and Himeji — tell us where you will be.",
    ],
    duration: "About 1.5 to 2 hours", price: "¥27,500", priceUnit: "person", group: "Groups · 2–200 guests", ages: "Ages 9+ (reduced rate for ages 9–13)", area: "Nagoya (dojo chosen for your date)",
    img: "/images/kendotour-line.jpg", alt: "A row of guests in kendo uniforms holding shinai out in front of them in a dojo, instructors beyond",
    gallery: [
      { img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up with shinai in a bright hall" },
      { img: "/images/kendotour-grip.jpg", alt: "A smiling instructor correcting a guest's grip, shinai crossed overhead" },
      { img: "/images/kendotour-sparring.jpg", alt: "Two guests in full armour sparring on the dojo floor while the group watches" },
      { img: "/images/kendotour-laugh.jpg", alt: "A guest in armour laughing as he clashes shinai with the instructor" },
      { img: "/images/kendotour-briefing.jpg", alt: "A group in kendo uniforms seated on the floor listening to the instructor's explanation" },
      { img: "/images/kendotour-seiza.jpg", alt: "Guests in dark uniforms kneeling in a row with eyes closed" },
    ],
    galleryNote: "Photos from the operator's tours.",
    partySize: { min: 2, max: 13 },
    scheduleNote: "Timings counted from the start of your session; the operator sets the exact flow for your group's size.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English and Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the session, Japan time. Free cancellation ends 15 days before; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment has been ordered for your group, the number of participants cannot be reduced for a refund. Groups of 70 or more book at least a month ahead, and their free cancellation ends a month before the date. If the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 7, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "2-hour session · Full armour and shinai · Dan-ranked instructor · Tenugui to keep",
    highlights: [
      { icon: "group", title: "From two to two hundred", body: "The same session for a couple or a whole school year: every participant in armour, instructors added as the group grows." },
      { icon: "chat", title: "Instructors of fifth to seventh dan", body: "Kendo teachers with more than thirty years of practice, explaining in English and Japanese what the samurai lived by and why the dojo bows." },
      { icon: "brush", title: "Armour, bow, strike, match", body: "Dressing in the armour, the bowing ceremony, striking practice and a match to finish, in a working dojo." },
      { icon: "flag", title: "Nagoya, and six other cities", body: "Weekday afternoons in Nagoya; the tour also runs in Tokyo, Osaka, Kyoto, Okinawa, Kanazawa and Himeji on request." },
    ],
    included: [
      "A session of about two hours led by dan-ranked instructors, in English and Japanese",
      "Kendo uniform, protective armour and shinai, all lent on site",
      "The dojo or hall, arranged for your date",
      "A tenugui towel to keep, and a bottle of water for groups of up to ten",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the venue (the meeting point comes with your confirmation)",
      "Interpreters for languages other than English and Japanese — bring your own, or ask us",
    ],
    schedule: [
      { time: "0:00", title: "Into the armour", body: "Uniform, hakama and the protective armour, fitted with the instructors' help." },
      { time: "0:20", title: "The bowing ceremony", body: "How a dojo begins, and why." },
      { time: "0:30", title: "What the samurai lived by", body: "A short talk on the samurai, kendo and the spirit behind the bow.", img: "/images/kendotour-briefing.jpg" },
      { time: "0:45", title: "Striking practice", body: "Footwork, the swing and the strike, repeated until they land together." },
      { time: "1:20", title: "The match", body: "Bouts between participants in full armour, with the instructors refereeing.", img: "/images/kendotour-sparring.jpg" },
      { time: "1:45", title: "Closing bow, photos and changing" },
      { time: "2:00", title: "End of the session" },
    ],
    venue: {
      known: ["A working kendo dojo or sports hall in Nagoya, chosen by the operator for your date from venues within thirty to fifty minutes of the city centre — the meeting point comes with your confirmation; the venue itself cannot be chosen", "Weekday afternoons, usually starting at 13:30; no weekends or Japanese public holidays", "Changing space on site; come in everyday clothes, the uniform is provided", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "Private sessions for six adults or more, or for the price of six adults"],
      afterBooking: ["The venue's name, address and meeting point", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up in the hall",
    },
    notesLabel: "Everyone's age, and anything the instructors should know (optional)",
    notesHint: "e.g. two adults and two children of 10 and 12; a school group of 30; we would like Osaka instead of Nagoya",
    flow: [
      { title: "Choose a weekday and send your request", body: "Tell us your date, how many of you there are with everyone's age, and the city if it is not Nagoya. We check the date with the operator." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; the operator then books the venue, the instructors and the equipment, and cancellation terms start.  Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
    ],
    faq: [
      { q: "Do I need any kendo experience?", a: "No. The session is run for beginners of every age and fitness level; the instructors take you from dressing in the armour to a match." },
      { q: "What do we actually do?", a: "Put on the uniform and armour, take part in the bowing ceremony, hear what the samurai lived by, practise strikes, and finish with a match between participants." },
      { q: "When does it run?", a: "Weekday afternoons, usually from 13:30. The tour does not run on weekends or Japanese public holidays, so plan for a weekday. The exact start time follows the venue and is confirmed with your quote." },
      { q: "Where is the venue?", a: "A kendo dojo or hall in Nagoya within thirty to fifty minutes of the city centre, chosen by the operator for your date; the meeting point comes with your confirmation. The venue cannot be chosen." },
      { q: "Can children join?", a: "From age 9. Children aged 9 to 13 pay a reduced rate; from 14, the adult rate. Tell us everyone's age in your request and the quote applies it." },
      { q: "How large can the group be?", a: "From two to two hundred. Groups of 14 or more are quoted individually, with lighter equipment options (uniform and shinai without armour, or shinai only) and more instructors." },
      { q: "Can we have the session to ourselves?", a: "Yes, for six adults or more, or for the price of six adults." },
      { q: "Which languages?", a: "English and Japanese. For another language, bring your own interpreter or ask us." },
      { q: "Does the tour run outside Nagoya?", a: "Yes: Tokyo, Osaka, Kyoto, Okinawa, Kanazawa and Himeji. Tell us the city in your request; Okinawa also starts in the early afternoon; the other cities run in the morning." },
      { q: "Anything we should know before we come?", a: "Follow the instructors' and staff's directions throughout: the dojo is a place of training, so keep voices down and leave what you find there untouched. Take off earrings and other accessories when you change. The men, the helmet, is hard to wear over glasses and can damage them, so remove them or wear contact lenses. Valuables stay with you inside the dojo. Never swing or strike with the shinai carelessly, and take care with partners who are smaller than you. Equipment comes in limited sizes; if nothing fits safely, the instructors offer an adapted programme. Don't push yourself: drink water and rest when you need to. The session is in English and Japanese; for other languages, bring your own interpreter." },
      { q: "Why do you need our height and gender?", a: "To prepare armour and uniforms in the right sizes. Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the session; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment is ordered, a smaller group is not refunded. Groups of 70 or more: free cancellation ends a month before." },
      { q: "How does booking work?", a: "Choose a weekday and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send; the operator then books the venue, instructors and equipment, and cancellation terms start." },
    ],
    whatYoullDo: ["Dress in kendo uniform and full armour", "Take part in the bowing ceremony and hear what the samurai lived by", "Practise footwork, the swing and the strike", "Finish with a match between participants, refereed by the instructors"],
    master: { title: "Your instructors", bio: "Kendo teachers of fifth to seventh dan with more than thirty years of practice, working for an operator that has brought visitors into Japanese dojos since 2016 and has been recognised with national tourism awards. The founder began kendo at five and competed through university and corporate kendo before starting the tour.", quote: "Unify your spirit, mind the manners, and kendo stays with you for life." },
    itinerary: ["0:00 — Into the armour", "0:20 — The bowing ceremony", "0:30 — What the samurai lived by", "0:45 — Striking practice", "1:20 — The match", "1:45 — Closing bow, photos and changing", "2:00 — End of the session"],
    goodToKnow: ["About 1.5 to 2 hours, weekday afternoons (no weekends or public holidays); the venue is chosen for your date.", "From age 9; reduced rate for ages 9–13. Two to two hundred guests.", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "English and Japanese."],
    story: { heading: "Ki, ken, tai", body: "A strike only counts in kendo when spirit, sword and body arrive together — ki-ken-tai-itchi. The instructors say it in the first ten minutes and you spend the rest of the session finding out what it means with your own hands." },
  },
  {
    // SAMURAI TRIP (Park For Us Inc.): the kendo experience tour it runs in
    // Okinawa and other cities, from its e-mail of 2026-10-06 to us and its
    // public site (docs/EMAIL_TEMPLATES.md §K). Prices are its wholesale
    // adult retail rate including tax. Listing approved 2026-10-20;
    // operator identity remains private.
    slug: "okinawa-kendo-experience-tour", city: "okinawa", category: "kendo", bookingType: "request", status: "live",
    title: "Kendo Experience Tour in Okinawa with Dan-ranked Instructors",
    tagline: "A two-hour kendo session for groups of two to two hundred, led by instructors of fifth to seventh dan: into the armour, the bowing ceremony, what the samurai lived by, striking practice and a match. Weekday afternoons in a Okinawa dojo arranged for your date; also run in Tokyo, Osaka and other cities.",
    overview: [
      "This is the kendo tour that schools, companies and travelling families book when the whole group wants to hold a sword. It is run by an operator that has taken visitors into Japanese dojos since 2016 under the supervision of the All Japan Kendo Federation, with instructors who hold fifth to seventh dan and more than thirty years of kendo, and it scales from a couple to a coachload: every participant is dressed in armour, bows the way a dojo bows, learns what the samurai lived by, practises strikes and ends with a match.",
      "Sessions run on weekday afternoons, usually from 13:00, in a working dojo or hall in Okinawa that the operator chooses for your date from venues within thirty to fifty minutes of the city centre. The session is in English and Japanese; uniform, armour and shinai are lent, and you leave with a tenugui towel. The same tour runs in Tokyo, Osaka, Kyoto, Nagoya, Kanazawa and Himeji — tell us where you will be.",
    ],
    duration: "About 1.5 to 2 hours", price: "¥27,500", priceUnit: "person", group: "Groups · 2–200 guests", ages: "Ages 9+ (reduced rate for ages 9–13)", area: "Okinawa (dojo chosen for your date)",
    img: "/images/kendotour-line.jpg", alt: "A row of guests in kendo uniforms holding shinai out in front of them in a dojo, instructors beyond",
    gallery: [
      { img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up with shinai in a bright hall" },
      { img: "/images/kendotour-grip.jpg", alt: "A smiling instructor correcting a guest's grip, shinai crossed overhead" },
      { img: "/images/kendotour-sparring.jpg", alt: "Two guests in full armour sparring on the dojo floor while the group watches" },
      { img: "/images/kendotour-laugh.jpg", alt: "A guest in armour laughing as he clashes shinai with the instructor" },
      { img: "/images/kendotour-briefing.jpg", alt: "A group in kendo uniforms seated on the floor listening to the instructor's explanation" },
      { img: "/images/kendotour-seiza.jpg", alt: "Guests in dark uniforms kneeling in a row with eyes closed" },
    ],
    galleryNote: "Photos from the operator's tours.",
    partySize: { min: 2, max: 13 },
    scheduleNote: "Timings counted from the start of your session; the operator sets the exact flow for your group's size.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English and Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the session, Japan time. Free cancellation ends 15 days before; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment has been ordered for your group, the number of participants cannot be reduced for a refund. Groups of 70 or more book at least a month ahead, and their free cancellation ends a month before the date. If the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 7, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "2-hour session · Full armour and shinai · Dan-ranked instructor · Tenugui to keep",
    highlights: [
      { icon: "group", title: "From two to two hundred", body: "The same session for a couple or a whole school year: every participant in armour, instructors added as the group grows." },
      { icon: "chat", title: "Instructors of fifth to seventh dan", body: "Kendo teachers with more than thirty years of practice, explaining in English and Japanese what the samurai lived by and why the dojo bows." },
      { icon: "brush", title: "Armour, bow, strike, match", body: "Dressing in the armour, the bowing ceremony, striking practice and a match to finish, in a working dojo." },
      { icon: "flag", title: "Okinawa, and six other cities", body: "Weekday afternoons in Okinawa; the tour also runs in Tokyo, Osaka, Kyoto, Nagoya, Kanazawa and Himeji on request." },
    ],
    included: [
      "A session of about two hours led by dan-ranked instructors, in English and Japanese",
      "Kendo uniform, protective armour and shinai, all lent on site",
      "The dojo or hall, arranged for your date",
      "A tenugui towel to keep, and a bottle of water for groups of up to ten",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the venue (the meeting point comes with your confirmation)",
      "Interpreters for languages other than English and Japanese — bring your own, or ask us",
    ],
    schedule: [
      { time: "0:00", title: "Into the armour", body: "Uniform, hakama and the protective armour, fitted with the instructors' help." },
      { time: "0:20", title: "The bowing ceremony", body: "How a dojo begins, and why." },
      { time: "0:30", title: "What the samurai lived by", body: "A short talk on the samurai, kendo and the spirit behind the bow.", img: "/images/kendotour-briefing.jpg" },
      { time: "0:45", title: "Striking practice", body: "Footwork, the swing and the strike, repeated until they land together." },
      { time: "1:20", title: "The match", body: "Bouts between participants in full armour, with the instructors refereeing.", img: "/images/kendotour-sparring.jpg" },
      { time: "1:45", title: "Closing bow, photos and changing" },
      { time: "2:00", title: "End of the session" },
    ],
    venue: {
      known: ["A working kendo dojo or sports hall in Okinawa, chosen by the operator for your date from venues within thirty to fifty minutes of the city centre — the meeting point comes with your confirmation; the venue itself cannot be chosen", "Weekday afternoons, usually starting at 13:00; no weekends or Japanese public holidays", "Changing space on site; come in everyday clothes, the uniform is provided", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "Private sessions for six adults or more, or for the price of six adults"],
      afterBooking: ["The venue's name, address and meeting point", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up in the hall",
    },
    notesLabel: "Everyone's age, and anything the instructors should know (optional)",
    notesHint: "e.g. two adults and two children of 10 and 12; a school group of 30; we would like Osaka instead of Okinawa",
    flow: [
      { title: "Choose a weekday and send your request", body: "Tell us your date, how many of you there are with everyone's age, and the city if it is not Okinawa. We check the date with the operator." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; the operator then books the venue, the instructors and the equipment, and cancellation terms start.  Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
    ],
    faq: [
      { q: "Do I need any kendo experience?", a: "No. The session is run for beginners of every age and fitness level; the instructors take you from dressing in the armour to a match." },
      { q: "What do we actually do?", a: "Put on the uniform and armour, take part in the bowing ceremony, hear what the samurai lived by, practise strikes, and finish with a match between participants." },
      { q: "When does it run?", a: "Weekday afternoons, usually from 13:00. The tour does not run on weekends or Japanese public holidays, so plan for a weekday. The exact start time follows the venue and is confirmed with your quote." },
      { q: "Where is the venue?", a: "A kendo dojo or hall in Okinawa within thirty to fifty minutes of the city centre, chosen by the operator for your date; the meeting point comes with your confirmation. The venue cannot be chosen." },
      { q: "Can children join?", a: "From age 9. Children aged 9 to 13 pay a reduced rate; from 14, the adult rate. Tell us everyone's age in your request and the quote applies it." },
      { q: "How large can the group be?", a: "From two to two hundred. Groups of 14 or more are quoted individually, with lighter equipment options (uniform and shinai without armour, or shinai only) and more instructors." },
      { q: "Can we have the session to ourselves?", a: "Yes, for six adults or more, or for the price of six adults." },
      { q: "Which languages?", a: "English and Japanese. For another language, bring your own interpreter or ask us." },
      { q: "Does the tour run outside Okinawa?", a: "Yes: Tokyo, Osaka, Kyoto, Nagoya, Kanazawa and Himeji. Tell us the city in your request; Nagoya also starts in the early afternoon; the other cities run in the morning." },
      { q: "Anything we should know before we come?", a: "Follow the instructors' and staff's directions throughout: the dojo is a place of training, so keep voices down and leave what you find there untouched. Take off earrings and other accessories when you change. The men, the helmet, is hard to wear over glasses and can damage them, so remove them or wear contact lenses. Valuables stay with you inside the dojo. Never swing or strike with the shinai carelessly, and take care with partners who are smaller than you. Equipment comes in limited sizes; if nothing fits safely, the instructors offer an adapted programme. Don't push yourself: drink water and rest when you need to. The session is in English and Japanese; for other languages, bring your own interpreter." },
      { q: "Why do you need our height and gender?", a: "To prepare armour and uniforms in the right sizes. Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the session; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment is ordered, a smaller group is not refunded. Groups of 70 or more: free cancellation ends a month before." },
      { q: "How does booking work?", a: "Choose a weekday and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send; the operator then books the venue, instructors and equipment, and cancellation terms start." },
    ],
    whatYoullDo: ["Dress in kendo uniform and full armour", "Take part in the bowing ceremony and hear what the samurai lived by", "Practise footwork, the swing and the strike", "Finish with a match between participants, refereed by the instructors"],
    master: { title: "Your instructors", bio: "Kendo teachers of fifth to seventh dan with more than thirty years of practice, working for an operator that has brought visitors into Japanese dojos since 2016 and has been recognised with national tourism awards. The founder began kendo at five and competed through university and corporate kendo before starting the tour.", quote: "Unify your spirit, mind the manners, and kendo stays with you for life." },
    itinerary: ["0:00 — Into the armour", "0:20 — The bowing ceremony", "0:30 — What the samurai lived by", "0:45 — Striking practice", "1:20 — The match", "1:45 — Closing bow, photos and changing", "2:00 — End of the session"],
    goodToKnow: ["About 1.5 to 2 hours, weekday afternoons (no weekends or public holidays); the venue is chosen for your date.", "From age 9; reduced rate for ages 9–13. Two to two hundred guests.", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "English and Japanese."],
    story: { heading: "Ki, ken, tai", body: "A strike only counts in kendo when spirit, sword and body arrive together — ki-ken-tai-itchi. The instructors say it in the first ten minutes and you spend the rest of the session finding out what it means with your own hands." },
  },
  {
    // SAMURAI TRIP (Park For Us Inc.): the kendo experience tour it runs in
    // Kanazawa and other cities, from its e-mail of 2026-10-06 to us and its
    // public site (docs/EMAIL_TEMPLATES.md §K). Prices are its wholesale
    // adult retail rate including tax. Listing approved 2026-10-20;
    // operator identity remains private.
    slug: "kanazawa-kendo-experience-tour", city: "kanazawa", category: "kendo", bookingType: "request", status: "live",
    title: "Kendo Experience Tour in Kanazawa with Dan-ranked Instructors",
    tagline: "A two-hour kendo session for groups of two to two hundred, led by instructors of fifth to seventh dan: into the armour, the bowing ceremony, what the samurai lived by, striking practice and a match. Weekday mornings in a Kanazawa dojo arranged for your date; also run in Tokyo, Osaka and other cities.",
    overview: [
      "This is the kendo tour that schools, companies and travelling families book when the whole group wants to hold a sword. It is run by an operator that has taken visitors into Japanese dojos since 2016 under the supervision of the All Japan Kendo Federation, with instructors who hold fifth to seventh dan and more than thirty years of kendo, and it scales from a couple to a coachload: every participant is dressed in armour, bows the way a dojo bows, learns what the samurai lived by, practises strikes and ends with a match.",
      "Sessions run on weekday mornings, usually from 10:00, in a working dojo or hall in Kanazawa that the operator chooses for your date from venues within thirty to fifty minutes of the city centre. The session is in English and Japanese; uniform, armour and shinai are lent, and you leave with a tenugui towel. The same tour runs in Tokyo, Osaka, Kyoto, Nagoya, Okinawa and Himeji — tell us where you will be.",
    ],
    duration: "About 1.5 to 2 hours", price: "¥27,500", priceUnit: "person", group: "Groups · 2–200 guests", ages: "Ages 9+ (reduced rate for ages 9–13)", area: "Kanazawa (dojo chosen for your date)",
    img: "/images/kendotour-line.jpg", alt: "A row of guests in kendo uniforms holding shinai out in front of them in a dojo, instructors beyond",
    gallery: [
      { img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up with shinai in a bright hall" },
      { img: "/images/kendotour-grip.jpg", alt: "A smiling instructor correcting a guest's grip, shinai crossed overhead" },
      { img: "/images/kendotour-sparring.jpg", alt: "Two guests in full armour sparring on the dojo floor while the group watches" },
      { img: "/images/kendotour-laugh.jpg", alt: "A guest in armour laughing as he clashes shinai with the instructor" },
      { img: "/images/kendotour-briefing.jpg", alt: "A group in kendo uniforms seated on the floor listening to the instructor's explanation" },
      { img: "/images/kendotour-seiza.jpg", alt: "Guests in dark uniforms kneeling in a row with eyes closed" },
    ],
    galleryNote: "Photos from the operator's tours.",
    partySize: { min: 2, max: 13 },
    scheduleNote: "Timings counted from the start of your session; the operator sets the exact flow for your group's size.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English and Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the session, Japan time. Free cancellation ends 15 days before; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment has been ordered for your group, the number of participants cannot be reduced for a refund. Groups of 70 or more book at least a month ahead, and their free cancellation ends a month before the date. If the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 7, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "2-hour session · Full armour and shinai · Dan-ranked instructor · Tenugui to keep",
    highlights: [
      { icon: "group", title: "From two to two hundred", body: "The same session for a couple or a whole school year: every participant in armour, instructors added as the group grows." },
      { icon: "chat", title: "Instructors of fifth to seventh dan", body: "Kendo teachers with more than thirty years of practice, explaining in English and Japanese what the samurai lived by and why the dojo bows." },
      { icon: "brush", title: "Armour, bow, strike, match", body: "Dressing in the armour, the bowing ceremony, striking practice and a match to finish, in a working dojo." },
      { icon: "flag", title: "Kanazawa, and six other cities", body: "Weekday mornings in Kanazawa; the tour also runs in Tokyo, Osaka, Kyoto, Nagoya, Okinawa and Himeji on request." },
    ],
    included: [
      "A session of about two hours led by dan-ranked instructors, in English and Japanese",
      "Kendo uniform, protective armour and shinai, all lent on site",
      "The dojo or hall, arranged for your date",
      "A tenugui towel to keep, and a bottle of water for groups of up to ten",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the venue (the meeting point comes with your confirmation)",
      "Interpreters for languages other than English and Japanese — bring your own, or ask us",
    ],
    schedule: [
      { time: "0:00", title: "Into the armour", body: "Uniform, hakama and the protective armour, fitted with the instructors' help." },
      { time: "0:20", title: "The bowing ceremony", body: "How a dojo begins, and why." },
      { time: "0:30", title: "What the samurai lived by", body: "A short talk on the samurai, kendo and the spirit behind the bow.", img: "/images/kendotour-briefing.jpg" },
      { time: "0:45", title: "Striking practice", body: "Footwork, the swing and the strike, repeated until they land together." },
      { time: "1:20", title: "The match", body: "Bouts between participants in full armour, with the instructors refereeing.", img: "/images/kendotour-sparring.jpg" },
      { time: "1:45", title: "Closing bow, photos and changing" },
      { time: "2:00", title: "End of the session" },
    ],
    venue: {
      known: ["A working kendo dojo or sports hall in Kanazawa, chosen by the operator for your date from venues within thirty to fifty minutes of the city centre — the meeting point comes with your confirmation; the venue itself cannot be chosen", "Weekday mornings, usually starting at 10:00; no weekends or Japanese public holidays", "Changing space on site; come in everyday clothes, the uniform is provided", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "Private sessions for six adults or more, or for the price of six adults"],
      afterBooking: ["The venue's name, address and meeting point", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up in the hall",
    },
    notesLabel: "Everyone's age, and anything the instructors should know (optional)",
    notesHint: "e.g. two adults and two children of 10 and 12; a school group of 30; we would like Osaka instead of Kanazawa",
    flow: [
      { title: "Choose a weekday and send your request", body: "Tell us your date, how many of you there are with everyone's age, and the city if it is not Kanazawa. We check the date with the operator." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; the operator then books the venue, the instructors and the equipment, and cancellation terms start.  Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
    ],
    faq: [
      { q: "Do I need any kendo experience?", a: "No. The session is run for beginners of every age and fitness level; the instructors take you from dressing in the armour to a match." },
      { q: "What do we actually do?", a: "Put on the uniform and armour, take part in the bowing ceremony, hear what the samurai lived by, practise strikes, and finish with a match between participants." },
      { q: "When does it run?", a: "Weekday mornings, usually from 10:00. The tour does not run on weekends or Japanese public holidays, so plan for a weekday. The exact start time follows the venue and is confirmed with your quote." },
      { q: "Where is the venue?", a: "A kendo dojo or hall in Kanazawa within thirty to fifty minutes of the city centre, chosen by the operator for your date; the meeting point comes with your confirmation. The venue cannot be chosen." },
      { q: "Can children join?", a: "From age 9. Children aged 9 to 13 pay a reduced rate; from 14, the adult rate. Tell us everyone's age in your request and the quote applies it." },
      { q: "How large can the group be?", a: "From two to two hundred. Groups of 14 or more are quoted individually, with lighter equipment options (uniform and shinai without armour, or shinai only) and more instructors." },
      { q: "Can we have the session to ourselves?", a: "Yes, for six adults or more, or for the price of six adults." },
      { q: "Which languages?", a: "English and Japanese. For another language, bring your own interpreter or ask us." },
      { q: "Does the tour run outside Kanazawa?", a: "Yes: Tokyo, Osaka, Kyoto, Nagoya, Okinawa and Himeji. Tell us the city in your request; Nagoya and Okinawa sessions start in the early afternoon." },
      { q: "Anything we should know before we come?", a: "Follow the instructors' and staff's directions throughout: the dojo is a place of training, so keep voices down and leave what you find there untouched. Take off earrings and other accessories when you change. The men, the helmet, is hard to wear over glasses and can damage them, so remove them or wear contact lenses. Valuables stay with you inside the dojo. Never swing or strike with the shinai carelessly, and take care with partners who are smaller than you. Equipment comes in limited sizes; if nothing fits safely, the instructors offer an adapted programme. Don't push yourself: drink water and rest when you need to. The session is in English and Japanese; for other languages, bring your own interpreter." },
      { q: "Why do you need our height and gender?", a: "To prepare armour and uniforms in the right sizes. Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the session; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment is ordered, a smaller group is not refunded. Groups of 70 or more: free cancellation ends a month before." },
      { q: "How does booking work?", a: "Choose a weekday and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send; the operator then books the venue, instructors and equipment, and cancellation terms start." },
    ],
    whatYoullDo: ["Dress in kendo uniform and full armour", "Take part in the bowing ceremony and hear what the samurai lived by", "Practise footwork, the swing and the strike", "Finish with a match between participants, refereed by the instructors"],
    master: { title: "Your instructors", bio: "Kendo teachers of fifth to seventh dan with more than thirty years of practice, working for an operator that has brought visitors into Japanese dojos since 2016 and has been recognised with national tourism awards. The founder began kendo at five and competed through university and corporate kendo before starting the tour.", quote: "Unify your spirit, mind the manners, and kendo stays with you for life." },
    itinerary: ["0:00 — Into the armour", "0:20 — The bowing ceremony", "0:30 — What the samurai lived by", "0:45 — Striking practice", "1:20 — The match", "1:45 — Closing bow, photos and changing", "2:00 — End of the session"],
    goodToKnow: ["About 1.5 to 2 hours, weekday mornings (no weekends or public holidays); the venue is chosen for your date.", "From age 9; reduced rate for ages 9–13. Two to two hundred guests.", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "English and Japanese."],
    story: { heading: "Ki, ken, tai", body: "A strike only counts in kendo when spirit, sword and body arrive together — ki-ken-tai-itchi. The instructors say it in the first ten minutes and you spend the rest of the session finding out what it means with your own hands." },
  },
  {
    // SAMURAI TRIP (Park For Us Inc.): the kendo experience tour it runs in
    // Himeji and other cities, from its e-mail of 2026-10-06 to us and its
    // public site (docs/EMAIL_TEMPLATES.md §K). Prices are its wholesale
    // adult retail rate including tax. Listing approved 2026-10-20;
    // operator identity remains private.
    slug: "himeji-kendo-experience-tour", city: "himeji", category: "kendo", bookingType: "request", status: "live",
    title: "Kendo Experience Tour in Himeji with Dan-ranked Instructors",
    tagline: "A two-hour kendo session for groups of two to two hundred, led by instructors of fifth to seventh dan: into the armour, the bowing ceremony, what the samurai lived by, striking practice and a match. Weekday mornings in a Himeji dojo arranged for your date; also run in Tokyo, Osaka and other cities.",
    overview: [
      "This is the kendo tour that schools, companies and travelling families book when the whole group wants to hold a sword. It is run by an operator that has taken visitors into Japanese dojos since 2016 under the supervision of the All Japan Kendo Federation, with instructors who hold fifth to seventh dan and more than thirty years of kendo, and it scales from a couple to a coachload: every participant is dressed in armour, bows the way a dojo bows, learns what the samurai lived by, practises strikes and ends with a match.",
      "Sessions run on weekday mornings, usually from 10:00, in a working dojo or hall in Himeji that the operator chooses for your date from venues within thirty to fifty minutes of the city centre. The session is in English and Japanese; uniform, armour and shinai are lent, and you leave with a tenugui towel. The same tour runs in Tokyo, Osaka, Kyoto, Nagoya, Okinawa and Kanazawa — tell us where you will be.",
    ],
    duration: "About 1.5 to 2 hours", price: "¥27,500", priceUnit: "person", group: "Groups · 2–200 guests", ages: "Ages 9+ (reduced rate for ages 9–13)", area: "Himeji (dojo chosen for your date)",
    img: "/images/kendotour-line.jpg", alt: "A row of guests in kendo uniforms holding shinai out in front of them in a dojo, instructors beyond",
    gallery: [
      { img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up with shinai in a bright hall" },
      { img: "/images/kendotour-grip.jpg", alt: "A smiling instructor correcting a guest's grip, shinai crossed overhead" },
      { img: "/images/kendotour-sparring.jpg", alt: "Two guests in full armour sparring on the dojo floor while the group watches" },
      { img: "/images/kendotour-laugh.jpg", alt: "A guest in armour laughing as he clashes shinai with the instructor" },
      { img: "/images/kendotour-briefing.jpg", alt: "A group in kendo uniforms seated on the floor listening to the instructor's explanation" },
      { img: "/images/kendotour-seiza.jpg", alt: "Guests in dark uniforms kneeling in a row with eyes closed" },
    ],
    galleryNote: "Photos from the operator's tours.",
    partySize: { min: 2, max: 13 },
    scheduleNote: "Timings counted from the start of your session; the operator sets the exact flow for your group's size.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English and Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the session, Japan time. Free cancellation ends 15 days before; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment has been ordered for your group, the number of participants cannot be reduced for a refund. Groups of 70 or more book at least a month ahead, and their free cancellation ends a month before the date. If the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 7, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "2-hour session · Full armour and shinai · Dan-ranked instructor · Tenugui to keep",
    highlights: [
      { icon: "group", title: "From two to two hundred", body: "The same session for a couple or a whole school year: every participant in armour, instructors added as the group grows." },
      { icon: "chat", title: "Instructors of fifth to seventh dan", body: "Kendo teachers with more than thirty years of practice, explaining in English and Japanese what the samurai lived by and why the dojo bows." },
      { icon: "brush", title: "Armour, bow, strike, match", body: "Dressing in the armour, the bowing ceremony, striking practice and a match to finish, in a working dojo." },
      { icon: "flag", title: "Himeji, and six other cities", body: "Weekday mornings in Himeji; the tour also runs in Tokyo, Osaka, Kyoto, Nagoya, Okinawa and Kanazawa on request." },
    ],
    included: [
      "A session of about two hours led by dan-ranked instructors, in English and Japanese",
      "Kendo uniform, protective armour and shinai, all lent on site",
      "The dojo or hall, arranged for your date",
      "A tenugui towel to keep, and a bottle of water for groups of up to ten",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to the venue (the meeting point comes with your confirmation)",
      "Interpreters for languages other than English and Japanese — bring your own, or ask us",
    ],
    schedule: [
      { time: "0:00", title: "Into the armour", body: "Uniform, hakama and the protective armour, fitted with the instructors' help." },
      { time: "0:20", title: "The bowing ceremony", body: "How a dojo begins, and why." },
      { time: "0:30", title: "What the samurai lived by", body: "A short talk on the samurai, kendo and the spirit behind the bow.", img: "/images/kendotour-briefing.jpg" },
      { time: "0:45", title: "Striking practice", body: "Footwork, the swing and the strike, repeated until they land together." },
      { time: "1:20", title: "The match", body: "Bouts between participants in full armour, with the instructors refereeing.", img: "/images/kendotour-sparring.jpg" },
      { time: "1:45", title: "Closing bow, photos and changing" },
      { time: "2:00", title: "End of the session" },
    ],
    venue: {
      known: ["A working kendo dojo or sports hall in Himeji, chosen by the operator for your date from venues within thirty to fifty minutes of the city centre — the meeting point comes with your confirmation; the venue itself cannot be chosen", "Weekday mornings, usually starting at 10:00; no weekends or Japanese public holidays", "Changing space on site; come in everyday clothes, the uniform is provided", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "Private sessions for six adults or more, or for the price of six adults"],
      afterBooking: ["The venue's name, address and meeting point", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/kendotour-guests.jpg", alt: "Guests in armour lined up in the hall",
    },
    notesLabel: "Everyone's age, and anything the instructors should know (optional)",
    notesHint: "e.g. two adults and two children of 10 and 12; a school group of 30; we would like Osaka instead of Himeji",
    flow: [
      { title: "Choose a weekday and send your request", body: "Tell us your date, how many of you there are with everyone's age, and the city if it is not Himeji. We check the date with the operator." },
      { title: "We reply within 24 hours", body: "With the start time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; the operator then books the venue, the instructors and the equipment, and cancellation terms start.  Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
    ],
    faq: [
      { q: "Do I need any kendo experience?", a: "No. The session is run for beginners of every age and fitness level; the instructors take you from dressing in the armour to a match." },
      { q: "What do we actually do?", a: "Put on the uniform and armour, take part in the bowing ceremony, hear what the samurai lived by, practise strikes, and finish with a match between participants." },
      { q: "When does it run?", a: "Weekday mornings, usually from 10:00. The tour does not run on weekends or Japanese public holidays, so plan for a weekday. The exact start time follows the venue and is confirmed with your quote." },
      { q: "Where is the venue?", a: "A kendo dojo or hall in Himeji within thirty to fifty minutes of the city centre, chosen by the operator for your date; the meeting point comes with your confirmation. The venue cannot be chosen." },
      { q: "Can children join?", a: "From age 9. Children aged 9 to 13 pay a reduced rate; from 14, the adult rate. Tell us everyone's age in your request and the quote applies it." },
      { q: "How large can the group be?", a: "From two to two hundred. Groups of 14 or more are quoted individually, with lighter equipment options (uniform and shinai without armour, or shinai only) and more instructors." },
      { q: "Can we have the session to ourselves?", a: "Yes, for six adults or more, or for the price of six adults." },
      { q: "Which languages?", a: "English and Japanese. For another language, bring your own interpreter or ask us." },
      { q: "Does the tour run outside Himeji?", a: "Yes: Tokyo, Osaka, Kyoto, Nagoya, Okinawa and Kanazawa. Tell us the city in your request; Nagoya and Okinawa sessions start in the early afternoon." },
      { q: "Anything we should know before we come?", a: "Follow the instructors' and staff's directions throughout: the dojo is a place of training, so keep voices down and leave what you find there untouched. Take off earrings and other accessories when you change. The men, the helmet, is hard to wear over glasses and can damage them, so remove them or wear contact lenses. Valuables stay with you inside the dojo. Never swing or strike with the shinai carelessly, and take care with partners who are smaller than you. Equipment comes in limited sizes; if nothing fits safely, the instructors offer an adapted programme. Don't push yourself: drink water and rest when you need to. The session is in English and Japanese; for other languages, bring your own interpreter." },
      { q: "Why do you need our height and gender?", a: "To prepare armour and uniforms in the right sizes. Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the session; from 14 to 7 days before, half the price; from 6 days before, including no-shows, the full price. Once the equipment is ordered, a smaller group is not refunded. Groups of 70 or more: free cancellation ends a month before." },
      { q: "How does booking work?", a: "Choose a weekday and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send; the operator then books the venue, instructors and equipment, and cancellation terms start." },
    ],
    whatYoullDo: ["Dress in kendo uniform and full armour", "Take part in the bowing ceremony and hear what the samurai lived by", "Practise footwork, the swing and the strike", "Finish with a match between participants, refereed by the instructors"],
    master: { title: "Your instructors", bio: "Kendo teachers of fifth to seventh dan with more than thirty years of practice, working for an operator that has brought visitors into Japanese dojos since 2016 and has been recognised with national tourism awards. The founder began kendo at five and competed through university and corporate kendo before starting the tour.", quote: "Unify your spirit, mind the manners, and kendo stays with you for life." },
    itinerary: ["0:00 — Into the armour", "0:20 — The bowing ceremony", "0:30 — What the samurai lived by", "0:45 — Striking practice", "1:20 — The match", "1:45 — Closing bow, photos and changing", "2:00 — End of the session"],
    goodToKnow: ["About 1.5 to 2 hours, weekday mornings (no weekends or public holidays); the venue is chosen for your date.", "From age 9; reduced rate for ages 9–13. Two to two hundred guests.", "Please send each participant's gender and approximate height: normally two weeks before; for groups of up to five, two days before is accepted; for 70 or more, one month before. No special form is required.", "English and Japanese."],
    story: { heading: "Ki, ken, tai", body: "A strike only counts in kendo when spirit, sword and body arrive together — ki-ken-tai-itchi. The instructors say it in the first ten minutes and you spend the rest of the session finding out what it means with your own hands." },
  },

  {
    // Trip in real Japan (TRJK), Tokyo: samurai street walk in Kitasenju plus
    // a sword workshop. Built 2026-10-14 from the operator's public page; the
    // operator's name, the venue name and the instructor's name stay off the
    // page. Wholesale confirmed 2026-11-29: ¥40,000 per person for 2–5, ¥55,000
    // for one; the owner's rule gives ¥56,500 and ¥75,000. Runs 8 Jan – 26 Mar
    // 2027 on Fridays and the 2nd/4th Wednesdays; released the same day.
    slug: "samurai-street-walk-kitasenju", city: "tokyo", category: "samurai", bookingType: "request", status: "live",
    title: "Samurai Street Walk & Bushido Experience in Kitasenju, Tokyo",
    tagline: "Dress in samurai attire, walk the old post-town streets of Kitasenju for an hour, then train with a sword-fighting instructor and learn what bushido asked of the people who lived by it. About two and a half hours, finished with Japanese tea.",
    overview: [
      "Kitasenju was the first post town on the road north out of Edo, and its back streets still keep the scale of that time. This experience puts you in samurai dress and walks you through them with a professional samurai performer, past the old gateway of Senju-juku, local shops and a temple, before returning to the venue for the hands-on part.",
      "Back inside, the instructor, trained in Yagyu Shinkage-ryu swordsmanship, teaches the posture, the grip and the basic cuts, and talks about the code behind them. The session ends with commemorative photos in costume and a cup of Japanese tea. It runs for one to five guests, so it is always your own group.",
    ],
    duration: "About 2.5 hours", price: "¥56,500", priceUnit: "person", group: "Private · 1–5 guests", ages: "Ages 6+ (children with an adult; solo guests 18+; under-sixes and parties of six or more on request)", area: "Tokyo (Kitasenju, Adachi)",
    img: "/images/samurai-walk-pair.jpg", alt: "A guest in a black kimono and the samurai master in hakama walking down a Kitasenju shopping street",
    gallery: [
      { img: "/images/samurai-walk-master.jpg", alt: "The samurai master in a black kimono holding a sword in front of a calligraphy scroll" },
      { img: "/images/samurai-walk-senju-gateway.jpg", alt: "Two people in samurai attire beneath the Senju-juku sign in Kitasenju" },
    ],
    galleryNote: "Photos from the operator's own pages.",
    partySize: { min: 1, max: 5 },
    pricing: { soloSupplement: 18500 },
    availability: { daily: false, startTimes: ["16:00"], cutoffDays: 7, cutoffTime: "18:00", dates: [{ date: "2027-01-08", times: ["16:00"] }, { date: "2027-01-13", times: ["16:00"] }, { date: "2027-01-15", times: ["16:00"] }, { date: "2027-01-22", times: ["16:00"] }, { date: "2027-01-27", times: ["16:00"] }, { date: "2027-01-29", times: ["16:00"] }, { date: "2027-02-05", times: ["16:00"] }, { date: "2027-02-10", times: ["16:00"] }, { date: "2027-02-12", times: ["16:00"] }, { date: "2027-02-19", times: ["16:00"] }, { date: "2027-02-24", times: ["16:00"] }, { date: "2027-02-26", times: ["16:00"] }, { date: "2027-03-05", times: ["16:00"] }, { date: "2027-03-10", times: ["16:00"] }, { date: "2027-03-12", times: ["16:00"] }, { date: "2027-03-19", times: ["16:00"] }, { date: "2027-03-24", times: ["16:00"] }, { date: "2027-03-26", times: ["16:00"] }] },
    availabilityNote: "Runs from 8 January to 26 March 2027: every Friday and the second and fourth Wednesdays of the month, from 4:00 pm. Pick a date in the calendar. If the operator has to move a date, we hear at least seven days ahead and tell you at once.",
    scheduleNote: "Timings counted from the 4:00 pm start; the walk is about an hour.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English guidance",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. If the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Samurai attire and dressing · Street walk · Sword workshop · Japanese tea",
    highlights: [
      { icon: "flag", title: "An old post town, in costume", body: "An hour on foot through Kitasenju in samurai dress, with a performer who knows the district's Edo-period story." },
      { icon: "spark", title: "A real sword school", body: "The workshop is taught by a performer and instructor trained in Yagyu Shinkage-ryu, one of the classical schools of swordsmanship." },
      { icon: "group", title: "Always your own group", body: "One to five guests, never mixed with other parties. Children from six join with an adult." },
    ],
    included: [
      "Samurai attire rental and help dressing",
      "The street walk and the samurai workshop with bushido talk",
      "Commemorative photos in costume",
      "Japanese tea at the end",
      "Tax included — nothing is added on the day",
    ],
    notIncluded: [
      "Transport to and from the meeting point",
      "Meals and drinks other than the tea",
      "Personal expenses",
    ],
    schedule: [
      { time: "0:00", title: "Dress as a samurai", body: "Change into samurai attire with the staff's help; about twenty minutes." },
      { time: "0:20", title: "Street walk", body: "An hour through Kitasenju: the old gateway of Senju-juku, local shops and a historic temple.", img: "/images/samurai-walk-pair.jpg" },
      { time: "1:20", title: "Back at the venue", body: "A short break before the workshop." },
      { time: "1:30", title: "Samurai workshop and bushido", body: "Posture, grip and basic cuts with the instructor, and the ideas behind them; about an hour." },
      { time: "2:20", title: "Photos and tea", body: "Commemorative photos in costume, then Japanese tea." },
      { time: "2:30", title: "Change and finish" },
    ],
    venue: {
      known: ["A traditional-style venue in Kitasenju, Adachi, Tokyo — the exact address and meeting point come with your confirmation", "The walk is on public streets: wear shoes you can walk in for an hour", "Solo guests pay the single-participant rate (¥75,000); children from 6 join with an adult aged 18 or over; children under 6 and parties of six or more are arranged on request"],
      afterBooking: ["The venue's name and address", "Directions from Kitasenju station", "A phone number for the day"],
      img: "/images/samurai-walk-master.jpg", alt: "The samurai master with a sword before a calligraphy scroll",
    },
    notesLabel: "Anything we should know (optional)",
    notesHint: "e.g. heights for costume sizes; a child in the group; the dates you can make",
    flow: [
      { title: "Choose a date and send your request", body: "The experience runs on selected dates; tell us your preferred date and how many of you there are." },
      { title: "We reply within 24 hours", body: "With the nearest available date, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting point comes with your confirmation." },
    ],
    faq: [
      { q: "What do we actually do?", a: "You dress in samurai attire, walk Kitasenju's old streets with a samurai performer for about an hour, then take a sword workshop with a bushido talk back at the venue. Photos in costume and Japanese tea close the session." },
      { q: "Is it taught in English?", a: "The experience is run for international guests with English guidance. Tell us your language when you request and we will confirm what is available for your date." },
      { q: "Can children join?", a: "From age 6, accompanied by an adult aged 18 or over. Children pay the same price as adults. Under 6 cannot take part." },
      { q: "I'm travelling alone. Can I book?", a: "Yes, from age 18. A single participant pays ¥75,000; groups of two to five pay ¥56,500 per person." },
      { q: "When does it run?", a: "From 8 January to 26 March 2027, every Friday and the second and fourth Wednesdays, from 4:00 pm to about 6:30 pm. Pick a date in the calendar; if the operator has to move one, we hear at least seven days ahead and tell you." },
      { q: "What should I wear?", a: "Comfortable clothes you can change out of easily, and shoes you can walk in: the samurai attire goes on at the venue and the walk lasts about an hour." },
      { q: "What is the cancellation policy?", a: "Free until 7 days before the date; from 6 days before, including no-shows, the full price. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the date, the price and the conditions. Your booking is confirmed when you pay through the link we send." },
    ],
    whatYoullDo: ["Dress in samurai attire", "Walk Kitasenju's old post-town streets for an hour", "Train with a sword-fighting instructor and hear about bushido", "Photos in costume and Japanese tea"],
    master: { title: "Your instructor", bio: "A samurai performer and sword-fighting instructor trained in Yagyu Shinkage-ryu swordsmanship, who has guided international guests through Kitasenju for years.", quote: "" },
    itinerary: ["0:00 — Dress as a samurai", "0:20 — Street walk through Kitasenju", "1:20 — Back at the venue", "1:30 — Samurai workshop and bushido", "2:20 — Photos and tea", "2:30 — Change and finish"],
    goodToKnow: ["About 2.5 hours, 4:00 pm to 6:30 pm. Fridays and the second and fourth Wednesdays, 8 January to 26 March 2027.", "Private, 1–5 guests. Solo guests pay ¥75,000; two to five pay ¥56,500 each.", "Children from 6 with an adult; under-sixes and parties of six or more on request.", "English guidance."],
    story: { heading: "The first town on the road north", body: "Travellers leaving Edo for the north spent their first night at Senju-juku. The poet Basho set off from here on his Narrow Road. Walking it in samurai dress, with someone who can read the street for you, puts you inside that story rather than in front of it." },
  },
  {
    // Trip in real Japan (TRJK), Tokyo: private tate (stage sword combat) with
    // a performer from a Tokyo sword-performance school (name off the page). Built 2026-10-14 from the public
    // page; operator, venue and performer names stay off the page. Public "tour
    // fee" ¥33,000 — whether per person or per group is still to confirm, as is
    // the booking cutoff; wholesale not agreed. Preview until then.
    slug: "tokyo-tate-samurai-sword-experience", city: "tokyo", category: "samurai", bookingType: "request", status: "live",
    title: "Private Samurai Experience in Tokyo: Authentic Tate Sword Choreography",
    tagline: "Learn tate, the choreographed sword combat of Japanese stage and film, from a professional performer: costume, posture, timing and a partner duel you perform at the end. With a master's sword-dance performance, a short calligraphy session and matcha with sweets. About 90 minutes, private; the exact finish time is confirmed for your session.",
    overview: [
      "Tate is the art behind every sword fight you have seen in a Japanese film: not real combat, but precision, rhythm, posture and trust between partners. In this private session a performer from a classical sword-performance school dresses you in samurai costume, gives a short introduction to bushido, and teaches the movements and timing of a fight scene step by step.",
      "You rehearse with a partner, then perform a short duel together. The master then performs kenbu, the sword dance, for you; you try a few characters with a brush and keep the sheet; and the session closes with matcha and traditional sweets. Groups are private, two to six guests, with two sessions on each confirmed date, at 13:00 and 15:00.",
    ],
    duration: "About 90 minutes", price: "¥47,500", priceUnit: "person", group: "Private · 2–6 guests", ages: "Ages 6+ (younger children on request)", area: "Tokyo (Adachi, Tobu Skytree Line)",
    img: "/images/tate-swords-window.jpg", alt: "Two guests in kimono crossing swords by the shoji window of a tatami room",
    gallery: [
      { img: "/images/tate-group.jpg", alt: "A group of guests in kimono and hakama posing with swords after the workshop" },
      { img: "/images/tate-training.jpg", alt: "Guests practising sword movements in a line across the tatami hall" },
      { img: "/images/tate-pair.jpg", alt: "Two guests facing each other with swords raised" },
      { img: "/images/tate-tea.jpg", alt: "Guests in kimono taking tea at a low table after practice" },
      { img: "/images/tate-performance.jpg", alt: "A stage sword-fighting performance in black and white" },
    ],
    galleryNote: "Photos from the operator's own pages.",
    partySize: { min: 2, max: 6 },
    availability: { daily: false, startTimes: ["13:00", "15:00"], cutoffDays: 7, cutoffTime: "18:00", dates: [
      { date: "2027-01-18", times: ["13:00", "15:00"] },
      { date: "2027-01-19", times: ["13:00", "15:00"] },
      { date: "2027-01-21", times: ["13:00", "15:00"] },
      { date: "2027-01-23", times: ["13:00", "15:00"] },
      { date: "2027-01-25", times: ["13:00", "15:00"] },
      { date: "2027-01-26", times: ["13:00", "15:00"] },
      { date: "2027-01-28", times: ["13:00", "15:00"] },
      { date: "2027-01-30", times: ["13:00", "15:00"] },
      { date: "2027-02-01", times: ["13:00", "15:00"] },
      { date: "2027-02-02", times: ["13:00", "15:00"] },
      { date: "2027-02-04", times: ["13:00", "15:00"] },
      { date: "2027-02-06", times: ["13:00", "15:00"] },
      { date: "2027-02-09", times: ["13:00", "15:00"] },
      { date: "2027-02-11", times: ["13:00", "15:00"] },
      { date: "2027-02-13", times: ["13:00", "15:00"] },
      { date: "2027-02-15", times: ["13:00", "15:00"] },
      { date: "2027-02-16", times: ["13:00", "15:00"] },
      { date: "2027-02-18", times: ["13:00", "15:00"] },
      { date: "2027-02-20", times: ["13:00", "15:00"] },
      { date: "2027-02-22", times: ["13:00", "15:00"] },
      { date: "2027-02-23", times: ["13:00", "15:00"] },
      { date: "2027-02-25", times: ["13:00", "15:00"] },
      { date: "2027-02-27", times: ["13:00", "15:00"] },
      { date: "2027-03-01", times: ["13:00", "15:00"] },
      { date: "2027-03-02", times: ["13:00", "15:00"] },
      { date: "2027-03-04", times: ["13:00", "15:00"] },
      { date: "2027-03-06", times: ["13:00", "15:00"] },
      { date: "2027-03-08", times: ["13:00", "15:00"] },
      { date: "2027-03-09", times: ["13:00", "15:00"] },
      { date: "2027-03-11", times: ["13:00", "15:00"] },
      { date: "2027-03-13", times: ["13:00", "15:00"] },
      { date: "2027-03-15", times: ["13:00", "15:00"] },
      { date: "2027-03-16", times: ["13:00", "15:00"] },
      { date: "2027-03-18", times: ["13:00", "15:00"] },
      { date: "2027-03-20", times: ["13:00", "15:00"] },
      { date: "2027-03-22", times: ["13:00", "15:00"] },
      { date: "2027-03-23", times: ["13:00", "15:00"] },
      { date: "2027-03-25", times: ["13:00", "15:00"] },
      { date: "2027-03-27", times: ["13:00", "15:00"] },
    ] },
    availabilityNote: "On the dates shown in the calendar for January to March 2027, choose 13:00–15:00 or 15:00–17:00. Dates may change.",
    scheduleNote: "The sequence below is a guide. Allow about 90 minutes for the experience; we confirm the meeting and finish times before payment.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Basic English guidance",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. If the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Costume · Tate workshop · Kenbu performance · Calligraphy · Matcha and sweets",
    highlights: [
      { icon: "spark", title: "Taught by a professional performer", body: "Your instructor performs and teaches tate with a classical sword-performance school and has guided many international guests." },
      { icon: "dance", title: "You perform the scene", body: "After the workshop you and your partner perform the duel you learned, then watch the master's kenbu sword dance." },
      { icon: "meal", title: "Brush, matcha and sweets", body: "A short calligraphy session, with the sheet to keep, and matcha with traditional sweets to finish." },
    ],
    included: [
      "Samurai costume dressing",
      "The tate workshop with partner practice and the final duel scene",
      "The master's kenbu (sword dance) performance",
      "A short calligraphy session; you keep your work",
      "Matcha and traditional sweets",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the meeting point",
      "Drinks and personal expenses",
      "A professional English interpreter (optional, quoted on request)",
    ],
    schedule: [
      { time: "1", title: "Meet at the station", body: "Your host meets you at the station named in your confirmation and walks you to the venue." },
      { time: "2", title: "Costume", body: "Dress in samurai costume with help from the staff." },
      { time: "3", title: "Bushido in five minutes", body: "A short introduction to the code before the swords come out." },
      { time: "4", title: "Tate workshop", body: "Movement, timing and partner choreography, built up step by step.", img: "/images/samurai-sword-practice.jpg" },
      { time: "5", title: "The duel", body: "Perform the scene you learned with your partner or group." },
      { time: "6", title: "Kenbu performance", body: "The master performs the sword dance." },
      { time: "7", title: "Calligraphy, matcha and sweets", body: "Try a few characters with a brush, then sit down to matcha and traditional sweets." },
      { time: "8", title: "End of the session" },
    ],
    venue: {
      known: ["One of three venues in Adachi, Tokyo, each a short walk or bus ride from a Tobu line station — the venue and meeting point for your date come with your confirmation", "Private groups only, two to six guests; never mixed with other parties", "Basic English guidance is provided; a professional interpreter can be added for a fee"],
      afterBooking: ["Which venue, and the meeting station (Umejima or Daishi-mae)", "Walking directions from the station", "A phone number for the day"],
      img: "/images/tate-kata-performance.jpg", alt: "A paired sword kata performed before an audience",
    },
    notesLabel: "Anything we should know (optional)",
    notesHint: "e.g. heights for costume sizes; a child in the group; whether you would like a professional interpreter",
    flow: [
      { title: "Choose a date and send your request", body: "Choose a confirmed date at least seven days ahead, select 13:00 or 15:00, and tell us your group size." },
      { title: "We reply within 24 hours", body: "With the venue, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting station and directions come with your confirmation." },
    ],
    faq: [
      { q: "What is tate?", a: "The choreographed sword combat of Japanese theatre and film. It is a performing art, not a fighting one: the point is precision, rhythm, posture and trust between partners." },
      { q: "Do I need any experience?", a: "No. The movements are built up slowly and everyone performs at the end, whatever their level." },
      { q: "Is it taught in English?", a: "Basic English guidance is provided, with translation tools where needed. A professional English interpreter can be added for a fee; ask when you request." },
      { q: "Can children join?", a: "Guests under 18 must be accompanied by an adult. Children under six may join by prior arrangement; tell us all ages when you request." },
      { q: "How many of us can come?", a: "Two to six guests, as a private group. Larger groups are quoted individually." },
      { q: "When does it run?", a: "On the dates shown in the calendar for January to March 2027, choose 13:00–15:00 or 15:00–17:00. Dates may change.The experience lasts about 90 minutes. We confirm meeting and finish times before payment." },
      { q: "What is the cancellation policy?", a: "Free until 7 days before the date; from 6 days before, including no-shows, the full price. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the venue, the price and the conditions. Your booking is confirmed when you pay through the link we send." },
    ],
    whatYoullDo: ["Dress in samurai costume", "Learn the movements and timing of a sword fight scene", "Perform a duel with your partner", "Watch a kenbu sword-dance performance", "Try calligraphy, then matcha and sweets"],
    master: { title: "Your instructor", bio: "A professional performer and instructor of tate with a classical sword-performance school, who specialises in authentic samurai sword choreography and has taught many guests from abroad.", quote: "" },
    itinerary: ["Meet at the station", "Costume", "Bushido in five minutes", "Tate workshop", "The duel", "Kenbu performance", "Calligraphy, matcha and sweets", "End of the session"],
    goodToKnow: ["About 90 minutes; the exact meeting and finish times are confirmed before payment.", "Sessions start at 13:00 and 15:00. Please allow two hours.", "Private, 2–6 guests. Under-18s must be accompanied by an adult; under-sixes by prior arrangement.", "Basic English guidance; a professional interpreter can be added for a fee."],
    story: { heading: "Every sword fight you have ever seen", body: "The duels in Japanese film and on the kabuki stage are tate, and the people who perform them train for years. Learning one scene, slowly, with one of them, shows you how much of a fight is really a conversation." },
  },
  {
    // Trip in real Japan (TRJK), Tokyo: a two-hour Japanese cuisine seminar
    // with a professional chef in a cooking studio in Kichijoji. Built
    // 2026-10-14 from the operator's public page; the operator, the venue's
    // name (a soy-sauce maker's dining brand) and the chef's name stay off the
    // page. Public price ¥18,500 per person; a seminar of 8, on announced
    // dates. Wholesale not agreed. Preview until then.
    slug: "kichijoji-japanese-cuisine-class", city: "tokyo", category: "cooking", bookingType: "request", status: "live",
    title: "Learn Japanese Cuisine from a Professional Chef in Kichijoji, Tokyo",
    tagline: "A two-hour seminar with a chef who has cooked Japanese food on both sides of the Pacific: sushi rice from scratch, rolls and nigiri, a dish built on fermented seasonings, a wagyu roast-beef roll, then a meal of chef-made chirashi sushi. In a cooking studio five minutes from Kichijoji station.",
    overview: [
      "This is a small cooking seminar, not a show: a professional chef demonstrates, then you cook. You start with sushi rice — washing, cooking and seasoning it properly — and go on to a dish using shibazuke pickles and crunchy soy-sauce almonds, a roll with Japanese wagyu roast beef, and nigiri with a chef's demonstration alongside.",
      "Then you sit down to eat: premium chirashi sushi with seasonal fish prepared by the chef, and a soft-serve dessert made with moromi, the soy-sauce mash. The chef began his career running a Japanese restaurant in Los Angeles, cooked across the United States and launched a hotel sushi bar in Beverly Hills before coming home to teach. This trial seminar is open only to international guests. Requests are accepted for two or more people, up to eight, and the class goes ahead once eight people have signed up across all groups.",
    ],
    duration: "2 hours", price: "¥29,500", priceUnit: "person", group: "2–8 per request · 8 to run", ages: "Ages 10+", area: "Tokyo (Kichijoji, 5 minutes from the station)",
    img: "/images/kichijoji-chef-counter.jpg", alt: "The chef in whites at the kitchen counter, preparing sushi rolls",
    gallery: [
      { img: "/images/kichijoji-rolls.jpg", alt: "A row of salmon-topped sushi rolls on a slate board" },
      { img: "/images/kichijoji-tuna.jpg", alt: "The chef's hands seasoning slices of tuna with fermented condiments" },
      { img: "/images/kichijoji-chef-plating.jpg", alt: "The chef plating a finished roll at the counter" },
      { img: "/images/kichijoji-chef-talk.jpg", alt: "The chef explaining a step to the class from behind the counter" },
    ],
    galleryNote: "Photos from the operator's own pages.",
    partySize: { min: 2, max: 8 },
    availability: { daily: false, startTimes: ["13:00"], cutoffDays: 14, cutoffTime: "18:00", dates: [{ date: "2027-02-14", times: ["13:00"] }] },
    availabilityNote: "A trial seminar on Sunday 14 February 2027 only. Dates from March onward are being confirmed. Meet at 12:30 pm for a 1:00 pm start.",
    scheduleNote: "Timings counted from the 1:00 pm start; meet at 12:30 pm.",
    taxIncluded: true,
    interpreter: false,
    langTag: "For international guests",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the seminar, Japan time. Free cancellation ends 10 days before; from 9 days before, the full price. The seminar needs eight guests to run: if that number is not reached 14 days before the date, it is cancelled and you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 10, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "2-hour seminar · Ingredients · The meal · A gift to take home",
    highlights: [
      { icon: "meal", title: "Cook, then eat", body: "Sushi rice, rolls and nigiri you make yourself, then a chef-made chirashi of seasonal fish and a moromi soft-serve to finish." },
      { icon: "chat", title: "A chef who has taught abroad", body: "Years of restaurants and catering in the United States, and of teaching sushi to everyone from beginners to professional cooks." },
      { icon: "spark", title: "Fermentation, explained", body: "Soy sauce, shibazuke and moromi: the seasonings that make Japanese food taste Japanese, used in dishes you can repeat at home." },
    ],
    included: [
      "The two-hour seminar with the chef",
      "All ingredients for the hands-on cooking",
      "The meal after the seminar: chirashi sushi and dessert",
      "One product from the venue's soy-sauce snack range to take home",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the studio (meet on site)",
      "Drinks",
      "Personal expenses",
    ],
    schedule: [
      { time: "-0:30", title: "Meet at the studio", body: "Check in and wash up; the chef introduces the menu." },
      { time: "0:00", title: "Sushi rice", body: "Washing, cooking and seasoning the rice: the base of everything that follows." },
      { time: "0:25", title: "A fermented-seasoning dish", body: "A quick dish with shibazuke pickles and crunchy soy-sauce almonds." },
      { time: "0:45", title: "Rolls", body: "Roll sushi, including a wagyu roast-beef roll, with the chef showing each step.", img: "/images/kichijoji-rolls.jpg" },
      { time: "1:10", title: "Nigiri", body: "Press nigiri yourself as the chef demonstrates the professional hand." },
      { time: "1:30", title: "The meal", body: "Premium chirashi sushi with seasonal fish, prepared by the chef, and a moromi soft-serve dessert." },
      { time: "2:00", title: "End of the seminar" },
    ],
    venue: {
      known: ["A cooking studio in Kichijoji, about five minutes on foot from Kichijoji station (JR Chuo Line and Keio Inokashira Line) — the exact address comes with your confirmation", "Knives and cooking equipment are used: guests follow the chef's safety instructions", "Food allergies: tell us when you request; some cannot be accommodated. Halal, vegetarian and vegan dietary requirements cannot be accommodated"],
      afterBooking: ["The studio's name and address", "Directions from Kichijoji station", "A phone number for the day"],
      img: "/images/kichijoji-chef-counter.jpg", alt: "The kitchen counter where the class is held",
    },
    notesLabel: "Allergies and requests (optional)",
    notesHint: "e.g. a shellfish allergy",
    flow: [
      { title: "Choose a date and send your request", body: "Choose a scheduled date and tell us your group size (at least two guests) and any allergies." },
      { title: "We reply within 24 hours", body: "With the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The studio's address comes with your confirmation." },
    ],
    faq: [
      { q: "What do we cook?", a: "Sushi rice from scratch, a dish with shibazuke pickles and crunchy soy-sauce almonds, roll sushi including a wagyu roast-beef roll, and nigiri. The chef then serves premium chirashi sushi with seasonal fish and a moromi soft-serve dessert." },
      { q: "Is it in English?", a: "This trial is open only to international guests. Tell us your language when you request and we will confirm what is available for your date." },
      { q: "Can children join?", a: "From age 10." },
      { q: "I have a food allergy.", a: "Tell us when you request. Some allergies can be accommodated and some cannot; we confirm before you pay. Halal, vegetarian and vegan dietary requirements cannot be accommodated." },
      { q: "How many people take part?", a: "Groups of two or more may request places. The seminar goes ahead only when eight guests in total have signed up. If fewer than eight have booked 14 days before the date, it is cancelled with a full refund." },
      { q: "When does it run?", a: "The trial seminar is on 14 February 2027 only. Dates from March onward are being confirmed. Meet at 12:30 pm; the seminar runs from 1:00 pm to 3:00 pm." },
      { q: "What is the cancellation policy?", a: "Free cancellation ends 10 days before the seminar; from 9 days before, the full price is charged." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the price and the conditions. Your booking is confirmed when you pay through the link we send." },
    ],
    whatYoullDo: ["Wash, cook and season sushi rice", "Make a dish with fermented Japanese seasonings", "Roll sushi, including a wagyu roast-beef roll, and press nigiri", "Eat chef-made chirashi sushi and a moromi soft-serve"],
    master: { title: "Your chef", bio: "Born in Tokyo, he began his career running a Japanese restaurant in Los Angeles, cooked across the United States and launched a hotel sushi bar in Beverly Hills. He now teaches sushi and Japanese cuisine in Tokyo and around the country.", quote: "" },
    itinerary: ["12:30 — Meet at the studio", "13:00 — Sushi rice", "13:25 — A fermented-seasoning dish", "13:45 — Rolls", "14:10 — Nigiri", "14:30 — The meal", "15:00 — End of the seminar"],
    goodToKnow: ["2 hours, 1:00 pm to 3:00 pm, on announced dates; meet at 12:30 pm.", "Requests from 2 guests. The class is capped at 8 and cancelled with a full refund if fewer than 8 sign up by 14 days before.", "From age 10. Tell us about allergies when you request. Halal, vegetarian and vegan dietary requirements cannot be accommodated.", "Trial class for international guests only."],
    story: { heading: "The rice first", body: "Ask any sushi chef and the answer is the same: the rice matters more than the fish. Two hours with someone who has cooked it for American diners and Japanese ones alike is the fastest way to find out why." },
  },
  {
    // Trip in real Japan (TRJK) with the English Rakugo Association, Tokyo:
    // an English rakugo performance in Asakusa plus a guided walk. Built
    // 2026-10-14 from the public page; operator and performer names stay off
    // the page. Public price ¥12,000. Preview schedule updated November 2026.
    // Wholesale ¥12,000 confirmed 2026-11-29 → ¥21,500 under the owner's rule; released the same day.
    slug: "asakusa-english-rakugo-walk", city: "tokyo", category: "rakugo", bookingType: "request", status: "live",
    title: "English Rakugo & Asakusa Cultural Walk, Tokyo",
    tagline: "A live rakugo performance in English — Japan's comic storytelling, one performer and a whole cast of characters — with traditional variety acts, followed by an hour's guided walk through Asakusa. About four hours on selected afternoons.",
    overview: [
      "Rakugo is one of Japan's oldest living performing arts: a storyteller on a cushion, a fan and a hand towel for props, and every character played by the same voice. In Asakusa, the district where Tokyo's popular entertainment grew up, an association of performers presents it entirely in English, together with traditional variety entertainment, at one of three public venues in Asakusa.",
      "After the performance, an English-speaking guide walks you through Asakusa for an hour: the well-known landmarks, and the streets linked to the theatres and entertainers of old Tokyo. The afternoon ends near the stations. From December 2026 to March 2027, the experience runs on selected dates for one to ten guests, with the same price and walking route across all three venues.",
    ],
    duration: "About 4 hours", price: "¥21,500", priceUnit: "person", group: "1–10 guests", ages: "Ages 6+", area: "Tokyo (Asakusa)",
    img: "/images/rakugo-performer.jpg", alt: "A rakugo performer in a grey kimono kneeling on a red cushion, telling a story in English",
    gallery: [
      { img: "/images/rakugo-audience.jpg", alt: "The audience seated in the small hall before the performance" },
      { img: "/images/rakugo-performer-white.jpg", alt: "A performer in a white kimono with a fan, mid-story" },
      { img: "/images/asakusa-kaminarimon-day.jpg", alt: "The Kaminarimon gate and its great red lantern on a summer day" },
      { img: "/images/asakusa-denboin.jpg", alt: "Denboin-dori, a shopping street in Asakusa" },
      { img: "/images/asakusa-pagoda.jpg", alt: "The five-storey pagoda of Senso-ji" },
    ],
    galleryNote: "Photos from the operator's own pages.",
    partySize: { min: 1, max: 10 },
    availability: { daily: false, startTimes: ["12:30", "13:30"], cutoffDays: 7, cutoffTime: "18:00", dates: [
      { date: "2026-12-13", times: ["13:30"] },
      { date: "2026-12-27", times: ["13:30"] },
      { date: "2027-01-10", times: ["13:30"] },
      { date: "2027-01-24", times: ["13:30"] },
      { date: "2027-01-30", times: ["12:30"] },
      { date: "2027-02-14", times: ["13:30"] },
      { date: "2027-02-28", times: ["13:30"] },
      { date: "2027-03-14", times: ["13:30"] },
    ] },
    availabilityNote: "Asakusa Culture Tourist Information Center, 13:30: 13 and 27 December 2026, 24 January, 14 and 28 February, and 14 March 2027. Taito Kumin Kaikan, 13:30: 10 January 2027. Asakusa Public Hall, 12:30: 30 January 2027.",
    scheduleNote: "Times below are relative to the meeting time for your date.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Performed and guided in English",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. The walk goes ahead in light rain; in severe weather it may be changed or cancelled, and if the operator has to cancel you receive a full refund.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Rakugo performance in English · Variety acts · Guided Asakusa walk",
    highlights: [
      { icon: "chat", title: "Rakugo you can actually follow", body: "A regular public performance by an association of rakugo performers who work in English, with traditional variety acts between the stories." },
      { icon: "flag", title: "Asakusa with a guide", body: "An hour on foot through the landmarks and the back streets where Tokyo's theatres and entertainers made their living." },
      { icon: "group", title: "Small and easy", body: "One to ten guests, from age 6, on selected afternoons. Comfortable shoes are the only equipment." },
    ],
    included: [
      "Admission (unreserved seating) to the association's regular English rakugo performance",
      "The English-guided cultural walk through Asakusa",
      "Tax included",
    ],
    notIncluded: [
      "Transport to and from Asakusa",
      "Food and drinks",
      "Shopping and personal expenses",
    ],
    schedule: [
      { time: "0:00", title: "Meet in Asakusa", body: "Check in at the meeting point for your date." },
      { time: "0:30", title: "English rakugo", body: "Two hours of stories and traditional variety entertainment, performed entirely in English.", img: "/images/rakugo-performer.jpg" },
      { time: "2:30", title: "Break", body: "Half an hour before the walk." },
      { time: "3:00", title: "Asakusa walk", body: "An hour with your guide: the famous sights and the streets of old Tokyo's entertainment district." },
      { time: "4:00", title: "End near the stations" },
    ],
    venue: {
      known: ["The venue varies by date. The guided walk follows the same route from each venue", "Late arrivals may not be admitted to the performance: please be at the meeting point at the listed time", "The walk goes ahead in light rain; the route may change with the weather or local conditions"],
      afterBooking: ["Exactly where to meet in the lobby", "A phone number for the day"],
      img: "/images/asakusa-kaminarimon-day.jpg", alt: "The Kaminarimon gate on the Asakusa walk",
    },
    notesLabel: "Anything we should know (optional)",
    notesHint: "e.g. children in the group; mobility needs for the walk",
    flow: [
      { title: "Choose a date and send your request", body: "Pick an announced date and tell us how many of you there are." },
      { title: "We reply within 24 hours", body: "With the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation." },
    ],
    faq: [
      { q: "What is rakugo?", a: "Comic storytelling, performed solo: the storyteller kneels on a cushion and plays every character with voice, a fan and a hand towel. It has been performed for more than three hundred years." },
      { q: "Will I understand it?", a: "Yes: the whole performance is in English, by performers who specialise in English rakugo. Performers vary from one date to another." },
      { q: "Can children join?", a: "From age 6. Under 6 cannot take part." },
      { q: "When does it run?", a: "Selected dates from December 2026 to March 2027. Meet at 13:30 on most dates and at 12:30 on 30 January. See the schedule for the venue." },
      { q: "What should I bring?", a: "Comfortable walking shoes; the walk lasts about an hour." },
      { q: "What if it rains?", a: "The walk goes ahead in light rain. In severe weather it may be changed or cancelled; the performance is indoors." },
      { q: "What is the cancellation policy?", a: "Free until 7 days before the date; from 6 days before, including no-shows, the full price. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the price and the conditions. Your booking is confirmed when you pay through the link we send." },
    ],
    whatYoullDo: ["Watch a two-hour rakugo performance in English, with variety acts", "Walk Asakusa for an hour with an English-speaking guide", "See the Kaminarimon gate, the five-storey pagoda and Denboin-dori"],
    master: { title: "The performers", bio: "An association of rakugo performers who present the art entirely in English at regular public performances in Asakusa, joined by performers of traditional variety entertainment. The line-up changes from date to date.", quote: "" },
    itinerary: ["0:00 — Meet in Asakusa", "0:30 — English rakugo and variety acts", "2:30 — Break", "3:00 — Asakusa walk", "4:00 — End near the stations"],
    goodToKnow: ["About 4 hours. Check the meeting time and venue for your date.", "1–10 guests, from age 6.", "Comfortable walking shoes. Light rain does not stop the walk.", "Performed and guided in English."],
    story: { heading: "One voice, a whole town", body: "A rakugo story has no set, no costume change and no second actor. A fan becomes chopsticks, a towel a purse, and the same voice plays the merchant, his wife and the fool who outwits them both. Hearing it in English, in the district that made it popular, is the easiest way into the form." },
  },
  {
    // Partner corrections received 2026-10-20: Kabuki Dance naming,
    // daily minimum of three, two-day operating decision and exact cancellation cutoff.
    // Retail price retained; private-session price remains quote-only.
    // Supplied photos replace placeholders. Partner signed off 2026-11-02;
    // owner approved publication 2026-11-07.
    slug: "nihonbashi-japanese-dance-salon", city: "tokyo", category: "performing-arts", bookingType: "request", status: "live",
    title: "Kabuki Dance in Nihonbashi, Tokyo: Performance and Hands-On Experience",
    tagline: "An hour in a small salon in central Tokyo: a professional dancer performs nihon buyo, the classical dance of the kabuki stage, a few metres from your seat, then teaches you a short piece with a fan and poses with you for a photo. A drink is included.",
    overview: [
      "Nihon buyo is the dance that grew up with kabuki: the same stylised walks and turns, the fan that becomes a cup, a wave or a letter, the stillness that says more than the movement. In a theatre you watch it from row twenty. Here it happens in a small Nihonbashi salon, with at most twelve guests, close enough to hear the silk.",
      "After the performance the dancer talks about the piece and the training behind it, then teaches you the gestures of a short classic such as Sakura Sakura, fan in hand. The hour ends with a commemorative photo with the dancer. A drink — green tea, black tea or sparkling water — is included, and a printed guide explains what you have seen.",
    ],
    duration: "About 1 hour", price: "¥21,500", priceUnit: "person", group: "Up to 12 guests", ages: "Ages 6+", area: "Tokyo (Nihonbashi, Chuo)",
    img: "/images/ajl-dance-partner.jpg", alt: "Kabuki Dance performer with a fan in front of a pine backdrop",
    gallery: [],
    galleryNote: "Photos supplied by the operator. The performer on your date may vary.",
    partySize: { min: 1, max: 12 },
    availability: { daily: false, startTimes: ["14:00", "16:00"], cutoffDays: 2, cutoffTime: "18:00", defaultTime: "14:00" },
    availabilityNote: "Sessions are scheduled around the performers' calendars, usually at 2 pm or 4 pm. A minimum of three guests is required across the day; the operator makes the go/no-go decision two days before the session. Send us your preferred dates so we can check availability.",
    scheduleNote: "Timings counted from the start of the session; please arrive 10 minutes before.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Performed in Japanese with a printed English guide",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. If the operator has to cancel — for example when the day does not reach its minimum of three guests — you receive a full refund.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Performance · Talk and a short lesson · Photo with the dancer · A drink",
    highlights: [
      { icon: "dance", title: "A stage a few metres away", body: "A professional nihon buyo dancer performs for at most twelve guests in a small salon — every gesture of the fan and the sleeve in plain view." },
      { icon: "chat", title: "Talk with the dancer", body: "After the piece, the dancer explains it and answers your questions; a printed English guide covers the story and the gestures." },
      { icon: "spark", title: "Try it yourself", body: "Learn the movements of a short classic, fan in hand, then take a photo together. No experience needed; children from six are welcome." },
    ],
    included: [
      "A live nihon buyo performance by a professional dancer",
      "A talk with the dancer and a short hands-on lesson",
      "A commemorative photo with the dancer",
      "One drink: green tea, black tea or sparkling water",
      "A printed guide to the programme",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the salon",
      "Meals",
    ],
    schedule: [
      { time: "0:00", title: "Welcome", body: "Shoes come off at the door; take a seat with your drink." },
      { time: "0:05", title: "The performance", body: "A classical piece, danced a few metres from you.", img: "/images/ajl-dance-partner.jpg" },
      { time: "0:25", title: "Talk with the dancer", body: "The story behind the piece, the training, and your questions." },
      { time: "0:35", title: "Your turn", body: "The gestures of a short classic such as Sakura Sakura, fan in hand." },
      { time: "0:50", title: "Photo together", body: "A commemorative photo with the dancer." },
      { time: "1:00", title: "End of the session" },
    ],
    venue: {
      known: ["A small private salon in Nihonbashi, central Tokyo, a short walk from the subway — the exact address comes with your confirmation", "Shoes come off at the door: please wear or bring socks", "Regular sessions are shared with other guests, up to twelve in all; a private session for your own group is available on request"],
      afterBooking: ["The address and directions from the nearest station", "A phone number for the day", "Who performs on your date"],
      img: "/images/ajl-dance-partner.jpg", alt: "Kabuki Dance performer with a fan in front of a pine backdrop",
    },
    notesLabel: "Anything we should know (optional)",
    notesHint: "e.g. children in the group; a wish for a private session; the dates you can make",
    flow: [
      { title: "Choose a date and send your request", body: "Tell us your dates in Tokyo and how many of you there are; sessions are confirmed one by one." },
      { title: "We reply within 24 hours", body: "With the nearest session, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "What is nihon buyo?", a: "Japan's classical dance, developed alongside kabuki and still performed on its stage: stylised walks and turns, a fan used for everything from a cup to a wave, and long moments of stillness. The dancer performs in kimono." },
      { q: "Will I understand it?", a: "Yes. The dancer performs in Japanese, a printed English guide explains the piece and the gestures, and the talk afterwards is for your questions." },
      { q: "Do I have to dance?", a: "Only a little, and only if you like: the dancer teaches the gestures of a short classic such as Sakura Sakura. No experience is needed." },
      { q: "Can children join?", a: "From age 6, at the same price as adults." },
      { q: "What should I wear?", a: "Anything comfortable. Shoes come off at the door, so wear or bring socks." },
      { q: "When does it run?", a: "Sessions are scheduled individually, usually in the afternoon from 2 pm or 4 pm. Tell us your dates and we confirm the nearest session." },
      { q: "Is there a minimum number of guests?", a: "The minimum is three guests per day, counting all sessions on that date. The operator decides whether the day will run two days before. You may request for one or two people; if the day cannot run, we offer another date or a full refund." },
      { q: "Can we have the salon to ourselves?", a: "Private two-hour sessions for up to twelve guests are available on request. The price and combination of performances are quoted after checking with the operator." },
      { q: "What is the cancellation policy?", a: "Free cancellation until 7 days before the session; from 6 days before, including no-shows, the fee is 100% (Japan time). The separate booking-request cutoff of 6:00 pm JST two days before the date does not extend the free-cancellation deadline." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the session, the price and the conditions. Your booking is confirmed when you pay through the link we send." },
    ],
    whatYoullDo: ["Watch a nihon buyo performance by a professional dancer, a few metres away", "Hear the dancer explain the piece and the training behind it", "Learn the gestures of a short classic, fan in hand", "Take a commemorative photo with the dancer"],
    master: { title: "Meet the artist", bio: "Featured artist Aoi Misho is a professional Nihon Buyo dance master introduced on the operator’s Meet the Artist page. The performer for your particular date may vary and will be named when your session is confirmed.", quote: "" },
    itinerary: ["0:00 — Welcome", "0:05 — The performance", "0:25 — Talk with the dancer", "0:35 — Your turn", "0:50 — Photo together", "1:00 — End of the session"],
    goodToKnow: ["About 1 hour, usually from 2 pm or 4 pm; sessions are confirmed individually. Minimum three guests per day; operation is decided two days before.", "Up to 12 guests, from age 6. Regular sessions are shared with other guests.", "Shoes off at the door: wear or bring socks.", "Performed in Japanese with a printed English guide."],
    story: { heading: "Kabuki, from the front row", body: "The great kabuki actors trained in this dance before they trained in anything else. Seen from across a small room, the fan, the sleeve and the stillness stop being a spectacle and become a conversation." },
  },
  {
    // Same Nihonbashi salon: English rakugo. See the dance entry above for
    // the partner notes, pricing rule and placeholder photos.
    slug: "nihonbashi-english-rakugo-salon", city: "tokyo", category: "rakugo", bookingType: "request", status: "live",
    title: "English Rakugo in a Nihonbashi Salon, Tokyo: Comic Storytelling Up Close",
    tagline: "An hour in a small salon in central Tokyo: a rakugo storyteller performs in English a few metres from your seat, then shows you how the fan and the hand towel become a whole cast of characters, and poses with you for a photo. A drink is included.",
    overview: [
      "Rakugo is Japan's comic storytelling: one performer kneeling on a cushion, a fan and a hand towel for props, and every character — the merchant, his wife, the fool who outwits them both — played by the same voice. It has been told for more than three hundred years, and it was made for rooms like this one: a small Nihonbashi salon with at most twelve guests.",
      "The story is told in English. Afterwards the storyteller talks about the art and the training, then hands you the fan and the towel to try a line or two yourself. The hour ends with a commemorative photo. A drink — green tea, black tea or sparkling water — is included, and a printed guide explains the form.",
    ],
    duration: "About 1 hour", price: "¥21,500", priceUnit: "person", group: "Up to 12 guests", ages: "Ages 6+", area: "Tokyo (Nihonbashi, Chuo)",
    img: "/images/ajl-rakugo-partner.jpg", alt: "Rakugo storyteller seated on the salon stage",
    gallery: [],
    galleryNote: "Photos supplied by the operator. The performer on your date may vary.",
    partySize: { min: 1, max: 12 },
    availability: { daily: false, startTimes: ["14:00", "16:00"], cutoffDays: 2, cutoffTime: "18:00", defaultTime: "14:00" },
    availabilityNote: "Sessions are scheduled around the performers' calendars, usually at 2 pm or 4 pm. A minimum of three guests is required across the day; the operator makes the go/no-go decision two days before the session. Send us your preferred dates so we can check availability.",
    scheduleNote: "Timings counted from the start of the session; please arrive 10 minutes before.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Performed in English",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. If the operator has to cancel — for example when the day does not reach its minimum of three guests — you receive a full refund.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Rakugo in English · Talk and a try yourself · Photo with the storyteller · A drink",
    highlights: [
      { icon: "chat", title: "Told in English, told close", body: "A rakugo storyteller performs in English for at most twelve guests — every face the fan pulls, every change of voice, from a few metres away." },
      { icon: "spark", title: "The fan and the towel", body: "After the story, the storyteller shows you how two props become noodles, a pipe, a letter and a purse, and lets you try." },
      { icon: "group", title: "Small and easy", body: "An hour in a salon in central Tokyo, from age 6, with a drink in hand. No Japanese needed." },
    ],
    included: [
      "A rakugo performance in English",
      "A talk with the storyteller and a short try with the fan and towel",
      "A commemorative photo with the storyteller",
      "One drink: green tea, black tea or sparkling water",
      "A printed guide to the art",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the salon",
      "Meals",
    ],
    schedule: [
      { time: "0:00", title: "Welcome", body: "Shoes come off at the door; take a seat with your drink." },
      { time: "0:05", title: "The story", body: "A rakugo story told in English from the cushion.", img: "/images/ajl-rakugo-partner.jpg" },
      { time: "0:25", title: "Talk with the storyteller", body: "How the art works, how it is learned, and your questions." },
      { time: "0:35", title: "Your turn", body: "The fan, the towel and a line or two of your own." },
      { time: "0:50", title: "Photo together", body: "A commemorative photo with the storyteller." },
      { time: "1:00", title: "End of the session" },
    ],
    venue: {
      known: ["A small private salon in Nihonbashi, central Tokyo, a short walk from the subway — the exact address comes with your confirmation", "Shoes come off at the door: please wear or bring socks", "Regular sessions are shared with other guests, up to twelve in all; a private session for your own group is available on request"],
      afterBooking: ["The address and directions from the nearest station", "A phone number for the day", "Who performs on your date"],
      img: "/images/ajl-rakugo-partner.jpg", alt: "Rakugo storyteller seated on the salon stage",
    },
    notesLabel: "Anything we should know (optional)",
    notesHint: "e.g. children in the group; a wish for a private session; the dates you can make",
    flow: [
      { title: "Choose a date and send your request", body: "Tell us your dates in Tokyo and how many of you there are; sessions are confirmed one by one." },
      { title: "We reply within 24 hours", body: "With the nearest session, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "What is rakugo?", a: "Comic storytelling performed solo: the storyteller kneels on a cushion and plays every character with voice, a fan and a hand towel. It has been performed for more than three hundred years." },
      { q: "Will I understand it?", a: "Yes: the story is told in English, and a printed guide explains the form. The talk afterwards is for your questions." },
      { q: "Do I have to perform?", a: "Only if you like: the storyteller hands you the fan and the towel for a line or two. It takes a minute and no experience." },
      { q: "Can children join?", a: "From age 6, at the same price as adults." },
      { q: "What should I wear?", a: "Anything comfortable. Shoes come off at the door, so wear or bring socks." },
      { q: "When does it run?", a: "Sessions are scheduled individually, usually in the afternoon from 2 pm or 4 pm. Tell us your dates and we confirm the nearest session." },
      { q: "Is there a minimum number of guests?", a: "The minimum is three guests per day, counting all sessions on that date. The operator decides whether the day will run two days before. You may request for one or two people; if the day cannot run, we offer another date or a full refund." },
      { q: "Can we have the salon to ourselves?", a: "Private two-hour sessions for up to twelve guests are available on request. The price and combination of performances are quoted after checking with the operator." },
      { q: "What is the cancellation policy?", a: "Free cancellation until 7 days before the session; from 6 days before, including no-shows, the fee is 100% (Japan time). The separate booking-request cutoff of 6:00 pm JST two days before the date does not extend the free-cancellation deadline." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the session, the price and the conditions. Your booking is confirmed when you pay through the link we send." },
    ],
    whatYoullDo: ["Hear a rakugo story told in English from a few metres away", "Learn how one voice, a fan and a towel play a whole cast", "Try a line yourself with the props", "Take a commemorative photo with the storyteller"],
    master: { title: "Meet the artists", bio: "Featured English rakugo storytellers include Ichirin, Koraku and Kanariya Eiraku, each introduced on the operator’s Meet the Artist page. The performer for your particular date depends on the schedule and will be named when your session is confirmed.", quote: "" },
    itinerary: ["0:00 — Welcome", "0:05 — The story", "0:25 — Talk with the storyteller", "0:35 — Your turn", "0:50 — Photo together", "1:00 — End of the session"],
    goodToKnow: ["About 1 hour, usually from 2 pm or 4 pm; sessions are confirmed individually. Minimum three guests per day; operation is decided two days before.", "Up to 12 guests, from age 6. Regular sessions are shared with other guests.", "Shoes off at the door: wear or bring socks.", "Performed in English."],
    story: { heading: "One voice, a whole town", body: "A rakugo story has no set, no costume change and no second actor. A fan becomes chopsticks, a towel a purse, and the same voice plays the merchant, his wife and the fool who outwits them both. In a room this size, you can see the trick and still fall for it." },
  },
  {
    // Same Nihonbashi salon: shamisen. See the dance entry above for the
    // partner notes, pricing rule and placeholder photos.
    slug: "nihonbashi-shamisen-salon", city: "tokyo", category: "performing-arts", bookingType: "request", status: "live",
    title: "Shamisen Up Close in Nihonbashi, Tokyo: Live Performance and a Hands-On Try",
    tagline: "An hour in a small salon in central Tokyo: a professional shamisen player performs a few metres from your seat, talks about the instrument, puts it in your hands for a first try, and poses with you for a photo. A drink is included.",
    overview: [
      "Three strings, a square body of skin and wood, and a plectrum the size of a hand: the shamisen is the sound behind kabuki, the geisha's song and the folk music of the north, and it carries in a way that fills a small room without a microphone. With no more than twelve guests, you can enjoy the performance just a few metres from the musician.",
      "After the performance the musician explains the instrument — the strings, the plectrum, the striking that is as much drum as string — and then hands it to you for a first try. The hour ends with a commemorative photo. A drink — green tea, black tea or sparkling water — is included, and a printed English guide explains what you have heard.",
    ],
    duration: "About 1 hour", price: "¥21,500", priceUnit: "person", group: "Up to 12 guests", ages: "Ages 6+", area: "Tokyo (Nihonbashi, Chuo)",
    img: "/images/ajl-shamisen-partner.jpg", alt: "Shamisen performer demonstrating the instrument in the salon",
    gallery: [],
    galleryNote: "Photos supplied by the operator. The performer on your date may vary.",
    partySize: { min: 1, max: 12 },
    availability: { daily: false, startTimes: ["14:00", "16:00"], cutoffDays: 2, cutoffTime: "18:00", defaultTime: "14:00" },
    availabilityNote: "Sessions are scheduled around the performers' calendars, usually at 2 pm or 4 pm. A minimum of three guests is required across the day; the operator makes the go/no-go decision two days before the session. Send us your preferred dates so we can check availability.",
    scheduleNote: "Timings counted from the start of the session; please arrive 10 minutes before.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English explanation and a printed English guide",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. If the operator has to cancel — for example when the day does not reach its minimum of three guests — you receive a full refund.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Performance · Talk and a first try · Photo with the player · A drink",
    highlights: [
      { icon: "spark", title: "Three strings, no microphone", body: "A professional shamisen player performs for at most twelve guests in a small salon — close enough to feel the plectrum hit the skin." },
      { icon: "chat", title: "Talk with the player", body: "After the music, the player explains the instrument and answers your questions; a printed English guide covers the rest." },
      { icon: "group", title: "Hold it yourself", body: "The shamisen goes into your hands for a first try, then a photo together. No experience needed; children from six are welcome." },
    ],
    included: [
      "A live shamisen performance by a professional player",
      "A talk with the player and a first try on the instrument",
      "A commemorative photo with the player",
      "One drink: green tea, black tea or sparkling water",
      "A printed guide to the instrument",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the salon",
      "Meals",
    ],
    schedule: [
      { time: "0:00", title: "Welcome", body: "Shoes come off at the door; take a seat with your drink." },
      { time: "0:05", title: "The performance", body: "Shamisen pieces played a few metres from you.", img: "/images/ajl-shamisen-partner.jpg" },
      { time: "0:25", title: "Talk with the player", body: "The instrument, the plectrum, the music it was made for, and your questions." },
      { time: "0:35", title: "Your turn", body: "The shamisen in your hands for a first try." },
      { time: "0:50", title: "Photo together", body: "A commemorative photo with the player." },
      { time: "1:00", title: "End of the session" },
    ],
    venue: {
      known: ["A small private salon in Nihonbashi, central Tokyo, a short walk from the subway — the exact address comes with your confirmation", "Shoes come off at the door: please wear or bring socks", "Regular sessions are shared with other guests, up to twelve in all; a private session for your own group is available on request"],
      afterBooking: ["The address and directions from the nearest station", "A phone number for the day", "Who performs on your date"],
      img: "/images/ajl-shamisen-partner.jpg", alt: "Shamisen performer demonstrating the instrument in the salon",
    },
    notesLabel: "Anything we should know (optional)",
    notesHint: "e.g. children in the group; a wish for a private session; the dates you can make",
    flow: [
      { title: "Choose a date and send your request", body: "Tell us your dates in Tokyo and how many of you there are; sessions are confirmed one by one." },
      { title: "We reply within 24 hours", body: "With the nearest session, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "What is a shamisen?", a: "A three-stringed instrument with a skin-covered body, played with a large plectrum. It accompanies kabuki and the geisha's songs, and in the north it became a virtuoso solo instrument." },
      { q: "Will I understand the talk?", a: "Yes: the player explains the instrument in English, and a printed English guide covers the music you hear." },
      { q: "Do I have to play?", a: "Only if you like: the player puts the instrument in your hands for a first try. No experience is needed." },
      { q: "Can children join?", a: "From age 6, at the same price as adults." },
      { q: "What should I wear?", a: "Anything comfortable. Shoes come off at the door, so wear or bring socks." },
      { q: "When does it run?", a: "Sessions are scheduled individually, usually in the afternoon from 2 pm or 4 pm. Tell us your dates and we confirm the nearest session." },
      { q: "Is there a minimum number of guests?", a: "The minimum is three guests per day, counting all sessions on that date. The operator decides whether the day will run two days before. You may request for one or two people; if the day cannot run, we offer another date or a full refund." },
      { q: "Can we have the salon to ourselves?", a: "Private two-hour sessions for up to twelve guests are available on request. The price and combination of performances are quoted after checking with the operator." },
      { q: "What is the cancellation policy?", a: "Free cancellation until 7 days before the session; from 6 days before, including no-shows, the fee is 100% (Japan time). The separate booking-request cutoff of 6:00 pm JST two days before the date does not extend the free-cancellation deadline." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the session, the price and the conditions. Your booking is confirmed when you pay through the link we send." },
    ],
    whatYoullDo: ["Hear a shamisen performance from a few metres away", "Learn how the instrument is built and played", "Hold the shamisen and try the plectrum yourself", "Take a commemorative photo with the player"],
    master: { title: "Meet the artist", bio: "Featured musician Kouzan Oyama is introduced on the operator’s Meet the Artist page as a shamisen world champion. The player for your particular date may vary and will be named when your session is confirmed.", quote: "" },
    itinerary: ["0:00 — Welcome", "0:05 — The performance", "0:25 — Talk with the player", "0:35 — Your turn", "0:50 — Photo together", "1:00 — End of the session"],
    goodToKnow: ["About 1 hour, usually from 2 pm or 4 pm; sessions are confirmed individually. Minimum three guests per day; operation is decided two days before.", "Up to 12 guests, from age 6. Regular sessions are shared with other guests.", "Shoes off at the door: wear or bring socks.", "English explanation and a printed English guide."],
    story: { heading: "The sound under the stage", body: "Every kabuki scene, every geisha's song and half the folk music of Japan runs on these three strings. Heard across a small room, with the plectrum striking the skin, it is a drum and a voice at once." },
  },
  {
    // Partner: a Tokyo company offering ninja-style meditation (hand seals,
    // breathing, body work), condition sheet 2026-10 (basic information only;
    // product conditions still to come). Public price ¥30,000 per person, a
    // three-hour afternoon session for up to 15, from November 2026; English
    // with interpretation; meeting near Tokyo Tower. Company, instructor and
    // brand names stay off the page. Preview until the conditions are agreed.
    slug: "tokyo-ninja-zen-meditation", city: "tokyo", category: "ninja", bookingType: "request", status: "preview",
    title: "Ninja Zen Meditation in Tokyo: Breathing, Hand Seals and Stillness",
    tagline: "Three hours with a master of ninjutsu on the mental side of the art: the nine hand seals, the breathing that steadies the body, the silent step, and a meditation built on the five elements. Taught in Japanese with English interpretation, near Tokyo Tower.",
    overview: [
      "The ninja were not acrobats; they were people who had to stay calm, decide fast and keep going. The practice behind that has three parts — hand seals, breathing and body work — organised around the five elements of earth, water, fire, wind and void. This afternoon session teaches it as a meditation method, with no religious content, led by a ninjutsu master with more than ten years of teaching, in Japan and abroad.",
      "You learn the nine seals of the kuji in order, from preparing to face yourself to finding a wider awareness; practise yin and yang breathing and the ninja's silent footwork; and sit — on a cushion or a chair — through a meditation on the elements. Sessions run from 1:30 pm to 4:30 pm for up to fifteen guests aged sixteen and over, in Japanese with English interpretation.",
    ],
    duration: "3 hours", price: "¥44,000", priceUnit: "person", group: "Up to 15 guests", ages: "Ages 16+", area: "Tokyo (near Tokyo Tower, Minato)",
    img: "/images/ninja-zen-meditation/session.webp", alt: "The instructor seated with guests in the dim tatami room at the start of the session",
    gallery: [
      { img: "/images/ninja-zen-meditation/instructor-sword.webp", alt: "The instructor kneeling with a sword before the meditation" },
      { img: "/images/ninja-zen-meditation/hands-joined.webp", alt: "Hands joined for the breathing practice" },
      { img: "/images/ninja-zen-meditation/hand-seal-teaching.webp", alt: "The instructor demonstrating a hand seal to the guests" },
      { img: "/images/ninja-zen-meditation/elements-scroll.webp", alt: "A scroll reading earth, water, fire, wind and void" },
      { img: "/images/ninja-zen-meditation/sword-and-cards.webp", alt: "A sword, shuriken and the cards used to learn the nine seals" },
    ],
    galleryNote: "Photos from the organiser's programme.",
    partySize: { min: 1, max: 15 },
    availability: { daily: false, startTimes: ["13:30"], cutoffDays: 3, cutoffTime: "18:00" },
    availabilityNote: "Afternoon sessions from November 2026, 1:30 pm to 4:30 pm; tell us your dates and we confirm the nearest session.",
    scheduleNote: "Timings counted from the 1:30 pm start.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese with English interpretation",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of the session, Japan time. Free cancellation ends 30 days before; from 29 to 7 days before, 30% of the price; from 6 days before, including the day itself and no-shows, 100%. If a session does not reach its minimum number of guests, or the operator has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 30, rate: 0 }, { until: 7, rate: 30 }, { until: 0, rate: 100 }],
    includedShort: "3-hour session · English interpretation",
    highlights: [
      { icon: "spark", title: "The nine seals", body: "Kuji-in, the hand seals of the ninja, taught in order and explained: what each one is for and how to use it when you need it." },
      { icon: "chat", title: "A teacher, interpreted", body: "Led in Japanese by a ninjutsu master with a decade of teaching, with simultaneous interpretation into English." },
      { icon: "group", title: "No religion, no gymnastics", body: "A method for the mind and the breath. Sit cross-legged, on a cushion or on a chair; comfortable clothes are all you need." },
    ],
    included: [
      "The three-hour session with the master",
      "English interpretation",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the meeting point",
      "Meals and drinks",
    ],
    schedule: [
      { time: "0:00", title: "Meet and begin", body: "An introduction to the practice: seals, breath and body, and the five elements." },
      { time: "0:20", title: "Breathing", body: "Yin and yang breathing, and the breath that steadies the body." },
      { time: "0:50", title: "The nine seals", body: "Kuji-in, learned one by one, with their meaning and their use.", img: "/images/ninja-zen-meditation/hand-seal-teaching.webp" },
      { time: "1:50", title: "Body work", body: "The ninja's silent step and the postures that hold the mind still." },
      { time: "2:20", title: "Meditation on the elements", body: "Earth, water, fire, wind and void: stability, flexibility, energy, breath and calm.", img: "/images/ninja-zen-meditation/elements-scroll.webp" },
      { time: "3:00", title: "End of the session" },
    ],
    venue: {
      known: ["The meeting point is near Tokyo Tower in Minato, Tokyo — the exact place comes with your confirmation", "Wear comfortable clothes; if sitting cross-legged is difficult, a chair or a floor chair is fine", "Participants should be sixteen or over, interested in the ninja's inner culture, and able to follow a lecture"],
      afterBooking: ["The meeting point and the room", "Directions from the nearest station", "A phone number for the day"],
      img: "/images/ninja-zen-meditation/instructor-sword.webp", alt: "The room where the session is held",
    },
    notesLabel: "Anything we should know (optional)",
    notesHint: "e.g. a knee that makes sitting on the floor hard; the dates you can make",
    flow: [
      { title: "Choose a date and send your request", body: "Tell us your dates in Tokyo and how many of you there are; sessions run in the afternoon from November 2026." },
      { title: "We reply within 24 hours", body: "With the nearest session, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting point comes with your confirmation." },
    ],
    faq: [
      { q: "Is this a martial arts class?", a: "No. There are no acrobatics and no fighting techniques. It is the mental side of ninjutsu — hand seals, breathing, body awareness and meditation — taught as a method for calm and focus." },
      { q: "Is it religious?", a: "No. Some elements echo Buddhist thought, but the practice has no religious content." },
      { q: "Which language is it in?", a: "The master teaches in Japanese, with simultaneous interpretation into English." },
      { q: "Do I need to sit cross-legged?", a: "No. If it is difficult, you can sit on a chair or a floor chair." },
      { q: "Can children join?", a: "The session is for ages 16 and over." },
      { q: "How many people take part?", a: "Up to fifteen. If a session does not reach its minimum, it is cancelled with a full refund." },
      { q: "What is the cancellation policy?", a: "Free cancellation ends 30 days before; from 29 to 7 days before, 30%; from 6 days before, including no-shows, 100%." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the session, the price and the conditions. Your booking is confirmed when you pay through the link we send." },
    ],
    whatYoullDo: ["Learn the nine hand seals of the kuji and what each is for", "Practise yin and yang breathing", "Try the ninja's silent step and the postures of stillness", "Sit through a meditation on the five elements"],
    master: { title: "Your teacher", bio: "A ninjutsu practitioner based near Tokyo who has studied martial arts since childhood, teaches at culture centres and has taught abroad, and was certified as a master instructor in 2019. He also trains in mountains and under waterfalls.", quote: "" },
    itinerary: ["0:00 — Meet and begin", "0:20 — Breathing", "0:50 — The nine seals", "1:50 — Body work", "2:20 — Meditation on the elements", "3:00 — End of the session"],
    goodToKnow: ["3 hours, 1:30 pm to 4:30 pm, from November 2026.", "Ages 16+. Up to 15 guests.", "Comfortable clothes; a chair is fine if sitting on the floor is difficult.", "Japanese with English interpretation."],
    story: { heading: "What the ninja practised when no one was watching", body: "The throwing stars are the famous part. The breathing, the seals and the stillness are the part that kept them alive, and the part you can take home." },
  },
  {
    // Viyago Japan (the ramen partner), Kyoto: a 60-minute ninja experience in
    // its Arashiyama studio. Built 2026-10-14 from the partner's public page;
    // the studio's name and address stay off the page (owner policy, as for
    // the ramen classes). Public prices are set in the booking calendar and
    // were not available. 2026-10-17: selling price ¥17,500 per person, tax
    // included (owner's rule: wholesale + ¥4,500 ad cost, 20% margin, rounded
    // up to ¥500 incl. tax; the ledger's 料金マスタ holds the figures).
    // 2026-10-16: facts aligned with the partner's condition sheet (45–60 min,
    // all ages, 1–12 per regular session / up to 16 private, daily, requests
    // close the day before, start time arranged around the group's day) and
    // the partner's cancellation scale (regular vs private/20+). The sheet's
    // costume is available on the separate costume plan.
    slug: "arashiyama-ninja-experience", city: "kyoto", category: "ninja", bookingType: "request", status: "live",
    title: "Ninja Experience in Arashiyama, Kyoto: Blowpipe, Shuriken and Hand Seals",
    tagline: "Forty-five to sixty minutes in a ninja training room in Arashiyama: the blowpipe, throwing stars at the targets, and the hand seals of the ninja, taught by an instructor in English or Japanese. Change into a ninja costume for the photos if you like.",
    overview: [
      "A few minutes from the bamboo grove, up a flight of stairs, is a room built for this: a row of targets along one wall, blowpipes and throwing stars in their boxes, and an instructor who teaches in English and Japanese. In 45 to 60 minutes you try the blowpipe, learn to throw shuriken so they stick, and are taught the hand seals — the in-musubi — that the ninja used to steady themselves.",
      "The costume plan adds a ninja outfit to change into, worn through the session and the photos. Nothing is needed beyond comfortable clothes and closed shoes, and children are welcome with an adult.",
    ],
    duration: "45–60 minutes", price: "¥17,500", priceUnit: "person", group: "1 to 12 per session · private sessions up to 16", ages: "All ages (children with an adult)", area: "Kyoto (Arashiyama)",
    img: "/images/partner-arashiyama/kyoto-ninja-800.jpg", alt: "Partner-provided experience photo",
    gallery: [
      { img: "/images/partner-arashiyama/experience-1128091-29-800.jpg", alt: "Partner-provided experience photo" },
      { img: "/images/partner-arashiyama/experience-1128091-10-800.jpg", alt: "Partner-provided experience photo" },
      { img: "/images/partner-arashiyama/experience-1128091-11-800.jpg", alt: "Partner-provided experience photo" },
      { img: "/images/partner-arashiyama/experience-1128091-31-800.jpg", alt: "Partner-provided experience photo" },
    ],
    galleryNote: "Photos from the partner's studio.",
    partySize: { min: 1, max: 16 },
    availability: { daily: true, startTimes: ["10:00", "11:30", "13:00", "14:30", "16:00"], cutoffDays: 2, cutoffTime: "18:00" },
    timeLabel: "Preferred start time",
    availabilityNote: "Runs every day; the start time is arranged around your day and confirmed with your date. Requests close at 18:00 Japan time two days before. Please be at the studio by your start time.",
    scheduleNote: "Timings counted from the start of your session; sessions run 45 to 60 minutes.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English or Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Regular sessions of up to 19 guests: free cancellation ends 30 days before; from 29 to 14 days before, half the price; from 13 days before, including no-shows, the full price. Private sessions and groups of 20 or more: free cancellation ends 45 days before; from 44 to 29 days before, half the price; from 28 days before, the full price. The date can be changed once, free of charge, up to 14 days before (29 days before for private sessions and groups of 20 or more) if another time has room. Final numbers are due 14 days before; a smaller group after that is charged in full. If the studio has to cancel, you hear by email by the day before and are refunded to your original payment method.",
    cancellationTiers: [{ until: 30, rate: 0 }, { until: 14, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "45–60-minute session · Blowpipe, shuriken and hand seals · Photos",
    highlights: [
      { icon: "spark", title: "Real tools, real targets", body: "Blowpipes and throwing stars, with an instructor who shows you how to hit the target." },
      { icon: "photo", title: "Costume for the photos", body: "The costume plan dresses you as a ninja for the session and the photos; the outfit is returned the same day." },
      { icon: "chat", title: "English or Japanese", body: "Instructors teach in both, so families and mixed groups follow easily." },
    ],
    included: [
      "The session (45 to 60 minutes): blowpipe, throwing stars and hand-seal training",
      "An instructor who teaches in English and Japanese",
      "Photographs during the session",
      "Ninja costume rental on the costume plan",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the studio (meet on site)",
      "Ninja costume on the basic plan",
    ],
    schedule: [
      { time: "-0:15", title: "Arrive and check in", body: "Change into your costume if you chose the costume plan." },
      { time: "0:00", title: "Blowpipe", body: "Aim and breath: the blowpipe at the targets." },
      { time: "0:20", title: "Shuriken", body: "How to hold and throw a shuriken so it sticks.", img: "/images/partner-arashiyama/experience-1128091-29-800.jpg" },
      { time: "0:40", title: "Hand seals", body: "The in-musubi, the ninja's hand seals, with the instructor." },
      { time: "0:50", title: "Photos", body: "Photos in the training room, in costume if you are wearing one." },
      { time: "1:00", title: "End of the session" },
    ],
    venue: {
      known: ["A ninja training studio on an upper floor of a building in central Arashiyama, Kyoto, a short walk from the station and the bamboo grove — the exact address and entrance come with your confirmation", "Please be at the studio by your start time: the instructor can wait about 5 to 10 minutes, after which the session may go ahead without you", "Check in with the name or booking number on your confirmation", "Regular sessions may include other guests; a private session takes your group only (up to 16)", "Not accessible for wheelchairs or strollers", "Comfortable clothes and closed-toe shoes"],
      afterBooking: ["The studio's name, address and entrance instructions", "Directions from Arashiyama's stations", "A phone number for the day"],
      img: "/images/partner-arashiyama/experience-1128091-29-800.jpg", alt: "Partner-provided experience photo",
    },
    notesLabel: "Requests (optional)",
    notesHint: "e.g. costume plan for all of us; children's ages",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date and tell us how many of you there are and whether you would like the costume plan." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The studio's address comes with your confirmation." },
    ],
    faq: [
      { q: "What do we do?", a: "The blowpipe, throwing stars at the targets, and the hand seals of the ninja, with an instructor. The session lasts 45 to 60 minutes, with photos at the end." },
      { q: "Is the costume included?", a: "On the costume plan, yes: you change into a ninja outfit for the session and the photos and return it the same day. The basic plan is without costume." },
      { q: "Which language is it in?", a: "English or Japanese; the instructors teach in both." },
      { q: "Can children join?", a: "Yes, all ages with an adult. Tell us their ages when you request and we confirm what suits them." },
      { q: "Can we have a private session?", a: "Yes, on request. Regular sessions take up to 12 and may include other guests; a private session takes your group only, up to 16, and is quoted when you request. Private sessions follow the second set of cancellation terms below." },
      { q: "What if we are late?", a: "Please be there by your start time. The instructor can wait about 5 to 10 minutes; after that you may not be able to join, so call the number on your confirmation if you are delayed." },
      { q: "Is the studio accessible?", a: "No: it is up a flight of stairs and cannot take wheelchairs or strollers." },
      { q: "What is the cancellation policy?", a: "Regular sessions of up to 19 guests: free until 30 days before the date; from 29 to 14 days before, half the price; from 13 days before, including no-shows, the full price. Private sessions and groups of 20 or more: free until 45 days before; from 44 to 29 days before, half; from 28 days before, the full price. One free date change up to 14 days before (29 days before for private sessions and groups of 20 or more), if another time has room. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Try the blowpipe at the targets", "Learn to throw shuriken so they stick", "Learn the ninja's hand seals", "Photos in the training room, in costume if you like"],
    master: { title: "Your instructor", bio: "Instructors at the studio teach the blowpipe, shuriken and hand seals in English and Japanese to guests of all ages.", quote: "" },
    itinerary: ["-0:15 — Arrive and check in", "0:00 — Blowpipe", "0:20 — Shuriken", "0:40 — Hand seals", "0:50 — Photos", "1:00 — End of the session"],
    goodToKnow: ["45 to 60 minutes, every day; the start time is arranged with your date. Be there by your start time (the instructor can wait about 5 to 10 minutes).", "All ages, children with an adult. Regular sessions may include other guests; private sessions up to 16 on request.", "Not accessible for wheelchairs or strollers.", "English or Japanese."],
    story: { heading: "Up the stairs in Arashiyama", body: "Most visitors to Arashiyama see the bamboo and the river. A few know about the room upstairs with the targets on the wall. An hour there is the most fun you will have in Kyoto with a throwing star." },
  },
  {
    // Viyago Japan, Kyoto: 45-minute stone-mill matcha grinding on a covered
    // terrace in Arashiyama. Built 2026-10-14 from the partner's public page.
    // 2026-10-17: selling price ¥13,500 per person, tax included (owner's rule:
    // wholesale + ¥4,500 ad cost, 20% margin, rounded up to ¥500 incl. tax).
    // 2026-10-16: the partner's condition sheet lists the product as on sale
    // and accepting guests (45–60 min, all ages, 1–40, daily, requests close
    // the day before, start time arranged around the group's day) with the
    // partner's cancellation scale. Venue name stays off the page. Preview.
    slug: "arashiyama-stone-mill-matcha", city: "kyoto", category: "tea-ceremony", bookingType: "request", status: "preview",
    bookingPaused: true, bookingNotice: "Bookings are currently paused. Reopening and available dates are being confirmed.",
    title: "Stone-Mill Matcha Grinding in Arashiyama, Kyoto",
    tagline: "Bookings are currently paused. Reopening and available dates are being confirmed. Turn a granite mill by hand to grind tencha leaves into matcha, whisk it with a bamboo chasen, and drink the bowl you made on a covered terrace in Arashiyama. Forty-five to sixty minutes, in English or Japanese.",
    overview: [
      "Matcha is tea leaf ground to a powder fine enough to drink, and the grinding is the slow part. On a covered terrace in Arashiyama you turn a traditional stone mill yourself, feel how little comes out of each turn, and understand why good matcha costs what it does.",
      "Then you whisk the powder you made into a bowl with a bamboo chasen and drink it, looking out over the street. The session takes 45 to 60 minutes and is taught in English or Japanese; the tencha, the mill and the utensils are provided.",
    ],
    duration: "45–60 minutes", price: "¥13,500", priceUnit: "person", group: "1 to 40 guests · private sessions on request", ages: "All ages (children with an adult)", area: "Kyoto (Arashiyama)",
    img: "/images/partner-arashiyama/experience-1197289-2-800.jpg", alt: "Partner-provided experience photo",
    gallery: [
      { img: "/images/partner-arashiyama/experience-1197289-1-800.jpg", alt: "Partner-provided experience photo" },
      { img: "/images/partner-arashiyama/experience-1197289-3-800.jpg", alt: "Partner-provided experience photo" },
      { img: "/images/partner-arashiyama/experience-1197289-4-800.jpg", alt: "Partner-provided experience photo" },
    ],
    galleryNote: "Photos from the partner's terrace.",
    partySize: { min: 1, max: 40 },
    availability: { daily: true, startTimes: ["10:00", "11:00", "13:00", "14:00", "15:00"], cutoffDays: 2, cutoffTime: "18:00" },
    timeLabel: "Preferred start time",
    availabilityNote: "Runs every day; the start time is arranged around your day and confirmed with your date. Requests close at 18:00 Japan time two days before. Please be at the terrace by your start time.",
    scheduleNote: "Timings counted from the start of your session; sessions run 45 to 60 minutes.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English or Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Regular sessions of up to 19 guests: free cancellation ends 30 days before; from 29 to 14 days before, half the price; from 13 days before, including no-shows, the full price. Private sessions and groups of 20 or more: free cancellation ends 45 days before; from 44 to 29 days before, half the price; from 28 days before, the full price. The date can be changed once, free of charge, up to 14 days before (29 days before for private sessions and groups of 20 or more) if another time has room. Final numbers are due 14 days before; a smaller group after that is charged in full. If the venue has to cancel, you hear by email by the day before and are refunded to your original payment method.",
    cancellationTiers: [{ until: 30, rate: 0 }, { until: 14, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "45–60-minute session · Tencha and utensils · The bowl you make",
    highlights: [
      { icon: "brush", title: "Grind it yourself", body: "A traditional granite mill, turned by hand: the slow, satisfying part of matcha that nobody shows you." },
      { icon: "meal", title: "Drink what you made", body: "Whisk your own powder with a bamboo chasen and drink it on the terrace." },
      { icon: "chat", title: "English or Japanese", body: "Instruction in both languages, in a small group." },
    ],
    included: [
      "The session (45 to 60 minutes) with instruction",
      "Use of the stone mill and tea utensils",
      "Tencha leaves and the bowl of matcha you make",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the terrace (meet on site)",
      "Sweets and other food and drinks (available on the day)",
    ],
    schedule: [
      { time: "-0:15", title: "Arrive and check in" },
      { time: "0:00", title: "The mill", body: "How the stone mill works and how to turn it; then grind your tencha.", img: "/images/partner-arashiyama/experience-1197289-1-800.jpg" },
      { time: "0:25", title: "Whisk", body: "Sift the powder, add hot water and whisk with the chasen." },
      { time: "0:35", title: "Drink", body: "Your bowl of matcha on the terrace." },
      { time: "0:45", title: "End of the session" },
    ],
    venue: {
      known: ["A café terrace on an upper floor of a building in central Arashiyama, Kyoto — the exact address and entrance come with your confirmation", "The terrace is covered but semi-outdoor: dress for the weather", "Please be at the terrace by your start time: the instructor can wait about 5 to 10 minutes, after which the session may go ahead without you", "Check in with the name or booking number on your confirmation", "Not accessible for wheelchairs or strollers"],
      afterBooking: ["The venue's name, address and entrance instructions", "Directions from Arashiyama's stations", "A phone number for the day"],
      img: "/images/partner-arashiyama/experience-1197289-1-800.jpg", alt: "Partner-provided experience photo",
    },
    notesLabel: "Requests (optional)",
    notesHint: "e.g. children's ages; a preferred time of day",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date and tell us how many of you there are." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "What is tencha?", a: "The shade-grown tea leaf that becomes matcha once it is ground. You grind it yourself in the session." },
      { q: "How long does the grinding take?", a: "About twenty minutes of turning for one bowl: the mill is slow by design, which is why matcha is precious." },
      { q: "Can children join?", a: "Yes, with an adult; the mill is easy to turn and the bowl is small." },
      { q: "Which language is it in?", a: "English or Japanese." },
      { q: "Can we have a private session?", a: "Yes, on request: a private session takes your group only and is quoted when you request. Private sessions and groups of 20 or more follow the second set of cancellation terms below." },
      { q: "What if we are late?", a: "Please be there by your start time. The instructor can wait about 5 to 10 minutes; after that you may not be able to join, so call the number on your confirmation if you are delayed." },
      { q: "Is the terrace accessible?", a: "No: it is up a flight of stairs and cannot take wheelchairs or strollers." },
      { q: "What is the cancellation policy?", a: "Regular sessions of up to 19 guests: free until 30 days before the date; from 29 to 14 days before, half the price; from 13 days before, including no-shows, the full price. Private sessions and groups of 20 or more: free until 45 days before; from 44 to 29 days before, half; from 28 days before, the full price. One free date change up to 14 days before (29 days before for private sessions and groups of 20 or more), if another time has room. Days are counted in Japan time." },
      { q: "Can I book now?", a: "Bookings are currently paused. Reopening and available dates are being confirmed." },
    ],
    whatYoullDo: ["Grind tencha into matcha on a stone mill", "Whisk it with a bamboo chasen", "Drink your bowl on a covered terrace"],
    master: { title: "Your instructor", bio: "The terrace's staff teach the mill and the whisk in English and Japanese.", quote: "" },
    itinerary: ["-0:15 — Arrive and check in", "0:00 — The mill", "0:25 — Whisk", "0:35 — Drink", "0:45 — End of the session"],
    goodToKnow: ["45 to 60 minutes, every day; the start time is arranged with your date. Be there by your start time.", "All ages with an adult. Groups of 1 to 40; private sessions on request.", "Semi-outdoor terrace; not accessible for wheelchairs or strollers.", "English or Japanese."],
    story: { heading: "Why matcha is slow", body: "A stone mill turning at the right speed gives a few grams of powder in twenty minutes. Once you have turned it yourself, every bowl of matcha you drink afterwards tastes of that time." },
  },
  {
    // Viyago Japan, Kyoto: a 60-minute Japanese knife workshop in Arashiyama,
    // two plans (custom knife making: choose a blade, sharpen it, fit the
    // handle; beginner sharpening). Built 2026-10-14 from the partner's public
    // page; prices are set in the booking calendar and were not available.
    // 2026-10-17: selling price ¥27,000 per person, tax included (owner's rule:
    // wholesale + ¥4,500 ad cost, 20% margin, rounded up to ¥500 incl. tax).
    // 2026-10-16: facts aligned with the partner's condition sheet (about 60
    // min, ages 6+, 1–40, daily, requests close the day before, start time
    // arranged around the group's day, finished knife taken home the same
    // day, not in cabin baggage) and the partner's cancellation scale.
    // Both plans offer optional free initial engraving.
    slug: "arashiyama-japanese-knife-workshop", city: "kyoto", category: "knife-making", bookingType: "request", status: "live",
    title: "Japanese Knife Making & Sharpening Workshop in Arashiyama, Kyoto",
    tagline: "Choose a blade, sharpen it on a whetstone and fit its handle, then take home a Japanese kitchen knife you finished yourself. Or learn to sharpen properly on a knife that is already handled. An hour in a workshop in Arashiyama, in English or Japanese.",
    overview: [
      "A Japanese kitchen knife is made in stages by different hands, and the last of them — sharpening and fitting the handle — is the one you can do yourself. In a workshop in Arashiyama you choose from several blades, learn the angle and the rhythm on the whetstone, attach a prepared handle and leave with the knife.",
      "If you would rather learn the skill than build the knife, the beginner plan teaches sharpening on a knife that already has its handle, and you take that knife home instead. Both plans take about an hour, in English or Japanese, with no experience needed. Optional initial engraving is free with either plan.",
    ],
    duration: "About 60 minutes", price: "¥27,000", priceUnit: "person", group: "1 to 40 guests · private sessions on request", ages: "Ages 6+", area: "Kyoto (Arashiyama)",
    img: "/images/partner-arashiyama/kyoto-knife-800.jpg", alt: "Partner-provided experience photo",
    gallery: [
      { img: "/images/partner-arashiyama/experience-1212742-2-480.jpg", alt: "Partner-provided experience photo" },
      { img: "/images/partner-arashiyama/experience-1212742-1-480.jpg", alt: "Partner-provided experience photo" },
      { img: "/images/partner-arashiyama/experience-1212742-6-800.jpg", alt: "Partner-provided experience photo" },
      { img: "/images/partner-arashiyama/experience-1212742-3-480.jpg", alt: "Partner-provided experience photo" },
    ],
    galleryNote: "Photos from the partner's workshop.",
    partySize: { min: 1, max: 40 },
    availability: { daily: true, startTimes: ["10:00", "11:30", "13:00", "14:30", "16:00"], cutoffDays: 2, cutoffTime: "18:00" },
    timeLabel: "Preferred start time",
    availabilityNote: "Runs every day; the start time is arranged around your day and confirmed with your date. Requests close at 18:00 Japan time two days before. Please be at the workshop by your start time.",
    scheduleNote: "Timings counted from the start of your session (custom plan).",
    taxIncluded: true,
    interpreter: false,
    langTag: "English or Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Regular sessions of up to 19 guests: free cancellation ends 30 days before; from 29 to 14 days before, half the price; from 13 days before, including no-shows, the full price. Private sessions and groups of 20 or more: free cancellation ends 45 days before; from 44 to 29 days before, half the price; from 28 days before, the full price. The date can be changed once, free of charge, up to 14 days before (29 days before for private sessions and groups of 20 or more) if another time has room. Final numbers are due 14 days before; a smaller group after that is charged in full. If the workshop has to cancel, you hear by email by the day before and are refunded to your original payment method.",
    cancellationTiers: [{ until: 30, rate: 0 }, { until: 14, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "60-minute workshop · Tools · The knife you take home",
    highlights: [
      { icon: "brush", title: "Your own knife to keep", body: "On the custom plan you choose the blade, sharpen it and fit the handle; the knife goes home with you." },
      { icon: "spark", title: "Or just learn to sharpen", body: "The beginner plan teaches the whetstone properly on a handled knife — the skill most home cooks never learn." },
      { icon: "chat", title: "English or Japanese", body: "Instruction in both, with no experience needed; follow the instructor's safety guidance with the blades." },
    ],
    included: [
      "The 60-minute workshop with instruction",
      "Use of whetstones and tools",
      "The knife: your chosen blade with a prepared handle (custom plan) or the handled knife you sharpened (beginner plan)",
      "Optional initial engraving with either plan",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the workshop (meet on site)",
      "Choice of handle (handles are prepared in advance)",
    ],
    schedule: [
      { time: "-0:15", title: "Arrive and check in" },
      { time: "0:00", title: "Choose your blade", body: "Several blade shapes to pick from; the instructor explains what each is for." },
      { time: "0:10", title: "Sharpen", body: "The angle, the pressure and the rhythm on the whetstone, with the instructor beside you.", img: "/images/partner-arashiyama/experience-1212742-2-480.jpg" },
      { time: "0:40", title: "Fit the handle", body: "Attach the prepared handle and finish the knife." },
      { time: "0:55", title: "Test the edge", body: "Paper, then a tomato." },
      { time: "1:00", title: "End of the workshop" },
    ],
    venue: {
      known: ["A workshop on an upper floor of a building in central Arashiyama, Kyoto — the exact address and entrance come with your confirmation", "Knives are sharp: follow the instructor's safety instructions; from age 6", "Please be at the workshop by your start time: the instructor can wait about 5 to 10 minutes, after which the session may go ahead without you", "Check in with the name or booking number on your confirmation", "You take the finished knife home the same day; it cannot go in cabin baggage", "Not accessible for wheelchairs or strollers"],
      afterBooking: ["The workshop's name, address and entrance instructions", "Directions from Arashiyama's stations", "A phone number for the day", "Advice on packing the knife in checked luggage"],
      img: "/images/partner-arashiyama/experience-1212742-2-480.jpg", alt: "Partner-provided experience photo",
    },
    notesLabel: "Requests (optional)",
    notesHint: "e.g. custom plan for two, beginner plan for one; left-handed",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date, tell us how many of you there are, and which plan each of you would like: custom knife making or beginner sharpening." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "What is the difference between the two plans?", a: "Custom knife making: choose a blade from several, sharpen it and fit a prepared handle; you take that knife home. Beginner sharpening: learn to sharpen on a knife that already has its handle; you take that knife home. Blade and handle choice and handle replacement are not part of the beginner plan. Both plans offer free initial engraving." },
      { q: "Can I choose the handle?", a: "No: handles are prepared in advance. The blade is your choice on the custom plan." },
      { q: "Can I have it engraved?", a: "Yes. Optional initial engraving is free with either plan. Tell us when you send your request." },
      { q: "Can I take the knife on the plane?", a: "Not in cabin baggage: pack it in your checked luggage. We send packing advice with your confirmation. Rules on bringing a knife into your home country are yours to check." },
      { q: "Can children join?", a: "From age 6, following the instructor's safety instructions." },
      { q: "Which language is it in?", a: "English or Japanese." },
      { q: "Can we have a private session?", a: "Yes, on request: a private session takes your group only and is quoted when you request. Private sessions and groups of 20 or more follow the second set of cancellation terms below." },
      { q: "What if we are late?", a: "Please be there by your start time. The instructor can wait about 5 to 10 minutes; after that you may not be able to join, so call the number on your confirmation if you are delayed." },
      { q: "What is the cancellation policy?", a: "Regular sessions of up to 19 guests: free until 30 days before the date; from 29 to 14 days before, half the price; from 13 days before, including no-shows, the full price. Private sessions and groups of 20 or more: free until 45 days before; from 44 to 29 days before, half; from 28 days before, the full price. One free date change up to 14 days before (29 days before for private sessions and groups of 20 or more), if another time has room. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Choose a blade (custom plan)", "Sharpen it on a whetstone with the instructor", "Fit the prepared handle and finish the knife", "Take the knife home"],
    master: { title: "Your instructor", bio: "The workshop's instructors teach sharpening and knife finishing in English and Japanese to beginners and cooks alike.", quote: "" },
    itinerary: ["-0:15 — Arrive and check in", "0:00 — Choose your blade", "0:10 — Sharpen", "0:40 — Fit the handle", "0:55 — Test the edge", "1:00 — End of the workshop"],
    goodToKnow: ["About 60 minutes, every day; the start time is arranged with your date. Be there by your start time.", "From age 6. Groups of 1 to 40; private sessions on request. Two plans: custom knife making or beginner sharpening.", "Not accessible for wheelchairs or strollers. The knife goes home with you the same day, in checked luggage.", "English or Japanese."],
    story: { heading: "The last pair of hands", body: "A Japanese knife passes through a forger, a grinder and a handle-maker before it reaches a kitchen. Doing the final sharpening yourself, and fitting the handle, makes it yours in a way no shop can." },
  },
  {
    // Viyago Japan, Kyoto: cast your own metal shuriken (standard or mini) in
    // 60 minutes in the Arashiyama studio. Built 2026-10-14 from the partner's
    // public page; prices are set in the booking calendar and were not
    // available. 2026-10-17: selling price ¥20,000 per person, tax included
    // (owner's rule: wholesale + ¥4,500 ad cost, 20% margin, rounded up to ¥500).
    // 2026-10-16: facts aligned with the partner's condition sheet (about 60
    // min, ages 6+ because of the hot metal, 1–12, daily, requests close the
    // day before, start time arranged around the group's day, finished piece
    // taken home the same day) and the partner's cancellation scale. How the
    // standard/mini plans map to the sheet, and how the piece travels, are
    // unconfirmed. Venue name off the page. Preview.
    slug: "arashiyama-shuriken-casting", city: "kyoto", category: "ninja", bookingType: "request", status: "live",
    title: "Cast Your Own Metal Shuriken in Arashiyama, Kyoto",
    tagline: "Design the shape, prepare the mould, pour the metal and polish the result: a throwing star you made yourself, standard size or a mini version to carry. An hour in a ninja studio in Arashiyama, in English or Japanese.",
    overview: [
      "The shuriken is the ninja's most famous tool, and it is cast, not forged. In an hour in a studio in Arashiyama you design the shape of yours, prepare the mould in casting sand, watch the metal poured, quench it and polish it until it shines. You leave with it in your hand.",
      "Choose the standard size or a mini shuriken about half as large, small enough to carry. On some days other weapon shapes or a necklace finish are available; ask the staff on the day. The session is taught in English or Japanese.",
    ],
    duration: "About 60 minutes", price: "¥20,000", priceUnit: "person", group: "1 to 12 guests · private sessions on request", ages: "Ages 6+ (hot metal is handled by the instructor)", area: "Kyoto (Arashiyama)",
    img: "/images/partner-arashiyama/kyoto-shuriken-800.jpg", alt: "A guest holding up the shuriken he has just cast, the target wall behind him",
    gallery: [
      { img: "/images/partner-arashiyama/experience-1212731-11-480.jpg", alt: "A finished four-point shuriken stamped JAPAN 2026 on the anvil" },
      { img: "/images/partner-arashiyama/experience-1212731-2-800.jpg", alt: "Molten metal poured from a ladle into the mould" },
      { img: "/images/partner-arashiyama/experience-1212731-4-800.jpg", alt: "Quenching the cast star in a wooden bucket of water" },
      { img: "/images/partner-arashiyama/experience-1212731-7-480.jpg", alt: "The studio room with its row of throwing targets" },
    ],
    galleryNote: "Photos from the partner's studio.",
    partySize: { min: 1, max: 12 },
    availability: { daily: true, startTimes: ["10:00", "11:30", "13:00", "14:30", "16:00"], cutoffDays: 2, cutoffTime: "18:00" },
    timeLabel: "Preferred start time",
    availabilityNote: "Runs every day; the start time is arranged around your day and confirmed with your date. Requests close at 18:00 Japan time two days before. Please be at the studio by your start time.",
    scheduleNote: "Timings counted from the start of your session.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English or Japanese",
    skipSiteFaq: true,
    cancellation: "Days are counted to the date of your session, Japan time. Regular sessions of up to 19 guests: free cancellation ends 30 days before; from 29 to 14 days before, half the price; from 13 days before, including no-shows, the full price. Private sessions and groups of 20 or more: free cancellation ends 45 days before; from 44 to 29 days before, half the price; from 28 days before, the full price. The date can be changed once, free of charge, up to 14 days before (29 days before for private sessions and groups of 20 or more) if another time has room. Final numbers are due 14 days before; a smaller group after that is charged in full. If the studio has to cancel, you hear by email by the day before and are refunded to your original payment method.",
    cancellationTiers: [{ until: 30, rate: 0 }, { until: 14, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "60-minute session · Materials · The shuriken you cast",
    highlights: [
      { icon: "spark", title: "Molten metal, your design", body: "Shape the mould yourself, then watch the pour: the part of the ninja's craft nobody else offers." },
      { icon: "brush", title: "Polish it to a shine", body: "Quench, file and polish until the star is finished and yours to keep." },
      { icon: "chat", title: "English or Japanese", body: "Instruction in both; aprons and gloves provided." },
    ],
    included: [
      "The 60-minute casting session with instruction",
      "Materials, mould, apron and gloves",
      "The finished shuriken (standard or mini) to take home",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the studio (meet on site)",
      "Necklace finish or other shapes, where offered on the day (paid options)",
    ],
    schedule: [
      { time: "-0:15", title: "Arrive and check in" },
      { time: "0:00", title: "Design and mould", body: "Choose standard or mini, shape the design and prepare the sand mould." },
      { time: "0:20", title: "The pour", body: "The instructor pours the molten metal into your mould.", img: "/images/partner-arashiyama/experience-1212731-2-800.jpg" },
      { time: "0:30", title: "Quench and polish", body: "Cool the star in water, then file and polish it.", img: "/images/partner-arashiyama/experience-1212731-4-800.jpg" },
      { time: "1:00", title: "End of the session" },
    ],
    venue: {
      known: ["A ninja studio on an upper floor of a building in central Arashiyama, Kyoto — the exact address and entrance come with your confirmation", "Hot metal is handled by the instructor; guests wear aprons and gloves and follow the safety instructions; from age 6", "Please be at the studio by your start time: the instructor can wait about 5 to 10 minutes, after which the session may go ahead without you", "Check in with the name or booking number on your confirmation", "You take the finished shuriken home the same day", "Not accessible for wheelchairs or strollers"],
      afterBooking: ["The studio's name, address and entrance instructions", "Directions from Arashiyama's stations", "A phone number for the day", "Advice on carrying the shuriken home, confirmed with the studio"],
      img: "/images/partner-arashiyama/experience-1212731-7-480.jpg", alt: "The studio room with its row of throwing targets",
    },
    notesLabel: "Requests (optional)",
    notesHint: "e.g. two standard, one mini; children's ages",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date and tell us how many of you there are and whether you would like standard or mini shuriken." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "Do I handle the molten metal?", a: "No: the instructor pours. You design the shape, prepare the mould, quench the cast star and polish it, with an apron and gloves." },
      { q: "Standard or mini?", a: "The standard shuriken is about twice the size of the mini. The mini is small enough to carry." },
      { q: "Can I take it home on the plane?", a: "You take it with you the same day. A metal blade does not belong in cabin baggage; we confirm the packing advice for your shuriken with the studio and send it with your confirmation. Rules in your home country are yours to check." },
      { q: "Can children join?", a: "From age 6. The instructor handles the hot metal; guests wear aprons and gloves and follow the safety instructions." },
      { q: "Which language is it in?", a: "English or Japanese." },
      { q: "Can we have a private session?", a: "Yes, on request: a private session takes your group only and is quoted when you request. Private sessions and groups of 20 or more follow the second set of cancellation terms below." },
      { q: "What if we are late?", a: "Please be there by your start time. The instructor can wait about 5 to 10 minutes; after that you may not be able to join, so call the number on your confirmation if you are delayed." },
      { q: "What is the cancellation policy?", a: "Regular sessions of up to 19 guests: free until 30 days before the date; from 29 to 14 days before, half the price; from 13 days before, including no-shows, the full price. Private sessions and groups of 20 or more: free until 45 days before; from 44 to 29 days before, half; from 28 days before, the full price. One free date change up to 14 days before (29 days before for private sessions and groups of 20 or more), if another time has room. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Design your shuriken and prepare the mould", "Watch the metal poured", "Quench, file and polish the star", "Take it home"],
    master: { title: "Your instructor", bio: "The studio's instructors teach the casting process in English and Japanese and handle the hot metal themselves.", quote: "" },
    itinerary: ["-0:15 — Arrive and check in", "0:00 — Design and mould", "0:20 — The pour", "0:30 — Quench and polish", "1:00 — End of the session"],
    goodToKnow: ["About 60 minutes, every day; the start time is arranged with your date. Be there by your start time.", "From age 6. Groups of 1 to 12; private sessions on request. Standard or mini shuriken; aprons and gloves provided.", "Not accessible for wheelchairs or strollers. You take the star home the same day; ask us about carrying it.", "English or Japanese."],
    story: { heading: "Cast, not thrown", body: "Every ninja film shows the throw. Almost none shows the making: the sand, the pour, the hiss of the quench. An hour in Arashiyama gives you the part the films leave out, and the star to prove it." },
  },
  {
    // Camellia Tea Ceremony, Kyoto (tea-kyoto.com): the Garden Teahouse in
    // Ukyo-ku near Ryoan-ji. Built 2026-10-22 from the operator's 2026/27
    // price guide and venue guides handed over by Richard (Drive folder
    // "Camellia Tea Ceremony"). Prices are the operator's public rates
    // (regular / peak season); no partner terms yet, so the page is a
    // preview and the operator's brand stays off it. Photos come from the
    // operator's public media gallery linked in its guides.
    slug: "kyoto-garden-teahouse-tea-ceremony", city: "kyoto", category: "tea-ceremony", bookingType: "request", status: "live",
    title: "Private Tea Ceremony in a Garden Teahouse, West Kyoto",
    tagline: "A fifty-minute tea ceremony for your group alone, in a traditional teahouse with its own garden near Ryoan-ji. The host explains each step in English, serves a seasonal sweet and a bowl of matcha, then teaches you to whisk your own. Up to ten guests, from age four.",
    overview: [
      "West Kyoto is temple country: Ryoan-ji with its rock garden, Ninna-ji, Kinkaku-ji a bus ride away. A few minutes' walk from Ryoan-ji, this teahouse sits in a garden of its own, with maples that turn red in November and moss that stays green all year. The session is private, so the room is yours.",
      "Your host, in kimono, walks you through the ceremony as it happens: the greeting, the sweet, the preparation of the tea, the way to hold and turn the bowl. Everything is in English. After drinking the matcha your host prepared, you whisk a bowl yourself. Chairs and tables are available, so nobody has to kneel, and the sweets are vegan, nut-free and gluten-free.",
    ],
    duration: "About 50 minutes", price: "¥25,000", priceUnit: "group", group: "Private · 1–10 guests", ages: "Ages 4+", area: "Kyoto (Ukyo-ku, near Ryoan-ji)",
    img: "/images/tea-kyoto-garden-hero.jpg", alt: "The host in kimono preparing tea by the open window of the garden teahouse",
    gallery: [
      { img: "/images/tea-kyoto-garden-garden.jpg", alt: "The teahouse garden with maples in autumn colour and a stone path" },
      { img: "/images/tea-kyoto-garden-room.jpg", alt: "Guests seated at low tables in the tearoom during a ceremony" },
      { img: "/images/tea-kyoto-garden-bowl.jpg", alt: "Hands holding a tea bowl in the tearoom" },
      { img: "/images/tea-kyoto-garden-path.jpg", alt: "The approach to the teahouse under red maples" },
      { img: "/images/tea-kyoto-garden-kettle.jpg", alt: "Steam rising from the iron kettle set into the tatami" },
      { img: "/images/tea-kyoto-garden-bow.jpg", alt: "Two guests in kimono bowing on the tatami" },
    ],
    galleryNote: "Photos from the teahouse's own gallery.",
    partySize: { min: 1, max: 10, default: 2 },
    // Sale prices (owner, 2026-10-23): the operator's public rate per person
    // treated as wholesale, + ¥5,000 ad cost, 20% margin, rounded up to ¥500:
    // ¥15,000 → ¥25,000 (peak ¥18,000 → ¥29,000); solo ¥25,000 → ¥37,500
    // (peak ¥30,000 → ¥44,000). Peak: March, April,
    // October, November and the New Year holiday (28 Dec – 3 Jan).
    pricing: {
      tiers: [{ party: 1, total: 37500 }, { party: 2, total: 50000 }, { party: 3, total: 75000 }, { party: 4, total: 100000 }, { party: 5, total: 125000 }, { party: 6, total: 150000 }, { party: 7, total: 175000 }, { party: 8, total: 200000 }, { party: 9, total: 225000 }, { party: 10, total: 250000 }],
      highSeason: {
        tiers: [{ party: 1, total: 44000 }, { party: 2, total: 58000 }, { party: 3, total: 87000 }, { party: 4, total: 116000 }, { party: 5, total: 145000 }, { party: 6, total: 174000 }, { party: 7, total: 203000 }, { party: 8, total: 232000 }, { party: 9, total: 261000 }, { party: 10, total: 290000 }],
        windows: [{ from: "03-01", to: "04-30" }, { from: "10-01", to: "11-30" }, { from: "12-28", to: "01-03" }],
      },
    },
    availability: {
      daily: false, startTimes: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"], defaultTime: "11:00",
      cutoffDays: 1, cutoffTime: "00:00", cutoffHours: 24,
      scheduleSeason: { from: "12-01", to: "02-29", startTimes: ["11:00", "13:00", "15:00", "17:00"], closedWeekdays: [0] },
    },
    timeLabel: "Preferred start time",
    availabilityNote: "Sessions at 11:00, 13:00, 15:00 and 17:00 all year, and also at 10:00, 12:00, 14:00 and 16:00 from March to November. Sundays are not available in winter.",
    scheduleNote: "Timings counted from the start of your session; the session runs about 50 minutes.",
    interpreter: false,
    langTag: "In English",
    skipSiteFaq: true,
    taxIncluded: true,
    map: { query: "Tea Ceremony Camellia GARDEN, 18 Ryoanji Ikenoshitacho, Ukyo-ku, Kyoto 616-8003", zoom: 17 },
    mapNote: "The pin marks the Garden Teahouse at the address confirmed by the operator. Detailed arrival directions follow with your booking confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 3 days before; from 2 days before, including the day itself and no-shows, the full price is charged. If the teahouse has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 3, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Private 50-minute ceremony · Matcha and a seasonal sweet · The bowl you whisk yourself",
    highlights: [
      { icon: "group", title: "Your group only", body: "A private session in a teahouse with its own garden: no other guests, and the host's attention on you." },
      { icon: "chat", title: "Explained in English", body: "Every step of the ceremony is explained as it happens, and questions are welcome." },
      { icon: "meal", title: "Two bowls", body: "The matcha your host prepares, with a seasonal sweet, then the bowl you whisk yourself." },
    ],
    included: [
      "A private 50-minute tea ceremony in English",
      "A seasonal Japanese sweet (vegan, nut-free and gluten-free) and a bowl of matcha",
      "The bowl of matcha you whisk yourself",
      "Chairs and tables on request, for up to ten guests",
    ],
    notIncluded: [
      "Transport to the teahouse (meet on site; near Ryoan-ji)",
      "Kimono rental (not offered at this teahouse)",
    ],
    schedule: [
      { time: "0:00", title: "Welcome", body: "Take your seat in the tearoom, at a table or on the tatami." },
      { time: "0:05", title: "The ceremony", body: "The host prepares tea for each guest, explaining the utensils and the movements as she goes.", img: "/images/tea-kyoto-garden-kettle.jpg" },
      { time: "0:25", title: "Sweet and matcha", body: "A seasonal sweet, then the bowl of matcha prepared for you." },
      { time: "0:35", title: "Your own bowl", body: "Whisk a bowl of matcha yourself, with the host's guidance." },
      { time: "0:50", title: "End of the session", body: "Time for photographs in the room and the garden." },
    ],
    venue: {
      known: ["A traditional teahouse with its own garden in Ukyo-ku, West Kyoto, a few minutes' walk from Ryoan-ji — the exact address comes with your confirmation", "Chairs and tables for up to ten guests; floor cushions for larger groups", "Wheelchair accessible: tell us when you request", "Sweets are vegan, nut-free and gluten-free", "A small shop sells Uji matcha and tea utensils"],
      afterBooking: ["The teahouse's name and address", "Directions from Ryoan-ji and the nearest bus stops", "A phone number for the day"],
      img: "/images/tea-kyoto-garden-garden.jpg", alt: "The teahouse garden in autumn",
    },
    notesLabel: "Children's ages, chairs needed, wheelchair access and anything else (optional)",
    notesHint: "e.g. two of us would prefer chairs; a child of five joins; one wheelchair user",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date, a preferred start time and how many of you there are." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "Is the session private?", a: "Yes. Every session at this teahouse is for your group only, from one guest up to ten. Larger groups can be arranged on request." },
      { q: "Do we sit on the floor?", a: "Only if you want to. Chairs and tables are available for up to ten guests; say so when you request." },
      { q: "Can children join?", a: "Yes, from age four, at the same price as adults." },
      { q: "What is the difference between regular and peak season?", a: "Peak season is March, April, October and November, and the New Year holiday from 28 December to 3 January, when the per-person price is ¥29,000 instead of ¥25,000 (a solo session ¥44,000 instead of ¥37,500). Choose a date to see the rate." },
      { q: "Why does a solo session cost more?", a: "A session for one guest is a flat ¥37,500 (¥44,000 in peak season); from two guests the price is ¥25,000 per person (¥29,000 in peak season)." },
      { q: "Are the sweets suitable for allergies?", a: "The sweets are vegan, nut-free and gluten-free. Tell us about other allergies when you request." },
      { q: "Is the teahouse accessible?", a: "Yes, it is wheelchair accessible; please tell us when you request so the room can be arranged." },
      { q: "Can we rent a kimono?", a: "Not at this teahouse. Kimono rental is offered at the operator's Higashiyama teahouses." },
      { q: "What is the cancellation policy?", a: "Free until 3 days before the date; from 2 days before, including no-shows, the full price. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Watch a full tea ceremony prepared for your group", "Taste a seasonal sweet and the matcha your host prepares", "Whisk your own bowl of matcha", "Walk the teahouse garden"],
    master: { title: "Your host", bio: "The teahouse's hosts are trained tea practitioners who conduct the ceremony in English and welcome questions throughout.", quote: "" },
    itinerary: ["0:00 — Welcome", "0:05 — The ceremony", "0:25 — Sweet and matcha", "0:35 — Your own bowl", "0:50 — End of the session"],
    goodToKnow: ["About 50 minutes, private. Sessions at 11:00, 13:00, 15:00 and 17:00 all year, with extra sessions at 10:00, 12:00, 14:00 and 16:00 from March to November. Sundays not available in winter.", "From age 4. One to ten guests; larger groups on request.", "Chairs and tables available; wheelchair accessible.", "In English."],
    story: { heading: "A garden of your own for an hour", body: "Most tea ceremonies offered to visitors happen in a shared room on a schedule. Here the garden gate closes behind you, the host prepares tea for your group alone, and the only sound is the kettle. West Kyoto, where the temples are, is the right place for it." },
  },
  {
    // Camellia Tea Ceremony, Kyoto: the Flower Teahouse in Higashiyama
    // (Masuya-cho, near Yasaka Pagoda), shared sessions. Built 2026-10-22 from
    // the operator's guides; public rates, no partner terms yet, preview.
    slug: "kyoto-higashiyama-shared-tea-ceremony", city: "kyoto", category: "tea-ceremony", bookingType: "request", status: "live",
    title: "Tea Ceremony in a Higashiyama Teahouse, Kyoto",
    tagline: "A forty-five-minute tea ceremony in a small teahouse in the lanes below Yasaka Pagoda, shared with up to eight guests. The host explains in English, serves a seasonal sweet and matcha, then shows you how to whisk your own. Hourly from 10:00 to 17:00; children from six.",
    overview: [
      "Higashiyama's stone lanes between Kiyomizu-dera and Yasaka Pagoda are where most visitors to Kyoto walk at least once. The teahouse is a few steps off them: a tatami room where a host in kimono prepares tea for a small group, explaining the utensils, the sweet and the etiquette in English as she goes.",
      "You drink the bowl prepared for you, then whisk one yourself. Sessions start every hour from 10:00 to 17:00, are shared with other visitors (up to eight in all), and suit a first encounter with tea in the middle of a sightseeing day. A kimono can be rented at the studio next door and worn for the ceremony.",
    ],
    duration: "About 45 minutes", price: "¥11,500", priceUnit: "group", group: "Shared session · 1–8 guests", ages: "Ages 6+", area: "Kyoto (Higashiyama, near Yasaka Pagoda)",
    img: "/images/tea-kyoto-flower-hero.jpg", alt: "The host in a brown kimono preparing tea in the tearoom",
    gallery: [
      { img: "/images/tea-kyoto-flower-room.jpg", alt: "The host in an orange kimono preparing tea in the tatami room" },
      { img: "/images/tea-kyoto-flower-scoop.jpg", alt: "A bamboo scoop of bright green matcha held over a lacquer caddy" },
      { img: "/images/tea-kyoto-flower-pagoda.jpg", alt: "Yasaka Pagoda above the lanes of Higashiyama" },
      { img: "/images/tea-kyoto-flower-whisk.jpg", alt: "Whisking matcha in a bowl with a bamboo whisk" },
      { img: "/images/tea-kyoto-flower-bowl.jpg", alt: "The host holding a bowl of matcha" },
    ],
    galleryNote: "Photos from the teahouse's own gallery.",
    partySize: { min: 1, max: 8, default: 2 },
    // Sale prices (owner, 2026-10-23: public rate + ¥5,000 ad cost, 20%
    // margin, rounded up to ¥500): adults ¥4,000 → ¥11,500 (peak ¥5,000 →
    // ¥12,500), children 6–12 ¥2,500 → ¥9,500 (peak ¥3,000 → ¥10,000); the table shows adults, children are adjusted
    // in the reply. Peak: Mar, Apr, Oct, Nov and 28 Dec – 3 Jan.
    pricing: {
      tiers: [{ party: 1, total: 11500 }, { party: 2, total: 23000 }, { party: 3, total: 34500 }, { party: 4, total: 46000 }, { party: 5, total: 57500 }, { party: 6, total: 69000 }, { party: 7, total: 80500 }, { party: 8, total: 92000 }],
      highSeason: {
        tiers: [{ party: 1, total: 12500 }, { party: 2, total: 25000 }, { party: 3, total: 37500 }, { party: 4, total: 50000 }, { party: 5, total: 62500 }, { party: 6, total: 75000 }, { party: 7, total: 87500 }, { party: 8, total: 100000 }],
        windows: [{ from: "03-01", to: "04-30" }, { from: "10-01", to: "11-30" }, { from: "12-28", to: "01-03" }],
      },
    },
    addOns: [
      // Operator's kimono studio next door: ¥6,000 per person all year, dressing
      // from an hour before the session, last dressing 16:00, return by 17:00.
      { id: "kimono", name: "Kimono for the ceremony", description: "Dressed at the studio next door an hour before your session and worn for the ceremony; return by 17:00 (straight after a 17:00 session). ¥6,000 per person, all year. Hairstyling for women is available on the day. Not for pregnant guests, who are offered a haori set instead. The standard session policy applies for up to seven kimono rentals. Groups renting eight or more have a separate seven-day free-cancellation deadline, confirmed before payment.", price: 6000, perGuest: true },
    ],
    availability: { daily: true, startTimes: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"], defaultTime: "11:00", cutoffDays: 1, cutoffTime: "00:00", cutoffHours: 24 },
    timeLabel: "Preferred start time",
    availabilityNote: "Sessions every hour from 10:00 to 17:00.",
    scheduleNote: "Timings counted from the start of your session; the session runs about 45 minutes.",
    interpreter: false,
    langTag: "In English",
    skipSiteFaq: true,
    taxIncluded: true,
    map: { query: "Tea Ceremony Camellia FLOWER, 349-12 Masuyacho, Higashiyama-ku, Kyoto 605-0826", zoom: 17 },
    mapNote: "The pin marks the Flower Teahouse at the address confirmed by the operator. Detailed arrival directions follow with your booking confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 3 days before; from 2 days before, including the day itself and no-shows, the full price is charged. Standard kimono rental follows the session terms. Groups renting eight or more kimono have a separate seven-day free-cancellation deadline, confirmed before payment. If the teahouse has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 3, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "45-minute ceremony · Matcha and a seasonal sweet · The bowl you whisk yourself",
    highlights: [
      { icon: "chat", title: "Explained in English", body: "The host explains the utensils, the sweet and the etiquette as the ceremony happens." },
      { icon: "meal", title: "Two bowls", body: "The matcha prepared for you with a seasonal sweet, then the bowl you whisk yourself." },
      { icon: "spark", title: "In the lanes of Higashiyama", body: "A few steps from the walk between Yasaka Pagoda and Kiyomizu-dera; a kimono can be rented next door." },
    ],
    included: [
      "A 45-minute tea ceremony in English, shared with up to eight guests",
      "A seasonal Japanese sweet (vegan, nut-free and gluten-free) and a bowl of matcha",
      "The bowl of matcha you whisk yourself",
    ],
    notIncluded: [
      "Transport to the teahouse (meet on site, in Higashiyama)",
      "Kimono rental (optional, ¥6,000 per person)",
    ],
    schedule: [
      { time: "0:00", title: "Welcome", body: "Take your place in the tatami room; a few chairs are available on request." },
      { time: "0:05", title: "The ceremony", body: "The host prepares tea, explaining each movement and utensil.", img: "/images/tea-kyoto-flower-scoop.jpg" },
      { time: "0:20", title: "Sweet and matcha", body: "A seasonal sweet, then the bowl prepared for you." },
      { time: "0:30", title: "Your own bowl", body: "Whisk a bowl of matcha yourself, with the host's guidance." },
      { time: "0:45", title: "End of the session" },
    ],
    venue: {
      known: ["A small teahouse in Higashiyama, Kyoto, a short walk from Yasaka Pagoda — the exact address comes with your confirmation", "Sitting is on tatami; a limited number of chairs and tables on request", "Bring socks if you are barefoot in sandals", "Not accessible for wheelchairs", "A small shop sells Uji matcha and tea utensils; a kimono studio is next door"],
      afterBooking: ["The teahouse's name and address", "Directions from Gion-Shijo and Kiyomizu-Gojo stations", "A phone number for the day"],
      img: "/images/tea-kyoto-flower-pagoda.jpg", alt: "Yasaka Pagoda, a short walk from the teahouse",
    },
    notesLabel: "Children's ages, chairs needed, kimono sizes and anything else (optional)",
    notesHint: "e.g. two children aged 8 and 11; one of us needs a chair; two kimono (one woman, one man)",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date, a preferred start time and how many of you there are, with children's ages." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "Is the session shared?", a: "Yes: up to eight guests in all share the session. For a session of your own, see the private tea ceremony at the same teahouse." },
      { q: "Can children join?", a: "Yes, from age six. Children aged 6 to 12 pay ¥9,500 (¥10,000 in peak season) instead of the adult ¥11,500 (¥12,500); the table above shows adult prices and our reply adjusts for children." },
      { q: "What is the difference between regular and peak season?", a: "Peak season is March, April, October and November, and the New Year holiday from 28 December to 3 January, when adults pay ¥12,500 instead of ¥11,500. Choose a date to see the rate." },
      { q: "Do we sit on the floor?", a: "Mostly, yes, on tatami. A limited number of chairs and tables can be requested." },
      { q: "Can we wear a kimono?", a: "Yes. Add kimono rental when you request (¥6,000 per person). You are dressed at the studio next door an hour before the session; the last dressing is at 16:00 and kimono are returned by 17:00, or straight after a 17:00 session. Tell us how many women's and men's kimono you need." },
      { q: "Are the sweets suitable for allergies?", a: "The sweets are vegan, nut-free and gluten-free. Tell us about other allergies when you request." },
      { q: "What is the cancellation policy?", a: "Free until 3 days before the date; from 2 days before, including no-shows, the full price. Days are counted in Japan time. Standard kimono rental follows the session terms. Groups renting eight or more kimono have a separate seven-day free-cancellation deadline, confirmed before payment." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Watch a tea ceremony explained in English", "Taste a seasonal sweet and a bowl of matcha", "Whisk your own bowl", "Wear a kimono for it, if you like"],
    master: { title: "Your host", bio: "The teahouse's hosts are trained tea practitioners who conduct the ceremony in English and welcome questions throughout.", quote: "" },
    itinerary: ["0:00 — Welcome", "0:05 — The ceremony", "0:20 — Sweet and matcha", "0:30 — Your own bowl", "0:45 — End of the session"],
    goodToKnow: ["About 45 minutes; sessions every hour from 10:00 to 17:00, shared with up to eight guests.", "From age 6; children 6–12 at a reduced price.", "Sitting on tatami; a few chairs on request. Not wheelchair accessible.", "In English. Kimono rental next door, ¥6,000 per person."],
    story: { heading: "Forty-five minutes off the lane", body: "The lanes of Higashiyama are busy for a reason, and a tearoom a few steps away from them is the quietest place you will find all afternoon. The ceremony is short, the explanation is clear, and the bowl you whisk at the end is yours." },
  },
  {
    // Camellia Tea Ceremony, Kyoto: the Flower Teahouse in Higashiyama,
    // private sessions. Built 2026-10-22 from the operator's guides; public
    // rates, no partner terms yet, preview.
    slug: "kyoto-higashiyama-private-tea-ceremony", city: "kyoto", category: "tea-ceremony", bookingType: "request", status: "live",
    title: "Private Tea Ceremony in a Higashiyama Teahouse, Kyoto",
    tagline: "The same teahouse below Yasaka Pagoda, reserved for your group: a forty-five-minute ceremony in English for one to five guests, with a seasonal sweet, matcha, and a bowl you whisk yourself. Hourly from 10:00 to 17:00; from age four.",
    overview: [
      "A private session in the Higashiyama teahouse: the tatami room, the host and the forty-five minutes are yours. It suits couples, families with small children, and anyone who wants to ask questions without an audience. The host explains the ceremony in English step by step, serves a seasonal sweet and a bowl of matcha, and then teaches you to whisk your own.",
      "Sessions start every hour from 10:00 to 17:00 and take up to five guests. A kimono can be rented at the studio next door and worn for the ceremony, with dressing an hour before your session.",
    ],
    duration: "About 45 minutes", price: "¥16,500", priceUnit: "group", group: "Private · 1–5 guests", ages: "Ages 4+", area: "Kyoto (Higashiyama, near Yasaka Pagoda)",
    img: "/images/tea-kyoto-private-hero.jpg", alt: "The host in kimono preparing tea at the hearth of the tearoom",
    gallery: [
      { img: "/images/tea-kyoto-private-stand.jpg", alt: "The host preparing tea at a lacquered stand in the tearoom" },
      { img: "/images/tea-kyoto-private-host.jpg", alt: "The host in a dark green kimono smiling in the tearoom" },
      { img: "/images/tea-kyoto-private-hands.jpg", alt: "Hands whisking matcha in a tea bowl" },
      { img: "/images/tea-kyoto-private-street.jpg", alt: "A stone lane in Higashiyama with old wooden houses" },
      { img: "/images/tea-kyoto-private-scroll.jpg", alt: "A hanging scroll in the alcove of the tearoom" },
    ],
    galleryNote: "Photos from the teahouse's own gallery.",
    partySize: { min: 1, max: 5, default: 2 },
    // Sale prices (owner, 2026-10-23: public rate + ¥5,000 ad cost, 20%
    // margin, rounded up to ¥500): ¥8,000 → ¥16,500 per person (peak ¥10,000
    // → ¥19,000); solo ¥15,000 → ¥25,000 (peak ¥17,000 → ¥27,500).
    pricing: {
      tiers: [{ party: 1, total: 25000 }, { party: 2, total: 33000 }, { party: 3, total: 49500 }, { party: 4, total: 66000 }, { party: 5, total: 82500 }],
      highSeason: {
        tiers: [{ party: 1, total: 27500 }, { party: 2, total: 38000 }, { party: 3, total: 57000 }, { party: 4, total: 76000 }, { party: 5, total: 95000 }],
        windows: [{ from: "03-01", to: "04-30" }, { from: "10-01", to: "11-30" }, { from: "12-28", to: "01-03" }],
      },
    },
    addOns: [
      { id: "kimono", name: "Kimono for the ceremony", description: "Dressed at the studio next door an hour before your session and worn for the ceremony; return by 17:00 (straight after a 17:00 session). ¥6,000 per person, all year. Hairstyling for women is available on the day. Not for pregnant guests, who are offered a haori set instead. The standard session policy applies for up to seven kimono rentals. Groups renting eight or more have a separate seven-day free-cancellation deadline, confirmed before payment.", price: 6000, perGuest: true },
    ],
    availability: { daily: true, startTimes: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"], defaultTime: "11:00", cutoffDays: 1, cutoffTime: "00:00", cutoffHours: 24 },
    timeLabel: "Preferred start time",
    availabilityNote: "Sessions every hour from 10:00 to 17:00.",
    scheduleNote: "Timings counted from the start of your session; the session runs about 45 minutes.",
    interpreter: false,
    langTag: "In English",
    skipSiteFaq: true,
    taxIncluded: true,
    map: { query: "Tea Ceremony Camellia FLOWER, 349-12 Masuyacho, Higashiyama-ku, Kyoto 605-0826", zoom: 17 },
    mapNote: "The pin marks the Flower Teahouse at the address confirmed by the operator. Detailed arrival directions follow with your booking confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 3 days before; from 2 days before, including the day itself and no-shows, the full price is charged. Standard kimono rental follows the session terms. Groups renting eight or more kimono have a separate seven-day free-cancellation deadline, confirmed before payment. If the teahouse has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 3, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Private 45-minute ceremony · Matcha and a seasonal sweet · The bowl you whisk yourself",
    highlights: [
      { icon: "group", title: "Your group only", body: "The room and the host for your party alone, from one to five guests." },
      { icon: "chat", title: "Explained in English", body: "Each step as it happens, with time for your questions." },
      { icon: "meal", title: "Two bowls", body: "The matcha prepared for you with a seasonal sweet, then the bowl you whisk yourself." },
    ],
    included: [
      "A private 45-minute tea ceremony in English",
      "A seasonal Japanese sweet (vegan, nut-free and gluten-free) and a bowl of matcha",
      "The bowl of matcha you whisk yourself",
    ],
    notIncluded: [
      "Transport to the teahouse (meet on site, in Higashiyama)",
      "Kimono rental (optional, ¥6,000 per person)",
    ],
    schedule: [
      { time: "0:00", title: "Welcome", body: "Your group takes its place in the tatami room; a few chairs are available on request." },
      { time: "0:05", title: "The ceremony", body: "The host prepares tea for each of you, explaining each movement and utensil.", img: "/images/tea-kyoto-private-hands.jpg" },
      { time: "0:20", title: "Sweet and matcha", body: "A seasonal sweet, then the bowl prepared for you." },
      { time: "0:30", title: "Your own bowl", body: "Whisk a bowl of matcha yourself, with the host's guidance." },
      { time: "0:45", title: "End of the session" },
    ],
    venue: {
      known: ["A small teahouse in Higashiyama, Kyoto, a short walk from Yasaka Pagoda — the exact address comes with your confirmation", "Sitting is on tatami; a limited number of chairs and tables on request", "Bring socks if you are barefoot in sandals", "Not accessible for wheelchairs", "A small shop sells Uji matcha and tea utensils; a kimono studio is next door"],
      afterBooking: ["The teahouse's name and address", "Directions from Gion-Shijo and Kiyomizu-Gojo stations", "A phone number for the day"],
      img: "/images/tea-kyoto-private-street.jpg", alt: "The lanes of Higashiyama near the teahouse",
    },
    notesLabel: "Children's ages, chairs needed, kimono sizes and anything else (optional)",
    notesHint: "e.g. a child of four joins; one of us needs a chair; two kimono (one woman, one man)",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date, a preferred start time and how many of you there are." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "Is the session private?", a: "Yes: the room and the host are for your group only, from one to five guests. Larger private groups use the annex tearoom nearby, listed separately." },
      { q: "Can children join?", a: "Yes, from age four, at the same price as adults." },
      { q: "What is the difference between regular and peak season?", a: "Peak season is March, April, October and November, and the New Year holiday from 28 December to 3 January, when the per-person price is ¥19,000 instead of ¥16,500 (a solo session ¥27,500 instead of ¥25,000). Choose a date to see the rate." },
      { q: "Why does a solo session cost more?", a: "A private session for one guest is a flat ¥25,000 (¥27,500 in peak season); from two guests the price is ¥16,500 per person (¥19,000 in peak season)." },
      { q: "Can we wear a kimono?", a: "Yes. Add kimono rental when you request (¥6,000 per person). You are dressed at the studio next door an hour before the session; the last dressing is at 16:00 and kimono are returned by 17:00, or straight after a 17:00 session. Tell us how many women's and men's kimono you need." },
      { q: "Are the sweets suitable for allergies?", a: "The sweets are vegan, nut-free and gluten-free. Tell us about other allergies when you request." },
      { q: "What is the cancellation policy?", a: "Free until 3 days before the date; from 2 days before, including no-shows, the full price. Days are counted in Japan time. Standard kimono rental follows the session terms. Groups renting eight or more kimono have a separate seven-day free-cancellation deadline, confirmed before payment." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Watch a tea ceremony prepared for your group alone", "Taste a seasonal sweet and a bowl of matcha", "Whisk your own bowl", "Wear a kimono for it, if you like"],
    master: { title: "Your host", bio: "The teahouse's hosts are trained tea practitioners who conduct the ceremony in English and welcome questions throughout.", quote: "" },
    itinerary: ["0:00 — Welcome", "0:05 — The ceremony", "0:20 — Sweet and matcha", "0:30 — Your own bowl", "0:45 — End of the session"],
    goodToKnow: ["About 45 minutes, private; sessions every hour from 10:00 to 17:00.", "From age 4. One to five guests.", "Sitting on tatami; a few chairs on request. Not wheelchair accessible.", "In English. Kimono rental next door, ¥6,000 per person."],
    story: { heading: "The room to yourselves", body: "A private session changes the pace: the host can wait while a child finds the courage to whisk, and the questions you would not ask in a shared room get asked. Forty-five minutes is enough for all of it." },
  },
  {
    // Camellia Tea Ceremony, Kyoto: the Annex tearoom in Higashiyama. Private
    // sessions for 2–5 (6 on request) and a ryurei (chairs) group room for
    // 9–20. Built 2026-10-22 from the operator's guides; public rates, no
    // partner terms yet, preview.
    slug: "kyoto-higashiyama-annex-tea-ceremony", city: "kyoto", category: "tea-ceremony", bookingType: "request", status: "live",
    title: "Private Tea Ceremony at an Annex Tearoom in Higashiyama, Kyoto",
    tagline: "A newly built tearoom a few doors from the Higashiyama teahouse, reserved for your group: a forty-five-minute ceremony in English for two to five guests, and a tables-and-chairs room for groups of nine to twenty. Hourly from 10:00 to 17:00; from age four.",
    overview: [
      "The annex is the teahouse's second building in the same Higashiyama lanes: a tatami tearoom for private sessions, and a larger room with tables and chairs where a ceremony in the ryurei style is held for groups. Both are a short walk from Yasaka Pagoda.",
      "The ceremony is the same forty-five minutes: the host explains in English, serves a seasonal sweet and a bowl of matcha, and then teaches you to whisk your own. Private sessions take two to five guests (six on request); the group room takes nine to twenty, seated at tables, and is wheelchair accessible. A kimono can be rented at the studio next door.",
    ],
    duration: "About 45 minutes", price: "¥19,000", priceUnit: "group", group: "Private · 2–5 guests · groups of 9–20 on request", ages: "Ages 4+", area: "Kyoto (Higashiyama, near Yasaka Pagoda)",
    img: "/images/tea-kyoto-annex-hero.jpg", alt: "The host in kimono preparing tea in the annex tearoom",
    gallery: [
      { img: "/images/tea-kyoto-annex-entrance.jpg", alt: "The wooden entrance of the annex with a bamboo blind" },
      { img: "/images/tea-kyoto-annex-room.jpg", alt: "The annex tearoom with its hearth and alcove scroll" },
      { img: "/images/tea-kyoto-annex-bowl.jpg", alt: "The host holding a tea bowl in the annex tearoom" },
      { img: "/images/tea-kyoto-annex-tables.jpg", alt: "The group room with tables and chairs set for a ryurei-style ceremony" },
      { img: "/images/tea-kyoto-annex-ryurei.jpg", alt: "The host preparing tea at a table in the group room" },
      { img: "/images/tea-kyoto-annex-fusuma.jpg", alt: "Sliding doors painted with red flowers in the annex" },
    ],
    galleryNote: "Photos from the teahouse's own gallery.",
    partySize: { min: 2, max: 20, default: 2 },
    // Sale prices (owner, 2026-10-23: public rate + ¥5,000 ad cost, 20%
    // margin, rounded up to ¥500): private ¥10,000 → ¥19,000 per person for
    // 2–5 (peak ¥12,000 → ¥21,500); 6 on request; group room 9–20 guests
    // ¥4,000 → ¥11,500 per person (peak ¥5,000 → ¥12,500), quoted. 6–8 guests: by arrangement.
    pricing: {
      tiers: [{ party: 2, total: 38000 }, { party: 3, total: 57000 }, { party: 4, total: 76000 }, { party: 5, total: 95000 }],
      highSeason: {
        tiers: [{ party: 2, total: 43000 }, { party: 3, total: 64500 }, { party: 4, total: 86000 }, { party: 5, total: 107500 }],
        windows: [{ from: "03-01", to: "04-30" }, { from: "10-01", to: "11-30" }, { from: "12-28", to: "01-03" }],
      },
    },
    addOns: [
      { id: "kimono", name: "Kimono for the ceremony", description: "Dressed at the studio next door an hour before your session and worn for the ceremony; return by 17:00 (straight after a 17:00 session). ¥6,000 per person, all year. Hairstyling for women is available on the day. Not for pregnant guests, who are offered a haori set instead. The standard session policy applies for up to seven kimono rentals. Groups renting eight or more have a separate seven-day free-cancellation deadline, confirmed before payment.", price: 6000, perGuest: true },
    ],
    availability: { daily: true, startTimes: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"], defaultTime: "11:00", cutoffDays: 1, cutoffTime: "00:00", cutoffHours: 24 },
    timeLabel: "Preferred start time",
    availabilityNote: "Sessions every hour from 10:00 to 17:00.",
    scheduleNote: "Timings counted from the start of your session; the session runs about 45 minutes.",
    interpreter: false,
    langTag: "In English",
    skipSiteFaq: true,
    taxIncluded: true,
    map: { query: "Tea Ceremony Camellia FLOWER, 349-12 Masuyacho, Higashiyama-ku, Kyoto 605-0826", zoom: 17 },
    mapNote: "The pin marks the Flower Teahouse address; the annex is nearby. Detailed annex entrance directions follow with your booking confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 3 days before; from 2 days before, including the day itself and no-shows, the full price is charged. Standard kimono rental follows the session terms. Groups renting eight or more kimono have a separate seven-day free-cancellation deadline, confirmed before payment. If the teahouse has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 3, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Private 45-minute ceremony · Matcha and a seasonal sweet · The bowl you whisk yourself",
    highlights: [
      { icon: "group", title: "Your group only", body: "A private tatami session for two to five, or the tables-and-chairs room for groups of nine to twenty." },
      { icon: "chat", title: "Explained in English", body: "Each step as it happens, with time for your questions." },
      { icon: "meal", title: "Two bowls", body: "The matcha prepared for you with a seasonal sweet, then the bowl you whisk yourself." },
    ],
    included: [
      "A private 45-minute tea ceremony in English",
      "A seasonal Japanese sweet (vegan, nut-free and gluten-free) and a bowl of matcha",
      "The bowl of matcha you whisk yourself",
    ],
    notIncluded: [
      "Transport to the annex (meet on site, in Higashiyama)",
      "Kimono rental (optional, ¥6,000 per person)",
    ],
    schedule: [
      { time: "0:00", title: "Welcome", body: "Your group takes its place in the tearoom, or at the tables in the group room." },
      { time: "0:05", title: "The ceremony", body: "The host prepares tea, explaining each movement and utensil.", img: "/images/tea-kyoto-annex-bowl.jpg" },
      { time: "0:20", title: "Sweet and matcha", body: "A seasonal sweet, then the bowl prepared for you." },
      { time: "0:30", title: "Your own bowl", body: "Whisk a bowl of matcha yourself, with the host's guidance." },
      { time: "0:45", title: "End of the session" },
    ],
    venue: {
      known: ["A newly built annex in the Higashiyama lanes of Kyoto, a short walk from Yasaka Pagoda — the exact address comes with your confirmation", "Private sessions are on tatami, with a few chairs on request; the group room has tables and chairs for everyone", "The group room is wheelchair accessible; the tatami room is not", "Bring socks if you are barefoot in sandals", "A kimono studio is next door"],
      afterBooking: ["The annex's name and address", "Directions from Gion-Shijo and Kiyomizu-Gojo stations", "A phone number for the day"],
      img: "/images/tea-kyoto-annex-room.jpg", alt: "The annex tearoom",
    },
    notesLabel: "Group size details, chairs needed, kimono sizes and anything else (optional)",
    notesHint: "e.g. a group of 14 at tables; two of us need chairs; three kimono (two women, one man)",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date, a preferred start time and how many of you there are." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "How many can take part?", a: "Private sessions in the tatami room take two to five guests, or six on request. Groups of nine to twenty use the group room at tables and chairs, at ¥11,500 per person (¥12,500 in peak season); six to eight guests are arranged individually. Send the request with your number and we reply with the price." },
      { q: "What is the ryurei style?", a: "A tea ceremony conducted at a table, with guests seated on chairs rather than on the tatami. It is how the group room works, and it makes the ceremony easy for everyone." },
      { q: "Can children join?", a: "Yes, from age four, at the same price as adults." },
      { q: "What is the difference between regular and peak season?", a: "Peak season is March, April, October and November, and the New Year holiday from 28 December to 3 January, when the private rate is ¥21,500 per person instead of ¥19,000 and the group rate ¥12,500 instead of ¥11,500. Choose a date to see the rate." },
      { q: "Can we wear a kimono?", a: "Yes. Add kimono rental when you request (¥6,000 per person). You are dressed at the studio next door an hour before the session; the last dressing is at 16:00 and kimono are returned by 17:00, or straight after a 17:00 session. Larger groups may be dressed at a neighbouring partner studio to save time." },
      { q: "Are the sweets suitable for allergies?", a: "The sweets are vegan, nut-free and gluten-free. Tell us about other allergies when you request." },
      { q: "What is the cancellation policy?", a: "Free until 3 days before the date; from 2 days before, including no-shows, the full price. Days are counted in Japan time. Standard kimono rental follows the session terms. Groups renting eight or more kimono have a separate seven-day free-cancellation deadline, confirmed before payment." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Watch a tea ceremony prepared for your group alone", "Taste a seasonal sweet and a bowl of matcha", "Whisk your own bowl", "Bring a larger group to the tables-and-chairs room"],
    master: { title: "Your host", bio: "The teahouse's hosts are trained tea practitioners who conduct the ceremony in English and welcome questions throughout.", quote: "" },
    itinerary: ["0:00 — Welcome", "0:05 — The ceremony", "0:20 — Sweet and matcha", "0:30 — Your own bowl", "0:45 — End of the session"],
    goodToKnow: ["About 45 minutes, private; sessions every hour from 10:00 to 17:00.", "From age 4. Two to five guests on tatami (six on request); nine to twenty at tables in the group room.", "The group room is wheelchair accessible.", "In English. Kimono rental next door, ¥6,000 per person."],
    story: { heading: "Tea at a table", body: "Tea ceremony at tables and chairs was devised in the nineteenth century for guests who could not kneel, and it has never stopped being useful. For a group of a dozen, or a grandparent who would rather not fold their legs, the annex is the room that makes the ceremony possible." },
  },
  {
    // 表千家茶道教室 自休庵 (Omotesenke tea school, Kyodo, Setagaya): a 90-minute
    // private tea ceremony. Built 2026-10-22 from the partner's condition sheet
    // (Drive folder 自休庵). Partner's price ¥15,000 incl. tax per adult
    // (children 6–17 ¥7,500) is the wholesale figure ("add your fee on top");
    // the sale price below follows the owner's rule (wholesale + ¥4,500 ad
    // cost, 20% margin, rounded up to ¥500) and is provisional. Guests from
    // mid-January 2027, weekends only. The school's name and the teacher's
    // name may be published per the sheet but stay off the page until the
    // owner decides. Photos are the tearoom's own (received 2026-11-27);
    // published the same day on the owner's instruction.
    slug: "setagaya-omotesenke-tea-ceremony", city: "tokyo", category: "tea-ceremony", bookingType: "request", status: "live",
    title: "Omotesenke Tea Ceremony in a Setagaya Tearoom, Tokyo",
    tagline: "Ninety minutes in a private tearoom in residential Setagaya with a teacher of the Omotesenke school: an introduction, entering the room the traditional way, and a full tea ceremony with two sweets. For your group of two to six, on weekends; from age six.",
    overview: [
      "Omotesenke is one of the three main schools descended from Sen no Rikyu, and this is its tea as it is practised today, in a tearoom in a quiet part of Setagaya, half an hour from Shinjuku. The teacher, who runs the school, takes one group at a time, so the ninety minutes are yours.",
      "The session begins with an explanation of the ceremony and the etiquette of a guest, then the entry into the tearoom and the ceremony itself: two kinds of sweets, matcha prepared for each of you, and the small gestures that make a guest at a tea gathering. Kaishi paper, a fan and a sweet pick are provided for the ceremony. Sessions are on Saturdays and Sundays, starting at 11:00 or 15:00, and the tearoom takes guests from mid-January 2027.",
    ],
    duration: "About 1.5 hours", price: "¥25,000", priceUnit: "person", group: "Private · 2–6 guests", ages: "Ages 6+ (children 6–17 at a reduced price)", area: "Tokyo (Kyodo, Setagaya-ku)",
    img: "/images/setagaya-tea-host.webp", alt: "The host at the sunken hearth, placing a tea bowl on the tatami",
    gallery: [
      { img: "/images/setagaya-tea-bowl-hands.webp", alt: "A bowl of matcha held in both hands" },
      { img: "/images/setagaya-tea-pouring.webp", alt: "Hot water ladled into a tea bowl, with the whisk beside it" },
      { img: "/images/setagaya-tea-sweets.webp", alt: "A pink plum-blossom sweet on a black lacquer tray on the tatami" },
      { img: "/images/setagaya-tea-alcove.webp", alt: "The tearoom's alcove with a hanging scroll" },
      { img: "/images/setagaya-tea-kettle.webp", alt: "Steam rising from the iron kettle at the hearth" },
      { img: "/images/setagaya-tea-water-basin.webp", alt: "Water running from a bamboo spout into the stone basin in the garden" },
      { img: "/images/setagaya-tea-moss-path.webp", alt: "Stepping stones across moss in the tearoom garden" },
      { img: "/images/setagaya-tea-flower.webp", alt: "A camellia bud in a bamboo vase on an ochre wall" },
    ],
    galleryNote: "Photos from the tearoom.",
    partySize: { min: 2, max: 6, default: 2 },
    availability: { daily: false, startTimes: ["11:00", "15:00"], defaultTime: "11:00", cutoffDays: 5, cutoffTime: "17:00", weekendsOnly: true, openFrom: "2027-01-16", maxAdvanceMonths: 3, closed: [{ from: "12-28", to: "01-05" }] },
    timeLabel: "Preferred start time",
    availabilityNote: "Saturdays and Sundays, starting at 11:00 or 15:00; the tearoom takes guests from mid-January 2027. Dates can be requested up to three months ahead. Closed over the New Year holidays.",
    scheduleNote: "Timings counted from the start of your session; the session runs about 90 minutes.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In English",
    skipSiteFaq: true,
    map: { lat: 35.6485, lng: 139.6254, zoom: 15 },
    mapNote: "The pin marks Chitose-Funabashi station (Odakyu line); the tearoom is about five minutes on foot. The exact address comes with your confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. If the teacher has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Private 90-minute ceremony · Two sweets and matcha · Kaishi, fan and sweet pick provided",
    highlights: [
      { icon: "group", title: "One group at a time", body: "The tearoom and the teacher are yours for ninety minutes, from two to six guests." },
      { icon: "brush", title: "A school, not a show", body: "Omotesenke tea as the teacher practises and teaches it, explained in English." },
      { icon: "meal", title: "Two sweets and a bowl", body: "A dry sweet and a moist one, then matcha prepared for each guest." },
    ],
    included: [
      "A private 90-minute tea ceremony in English",
      "Matcha, two kinds of Japanese sweets",
      "Kaishi paper, a fan and a sweet pick for use during the ceremony",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the tearoom (meet on site; the address comes with your confirmation)",
    ],
    schedule: [
      { time: "0:00", title: "Introduction", body: "How a tea gathering works and how a guest behaves." },
      { time: "0:20", title: "Entering the tearoom", body: "Through the entrance the traditional way, taking in the alcove and the kettle.", img: "/images/setagaya-tea-alcove.webp" },
      { time: "0:30", title: "The ceremony", body: "Sweets, then matcha prepared for each guest, with the gestures explained.", img: "/images/setagaya-tea-pouring.webp" },
      { time: "1:15", title: "Questions", body: "Time for anything you want to ask about tea." },
      { time: "1:30", title: "End of the session" },
    ],
    venue: {
      known: ["A tearoom in Kyodo, Setagaya-ku, about five minutes on foot from Chitose-Funabashi station on the Odakyu line — the exact address comes with your confirmation", "Sitting is on tatami. Socks are required (white is customary but any colour is fine); bare feet are not", "Light activity, beginner level; from age 6", "Your group only; two to six guests"],
      afterBooking: ["The tearoom's address", "Directions from Chitose-Funabashi station", "A phone number for the day"],
      img: "/images/setagaya-tea-water-basin.webp", alt: "The stone water basin in the tearoom garden",
    },
    replyNote: "We reply after the teacher checks your date; host response target: next day, 17:00 JST",
    notesLabel: "Children's ages, dietary needs and anything the teacher should know (optional)",
    notesHint: "e.g. a child of eight joins; one of us cannot kneel; no wheat in the sweets, please",
    flow: [
      { title: "Choose a weekend date and send your request", body: "Pick a Saturday or Sunday from mid-January 2027, a start time (11:00 or 15:00) and how many of you there are, with children's ages." },
      { title: "We check with the teacher", body: "The teacher aims to answer by 17:00 Japan time the next day. We then send you the available time, the price and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "Do I need to know anything about tea?", a: "No. The session starts with an explanation, and the teacher guides each gesture as it comes." },
      { q: "When does it run?", a: "On Saturdays and Sundays, starting at 11:00 or 15:00, from mid-January 2027. Other times can be asked for. Requests close five days before the date, at 17:00 Japan time." },
      { q: "Can children join?", a: "Yes, from age six. Children aged 6 to 17 pay ¥16,000 instead of ¥25,000; the table above shows adult prices and our reply adjusts for children." },
      { q: "Do we sit on the floor?", a: "Yes, on tatami. Socks are required; bare feet are not allowed in the tearoom. Tell us if kneeling is difficult." },
      { q: "Is the session private?", a: "Yes. The teacher takes one group at a time, from two to six guests." },
      { q: "What is the cancellation policy?", a: "Free until 7 days before the date; from 6 days before, including no-shows, the full price. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. The teacher aims to answer by 17:00 Japan time the next day; we then send you the time, price and conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Learn how a tea gathering works and how a guest behaves", "Enter the tearoom the traditional way", "Take two sweets and a bowl of matcha prepared for you", "Learn to use kaishi, a fan and a sweet pick"],
    master: { title: "Your teacher", bio: "The head of an Omotesenke tea school in Setagaya, who teaches students of all levels through the year and runs this session himself.", quote: "" },
    itinerary: ["0:00 — Introduction", "0:20 — Entering the tearoom", "0:30 — The ceremony", "1:15 — Questions", "1:30 — End of the session"],
    goodToKnow: ["About 90 minutes, private. Saturdays and Sundays at 11:00 or 15:00, from mid-January 2027.", "From age 6; children 6–17 at a reduced price. Two to six guests.", "Sitting on tatami; socks required.", "In English."],
    story: { heading: "The school's own room", body: "Most tea ceremonies offered to visitors are staged for visitors. This one is a school's tearoom on a weekend, with the teacher who runs it. The sweets, the kettle and the pace are what the students get." },
  },
  {
    // Tobe-ware kiln in the hills of Matsuyama, Ehime (Richard's brief,
    // 2026-11-27): full course (electric wheel + hand-building + painting),
    // about 2 hours, up to 4 guests, cutoff 3 days before, cancellation
    // 4 days free / 3–2 days 50% / day before 70% / day 100%. Supplier cost
    // ¥5,000 per person (tax status and final figure still being negotiated);
    // the selling price ¥12,500 follows the owner's rule (tax-inclusive cost
    // → net + ¥4,500 ad cost, 20% margin, rounded up to ¥500) and was
    // approved by the owner on 2026-11-27. Japanese only on site; English
    // support is being arranged. The kiln's name, the potter's name, the
    // address and the phone number stay off the page. Photos from the
    // kiln's website, pending the kiln's review. Start times, shipping terms
    // and the minimum age are assumptions to confirm before going live.
    slug: "matsuyama-tobe-pottery-full-course", city: "matsuyama", category: "pottery", bookingType: "request", status: "live",
    title: "Pottery Full Course at a Tobe-ware Kiln, Matsuyama",
    tagline: "About two hours at a working Tobe-ware kiln in the hills outside Matsuyama: the electric wheel, hand-building and painting, all in one session, with the potter who runs the kiln at your side. Make as many pieces as the time allows; they are glazed, fired and sent on to you. Up to four guests.",
    overview: [
      "Tobe ware is the porcelain of the hills south of Matsuyama: white clay, thick walls and the cobalt blue painted on by hand for two hundred years. This kiln, opened in 1990, is twenty minutes from Dogo Onsen and still a working studio, with separate wheel rooms for stoneware and porcelain, two electric wheels in each, and the kiln that fires everything made here.",
      "The full course puts all three techniques into one session. You throw on the wheel with the potter beside you, build a second piece by hand, and paint with the kiln's cobalt. There is no limit on how many pieces you make in the time; most guests take two hours, some closer to three. Your work is dried, glazed and fired after you leave, and the finished pieces are shipped to you.",
    ],
    duration: "About 2 hours", price: "¥12,500", priceUnit: "person", group: "Private · 1–4 guests", ages: "Children welcome with an adult (ask us about younger children)", area: "Matsuyama, Ehime (20 min by car from Dogo Onsen)",
    img: "/images/partner-listings/matsuyama-pottery/wheel-instruction.webp", alt: "The potter guiding a guest's hands on the electric wheel",
    gallery: [
      { img: "/images/partner-listings/matsuyama-pottery/wheel-station.webp", alt: "A wheel station in the wood-panelled studio" },
      { img: "/images/partner-listings/matsuyama-pottery/drying-shelves.webp", alt: "Shelves of freshly thrown pieces drying in the studio" },
      { img: "/images/partner-listings/matsuyama-pottery/studio-table.webp", alt: "The studio work table with a blue-and-white bowl" },
      { img: "/images/partner-listings/matsuyama-pottery/kiln-door.webp", alt: "The door of the electric kiln where the pieces are fired" },
      { img: "/images/partner-listings/matsuyama-pottery/kiln.webp", alt: "The kiln room" },
    ],
    galleryNote: "Photos from the kiln.",
    partySize: { min: 1, max: 4, default: 2 },
    pricing: { allParties: true },
    availability: { daily: true, startTimes: ["10:00", "13:00"], defaultTime: "10:00", cutoffDays: 3, cutoffTime: "18:00" },
    timeLabel: "Preferred start time",
    availabilityNote: "The kiln is open from 10:00 to 17:00 with irregular closing days; sessions start in the morning or early afternoon and the exact time is confirmed in our reply. Requests close three days before the date.",
    scheduleNote: "Timings counted from the start of your session; most guests take about two hours, some closer to three.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In Japanese (English support being arranged)",
    skipSiteFaq: true,
    map: { lat: 33.8197, lng: 132.8267, zoom: 14 },
    mapNote: "The pin marks Hirai station (Iyotetsu Yokogawara line); the kiln is about fifteen minutes on foot, or twenty minutes by car from Dogo Onsen. The exact address comes with your confirmation. Parking for five cars.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 4 days before; 3 and 2 days before, 50% of the price; the day before, 70%; on the day, including no-shows, the full price. If the kiln has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 4, rate: 0 }, { until: 2, rate: 50 }, { until: 1, rate: 70 }, { until: 0, rate: 100 }],
    includedShort: "Wheel, hand-building and painting · Clay, glaze and firing · Finished pieces sent on to you",
    highlights: [
      { icon: "brush", title: "All three techniques", body: "The electric wheel, hand-building and painting in one session, with no limit on how many pieces you make in the time." },
      { icon: "group", title: "The potter at the wheel with you", body: "The kiln's owner teaches the wheel himself: a first-class certified craftsman recognised by the labour ministry as a Monozukuri Meister." },
      { icon: "spark", title: "Fired here, sent to you", body: "Your pieces are glazed and fired at the kiln and shipped to you afterwards. Participants also buy the kiln's own works at 40% off." },
    ],
    included: [
      "A pottery session of about two hours for your group only, up to four guests",
      "Electric wheel, hand-building and painting; clay, cobalt and glaze",
      "Drying, glazing and firing of everything you make",
      "Tax included",
    ],
    notIncluded: [
      "Shipping of the finished pieces (quoted with your booking; overseas delivery on request)",
      "Transport to the kiln (meet on site; the address comes with your confirmation)",
    ],
    schedule: [
      { time: "0:00", title: "Welcome", body: "A look at the studio and the kiln, and at Tobe ware in the potter's hands." },
      { time: "0:10", title: "The wheel", body: "Centre the clay and throw a bowl or a cup with the potter beside you. Large plates are possible in the porcelain room.", img: "/images/partner-listings/matsuyama-pottery/wheel-station.webp" },
      { time: "1:00", title: "Hand-building", body: "A second piece built by hand: a plate, a small dish or whatever you have in mind." },
      { time: "1:30", title: "Painting", body: "Paint a bisque-fired piece with the kiln's cobalt blue.", img: "/images/partner-listings/matsuyama-pottery/studio-table.webp" },
      { time: "2:00", title: "End of the session", body: "Your pieces stay to dry, be glazed and fired; they are shipped to you afterwards. Many guests stay closer to three hours." },
    ],
    venue: {
      known: ["A working Tobe-ware kiln in Hirai, Matsuyama, about fifteen minutes on foot from Hirai station (Iyotetsu Yokogawara line) and twenty minutes by car from Dogo Onsen — the exact address comes with your confirmation", "Separate wheel rooms for stoneware and porcelain, two electric wheels in each; up to four guests at a time", "Clothes that can take clay; aprons are provided", "Parking for five cars"],
      afterBooking: ["The kiln's address", "Directions from Hirai station and Dogo Onsen", "A phone number for the day"],
      img: "/images/partner-listings/matsuyama-pottery/kiln-door.webp", alt: "The door of the kiln where the pieces are fired", caption: "none",
    },
    replyNote: "We reply after the kiln confirms your date; usually within 24 hours",
    notesLabel: "What you would like to make, children's ages, shipping address country and anything else (optional)",
    notesHint: "e.g. two of us want to try a large plate; a child of nine joins; the pieces should be shipped to Australia",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date at least three days ahead, a preferred start time and how many of you there are, with children's ages." },
      { title: "We check with the kiln", body: "We confirm the date and start time with the potter and reply, usually within 24 hours, with the price for your group and the shipping options." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "¥12,500 per person, tax included, for the full course of wheel, hand-building and painting. Shipping of the finished pieces is quoted with your booking." },
      { q: "Which language is the session in?", a: "The potter teaches in Japanese. We are arranging English support (a translation app and an English guide to the steps) and confirm what is available with your booking." },
      { q: "How many pieces can I make?", a: "As many as the time allows. Most guests make two or three pieces in about two hours; some stay closer to three." },
      { q: "When do I get my pieces?", a: "After the session they are dried, glazed and fired at the kiln, which takes several weeks, and then shipped to you. Shipping within Japan and overseas delivery are quoted with your booking." },
      { q: "Can children join?", a: "Yes, with an adult. Tell us their ages when you request and we confirm with the kiln." },
      { q: "Can I buy the potter's work?", a: "Yes. Participants buy the kiln's own works at 40% off on the day." },
      { q: "What is the cancellation policy?", a: "Free until 4 days before the date; 3 and 2 days before, 50%; the day before, 70%; on the day, including no-shows, the full price. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We confirm with the kiln and reply, usually within 24 hours, with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Throw a bowl or cup on the electric wheel with the potter beside you", "Build a second piece by hand", "Paint with Tobe ware's cobalt blue", "Have your pieces fired at the kiln and shipped to you"],
    master: { title: "Your teacher", bio: "The potter opened the kiln in 1990 after a career in interior design and holds first-class craftsman certifications in both pottery and display design; the labour ministry recognises him as a Monozukuri Meister. He trained in the line of a Living National Treasure of porcelain and teaches the wheel himself.", quote: "" },
    itinerary: ["0:00 — Welcome", "0:10 — The wheel", "1:00 — Hand-building", "1:30 — Painting", "2:00 — End of the session"],
    goodToKnow: ["About 2 hours, often closer to 3. Your group only, up to four guests.", "Sessions start in the morning or early afternoon; the kiln has irregular closing days.", "Wear clothes that can take clay. Aprons are provided.", "In Japanese; English support is being arranged."],
    story: { heading: "A working kiln, not a classroom", body: "Pottery lessons for visitors are usually run in studios built for lessons. This is a potter's own kiln in the hills, with the wheels he throws on, the cobalt he paints with and the kiln that fires his work. What you make is fired alongside it." },
  },
  {
    // Yakushima operator (not named on the page): list ¥10,500, wholesale ¥9,450 (10% commission confirmed 2026-11-27); owner's rule → ¥18,000. Conditions from the operator's public tour page the same day. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "yakushima-jomonsugi-trekking", city: "yakushima", category: "hiking", bookingType: "request", status: "soon", bookingPaused: true,
    title: "Jomon Sugi Trek in Yakushima: A Full Day to the Oldest Cedar",
    tagline: "Set out before dawn along an old logging railway and a mountain trail, past Wilson's Stump and Daio Sugi, to Jomon Sugi, a cedar thousands of years old. About 22 km and twelve hours there and back, in groups of up to four per guide. A demanding day.",
    overview: ["Jomon Sugi is the symbol of Yakushima: the largest old cedar on the island, reported in 1966, with a trunk 16.4 metres around and an age put somewhere between 2,170 and 7,200 years. Reaching it means 8.5 km along the old logging railway, over streams and through tunnels, then 2.5 km of mountain trail over rock and roots: about 22 km there and back with 700 metres of climb.","You meet at 4:30 am at the Yakusugi Museum car park in Anbo and take the shuttle bus to the Arakawa trailhead. One guide leads at most four guests. The trail needs no special technique, but it is long, and you must walk at a pace that makes the last shuttle back at 6 pm. If you do not exercise regularly it is a hard day: train beforehand with hikes twice a month, runs two or three times a week, or two-hour walks."],
    duration: "About 12 hours",
    price: "¥18,000",
    priceUnit: "person",
    group: "Up to 4 guests per guide",
    ages: "Ages 13–55 (groups with anyone aged 56–60 need a private tour; ask us)",
    area: "Yakushima (Anbo · Arakawa trailhead)",
    img: "/images/partner-listings/yakushima-jomonsugi/jomon-sugi.webp",
    alt: "The vast trunk of Jomon Sugi",
    gallery: [{"img":"/images/partner-listings/yakushima-jomonsugi/railway-light.webp","alt":"Morning light on the old logging railway"},{"img":"/images/partner-listings/yakushima-jomonsugi/trail-bridge.webp","alt":"A bridge on the railway trail through the forest"},{"img":"/images/partner-listings/yakushima-jomonsugi/deer.webp","alt":"Yakushima deer beside the trail"},{"img":"/images/partner-listings/yakushima-jomonsugi/stump.webp","alt":"A giant moss-covered stump in the forest"},{"img":"/images/partner-listings/yakushima-jomonsugi/waterfall.webp","alt":"A mountain stream and waterfall along the way"}],
    galleryNote: "Photos from the tour operator.",
    partySize: {"min":1,"max":4,"default":2},
    availability: {"daily":true,"startTimes":["04:30"],"defaultTime":"04:30","cutoffDays":3,"cutoffTime":"18:00"},
    timeLabel: "Preferred start time",
    availabilityNote: "Meet at about 4:30 am (the time can move with the weather and bookings). Pickup from the covered areas by arrangement. Requests close three days before the date at 18:00 Japan time.",
    scheduleNote: "Times are a guide: about ten hours of walking, twelve from meeting to drop-off.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese-speaking guide (English support being confirmed)",
    skipSiteFaq: true,
    map: {"lat":30.3089289,"lng":130.6328099,"zoom":13},
    mapNote: "The pin marks the meeting point, the Yakusugi Museum car park, Anbo. Pickup from hotels, ports and the airport in the covered areas can be requested when you book.",
    cancellation: "Days are counted to the date of your tour, Japan time. Free cancellation until 4 days before; 3 and 2 days before, 50% of the price; the day before, the day itself and no-shows, the full price. If the operator calls the tour off for weather or sea conditions, or your flight or ferry to Yakushima is cancelled or delayed so that you cannot make it, you receive a full refund to your original payment method (travel costs are not covered).",
    cancellationTiers: [{"until":4,"rate":0},{"until":2,"rate":50},{"until":0,"rate":100}],
    includedShort: "One guide for up to four · Hiking insurance · Pickup in the covered areas",
    highlights: [{"icon":"spark","title":"A cedar thousands of years old","body":"About 22 km there and back to the island's largest old cedar, past Wilson's Stump and Daio Sugi."},{"icon":"group","title":"One guide for up to four","body":"Small groups for safety; the guide sets the pace and the breaks."},{"icon":"flag","title":"Pickup and insurance included","body":"Pickup from hotels, ports and the airport in the covered areas, and hiking insurance."}],
    included: ["A guide for your group (small groups: see the group size above)","Hiking insurance","Pickup and drop-off from hotels, ports and the airport in the covered areas, by arrangement","Tax included"],
    notIncluded: ["Shuttle bus to the Arakawa trailhead, ¥1,400","¥1,000 mountain conservation contribution","Gear rental from an outdoor shop on the island","A packed lunch (order it the day before; we tell you where)","A private-tour fee when the group includes anyone aged 56–60 (quoted with your booking)"],
    schedule: [{"time":"04:30","title":"Meet","body":"Meet at the Yakusugi Museum car park and take the shuttle bus to the Arakawa trailhead."},{"time":"05:30","title":"The railway","body":"8.5 km along the old logging track, over streams and through tunnels, with little climb.","img":"/images/partner-listings/yakushima-jomonsugi/railway-light.webp"},{"time":"08:30","title":"Onto the mountain trail","body":"From Okabu-hodo the path turns to rock and roots: Wilson's Stump, then Daio Sugi.","img":"/images/partner-listings/yakushima-jomonsugi/stump.webp"},{"time":"10:30","title":"Jomon Sugi","body":"The cedar from the viewing deck, and lunch.","img":"/images/partner-listings/yakushima-jomonsugi/jomon-sugi.webp"},{"time":"16:30","title":"Back at the trailhead","body":"Down the same way in time for the last 6 pm shuttle; the day ends at the car park."}],
    venue: {"known":["Meet at the Yakusugi Museum car park, Anbo; pickup from hotels, ports and the airport in the covered areas by arrangement. The meeting time can move by 10–15 minutes with the weather and bookings; the operator calls the day before","Hiking boots, rain jacket and trousers, water and snacks are needed; gear can be rented from an outdoor shop on the island","Tell us when you request if anyone has a heart or circulatory condition, high blood pressure, epilepsy, a chronic back or knee problem, major surgery in the past year, a fear of heights or a panic disorder. Guests who are pregnant cannot take part. The operator may call the tour off for bad weather, illness or unsuitable equipment.","Under 13s take part with a guardian; guests under 18 need a guardian's signature on the operator's form.","About 22 km and 700 m of climb; the last shuttle back leaves at 6 pm","At most four guests per guide"],"afterBooking":["The meeting time and your pickup time and place","The guide's phone number","A final note on what to bring and wear"],"img":"/images/partner-listings/yakushima-jomonsugi/railway-light.webp","alt":"Morning light on the old logging railway"},
    replyNote: "We reply after the operator confirms your date; usually within 48 hours",
    notesLabel: "Pickup place, everyone's ages, health notes and anything else (optional)",
    notesHint: "e.g. pickup from a hotel in Miyanoura; we hike a few times a year; one of us has a weak knee",
    flow: [{"title":"Choose a date and send your request","body":"Pick a date at least three days ahead, a start time, how many of you there are with everyone's ages, and where you would like to be picked up (or that you will meet on site)."},{"title":"We check with the operator","body":"The operator confirms the date, the guide and the pickup, usually within 48 hours. We then send you the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation."}],
    faq: [{"q":"How hard is it?","a":"About 22 km and ten hours of walking with 700 m of climb. No technique is needed, but it is a hard day if you do not exercise regularly. If in doubt, consider the Shiratani Unsuikyo hikes or a private tour (extra fee)."},{"q":"Are there age limits?","a":"Ages 13 to 55. A group including anyone aged 56–60 goes as a private tour with an extra fee; tell us everyone's ages when you request."},{"q":"Why 4:30 am?","a":"The shuttle buses to the Arakawa trailhead run early, and you need to be back for the last one at 6 pm. Order a packed lunch the day before and sleep early."},{"q":"What should I bring?","a":"Hiking boots or sturdy shoes, a rain jacket and trousers (Yakushima is one of the wettest places in Japan), water, snacks and a packed lunch. Gear can be rented from an outdoor shop on the island; ask us where."},{"q":"What if it rains?","a":"Tours run in the rain; the forest is at its best wet. The operator only calls a tour off when conditions are unsafe, and then you get a full refund."},{"q":"Can you pick us up?","a":"Yes. Tell us your hotel, port or airport when you request; pickup from the covered areas is included. You can also meet on site."},{"q":"Which language is the tour in?","a":"The guide speaks Japanese. English support for this tour is being confirmed with the operator and we tell you what is available with your booking."},{"q":"What is the cancellation policy?","a":"Free until 4 days before the date; 3 and 2 days before, 50%; the day before, the day itself and no-shows, the full price. If the operator cancels for weather or your flight or ferry to the island is cancelled, you get a full refund."},{"q":"How does booking work?","a":"Choose a date and send a request; it costs nothing. The operator confirms within about 48 hours; we then send you the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Walk 8.5 km of old logging railway into the forest","Visit Wilson's Stump and Daio Sugi","Stand before Jomon Sugi and eat lunch there","Come down at a safe pace with your guide"],
    itinerary: ["04:30 — Meet","05:30 — The railway","08:30 — Onto the mountain trail","10:30 — Jomon Sugi","16:30 — Back at the trailhead"],
    goodToKnow: ["About 12 hours from a 4:30 am start; 22 km there and back.","Ages 13–55; up to four guests per guide.","Bring rain gear, hiking boots, water and snacks.","Japanese-speaking guide; English support being confirmed."],
    story: {"heading":"Ten thousand years, one day","body":"Meeting Jomon Sugi takes real effort, and the guides say that is exactly why arriving feels like nothing else. Go in a small group, at the guide's pace."},
  },
  {
    // Yakushima operator: list ¥7,500, wholesale ¥6,750 → ¥15,000 under the owner's rule. Conditions from the operator's tour page. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "yakushima-shiratani-moss-forest", city: "yakushima", category: "hiking", bookingType: "request", status: "soon", bookingPaused: true,
    title: "Shiratani Unsuikyo Moss Forest Hike, Yakushima (Half Day)",
    tagline: "About four hours with a guide in the moss-and-water forest of Shiratani Unsuikyo, to the grove known as the Moss Forest, said to have inspired the forest in Princess Mononoke. A half day, morning or afternoon, that fits an arrival or departure day. Up to five guests per guide.",
    overview: ["Shiratani Unsuikyo lies up the Shiratani river above Miyanoura. From the entrance at 600 metres the trail climbs gently through boulders and giant trees covered in hundreds of kinds of moss, beside clear streams. The destination, the Moss Forest, is the grove the director Hayao Miyazaki is said to have visited again and again.","At about four hours there and back it is the easiest walk into Yakushima's forest. Start at 8 am or in the afternoon; you may meet the island's macaques and deer on the way. It pairs with a morning or afternoon of snorkelling or diving to make a full day."],
    duration: "About 4 hours",
    price: "¥15,000",
    priceUnit: "person",
    group: "Up to 5 guests per guide",
    ages: "Ages 10–60 (groups with children aged 8–9 or adults aged 61–65 need a private tour; ask us)",
    area: "Yakushima (Shiratani Unsuikyo · Miyanoura)",
    img: "/images/partner-listings/yakushima-moss-forest/moss-forest.webp",
    alt: "Moss-covered boulders and trees in Shiratani Unsuikyo",
    gallery: [{"img":"/images/partner-listings/yakushima-moss-forest/old-trees.webp","alt":"Old cedars and twisted trunks in the moss forest"},{"img":"/images/partner-listings/yakushima-moss-forest/stream-rocks.webp","alt":"A clear stream running over mossy rocks"},{"img":"/images/partner-listings/yakushima-moss-forest/giant-cedar.webp","alt":"A hiker beneath a giant cedar"},{"img":"/images/partner-listings/yakushima-moss-forest/moss-creek.webp","alt":"Moss-covered banks of a forest creek"},{"img":"/images/partner-listings/yakushima-moss-forest/monkeys.webp","alt":"Yakushima macaques grooming by the trail"}],
    galleryNote: "Photos from the tour operator.",
    partySize: {"min":1,"max":5,"default":2},
    availability: {"daily":true,"startTimes":["08:00","13:00"],"defaultTime":"08:00","cutoffDays":3,"cutoffTime":"18:00"},
    timeLabel: "Preferred start time",
    availabilityNote: "Morning tours meet at about 8 am; an afternoon start can be arranged. Pickup from the covered areas by arrangement. Requests close three days before the date at 18:00 Japan time.",
    scheduleNote: "A morning tour; an afternoon tour follows the same shape later in the day.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese-speaking guide (English support being confirmed)",
    skipSiteFaq: true,
    map: {"lat":30.3817949,"lng":130.5752749,"zoom":13},
    mapNote: "The pin marks the meeting point, the Shiratani Unsuikyo car park. Pickup from hotels, ports and the airport in the covered areas can be requested when you book.",
    cancellation: "Days are counted to the date of your tour, Japan time. Free cancellation until 4 days before; 3 and 2 days before, 50% of the price; the day before, the day itself and no-shows, the full price. If the operator calls the tour off for weather or sea conditions, or your flight or ferry to Yakushima is cancelled or delayed so that you cannot make it, you receive a full refund to your original payment method (travel costs are not covered).",
    cancellationTiers: [{"until":4,"rate":0},{"until":2,"rate":50},{"until":0,"rate":100}],
    includedShort: "One guide for up to five · Hiking insurance · Pickup in the covered areas",
    highlights: [{"icon":"spark","title":"The Princess Mononoke forest","body":"There and back to the Moss Forest, along streams, through boulders covered in hundreds of kinds of moss."},{"icon":"group","title":"A half day, easily done","body":"About four hours: it fits the afternoon you arrive or the morning you leave."},{"icon":"flag","title":"Pair it with the sea","body":"Forest in the morning, snorkelling or a discover dive in the afternoon, for a full island day."}],
    included: ["A guide for your group (small groups: see the group size above)","Hiking insurance","Pickup and drop-off from hotels, ports and the airport in the covered areas, by arrangement","Tax included"],
    notIncluded: ["Hiking gear rental from an outdoor shop on the island (we can tell you where)","Lunch or a packed lunch","¥800 forest conservation contribution for senior high school students and older, paid at the trailhead","A private-tour fee when the group's ages require one (quoted with your booking)"],
    schedule: [{"time":"0:00","title":"Meet","body":"At the Shiratani Unsuikyo car park, 600 m up; senior high school students and older visitors pay the ¥800 conservation contribution at the gate."},{"time":"0:20","title":"Along the stream","body":"Up between granite streambeds and moss-covered boulders.","img":"/images/partner-listings/yakushima-moss-forest/stream-rocks.webp"},{"time":"1:40","title":"The Moss Forest","body":"A rest in a forest that is green in every direction, with the guide's stories of moss and trees.","img":"/images/partner-listings/yakushima-moss-forest/moss-forest.webp"},{"time":"2:20","title":"Back down","body":"The same way back; macaques and deer are often about.","img":"/images/partner-listings/yakushima-moss-forest/monkeys.webp"},{"time":"4:00","title":"End","body":"At the car park, or your drop-off."}],
    venue: {"known":["Meet at the Shiratani Unsuikyo car park; pickup from hotels, ports and the airport in the covered areas by arrangement. The meeting time can move by 10–15 minutes with the weather and bookings; the operator calls the day before","Hiking boots, rain jacket and trousers, water and snacks are needed; gear can be rented from an outdoor shop on the island","Tell us when you request if anyone has a heart or circulatory condition, high blood pressure, epilepsy, a chronic back or knee problem, major surgery in the past year, a fear of heights or a panic disorder. Guests who are pregnant cannot take part. The operator may call the tour off for bad weather, illness or unsuitable equipment.","Under 13s take part with a guardian; guests under 18 need a guardian's signature on the operator's form.","At most five guests per guide","Groups with children aged 8–9 or adults aged 61–65 go as a private tour"],"afterBooking":["The meeting time and your pickup time and place","The guide's phone number","A final note on what to bring and wear"],"img":"/images/partner-listings/yakushima-moss-forest/stream-rocks.webp","alt":"A clear stream running over mossy rocks"},
    replyNote: "We reply after the operator confirms your date; usually within 48 hours",
    notesLabel: "Pickup place, everyone's ages, health notes and anything else (optional)",
    notesHint: "e.g. pickup from a hotel in Anbo; we prefer an afternoon start; a child of nine joins",
    flow: [{"title":"Choose a date and send your request","body":"Pick a date at least three days ahead, a start time, how many of you there are with everyone's ages, and where you would like to be picked up (or that you will meet on site)."},{"title":"We check with the operator","body":"The operator confirms the date, the guide and the pickup, usually within 48 hours. We then send you the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation."}],
    faq: [{"q":"How fit do I need to be?","a":"No steep climbs or technique. Anyone who walks regularly will manage; if you are out of practice, do some stair walking beforehand."},{"q":"Are there age limits?","a":"Ages 10 to 60. Groups including children aged 8–9 or adults aged 61–65 go as a private tour with an extra fee."},{"q":"What should I bring?","a":"Hiking boots or sturdy shoes, a rain jacket and trousers (Yakushima is one of the wettest places in Japan), water, snacks and a packed lunch. Gear can be rented from an outdoor shop on the island; ask us where."},{"q":"What if it rains?","a":"Tours run in the rain; the forest is at its best wet. The operator only calls a tour off when conditions are unsafe, and then you get a full refund."},{"q":"Can you pick us up?","a":"Yes. Tell us your hotel, port or airport when you request; pickup from the covered areas is included. You can also meet on site."},{"q":"Which language is the tour in?","a":"The guide speaks Japanese. English support for this tour is being confirmed with the operator and we tell you what is available with your booking."},{"q":"What is the cancellation policy?","a":"Free until 4 days before the date; 3 and 2 days before, 50%; the day before, the day itself and no-shows, the full price. If the operator cancels for weather or your flight or ferry to the island is cancelled, you get a full refund."},{"q":"How does booking work?","a":"Choose a date and send a request; it costs nothing. The operator confirms within about 48 hours; we then send you the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Climb through the moss forest beside the stream","Hear the forest's story at the Moss Forest","Look for macaques and deer","Feel Yakushima's forest in half a day"],
    itinerary: ["0:00 — Meet","0:20 — Along the stream","1:40 — The Moss Forest","2:20 — Back down","4:00 — End"],
    goodToKnow: ["About 4 hours, from 8 am or in the afternoon.","Ages 10–60; up to five guests per guide.","Bring rain gear, hiking boots, water and snacks.","Japanese-speaking guide; English support being confirmed."],
    story: {"heading":"Slowly, through water and moss","body":"The forest deepens with every step: giant trees under moss, water running clear, the island's animals appearing between the trunks. In half a day you stand in Yakushima's most famous green."},
  },
  {
    // Yakushima operator: list ¥11,000, wholesale ¥9,900 → ¥19,000 under the owner's rule. Conditions from the operator's tour page. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "yakushima-shiratani-taikoiwa", city: "yakushima", category: "hiking", bookingType: "request", status: "soon", bookingPaused: true,
    title: "Shiratani Unsuikyo to Taiko Rock, Yakushima (Full Day)",
    tagline: "Through the moss forest of Shiratani Unsuikyo and up to Taiko Rock at 1,050 metres, a granite boulder with a view over the island's mountains on a clear day. About seven hours, in groups of up to five per guide.",
    overview: ["From the Shiratani Unsuikyo entrance at 600 metres, the trail passes through the Moss Forest and on to Taiko Rock at the far end of the ravine. The rock is a granite boulder, and when the weather is clear it looks out over Yakushima's mountains and deep valleys.","About seven hours, with at most five guests per guide. There are no long steep sections, but it is a full day on your feet; if you are out of practice, prepare with runs or stair walking beforehand."],
    duration: "About 7 hours",
    price: "¥19,000",
    priceUnit: "person",
    group: "Up to 5 guests per guide",
    ages: "Ages 10–60 (groups with anyone aged 61–65 need a private tour; ask us)",
    area: "Yakushima (Shiratani Unsuikyo · Miyanoura)",
    img: "/images/partner-listings/yakushima-taikoiwa/taiko-rock.webp",
    alt: "The view over the mountains from Taiko-iwa rock",
    gallery: [{"img":"/images/partner-listings/yakushima-taikoiwa/forest.webp","alt":"Moss-covered boulders and trees in Shiratani Unsuikyo"},{"img":"/images/partner-listings/yakushima-taikoiwa/waterfall.webp","alt":"A waterfall in the ravine"},{"img":"/images/partner-listings/yakushima-taikoiwa/moss-tree-stream.webp","alt":"A mossy tree leaning over a stream"},{"img":"/images/partner-listings/yakushima-taikoiwa/autumn-view.webp","alt":"Autumn colour on the slopes seen from the rock"},{"img":"/images/partner-listings/yakushima-taikoiwa/cedar.webp","alt":"A hiker beside an ancient cedar"}],
    galleryNote: "Photos from the tour operator.",
    partySize: {"min":1,"max":5,"default":2},
    availability: {"daily":true,"startTimes":["08:30"],"defaultTime":"08:30","cutoffDays":3,"cutoffTime":"18:00"},
    timeLabel: "Preferred start time",
    availabilityNote: "Meet at about 8:30 am. Pickup from the covered areas by arrangement. Requests close three days before the date at 18:00 Japan time.",
    scheduleNote: "Times are a guide; about seven hours from meeting to drop-off.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese-speaking guide (English support being confirmed)",
    skipSiteFaq: true,
    map: {"lat":30.3817949,"lng":130.5752749,"zoom":13},
    mapNote: "The pin marks the meeting point, the Shiratani Unsuikyo car park. Pickup from hotels, ports and the airport in the covered areas can be requested when you book.",
    cancellation: "Days are counted to the date of your tour, Japan time. Free cancellation until 4 days before; 3 and 2 days before, 50% of the price; the day before, the day itself and no-shows, the full price. If the operator calls the tour off for weather or sea conditions, or your flight or ferry to Yakushima is cancelled or delayed so that you cannot make it, you receive a full refund to your original payment method (travel costs are not covered).",
    cancellationTiers: [{"until":4,"rate":0},{"until":2,"rate":50},{"until":0,"rate":100}],
    includedShort: "One guide for up to five · Hiking insurance · Pickup in the covered areas",
    highlights: [{"icon":"spark","title":"The view from Taiko Rock","body":"A granite boulder at 1,050 m, at the far end of the ravine, looking out over the mountains."},{"icon":"brush","title":"Through the Moss Forest","body":"Both ways through a forest covered in hundreds of kinds of moss."},{"icon":"group","title":"One guide for up to five","body":"A small group, with the guide setting the pace and the breaks."}],
    included: ["A guide for your group (small groups: see the group size above)","Hiking insurance","Pickup and drop-off from hotels, ports and the airport in the covered areas, by arrangement","Tax included"],
    notIncluded: ["Hiking gear rental from an outdoor shop on the island (we can tell you where)","Lunch or a packed lunch","¥800 forest conservation contribution for senior high school students and older, paid at the trailhead","A private-tour fee when the group's ages require one (quoted with your booking)"],
    schedule: [{"time":"0:00","title":"Meet","body":"At the Shiratani Unsuikyo car park; senior high school students and older visitors pay the ¥800 conservation contribution at the gate."},{"time":"0:30","title":"Stream and moss","body":"Up the trail beside the stream and into the Moss Forest.","img":"/images/partner-listings/yakushima-taikoiwa/forest.webp"},{"time":"2:30","title":"Tsuji Pass to Taiko Rock","body":"Out of the forest and onto the rock; the mountains on a clear day, and lunch.","img":"/images/partner-listings/yakushima-taikoiwa/taiko-rock.webp"},{"time":"4:00","title":"Down","body":"The same way back, with time for the waterfall and the big trees.","img":"/images/partner-listings/yakushima-taikoiwa/waterfall.webp"},{"time":"7:00","title":"End","body":"At the car park, or your drop-off."}],
    venue: {"known":["Meet at the Shiratani Unsuikyo car park; pickup from hotels, ports and the airport in the covered areas by arrangement. The meeting time can move by 10–15 minutes with the weather and bookings; the operator calls the day before","Hiking boots, rain jacket and trousers, water and snacks are needed; gear can be rented from an outdoor shop on the island","Tell us when you request if anyone has a heart or circulatory condition, high blood pressure, epilepsy, a chronic back or knee problem, major surgery in the past year, a fear of heights or a panic disorder. Guests who are pregnant cannot take part. The operator may call the tour off for bad weather, illness or unsuitable equipment.","Under 13s take part with a guardian; guests under 18 need a guardian's signature on the operator's form.","At most five guests per guide","Groups with anyone aged 61–65 go as a private tour"],"afterBooking":["The meeting time and your pickup time and place","The guide's phone number","A final note on what to bring and wear"],"img":"/images/partner-listings/yakushima-taikoiwa/forest.webp","alt":"Moss-covered boulders and trees in Shiratani Unsuikyo"},
    replyNote: "We reply after the operator confirms your date; usually within 48 hours",
    notesLabel: "Pickup place, everyone's ages, health notes and anything else (optional)",
    notesHint: "e.g. pickup from Miyanoura port; one of us is uneasy with heights",
    flow: [{"title":"Choose a date and send your request","body":"Pick a date at least three days ahead, a start time, how many of you there are with everyone's ages, and where you would like to be picked up (or that you will meet on site)."},{"title":"We check with the operator","body":"The operator confirms the date, the guide and the pickup, usually within 48 hours. We then send you the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation."}],
    faq: [{"q":"How fit do I need to be?","a":"It is a seven-hour day. No long steep sections, but you need the legs for a full day; if in doubt, take the half-day Moss Forest hike."},{"q":"Are there age limits?","a":"Ages 10 to 60. A group including anyone aged 61–65 goes as a private tour with an extra fee."},{"q":"What should I bring?","a":"Hiking boots or sturdy shoes, a rain jacket and trousers (Yakushima is one of the wettest places in Japan), water, snacks and a packed lunch. Gear can be rented from an outdoor shop on the island; ask us where."},{"q":"What if it rains?","a":"Tours run in the rain; the forest is at its best wet. The operator only calls a tour off when conditions are unsafe, and then you get a full refund."},{"q":"Can you pick us up?","a":"Yes. Tell us your hotel, port or airport when you request; pickup from the covered areas is included. You can also meet on site."},{"q":"Which language is the tour in?","a":"The guide speaks Japanese. English support for this tour is being confirmed with the operator and we tell you what is available with your booking."},{"q":"What is the cancellation policy?","a":"Free until 4 days before the date; 3 and 2 days before, 50%; the day before, the day itself and no-shows, the full price. If the operator cancels for weather or your flight or ferry to the island is cancelled, you get a full refund."},{"q":"How does booking work?","a":"Choose a date and send a request; it costs nothing. The operator confirms within about 48 hours; we then send you the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Walk through the Moss Forest to the far end of the ravine","Look out over Yakushima's mountains from Taiko Rock","Pass streams, a waterfall and giant cedars","Hike in a small group at the guide's pace"],
    itinerary: ["0:00 — Meet","0:30 — Stream and moss","2:30 — Tsuji Pass to Taiko Rock","4:00 — Down","7:00 — End"],
    goodToKnow: ["About 7 hours from an 8:30 am start.","Ages 10–60; up to five guests per guide.","Bring rain gear, hiking boots, water and snacks.","Japanese-speaking guide; English support being confirmed."],
    story: {"heading":"Through the deep forest to the open sky","body":"The hush of the moss forest, then the sky opening above the rock. A full day in Shiratani Unsuikyo shows you both faces of the island."},
  },
  {
    // Yakushima operator: list ¥12,000, wholesale ¥10,800 → ¥20,000 under the owner's rule. Conditions from the operator's tour page. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "yakushima-shiratani-taikoiwa-old-growth", city: "yakushima", category: "hiking", bookingType: "request", status: "soon", bookingPaused: true,
    title: "Shiratani Unsuikyo to Taiko Rock via the Old-Growth Trail, Yakushima",
    tagline: "The longer way to Taiko Rock: up the old-growth trail past named Yakushima cedars, through the Moss Forest and on to the rock at 1,050 metres. About eight and a half hours for more time among the cedars and moss. Up to five guests per guide.",
    overview: ["There are two ways up to Taiko Rock. This one climbs the old-growth trail from the entrance at 600 metres, a slower path where named Yakushima cedars stand one after another, before joining the Moss Forest and continuing to the rock.","At about eight and a half hours it is an hour and a half longer than the normal route, for people who want time with the cedars and the moss. At most five guests per guide; ages 13 to 60, with groups including children aged 10–12 or adults aged 61–65 going as a private tour."],
    duration: "About 8½ hours",
    price: "¥20,000",
    priceUnit: "person",
    group: "Up to 5 guests per guide",
    ages: "Ages 13–60 (groups with children aged 10–12 or adults aged 61–65 need a private tour; ask us)",
    area: "Yakushima (Shiratani Unsuikyo · Miyanoura)",
    img: "/images/partner-listings/yakushima-taikoiwa-old-growth/big-cedar.webp",
    alt: "An ancient cedar on the old-growth trail",
    gallery: [{"img":"/images/partner-listings/yakushima-taikoiwa-old-growth/taiko-rock.webp","alt":"The view over the mountains from Taiko-iwa rock"},{"img":"/images/partner-listings/yakushima-taikoiwa-old-growth/old-growth.webp","alt":"Twisted trunks in the old-growth forest"},{"img":"/images/partner-listings/yakushima-taikoiwa-old-growth/moss-tree-stream.webp","alt":"A mossy tree leaning over a stream"},{"img":"/images/partner-listings/yakushima-taikoiwa-old-growth/creek.webp","alt":"A clear creek through the moss forest"},{"img":"/images/partner-listings/yakushima-taikoiwa-old-growth/ridge-view.webp","alt":"Mountain ridges seen from the trail"}],
    galleryNote: "Photos from the tour operator.",
    partySize: {"min":1,"max":5,"default":2},
    availability: {"daily":true,"startTimes":["08:30"],"defaultTime":"08:30","cutoffDays":3,"cutoffTime":"18:00"},
    timeLabel: "Preferred start time",
    availabilityNote: "Meet at about 8:30 am. Pickup from the covered areas by arrangement. Requests close three days before the date at 18:00 Japan time.",
    scheduleNote: "Times are a guide; about eight and a half hours from meeting to drop-off.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese-speaking guide (English support being confirmed)",
    skipSiteFaq: true,
    map: {"lat":30.3817949,"lng":130.5752749,"zoom":13},
    mapNote: "The pin marks the meeting point, the Shiratani Unsuikyo car park. Pickup from hotels, ports and the airport in the covered areas can be requested when you book.",
    cancellation: "Days are counted to the date of your tour, Japan time. Free cancellation until 4 days before; 3 and 2 days before, 50% of the price; the day before, the day itself and no-shows, the full price. If the operator calls the tour off for weather or sea conditions, or your flight or ferry to Yakushima is cancelled or delayed so that you cannot make it, you receive a full refund to your original payment method (travel costs are not covered).",
    cancellationTiers: [{"until":4,"rate":0},{"until":2,"rate":50},{"until":0,"rate":100}],
    includedShort: "One guide for up to five · Hiking insurance · Pickup in the covered areas",
    highlights: [{"icon":"brush","title":"The cedars of the old-growth trail","body":"A slower path past named Yakushima cedars, with time to look."},{"icon":"spark","title":"The view from Taiko Rock","body":"The far end of the ravine, 1,050 m up, with the mountains laid out below."},{"icon":"group","title":"One guide for up to five","body":"A small group, with the guide setting the pace and the breaks."}],
    included: ["A guide for your group (small groups: see the group size above)","Hiking insurance","Pickup and drop-off from hotels, ports and the airport in the covered areas, by arrangement","Tax included"],
    notIncluded: ["Hiking gear rental from an outdoor shop on the island (we can tell you where)","Lunch or a packed lunch","¥800 forest conservation contribution for senior high school students and older, paid at the trailhead","A private-tour fee when the group's ages require one (quoted with your booking)"],
    schedule: [{"time":"0:00","title":"Meet","body":"At the Shiratani Unsuikyo car park; senior high school students and older visitors pay the ¥800 conservation contribution at the gate."},{"time":"0:30","title":"The old-growth trail","body":"Up past one named cedar after another.","img":"/images/partner-listings/yakushima-taikoiwa-old-growth/big-cedar.webp"},{"time":"2:30","title":"The Moss Forest","body":"A rest in a forest green in every direction.","img":"/images/partner-listings/yakushima-taikoiwa-old-growth/old-growth.webp"},{"time":"3:30","title":"Taiko Rock","body":"Lunch on the rock, with the mountains below on a clear day.","img":"/images/partner-listings/yakushima-taikoiwa-old-growth/taiko-rock.webp"},{"time":"5:00","title":"Down","body":"Back along the stream."},{"time":"8:30","title":"End","body":"At the car park, or your drop-off."}],
    venue: {"known":["Meet at the Shiratani Unsuikyo car park; pickup from hotels, ports and the airport in the covered areas by arrangement. The meeting time can move by 10–15 minutes with the weather and bookings; the operator calls the day before","Hiking boots, rain jacket and trousers, water and snacks are needed; gear can be rented from an outdoor shop on the island","Tell us when you request if anyone has a heart or circulatory condition, high blood pressure, epilepsy, a chronic back or knee problem, major surgery in the past year, a fear of heights or a panic disorder. Guests who are pregnant cannot take part. The operator may call the tour off for bad weather, illness or unsuitable equipment.","Under 13s take part with a guardian; guests under 18 need a guardian's signature on the operator's form.","At most five guests per guide","Groups with children aged 10–12 or adults aged 61–65 go as a private tour"],"afterBooking":["The meeting time and your pickup time and place","The guide's phone number","A final note on what to bring and wear"],"img":"/images/partner-listings/yakushima-taikoiwa-old-growth/creek.webp","alt":"A clear creek through the moss forest"},
    replyNote: "We reply after the operator confirms your date; usually within 48 hours",
    notesLabel: "Pickup place, everyone's ages, health notes and anything else (optional)",
    notesHint: "e.g. pickup from a hotel in Miyanoura; we want time for photographs",
    flow: [{"title":"Choose a date and send your request","body":"Pick a date at least three days ahead, a start time, how many of you there are with everyone's ages, and where you would like to be picked up (or that you will meet on site)."},{"title":"We check with the operator","body":"The operator confirms the date, the guide and the pickup, usually within 48 hours. We then send you the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation."}],
    faq: [{"q":"How is it different from the normal route?","a":"Going up the old-growth trail adds about an hour and a half, spent among the big cedars. If time or stamina is short, take the normal route."},{"q":"Are there age limits?","a":"Ages 13 to 60. Groups including children aged 10–12 or adults aged 61–65 go as a private tour with an extra fee."},{"q":"What should I bring?","a":"Hiking boots or sturdy shoes, a rain jacket and trousers (Yakushima is one of the wettest places in Japan), water, snacks and a packed lunch. Gear can be rented from an outdoor shop on the island; ask us where."},{"q":"What if it rains?","a":"Tours run in the rain; the forest is at its best wet. The operator only calls a tour off when conditions are unsafe, and then you get a full refund."},{"q":"Can you pick us up?","a":"Yes. Tell us your hotel, port or airport when you request; pickup from the covered areas is included. You can also meet on site."},{"q":"Which language is the tour in?","a":"The guide speaks Japanese. English support for this tour is being confirmed with the operator and we tell you what is available with your booking."},{"q":"What is the cancellation policy?","a":"Free until 4 days before the date; 3 and 2 days before, 50%; the day before, the day itself and no-shows, the full price. If the operator cancels for weather or your flight or ferry to the island is cancelled, you get a full refund."},{"q":"How does booking work?","a":"Choose a date and send a request; it costs nothing. The operator confirms within about 48 hours; we then send you the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Visit the named cedars of the old-growth trail","Pass through the Moss Forest to Taiko Rock","Look out over Yakushima's mountains from the rock","Hike in a small group at the guide's pace"],
    itinerary: ["0:00 — Meet","0:30 — The old-growth trail","2:30 — The Moss Forest","3:30 — Taiko Rock","5:00 — Down","8:30 — End"],
    goodToKnow: ["About 8½ hours from an 8:30 am start, 1½ hours longer than the normal route.","Ages 13–60; up to five guests per guide.","Bring rain gear, hiking boots, water and snacks.","Japanese-speaking guide; English support being confirmed."],
    story: {"heading":"Time with the cedars","body":"The old-growth trail is for people who are not in a hurry: stopping before the named cedars, crossing the moss forest, and ending under the open sky on the rock."},
  },
  {
    // Yakushima operator: list ¥5,000, wholesale ¥4,500 → ¥12,000 under the owner's rule. Photos supplied by the owner from the operator's listing. English briefing still unconfirmed. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "yakushima-sea-turtle-snorkeling", city: "yakushima", category: "sea", bookingType: "request", status: "live",
    title: "Snorkelling with Sea Turtles in Yakushima (Half Day)",
    tagline: "About two and a half to three hours of guided snorkelling off the island's north tip, in waters where sea turtles live. It starts with a briefing in the shallows, so first-timers, non-swimmers and children can join. The guide's photos and video of your tour are yours to keep.",
    overview: ["Yakushima is known as the turtle island. In the clear water off Isso, this tour is built around meeting and swimming with sea turtles, with fish and other sea life along the way. Sightings depend on the day, though the operator meets turtles on most tours.","You learn to use the mask and snorkel from scratch in the shallows before heading out. About two and a half to three hours, starting at 8:00, 11:00 or 14:00, with 10:00 and 15:00 starts possible around your arrival. Everything the guide photographs and films during the tour is sent to you afterwards at no charge. No tours from December to February."],
    duration: "About 2½–3 hours",
    price: "¥12,000",
    priceUnit: "person",
    group: "Up to 6 guests (private tours on request)",
    ages: "Ages 10–65 (groups with children aged 5–9 or adults aged 66–70 need a private tour; ask us)",
    area: "Yakushima (Isso, the island's north tip)",
    img: "/images/partner-listings/yakushima-sea/snorkel-turtle-snorkeller.webp",
    alt: "A snorkeller swimming beside a sea turtle over the reef",
    gallery: [{"img":"/images/partner-listings/yakushima-sea/snorkel-turtle-close.webp","alt":"A green sea turtle swimming straight toward the camera, a snorkeller behind it"},{"img":"/images/partner-listings/yakushima-sea/snorkel-turtle-pair.webp","alt":"Two snorkellers watching a sea turtle pass in front of them"},{"img":"/images/partner-listings/yakushima-sea/snorkel-turtle-reef.webp","alt":"A sea turtle resting on the coral with a snorkeller above"},{"img":"/images/partner-listings/yakushima-sea/snorkel-turtle-deep.webp","alt":"A snorkeller diving down toward a turtle in deep blue water"},{"img":"/images/partner-listings/yakushima-sea/snorkel-turtle-dive.webp","alt":"A sea turtle diving away from the surface"},{"img":"/images/partner-listings/yakushima-sea/snorkel-turtle-below.webp","alt":"Two snorkellers looking down at a large turtle"},{"img":"/images/partner-listings/yakushima-sea/snorkel-group-surface.webp","alt":"A group of snorkellers at the surface with the green hills of Yakushima behind"}],
    galleryNote: "Photos from the tour operator.",
    partySize: {"min":1,"max":6,"default":2},
    availability: {"daily":true,"startTimes":["08:00","11:00","14:00"],"defaultTime":"08:00","cutoffDays":3,"cutoffTime":"18:00","closed":[{"from":"12-01","to":"02-28"}]},
    timeLabel: "Preferred start time",
    availabilityNote: "March to November, starting at 8:00, 11:00 or 14:00 (10:00 and 15:00 by arrangement). No tours December–February. Requests close three days before the date at 18:00 Japan time.",
    scheduleNote: "Times counted from the start; about two and a half to three hours in all.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese-speaking guide (English support being confirmed)",
    skipSiteFaq: true,
    map: {"lat":30.4544764,"lng":130.4969004,"zoom":13},
    mapNote: "The pin marks the meeting point, the Isso Beach car park. Pickup from hotels, ports and the airport in the covered areas can be requested when you book.",
    cancellation: "Days are counted to the date of your tour, Japan time. Free cancellation until 4 days before; 3 and 2 days before, 50% of the price; the day before, the day itself and no-shows, the full price. If the operator calls the tour off for weather or sea conditions, or your flight or ferry to Yakushima is cancelled or delayed so that you cannot make it, you receive a full refund to your original payment method (travel costs are not covered).",
    cancellationTiers: [{"until":4,"rate":0},{"until":2,"rate":50},{"until":0,"rate":100}],
    includedShort: "Briefing and gear · Your photos and video · Pickup in the covered areas",
    highlights: [{"icon":"spark","title":"Swim with turtles","body":"A wildlife tour built around meeting sea turtles and swimming alongside them."},{"icon":"group","title":"First time? Can't swim?","body":"Mask and snorkel taught from scratch in the shallows; children and older guests join too."},{"icon":"photo","title":"All the photos are yours","body":"The guide's underwater photos and video of your tour, sent to you afterwards at no charge."}],
    included: ["Briefing and a guide in the water","All snorkelling equipment","Shower and changing facilities, parking and one drink","Photos and video of your tour, sent afterwards","Insurance","Pickup from the covered areas, by arrangement","Tax included"],
    notIncluded: ["Lunch","A private-tour fee when you want the guide to yourselves or the group's ages require it (quoted on request)"],
    schedule: [{"time":"0:00","title":"Meet","body":"At the Isso Beach car park, swimsuit already on.","img":"/images/partner-listings/yakushima-sea/snorkel-group-surface.webp"},{"time":"0:15","title":"Briefing","body":"Mask, snorkel and fins practised in the shallows."},{"time":"0:45","title":"Looking for turtles","body":"Out with the guide over the reef, past the fish, searching for turtles.","img":"/images/partner-listings/yakushima-sea/snorkel-turtle-pair.webp"},{"time":"2:00","title":"Swimming alongside","body":"When you meet one, a while together at a distance that does not disturb it.","img":"/images/partner-listings/yakushima-sea/snorkel-turtle-snorkeller.webp"},{"time":"2:45","title":"End","body":"Showers and a change; the photos and video follow by message."}],
    venue: {"known":["Meet at the Isso Beach car park on the island's north tip; when the sea allows, the tour runs from Motoura beach on the east side of the car park, so gather at its east end. Pickup from hotels, ports and the airport in the covered areas by arrangement","Arrive with your swimsuit on; bring a towel and a change of clothes. Showers and changing rooms are provided","Tell us when you request if anyone has a heart or circulatory condition, high blood pressure, epilepsy, a chronic back or knee problem, major surgery in the past year, a fear of heights or a panic disorder. Guests who are pregnant cannot take part. The operator may call the tour off for bad weather, illness or unsuitable equipment.","Under 13s take part with a guardian; guests under 18 need a guardian's signature on the operator's form.","From age 5; groups with children aged 5–9 or adults aged 66–70 go as a private tour","No tours December–February"],"afterBooking":["The meeting time and your pickup time and place","The guide's phone number","A final note on what to bring and wear"],"img":"/images/partner-listings/yakushima-sea/snorkel-group-surface.webp","alt":"A group of snorkellers at the surface with the green hills of Yakushima behind"},
    replyNote: "We reply after the operator confirms your date; usually within 48 hours",
    notesLabel: "Pickup place, everyone's ages, health notes and anything else (optional)",
    notesHint: "e.g. pickup from Miyanoura port; a child of seven joins; we would like a 10:00 start",
    flow: [{"title":"Choose a date and send your request","body":"Pick a date at least three days ahead, a start time, how many of you there are with everyone's ages, and where you would like to be picked up (or that you will meet on site)."},{"title":"We check with the operator","body":"The operator confirms the date, the guide and the pickup, usually within 48 hours. We then send you the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation."}],
    faq: [{"q":"Will we definitely see a turtle?","a":"They are wild, so there is no guarantee, but the operator meets turtles on most tours. Without one it is still a tour of the reef and its fish."},{"q":"Can children join?","a":"From age 10 on the regular tour. Groups including children aged 5–9 go as a private tour with an extra fee. Under 13s take part with a guardian."},{"q":"I cannot swim. Can I join?","a":"Yes. The briefing and practice start in the shallows, and the guide stays with you. Non-swimmers and first-timers take part regularly."},{"q":"Do I get the photos?","a":"Yes. The guide photographs and films the tour and sends you everything afterwards at no charge."},{"q":"Can you pick us up?","a":"Yes. Tell us your hotel, port or airport when you request; pickup from the covered areas is by arrangement. You can also meet at the car park."},{"q":"What if the sea is rough?","a":"Tours run in rain as long as the sea is calm. If the operator judges conditions unsafe and cancels, you get a full refund."},{"q":"Which language is the tour in?","a":"The guide speaks Japanese. English support for this tour is being confirmed with the operator and we tell you what is available with your booking."},{"q":"What is the cancellation policy?","a":"Free until 4 days before the date; 3 and 2 days before, 50%; the day before, the day itself and no-shows, the full price. If the operator cancels for weather or your flight or ferry to the island is cancelled, you get a full refund."},{"q":"How does booking work?","a":"Choose a date and send a request; it costs nothing. The operator confirms within about 48 hours; we then send you the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Learn the basics of snorkelling in the shallows","Watch the reef fish with your guide","Look for sea turtles and swim alongside them","Take home the guide's photos and video"],
    itinerary: ["0:00 — Meet","0:15 — Briefing","0:45 — Looking for turtles","2:00 — Swimming alongside","2:45 — End"],
    goodToKnow: ["About 2½–3 hours; March–November at 8:00, 11:00 or 14:00.","Ages 10–65 (5–9 and 66–70 on a private tour); under 13s with a guardian.","Arrive in your swimsuit; bring a towel and a change.","Briefing in Japanese; English support being confirmed."],
    story: {"heading":"On the turtle island","body":"Yakushima's clear blue water is a quiet home for turtles and much else. Drifting at the surface, you are let in on their day for a while."},
  },
  {
    // Yakushima operator: list ¥7,000, wholesale ¥6,300 → ¥14,500 under the owner's rule. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "yakushima-discover-scuba-one-dive", city: "yakushima", category: "sea", bookingType: "request", status: "live",
    title: "Discover Scuba Diving in Yakushima: One Dive",
    tagline: "A first dive with no licence or experience needed: a briefing and practice in the shallows, then about 30 minutes under water with an instructor in Yakushima's sea. About three hours in all. Non-swimmers welcome.",
    overview: ["The standard discover dive: a tank on your back and the sea of Isso around you. The instructor briefs you thoroughly first, so complete beginners take part with confidence.","The first ten or fifteen minutes go on breathing and balance; by the second half of the dive most people are relaxed enough to watch the fish and the reef. Everything the instructor photographs and films is yours afterwards."],
    duration: "About 3 hours (about 30 minutes under water)",
    price: "¥14,500",
    priceUnit: "person",
    group: "Up to 6 guests (private on request)",
    ages: "Ages 10–65 (under 13s dive with a guardian)",
    area: "Yakushima (Isso, the island's north tip)",
    img: "/images/partner-listings/yakushima-sea/dive-sergeant-fish.webp",
    alt: "A diver surrounded by a school of sergeant major fish",
    gallery: [{"img":"/images/partner-listings/yakushima-sea/dive-turtle-divers.webp","alt":"Two divers behind a sea turtle resting on the reef"},{"img":"/images/partner-listings/yakushima-sea/dive-instructor-slate.webp","alt":"The instructor explaining with a slate to two divers on the sand"},{"img":"/images/partner-listings/yakushima-sea/dive-pair-sand.webp","alt":"Two divers waving on the sandy bottom in clear blue water"},{"img":"/images/partner-listings/yakushima-sea/dive-wetsuits-van.webp","alt":"Getting into wetsuits beside the van at the shore"},{"img":"/images/partner-listings/yakushima-sea/dive-surface-hills.webp","alt":"A diver at the surface before the dive, the green hills of Yakushima behind"},{"img":"/images/partner-listings/yakushima-sea/dive-clownfish.webp","alt":"A diver watching clownfish over the reef"},{"img":"/images/partner-listings/yakushima-sea/dive-pair-from-below.webp","alt":"Two divers seen from below against the bright surface"}],
    galleryNote: "Photos from the tour operator.",
    partySize: {"min":1,"max":6,"default":2},
    availability: {"daily":true,"startTimes":["08:00","13:00"],"defaultTime":"08:00","cutoffDays":3,"cutoffTime":"18:00"},
    timeLabel: "Preferred start time",
    availabilityNote: "Starts at 8:00 or 13:00 (10:00 and 15:00 by arrangement), and can be fitted around your flight or ferry. Requests close three days before the date at 18:00 Japan time.",
    scheduleNote: "Times counted from the start; about three hours in all.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese-speaking guide (English support being confirmed)",
    skipSiteFaq: true,
    map: {"lat":30.4544764,"lng":130.4969004,"zoom":13},
    mapNote: "The pin marks the meeting point, the Isso Beach car park. Pickup from hotels, ports and the airport in the covered areas can be requested when you book.",
    cancellation: "Days are counted to the date of your tour, Japan time. Free cancellation until 4 days before; 3 and 2 days before, 50% of the price; the day before, the day itself and no-shows, the full price. If the operator calls the tour off for weather or sea conditions, or your flight or ferry to Yakushima is cancelled or delayed so that you cannot make it, you receive a full refund to your original payment method (travel costs are not covered).",
    cancellationTiers: [{"until":4,"rate":0},{"until":2,"rate":50},{"until":0,"rate":100}],
    includedShort: "Briefing and all gear · About 30 minutes under water · Your photos and video",
    highlights: [{"icon":"spark","title":"Breathing under water","body":"A briefing and practice for beginners, then about 30 minutes down with the instructor."},{"icon":"group","title":"No licence, no swimming needed","body":"Complete beginners and non-swimmers take part."},{"icon":"photo","title":"All the photos are yours","body":"The photos and video of your dive, sent to you afterwards."}],
    included: ["Instruction and an instructor in the water","All diving equipment, wetsuit included","Shower and changing facilities, parking and one drink","Photos and video of your dive, sent afterwards","Insurance","Pickup from the covered areas, by arrangement","Tax included"],
    notIncluded: ["Lunch","A private-tour fee if you want the instructor to yourselves (quoted on request)","A boat fee where a boat dive is arranged"],
    schedule: [{"time":"0:00","title":"Meet and change","body":"At the Isso Beach car park; into wetsuits by the van.","img":"/images/partner-listings/yakushima-sea/dive-wetsuits-van.webp"},{"time":"0:20","title":"Briefing","body":"Breathing, equalising, hand signals, and getting used to the gear in the shallows.","img":"/images/partner-listings/yakushima-sea/dive-instructor-slate.webp"},{"time":"1:00","title":"The dive","body":"About 30 minutes under water with the instructor: reef fish, clownfish in their anemones and, with luck, a turtle.","img":"/images/partner-listings/yakushima-sea/dive-turtle-divers.webp"},{"time":"3:00","title":"End","body":"Showers and a change; the photos and video follow by message."}],
    venue: {"known":["Meet at the Isso Beach car park on the island's north tip; when the sea allows, the tour runs from Motoura beach on the east side of the car park, so gather at its east end. Pickup from hotels, ports and the airport in the covered areas by arrangement","Arrive with your swimsuit on; bring a towel and a change of clothes. Showers and changing rooms are provided","Tell us when you request if anyone has a heart or circulatory condition, high blood pressure, epilepsy, a chronic back or knee problem, major surgery in the past year, a fear of heights or a panic disorder. Guests who are pregnant cannot take part. The operator may call the tour off for bad weather, illness or unsuitable equipment.","Under 13s take part with a guardian; guests under 18 need a guardian's signature on the operator's form.","For complete beginners; no licence needed, non-swimmers welcome","No flying within 18 hours after a dive"],"afterBooking":["The meeting time and your pickup time and place","The guide's phone number","A final note on what to bring and wear"],"img":"/images/partner-listings/yakushima-sea/dive-surface-hills.webp","alt":"A diver at the surface before the dive, the green hills of Yakushima behind"},
    replyNote: "We reply after the operator confirms your date; usually within 48 hours",
    notesLabel: "Pickup place, everyone's ages, health notes and anything else (optional)",
    notesHint: "e.g. pickup from a hotel in Anbo; we fly out the next afternoon; one of us is a weak swimmer",
    flow: [{"title":"Choose a date and send your request","body":"Pick a date at least three days ahead, a start time, how many of you there are with everyone's ages, and where you would like to be picked up (or that you will meet on site)."},{"title":"We check with the operator","body":"The operator confirms the date, the guide and the pickup, usually within 48 hours. We then send you the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation."}],
    faq: [{"q":"Do I need a licence or experience?","a":"No. This is a discover dive for complete beginners, with a briefing and practice first. Non-swimmers can take part."},{"q":"What are the health requirements?","a":"Tell us when you request about any heart or circulatory condition, high blood pressure, epilepsy, recent major surgery or panic disorder; the instructor decides whether you can dive. Guests who are pregnant cannot dive. Do not fly within 18 hours after diving."},{"q":"Which course should I choose?","a":"One dive to try diving; the extended dive, 60 minutes under water, to look properly for turtles; two dives if you want a second, relaxed dive once you have the hang of it."},{"q":"Do I get the photos?","a":"Yes. The guide photographs and films the tour and sends you everything afterwards at no charge."},{"q":"Can you pick us up?","a":"Yes. Tell us your hotel, port or airport when you request; pickup from the covered areas is by arrangement. You can also meet at the car park."},{"q":"What if the sea is rough?","a":"Tours run in rain as long as the sea is calm. If the operator judges conditions unsafe and cancels, you get a full refund."},{"q":"Which language is the tour in?","a":"The guide speaks Japanese. English support for this tour is being confirmed with the operator and we tell you what is available with your booking."},{"q":"What is the cancellation policy?","a":"Free until 4 days before the date; 3 and 2 days before, 50%; the day before, the day itself and no-shows, the full price. If the operator cancels for weather or your flight or ferry to the island is cancelled, you get a full refund."},{"q":"How does booking work?","a":"Choose a date and send a request; it costs nothing. The operator confirms within about 48 hours; we then send you the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Learn breathing, equalising and hand signals","Get used to the gear in the shallows","Dive for about 30 minutes with the instructor","Take home the photos and video"],
    itinerary: ["0:00 — Meet and change","0:20 — Briefing","1:00 — The dive","3:00 — End"],
    goodToKnow: ["About 3 hours with 30 minutes under water; 8:00 or 13:00 start.","Ages 10–65; under 13s with a guardian.","Arrive in your swimsuit; no flying within 18 hours after.","Briefing in Japanese; English support being confirmed."],
    story: {"heading":"The dive you always meant to try","body":"Everyone takes a different time to settle, so the briefing is unhurried and the practice thorough. Once it clicks, the instructors say, nothing is more relaxing."},
  },
  {
    // Yakushima operator: list ¥11,000, wholesale ¥9,900 → ¥19,000 under the owner's rule. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "yakushima-discover-scuba-extended-dive", city: "yakushima", category: "sea", bookingType: "request", status: "live",
    title: "Discover Scuba Diving in Yakushima: Extended Dive (60 Minutes)",
    tagline: "A discover dive with the underwater time doubled to about 60 minutes, so there is time to settle and then look properly for sea turtles. About three and a half hours in all. No licence needed; non-swimmers welcome.",
    overview: ["On a discover dive the first ten or fifteen minutes go on getting used to breathing and balance. This course doubles the time under water to about 60 minutes so that what comes after is long enough to matter: a wildlife dive for people who want to see turtles and look slowly at the reef.","Off Isso, with an instructor beside you. No licence is needed, and complete beginners and non-swimmers take part. The photos and video are yours afterwards."],
    duration: "About 3½ hours (about 60 minutes under water)",
    price: "¥19,000",
    priceUnit: "person",
    group: "Up to 6 guests (private on request)",
    ages: "Ages 10–65 (under 13s dive with a guardian)",
    area: "Yakushima (Isso, the island's north tip)",
    img: "/images/partner-listings/yakushima-sea/dive-anemone.webp",
    alt: "A diver looking closely at an anemone and its clownfish",
    gallery: [{"img":"/images/partner-listings/yakushima-sea/dive-turtle-divers.webp","alt":"Two divers behind a sea turtle resting on the reef"},{"img":"/images/partner-listings/yakushima-sea/dive-pair-from-below.webp","alt":"Two divers seen from below against the bright surface"},{"img":"/images/partner-listings/yakushima-sea/dive-pair-kneeling.webp","alt":"Two beginner divers kneeling on the sandy bottom with their instructor's guidance"},{"img":"/images/partner-listings/yakushima-sea/dive-sergeant-fish.webp","alt":"A diver surrounded by a school of sergeant major fish"},{"img":"/images/partner-listings/yakushima-sea/dive-guide-pointing.webp","alt":"The guide pointing out the dive site from the shore"},{"img":"/images/partner-listings/yakushima-sea/dive-clownfish.webp","alt":"A diver watching clownfish over the reef"}],
    galleryNote: "Photos from the tour operator.",
    partySize: {"min":1,"max":6,"default":2},
    availability: {"daily":true,"startTimes":["08:00","13:00"],"defaultTime":"08:00","cutoffDays":3,"cutoffTime":"18:00"},
    timeLabel: "Preferred start time",
    availabilityNote: "Starts at 8:00 or 13:00 (10:00 and 15:00 by arrangement), and can be fitted around your flight or ferry. Requests close three days before the date at 18:00 Japan time.",
    scheduleNote: "Times counted from the start; about three and a half hours in all.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese-speaking guide (English support being confirmed)",
    skipSiteFaq: true,
    map: {"lat":30.4544764,"lng":130.4969004,"zoom":13},
    mapNote: "The pin marks the meeting point, the Isso Beach car park. Pickup from hotels, ports and the airport in the covered areas can be requested when you book.",
    cancellation: "Days are counted to the date of your tour, Japan time. Free cancellation until 4 days before; 3 and 2 days before, 50% of the price; the day before, the day itself and no-shows, the full price. If the operator calls the tour off for weather or sea conditions, or your flight or ferry to Yakushima is cancelled or delayed so that you cannot make it, you receive a full refund to your original payment method (travel costs are not covered).",
    cancellationTiers: [{"until":4,"rate":0},{"until":2,"rate":50},{"until":0,"rate":100}],
    includedShort: "Briefing and all gear · About 60 minutes under water · Your photos and video",
    highlights: [{"icon":"spark","title":"Sixty minutes to find a turtle","body":"One long dive, so the time after you settle is long enough to explore."},{"icon":"group","title":"No licence, no swimming needed","body":"Complete beginners and non-swimmers take part."},{"icon":"photo","title":"All the photos are yours","body":"The photos and video of your dive, sent to you afterwards."}],
    included: ["Instruction and an instructor in the water","All diving equipment, wetsuit included","Shower and changing facilities, parking and one drink","Photos and video of your dive, sent afterwards","Insurance","Pickup from the covered areas, by arrangement","Tax included"],
    notIncluded: ["Lunch","A private-tour fee if you want the instructor to yourselves (quoted on request)","A boat fee where a boat dive is arranged"],
    schedule: [{"time":"0:00","title":"Meet and change","body":"At the Isso Beach car park; into wetsuits by the van.","img":"/images/partner-listings/yakushima-sea/dive-wetsuits-van.webp"},{"time":"0:20","title":"Briefing","body":"Breathing, equalising, hand signals, and getting used to the gear in the shallows.","img":"/images/partner-listings/yakushima-sea/dive-instructor-slate.webp"},{"time":"1:00","title":"The dive","body":"About 60 minutes under water with the instructor: reef fish, clownfish in their anemones and, with luck, a turtle.","img":"/images/partner-listings/yakushima-sea/dive-turtle-divers.webp"},{"time":"3:30","title":"End","body":"Showers and a change; the photos and video follow by message."}],
    venue: {"known":["Meet at the Isso Beach car park on the island's north tip; when the sea allows, the tour runs from Motoura beach on the east side of the car park, so gather at its east end. Pickup from hotels, ports and the airport in the covered areas by arrangement","Arrive with your swimsuit on; bring a towel and a change of clothes. Showers and changing rooms are provided","Tell us when you request if anyone has a heart or circulatory condition, high blood pressure, epilepsy, a chronic back or knee problem, major surgery in the past year, a fear of heights or a panic disorder. Guests who are pregnant cannot take part. The operator may call the tour off for bad weather, illness or unsuitable equipment.","Under 13s take part with a guardian; guests under 18 need a guardian's signature on the operator's form.","For complete beginners; no licence needed, non-swimmers welcome","No flying within 18 hours after a dive"],"afterBooking":["The meeting time and your pickup time and place","The guide's phone number","A final note on what to bring and wear"],"img":"/images/partner-listings/yakushima-sea/dive-guide-pointing.webp","alt":"The guide pointing out the dive site from the shore"},
    replyNote: "We reply after the operator confirms your date; usually within 48 hours",
    notesLabel: "Pickup place, everyone's ages, health notes and anything else (optional)",
    notesHint: "e.g. pickup from a hotel in Anbo; we fly out the next afternoon; one of us is a weak swimmer",
    flow: [{"title":"Choose a date and send your request","body":"Pick a date at least three days ahead, a start time, how many of you there are with everyone's ages, and where you would like to be picked up (or that you will meet on site)."},{"title":"We check with the operator","body":"The operator confirms the date, the guide and the pickup, usually within 48 hours. We then send you the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation."}],
    faq: [{"q":"Do I need a licence or experience?","a":"No. This is a discover dive for complete beginners, with a briefing and practice first. Non-swimmers can take part."},{"q":"What are the health requirements?","a":"Tell us when you request about any heart or circulatory condition, high blood pressure, epilepsy, recent major surgery or panic disorder; the instructor decides whether you can dive. Guests who are pregnant cannot dive. Do not fly within 18 hours after diving."},{"q":"How is it different from the one-dive course?","a":"The dive is 60 minutes instead of 30, and the whole course half an hour longer, so there is real time to look for turtles once you have settled."},{"q":"Do I get the photos?","a":"Yes. The guide photographs and films the tour and sends you everything afterwards at no charge."},{"q":"Can you pick us up?","a":"Yes. Tell us your hotel, port or airport when you request; pickup from the covered areas is by arrangement. You can also meet at the car park."},{"q":"What if the sea is rough?","a":"Tours run in rain as long as the sea is calm. If the operator judges conditions unsafe and cancels, you get a full refund."},{"q":"Which language is the tour in?","a":"The guide speaks Japanese. English support for this tour is being confirmed with the operator and we tell you what is available with your booking."},{"q":"What is the cancellation policy?","a":"Free until 4 days before the date; 3 and 2 days before, 50%; the day before, the day itself and no-shows, the full price. If the operator cancels for weather or your flight or ferry to the island is cancelled, you get a full refund."},{"q":"How does booking work?","a":"Choose a date and send a request; it costs nothing. The operator confirms within about 48 hours; we then send you the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Learn breathing, equalising and hand signals","Get used to the gear in the shallows","Dive for about 60 minutes with the instructor, looking for turtles","Take home the photos and video"],
    itinerary: ["0:00 — Meet and change","0:20 — Briefing","1:00 — The dive","3:30 — End"],
    goodToKnow: ["About 3½ hours with 60 minutes under water; 8:00 or 13:00 start.","Ages 10–65; under 13s with a guardian.","Arrive in your swimsuit; no flying within 18 hours after.","Briefing in Japanese; English support being confirmed."],
    story: {"heading":"For the time after you settle","body":"The sea only really opens up once you are comfortable. This course was built for that time, for people who came to meet a turtle."},
  },
  {
    // Yakushima operator: list ¥14,000, wholesale ¥12,600 → ¥22,000 under the owner's rule. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "yakushima-discover-scuba-two-dives", city: "yakushima", category: "sea", bookingType: "request", status: "live",
    title: "Discover Scuba Diving in Yakushima: Two Dives",
    tagline: "Two discover dives of about 30 minutes each, with a rest ashore between them. The first dive is for settling in; the second, from the start, is for looking around. About four hours in all. No licence needed; non-swimmers welcome.",
    overview: ["The one-dive course with a second dive added. The first dive is where you get used to breathing and balance; then a rest on shore, and a second dive that is, from its first minute, about the reef and the fish.","Off Isso, with an instructor beside you. No licence is needed, and complete beginners and non-swimmers take part. The photos and video are yours afterwards."],
    duration: "About 4 hours (two dives of about 30 minutes)",
    price: "¥22,000",
    priceUnit: "person",
    group: "Up to 6 guests (private on request)",
    ages: "Ages 10–65 (under 13s dive with a guardian)",
    area: "Yakushima (Isso, the island's north tip)",
    img: "/images/partner-listings/yakushima-sea/dive-trio-turtle.webp",
    alt: "Three divers gathered around a sea turtle on the reef",
    gallery: [{"img":"/images/partner-listings/yakushima-sea/dive-pair-anemone.webp","alt":"Two divers face to face with clownfish over an anemone"},{"img":"/images/partner-listings/yakushima-sea/dive-trio-anemone.webp","alt":"Three divers watching clownfish in an anemone"},{"img":"/images/partner-listings/yakushima-sea/dive-pair-turtle-reef.webp","alt":"Two divers behind a turtle resting on the rocks"},{"img":"/images/partner-listings/yakushima-sea/dive-shore-walk.webp","alt":"Divers walking down to the entry point from the van"},{"img":"/images/partner-listings/yakushima-sea/dive-pair-from-below.webp","alt":"Two divers seen from below against the bright surface"},{"img":"/images/partner-listings/yakushima-sea/dive-sergeant-fish.webp","alt":"A diver surrounded by a school of sergeant major fish"},{"img":"/images/partner-listings/yakushima-sea/dive-wetsuits-van.webp","alt":"Getting into wetsuits beside the van at the shore"}],
    galleryNote: "Photos from the tour operator.",
    partySize: {"min":1,"max":6,"default":2},
    availability: {"daily":true,"startTimes":["08:00","13:00"],"defaultTime":"08:00","cutoffDays":3,"cutoffTime":"18:00"},
    timeLabel: "Preferred start time",
    availabilityNote: "Starts at 8:00 or 13:00 (10:00 and 15:00 by arrangement), and can be fitted around your flight or ferry. Requests close three days before the date at 18:00 Japan time.",
    scheduleNote: "Times counted from the start; about four hours in all.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese-speaking guide (English support being confirmed)",
    skipSiteFaq: true,
    map: {"lat":30.4544764,"lng":130.4969004,"zoom":13},
    mapNote: "The pin marks the meeting point, the Isso Beach car park. Pickup from hotels, ports and the airport in the covered areas can be requested when you book.",
    cancellation: "Days are counted to the date of your tour, Japan time. Free cancellation until 4 days before; 3 and 2 days before, 50% of the price; the day before, the day itself and no-shows, the full price. If the operator calls the tour off for weather or sea conditions, or your flight or ferry to Yakushima is cancelled or delayed so that you cannot make it, you receive a full refund to your original payment method (travel costs are not covered).",
    cancellationTiers: [{"until":4,"rate":0},{"until":2,"rate":50},{"until":0,"rate":100}],
    includedShort: "Briefing and all gear · Two dives of about 30 minutes · Your photos and video",
    highlights: [{"icon":"spark","title":"A second dive, relaxed","body":"Settle in on the first dive, rest ashore, and enjoy the second from the start."},{"icon":"group","title":"No licence, no swimming needed","body":"Complete beginners and non-swimmers take part."},{"icon":"photo","title":"All the photos are yours","body":"The photos and video of your dives, sent to you afterwards."}],
    included: ["Instruction and an instructor in the water","All diving equipment, wetsuit included","Shower and changing facilities, parking and one drink","Photos and video of your dive, sent afterwards","Insurance","Pickup from the covered areas, by arrangement","Tax included"],
    notIncluded: ["Lunch","A private-tour fee if you want the instructor to yourselves (quoted on request)","A boat fee where a boat dive is arranged"],
    schedule: [{"time":"0:00","title":"Meet and change","body":"At the Isso Beach car park; into wetsuits by the van.","img":"/images/partner-listings/yakushima-sea/dive-wetsuits-van.webp"},{"time":"0:20","title":"Briefing","body":"Breathing, equalising, hand signals, and getting used to the gear in the shallows.","img":"/images/partner-listings/yakushima-sea/dive-instructor-slate.webp"},{"time":"1:00","title":"First dive","body":"About 30 minutes under water with the instructor: reef fish, clownfish in their anemones and, with luck, a turtle.","img":"/images/partner-listings/yakushima-sea/dive-turtle-divers.webp"},{"time":"1:45","title":"Break","body":"Back on shore for a rest and a drink."},{"time":"2:30","title":"Second dive","body":"Now that you are used to it, the whole dive is for looking around."},{"time":"4:00","title":"End","body":"Showers and a change; the photos and video follow by message."}],
    venue: {"known":["Meet at the Isso Beach car park on the island's north tip; when the sea allows, the tour runs from Motoura beach on the east side of the car park, so gather at its east end. Pickup from hotels, ports and the airport in the covered areas by arrangement","Arrive with your swimsuit on; bring a towel and a change of clothes. Showers and changing rooms are provided","Tell us when you request if anyone has a heart or circulatory condition, high blood pressure, epilepsy, a chronic back or knee problem, major surgery in the past year, a fear of heights or a panic disorder. Guests who are pregnant cannot take part. The operator may call the tour off for bad weather, illness or unsuitable equipment.","Under 13s take part with a guardian; guests under 18 need a guardian's signature on the operator's form.","For complete beginners; no licence needed, non-swimmers welcome","No flying within 18 hours after a dive"],"afterBooking":["The meeting time and your pickup time and place","The guide's phone number","A final note on what to bring and wear"],"img":"/images/partner-listings/yakushima-sea/dive-shore-walk.webp","alt":"Divers walking down to the entry point from the van"},
    replyNote: "We reply after the operator confirms your date; usually within 48 hours",
    notesLabel: "Pickup place, everyone's ages, health notes and anything else (optional)",
    notesHint: "e.g. pickup from a hotel in Anbo; we fly out the next afternoon; one of us is a weak swimmer",
    flow: [{"title":"Choose a date and send your request","body":"Pick a date at least three days ahead, a start time, how many of you there are with everyone's ages, and where you would like to be picked up (or that you will meet on site)."},{"title":"We check with the operator","body":"The operator confirms the date, the guide and the pickup, usually within 48 hours. We then send you the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation."}],
    faq: [{"q":"Do I need a licence or experience?","a":"No. This is a discover dive for complete beginners, with a briefing and practice first. Non-swimmers can take part."},{"q":"What are the health requirements?","a":"Tell us when you request about any heart or circulatory condition, high blood pressure, epilepsy, recent major surgery or panic disorder; the instructor decides whether you can dive. Guests who are pregnant cannot dive. Do not fly within 18 hours after diving."},{"q":"How is it different from the one-dive course?","a":"Two dives of about 30 minutes with a rest ashore between them, about four hours in all. The second dive starts with you already used to it."},{"q":"Do I get the photos?","a":"Yes. The guide photographs and films the tour and sends you everything afterwards at no charge."},{"q":"Can you pick us up?","a":"Yes. Tell us your hotel, port or airport when you request; pickup from the covered areas is by arrangement. You can also meet at the car park."},{"q":"What if the sea is rough?","a":"Tours run in rain as long as the sea is calm. If the operator judges conditions unsafe and cancels, you get a full refund."},{"q":"Which language is the tour in?","a":"The guide speaks Japanese. English support for this tour is being confirmed with the operator and we tell you what is available with your booking."},{"q":"What is the cancellation policy?","a":"Free until 4 days before the date; 3 and 2 days before, 50%; the day before, the day itself and no-shows, the full price. If the operator cancels for weather or your flight or ferry to the island is cancelled, you get a full refund."},{"q":"How does booking work?","a":"Choose a date and send a request; it costs nothing. The operator confirms within about 48 hours; we then send you the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Learn breathing, equalising and hand signals","Get used to the gear and the sea on the first dive","Rest, then explore properly on the second","Take home the photos and video"],
    itinerary: ["0:00 — Meet and change","0:20 — Briefing","1:00 — First dive","1:45 — Break","2:30 — Second dive","4:00 — End"],
    goodToKnow: ["About 4 hours with two 30-minute dives; 8:00 or 13:00 start.","Ages 10–65; under 13s with a guardian.","Arrive in your swimsuit; no flying within 18 hours after.","Briefing in Japanese; English support being confirmed."],
    story: {"heading":"The sea begins on the second dive","body":"The first dive is for getting comfortable. After a rest, the second is when you finally have eyes for the fish and the turtles. That is why there are two."},
  },
  {
    // Same organiser as the ninja zen meditation (not named). Wholesale ¥13,500 (the listing's ¥15,000 less 10%, confirmed 2026-11-27) → ¥23,500 under the owner's rule. Conditions from the organiser's listing; exact meeting point and cutoff still to confirm. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "tokyo-ninja-zen-night-walk", city: "tokyo", category: "ninja", bookingType: "request", status: "live",
    title: "Ninja Zen Night Walk in Tokyo, around Tokyo Tower",
    tagline: "About two hours and a quarter walking Tokyo after dark with ninja-inspired movement, hand seals, breathing and meditation: from the foot of Tokyo Tower to a temple gate and the quiet streets between. You pay attention to the sounds and lights around you and meet a different city. Ages 18 and over, up to ten guests, in English and Japanese.",
    overview: ["Ninja training began with walking quietly, steadying the breath and paying attention. This night walk takes that idea into Tokyo after dark. You meet at the foot of Tokyo Tower and walk with the guide past a temple gate and through quiet streets, trying the ninja's silent step, the nine hand seals and breathing practice as you go.","There are pauses to stand still and a time to sit and meditate. No acrobatics, no fighting. About two hours and a quarter, for adults aged 18 and over, up to ten guests. It normally runs in the rain; bring an umbrella or a rain jacket for drizzle."],
    duration: "About 2 hours 15 minutes",
    price: "¥23,500",
    priceUnit: "person",
    group: "Up to 10 guests",
    ages: "Ages 18+",
    area: "Tokyo (Azabudai, around Tokyo Tower)",
    img: "/images/partner-listings/ninja-zen-night-walk/tower-group.webp",
    alt: "The group gathered beneath Tokyo Tower at night",
    gallery: [{"img":"/images/partner-listings/ninja-zen-night-walk/temple-gate.webp","alt":"A red temple gate lit at night"},{"img":"/images/partner-listings/ninja-zen-night-walk/street-walk.webp","alt":"Walking the night streets near Tokyo Tower"},{"img":"/images/partner-listings/ninja-zen-night-walk/hand-seal.webp","alt":"Learning a ninja hand seal"},{"img":"/images/partner-listings/ninja-zen-night-walk/crossing.webp","alt":"The group crossing a quiet street after dark"},{"img":"/images/partner-listings/ninja-zen-night-walk/temple-talk.webp","alt":"The guide explaining the practice in front of the temple"}],
    galleryNote: "Photos from the organiser.",
    partySize: {"min":1,"max":10,"default":2},
    availability: {"daily":true,"startTimes":["17:30"],"defaultTime":"17:30","cutoffDays":2,"cutoffTime":"18:00"},
    timeLabel: "Preferred start time",
    availabilityNote: "An evening start, usually around 17:30. We check the date and the exact start time with the organiser and confirm in our reply. Requests close two days before the date at 18:00 Japan time.",
    scheduleNote: "Times counted from the start; about two hours and a quarter in all.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English and Japanese",
    skipSiteFaq: true,
    map: {"lat":35.6586,"lng":139.7454,"zoom":15},
    mapNote: "The pin marks Tokyo Tower. The exact meeting point comes with your confirmation.",
    cancellation: "Days are counted to the date of the walk, Japan time. Free cancellation until one day before the start; later cancellations and no-shows are charged in full. If the organiser has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{"until":1,"rate":0},{"until":0,"rate":100}],
    includedShort: "A guided walk of about 2¼ hours · English and Japanese · Hand seals and breathing taught on the way",
    highlights: [{"icon":"spark","title":"Tokyo at night, a ninja's way","body":"From the foot of Tokyo Tower to a temple gate, walking quietly and listening to the city."},{"icon":"brush","title":"Seals, breath and step","body":"The nine hand seals, breathing practice and the silent step, taught a little at a time as you walk."},{"icon":"group","title":"In English and Japanese, up to ten","body":"The guide leads in both languages. Adults aged 18 and over, ten guests at most."}],
    included: ["A guided walk of about two hours and a quarter, in English and Japanese","Hand seals, breathing and the silent step taught on the way, and a seated meditation","Tax included"],
    notIncluded: ["Transport to the meeting point","Food and drinks"],
    schedule: [{"time":"0:00","title":"Meet","body":"At the foot of Tokyo Tower, with a first word on walking and breathing.","img":"/images/partner-listings/ninja-zen-night-walk/tower-group.webp"},{"time":"0:20","title":"Walking quietly","body":"Into the streets with the ninja's silent step, listening and watching.","img":"/images/partner-listings/ninja-zen-night-walk/street-walk.webp"},{"time":"1:00","title":"Hand seals at the temple gate","body":"The nine seals, one by one.","img":"/images/partner-listings/ninja-zen-night-walk/hand-seal.webp"},{"time":"1:40","title":"Meditation","body":"Sitting, steadying the breath, a quiet stretch in the middle of the night city."},{"time":"2:15","title":"End","body":"The walk ends near where it began."}],
    venue: {"known":["Meeting near Tokyo Tower in Azabudai; the exact point comes with your confirmation","Comfortable shoes and clothes you can move in; drizzle means umbrellas, not cancellation","Adults aged 18 and over; up to ten guests","No acrobatics and no fighting techniques"],"afterBooking":["The meeting point and start time","Directions from the nearest station","A phone number for the day"],"img":"/images/partner-listings/ninja-zen-night-walk/temple-talk.webp","alt":"The guide explaining the practice in front of the temple"},
    replyNote: "We reply after the organiser confirms the date; usually within 24 hours",
    notesLabel: "Anything we should know (optional)",
    notesHint: "e.g. a weak knee makes long standing hard; we have several possible evenings",
    flow: [{"title":"Choose a date and send your request","body":"Tell us your possible evenings in Tokyo and how many of you there are."},{"title":"We check with the organiser","body":"Usually within 24 hours we reply with the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting point comes with your confirmation."}],
    faq: [{"q":"Is this a martial arts class?","a":"No. There are no acrobatics and no fighting. It is a quiet walk with hand seals, breathing and meditation, a way of paying attention to the city."},{"q":"How far do we walk?","a":"About two hours and a quarter at an easy pace, with pauses to stand and a time to sit. Wear comfortable shoes."},{"q":"What if it rains?","a":"It normally runs in the rain; bring an umbrella or a rain jacket. If the organiser cancels for severe weather you get a full refund."},{"q":"Which language is it in?","a":"The guide leads in English and Japanese."},{"q":"Can children join?","a":"The walk is for adults aged 18 and over."},{"q":"What is the cancellation policy?","a":"Free until one day before the start; later cancellations and no-shows are charged in full."},{"q":"How does booking work?","a":"Choose your possible dates and send a request; it costs nothing. We check with the organiser and reply, usually within 24 hours, with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send."}],
    whatYoullDo: ["Walk the night city quietly from the foot of Tokyo Tower","Try the ninja's silent step and breathing","Form the nine hand seals before a temple gate","Sit in meditation and listen to the city"],
    itinerary: ["0:00 — Meet","0:20 — Walking quietly","1:00 — Hand seals at the temple gate","1:40 — Meditation","2:15 — End"],
    goodToKnow: ["About 2¼ hours from an evening start; normally runs in the rain.","Ages 18+; up to ten guests.","Comfortable shoes.","English and Japanese."],
    story: {"heading":"Paying attention, after dark","body":"The ninja's art began with noticing: footsteps, wind, a light far off. At the foot of Tokyo Tower at night, you take that first step."},
  },
  {
    // Yotsuya matcha academy (not named). Wholesale ¥16,500 per person, tax included (Richard, 2026-11-27); owner's rule (net + ¥4,500 ad cost, 20% margin, rounded up to ¥500) → ¥27,000. Conditions from the academy's website and booking page. Released 2026-11-27 on the owner's instruction; ES/FR/ZH-TW fall back to English until translated.
    slug: "tokyo-matcha-cultural-experience", city: "tokyo", category: "tea-ceremony", bookingType: "request", status: "live",
    title: "Matcha and Tea Ceremony in Kimono, Yotsuya, Tokyo",
    tagline: "About ninety minutes in a tatami room in Yotsuya with an English-speaking instructor. Dress in an easy-to-wear kimono, hear how the tea ceremony came about and how matcha is made and graded, taste the difference between matcha from five countries, and whisk your own bowl of first-flush matcha, served with a Japanese sweet. The kimono and the tea utensils are included.",
    overview: ["One stop from Shinjuku, in a quiet tea room in Yotsuya, kimono, matcha and the tea ceremony come together in one session. You begin by choosing an easy-to-wear kimono from the collection and learning to put it on, with time for photos in the tea room. Then a short talk: where the tea ceremony came from, how matcha is produced, and a tasting of matcha from five countries that shows why labels like ceremonial and premium mean little and what real grading looks like.","With that in hand you whisk your own bowl of first-flush matcha, with tips from the instructor, and take it with a Japanese sweet. The matcha comes from a cellar of more than 400 kinds, seven of them on offer including one decaffeinated. The session ends with guest etiquette condensed to five essential rules. The instructor teaches in English and can also lead in Japanese."],
    duration: "About 1.5 hours",
    price: "¥27,000",
    priceUnit: "person",
    group: "From 1 guest (private sessions on request)",
    ages: "All ages (infants cannot sit on laps)",
    area: "Tokyo (Yotsuya)",
    img: "/images/partner-listings/tokyo-matcha/whisking.webp",
    alt: "Whisking a bowl of matcha by a window",
    gallery: [{"img":"/images/partner-listings/tokyo-matcha/tea-room.webp","alt":"The tatami tea room with a hanging scroll and a low table"},{"img":"/images/partner-listings/tokyo-matcha/tea-tools.webp","alt":"Tea utensils laid out: kettle, bowl, whisk, scoop and sieve"}],
    galleryNote: "Photos from the organiser.",
    partySize: {"min":1,"max":8,"default":2},
    availability: {"daily":true,"startTimes":["11:00","13:30"],"defaultTime":"11:00","cutoffDays":2,"cutoffTime":"18:00"},
    timeLabel: "Preferred start time",
    availabilityNote: "Sessions start at 11:00 or 13:30. Requests close two days before the date at 18:00 Japan time.",
    scheduleNote: "Times counted from the start; about ninety minutes in all.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English-speaking instructor (Japanese also available)",
    skipSiteFaq: true,
    map: {"lat":35.6873,"lng":139.7236,"zoom":16},
    mapNote: "The pin marks the Yotsuya station area. You meet in front of the LUUP scooter stand next to the ACN Yotsuya Building, about six minutes on foot from the station, where the guide waits with a sign.",
    cancellation: "Free cancellation until 24 hours before the start; later cancellations and no-shows are charged in full. Arriving more than 10 minutes late counts as a cancellation with no refund. If the organiser has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{"until":1,"rate":0},{"until":0,"rate":100}],
    includedShort: "Easy-to-wear kimono · First-flush matcha and a sweet · Tea utensils provided",
    highlights: [{"icon":"brush","title":"Kimono, matcha and the ceremony at once","body":"Into a kimono and into the tea room: talk, tasting, whisking and etiquette in ninety minutes."},{"icon":"spark","title":"How matcha is really graded","body":"A tasting across five countries, from a cellar of more than 400 kinds; seven on offer, one decaffeinated."},{"icon":"chat","title":"An English-speaking instructor","body":"Taught in English, with Japanese available. Guest etiquette condensed to five rules."}],
    included: ["Easy-to-wear kimono rental and help putting it on","First-flush matcha, a Japanese sweet and a welcome drink","Tea utensils for the session","About ninety minutes with an English-speaking instructor","Tax included"],
    notIncluded: ["Transport to the meeting point","Socks (sold at the workshop if you forget them)"],
    schedule: [{"time":"0:00","title":"Meet and kimono","body":"From the LUUP stand to the tea room; choose a kimono, learn to put it on, take photos.","img":"/images/partner-listings/tokyo-matcha/tea-room.webp"},{"time":"0:25","title":"Talk and tasting","body":"The history of the ceremony and how matcha is made; a tasting across five countries and how grading works.","img":"/images/partner-listings/tokyo-matcha/tea-tools.webp"},{"time":"0:50","title":"Whisking","body":"Your own bowl of first-flush matcha, taken with a Japanese sweet.","img":"/images/partner-listings/tokyo-matcha/whisking.webp"},{"time":"1:15","title":"Guest etiquette","body":"Handling the utensils, greetings and how to drink: five essentials."},{"time":"1:30","title":"End","body":"Kimono returned, session over."}],
    venue: {"known":["Meet in front of the LUUP scooter stand next to the ACN Yotsuya Building, about six minutes on foot from Yotsuya station and one stop from Shinjuku; the guide waits with a sign","Socks are required on the tatami (sold at the workshop if you forget)","Not wheelchair or stroller accessible; infants cannot sit on laps","Arriving more than 10 minutes late counts as a cancellation with no refund"],"afterBooking":["A map to the meeting point","Your confirmed start time","A phone number for the day"],"img":"/images/partner-listings/tokyo-matcha/tea-room.webp","alt":"The tatami tea room with a hanging scroll and a low table"},
    replyNote: "We reply after the organiser confirms the date; usually within 24 hours",
    notesLabel: "Children's ages, dietary needs and anything else (optional)",
    notesHint: "e.g. we would like the decaffeinated matcha; a child of six joins; we would like a private session",
    flow: [{"title":"Choose a date and send your request","body":"Pick a date, a start time (11:00 or 13:30) and how many of you there are."},{"title":"We check with the organiser","body":"Usually within 24 hours we reply with the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. A map to the meeting point comes with your confirmation."}],
    faq: [{"q":"Which language is the session in?","a":"An English-speaking instructor leads it; Japanese is also available."},{"q":"What is the kimono like?","a":"An easy-to-wear kimono you can put on quickly. You choose one from the collection, learn to wear it, and there is time for photos in the tea room."},{"q":"Can children join?","a":"There is no age limit. Infants cannot sit on laps during the session."},{"q":"I avoid caffeine.","a":"One of the seven matcha on offer is decaffeinated; tell us when you request."},{"q":"What should I bring?","a":"Only socks: they are required on the tatami, and sold at the workshop if you forget."},{"q":"What is the cancellation policy?","a":"Free until 24 hours before the start; later cancellations and no-shows are charged in full. More than 10 minutes late counts as a cancellation with no refund."},{"q":"How does booking work?","a":"Choose a date and send a request; it costs nothing. We check with the organiser and reply, usually within 24 hours, with the price and the conditions. Your booking is confirmed when you pay through the link we send."}],
    whatYoullDo: ["Choose and wear an easy-to-wear kimono","Learn the ceremony's history and matcha grading, tasting matcha from five countries","Whisk your own bowl of first-flush matcha","Learn five essentials of guest etiquette"],
    itinerary: ["0:00 — Meet and kimono","0:25 — Talk and tasting","0:50 — Whisking","1:15 — Guest etiquette","1:30 — End"],
    goodToKnow: ["About 90 minutes; 11:00 or 13:30 start.","All ages; socks required.","More than 10 minutes late counts as a cancellation.","English-speaking instructor (Japanese available)."],
    story: {"heading":"Getting to know matcha properly","body":"Ceremonial and premium, this school says, are words that mean nothing. Taste matcha from five countries and whisk a bowl chosen from a cellar of four hundred, and you will not look at matcha the same way."},
  },
  {
    // Trip in real Japan (TRJK) with the English Rakugo Association: one date, 2027-03-21. Operator, association and performer names stay off the page. Cost ¥8,000 per person (Richard, 2026-11-29) → ¥16,500 under the owner's rule. Conditions from the operator's public page the same day; KAMEHAME's 7-day cancellation applies, as on the other TRJK pages. Preview until the owner releases it; ES/FR/ZH-TW fall back to English until translated.
    slug: "tokyo-english-rakugo-edo-tokyo-museum", city: "tokyo", category: "rakugo", bookingType: "request", status: "live",
    title: "English Rakugo Performance and the Edo-Tokyo Museum, Tokyo: 21 March 2027",
    tagline: "One Sunday afternoon, 21 March 2027. Explore the Edo-Tokyo Museum in Ryogoku at your own pace, then watch rakugo comic storytelling performed in English, with traditional variety acts, in the museum's own small hall. Five hours in all; the world the stories describe is in the galleries around you. Ages 6 and over, from one guest.",
    overview: ["Rakugo is comic storytelling born in the Edo period and performed by one person alone. Seated on a cushion, the storyteller plays every character with voice, expression and small gestures; a folding fan and a hand towel stand in for chopsticks, a letter or a cup of sake. This performance is given in English and opens with an introduction to rakugo's history, its gestures and its props, so first-timers can follow from the start. Traditional variety acts from the yose theatre are part of the programme.","The venue is the small hall on the first floor of the Edo-Tokyo Museum, and before and after the performance you are free in the permanent exhibition: a full-scale bridge, the front of a kabuki theatre, models of whole neighbourhoods, a craftsman's workshop. The tenement rows and merchant houses of the stories are there to be found. Admission to the permanent exhibition is included."],
    duration: "About 5 hours (12:30 pm to 5:30 pm)",
    price: "¥16,500",
    priceUnit: "person",
    group: "1–20 guests",
    ages: "Ages 6+ (children under 6 cannot be admitted)",
    area: "Tokyo (Ryogoku, Edo-Tokyo Museum)",
    img: "/images/partner-listings/tokyo-rakugo-museum/rakugo-performer-blue.webp",
    alt: "A storyteller on the raised stage, fan in hand, performing rakugo in English",
    gallery: [{"img":"/images/partner-listings/tokyo-rakugo-museum/museum-town-model.webp","alt":"A scale model of an Edo-period town"},{"img":"/images/partner-listings/tokyo-rakugo-museum/museum-theatre.webp","alt":"The reconstructed front of an Edo kabuki theatre"},{"img":"/images/partner-listings/tokyo-rakugo-museum/museum-street-model.webp","alt":"Townspeople crossing a bridge in a model of Edo"},{"img":"/images/partner-listings/tokyo-rakugo-museum/museum-exterior.webp","alt":"The red gates at the entrance of the Edo-Tokyo Museum"},{"img":"/images/partner-listings/tokyo-rakugo-museum/rakugo-performer-kimono.webp","alt":"A performer in a white kimono using the hand towel as a prop"}],
    galleryNote: "Photos from the organiser. Performers vary from one performance to another.",
    partySize: {"min":1,"max":20,"default":2},
    availability: {"daily":false,"startTimes":["12:30"],"defaultTime":"12:30","cutoffDays":7,"cutoffTime":"18:00","dates":[{"date":"2027-03-21","times":["12:30"]}]},
    timeLabel: "Meeting time",
    availabilityNote: "One date only: Sunday 21 March 2027. Meet at 12:30 pm in the museum's first-floor lobby. Requests close seven days before at 18:00 Japan time.",
    scheduleNote: "Clock times on the day.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Performed in English",
    skipSiteFaq: true,
    map: {"lat":35.6966,"lng":139.7956,"zoom":16},
    mapNote: "The Edo-Tokyo Museum is about 3 minutes on foot from the west exit of JR Ryogoku station and 1 minute from Ryogoku on the Toei Oedo line.",
    cancellation: "Days are counted to the date, 21 March 2027, Japan time. Free cancellation until 7 days before; from 6 days before, including the day itself and no-shows, the full price is charged. Arriving after the performance has started may mean you cannot enter, with no refund. If the organiser has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{"until":7,"rate":0},{"until":0,"rate":100}],
    includedShort: "English rakugo and variety acts · Permanent exhibition admission · Tax included",
    highlights: [{"icon":"chat","title":"Rakugo you can follow","body":"An introduction to the history, the gestures and the props comes first, then the stories. First-timers laugh too."},{"icon":"spark","title":"Walk through the stories' world","body":"Free time in the permanent exhibition before and after: the bridge, the theatre front and the tenements of the tales are right there."},{"icon":"group","title":"From one guest, families too","body":"Anyone aged 6 and over. Unreserved seating and a visit at your own pace make it an easy afternoon."}],
    included: ["Admission to the English rakugo performance with traditional variety acts (unreserved seating)","Admission to the permanent exhibition of the Edo-Tokyo Museum","Tax included"],
    notIncluded: ["Admission to special exhibitions","Food, drinks, shopping and other personal expenses","Transport to the museum","A guided museum tour (not included; the visit is at your own pace)"],
    schedule: [{"time":"12:30","title":"Meet","body":"Check in at the museum's first-floor lobby.","img":"/images/partner-listings/tokyo-rakugo-museum/museum-exterior.webp"},{"time":"until 14:00","title":"The permanent exhibition, at your own pace","body":"Leave time to be back before the performance starts.","img":"/images/partner-listings/tokyo-rakugo-museum/museum-town-model.webp"},{"time":"14:00","title":"English rakugo performance","body":"In the small hall on the first floor: an introduction to rakugo, then stories in English and variety acts. About two hours.","img":"/images/partner-listings/tokyo-rakugo-museum/rakugo-performer-blue.webp"},{"time":"16:00","title":"Back into the exhibition","body":"Free time until closing.","img":"/images/partner-listings/tokyo-rakugo-museum/museum-theatre.webp"},{"time":"17:30","title":"Closing; leave when you like","body":"You are free to leave earlier at any time."}],
    venue: {"known":["The Edo-Tokyo Museum in Ryogoku: the performance in the small hall on the first floor, the meeting point in the first-floor lobby","The performance is entirely in English; performers vary from one performance to another","No museum guide is included; the visit is at your own pace","Be back in the hall for the 2:00 pm start; latecomers may not be admitted","Wear comfortable shoes. The museum closes at 5:30 pm"],"afterBooking":["Precise meeting instructions","A phone number for the day","The performance programme, once it is set"],"img":"/images/partner-listings/tokyo-rakugo-museum/museum-exterior.webp","alt":"The red gates at the entrance of the Edo-Tokyo Museum"},
    replyNote: "We reply after the organiser confirms your seats; usually within 24 hours",
    notesLabel: "Children's ages and anything else (optional)",
    notesHint: "e.g. children of eight and eleven; one guest uses a wheelchair",
    flow: [{"title":"Choose your party size and send your request","body":"The date is fixed: Sunday 21 March 2027. Tell us how many of you there are and the children's ages."},{"title":"We reserve your seats","body":"We confirm with the organiser and reply, usually within 24 hours, with the price for your party and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. Meeting details come with your confirmation."}],
    faq: [{"q":"What is rakugo?","a":"Comic storytelling from the Edo period, performed by one person. Seated on a cushion, the storyteller plays every character with voice and gesture, with only a folding fan and a hand towel as props, and each story ends on a punchline."},{"q":"Is any of it in Japanese?","a":"No. The whole performance is in English, including the introduction."},{"q":"Can children come?","a":"Yes, from age 6. Children under 6 cannot be admitted."},{"q":"Is the museum visit guided?","a":"No. Before and after the performance you explore the permanent exhibition at your own pace. Special exhibitions are not included."},{"q":"What if I arrive late?","a":"If you arrive after the 2:00 pm start you may not be able to enter the hall. Leave enough time to get back from the galleries."},{"q":"What is the cancellation policy?","a":"Free until 7 days before the date; from 6 days before, including no-shows, the full price. Days are counted in Japan time."},{"q":"How does booking work?","a":"Choose your party size and send a request; it costs nothing. We confirm the seats with the organiser and reply, usually within 24 hours, with the price and the conditions. Your booking is confirmed when you pay through the link we send."}],
    whatYoullDo: ["Explore the permanent exhibition at your own pace","Hear how rakugo works: its history, gestures and props","Watch rakugo in English and traditional variety acts","Find the world of the stories in the galleries"],
    itinerary: ["12:30 — Meet in the first-floor lobby","Until 14:00 — The permanent exhibition at your own pace","14:00–16:00 — English rakugo and variety acts in the small hall","16:00–17:30 — Back into the exhibition","17:30 — Closing; leave when you like"],
    goodToKnow: ["Sunday 21 March 2027, meet 12:30 pm; the museum closes at 5:30 pm.","1–20 guests; ages 6 and over.","Entirely in English; unreserved seating.","Permanent exhibition included; special exhibitions are extra."],
    story: {"heading":"Into Edo through laughter","body":"The people in rakugo are tenement neighbours, shopkeepers and hapless errand boys. The bridge and the streets they walked are reconstructed in the same building. Look first, listen, then look again: by the end of the afternoon Edo stands up as one town."},
  },
  {
    // Community activity centre in Yuki Onsen, Saeki-ku, Hiroshima (not named on the page; listing approved via Richard 2026-11-29). Cost ¥1,500 per person → ¥8,500 under the owner's rule; the centre runs for 4 or more, so parties of 2–3 pay for 4; an English interpreter is required (the instructor teaches in Japanese) and ¥20,000 per group is added, so the table shows whole-group totals. Photos from the centre's website; more promised. Preview until the owner releases it; ES/FR/ZH-TW fall back to English until translated.
    slug: "hiroshima-yuki-konnyaku-making", city: "hiroshima", category: "cooking", bookingType: "request", status: "live",
    title: "Konnyaku Making in Yuki, Hiroshima: Two Hours with a Local Master, Interpreter Included",
    tagline: "About two hours at an activity centre in Yuki Onsen, the hot-spring village in the hills behind Hiroshima, learning country-style konnyaku from a local master. Knead the konjac paste, shape it, boil it and take two pieces home. The instructor teaches in Japanese, so an English interpreter comes with your group.",
    overview: ["Konnyaku is the firm, jelly-like staple made from the konjac corm, found on every Japanese table. Yuki has made it for generations, and in this session a local master teaches the home method: grate and knead the corm, work in the setting agent, shape the balls by hand and boil them in a big pot. The feel of it in your hands and the smell of the fresh batch are nothing like the packaged kind.","Once boiled, the two pieces you make are packed to take home. The venue is an activity centre in Yuki Onsen, about 50 minutes by car from central Hiroshima. The instructor teaches in Japanese, so a KAMEHAME English interpreter comes with your group, included in the price. The session runs for four guests or more; two or three guests can book by paying for four."],
    duration: "About 2 hours",
    price: "¥54,000",
    priceUnit: "group",
    group: "2–10 guests (charged from 4; interpreter included)",
    ages: "All ages; children with an adult",
    area: "Hiroshima (Yuki Onsen, Saeki-ku)",
    img: "/images/partner-listings/hiroshima-konnyaku/konnyaku-hands.webp",
    alt: "Guests shaping konnyaku by hand around a bowl",
    gallery: [{"img":"/images/partner-listings/hiroshima-konnyaku/konnyaku-balls.webp","alt":"Freshly boiled konnyaku balls lifted from the pot in a strainer"}],
    galleryNote: "Photos from the centre; more to come.",
    partySize: {"min":2,"max":10,"default":4},
    pricing: {"tiers":[{"party":2,"total":54000},{"party":3,"total":54000},{"party":4,"total":54000},{"party":5,"total":62500},{"party":6,"total":71000},{"party":7,"total":79500},{"party":8,"total":88000},{"party":9,"total":96500},{"party":10,"total":105000}]},
    availability: {"daily":false,"startTimes":["09:00","10:00","13:00","14:00","15:00"],"defaultTime":"10:00","cutoffDays":3,"cutoffTime":"18:00","closedWeekdays":[1],"weeklyClosureMoves": YUKI_WEEKLY_CLOSURE_MOVES,"closed":[{"from":"12-29","to":"01-03"},{"from":"08-06","to":"08-06"}]},
    timeLabel: "Preferred start time",
    availabilityNote: "Closed on Mondays (when Monday is a Japanese public holiday, the next weekday that is not a holiday instead), 29 December–3 January and 6 August. The 2026–2027 closure runs from 28 December through 4 January. On other days, sessions run for two hours between 9:00 and 17:00 (last start 15:00). The instructor’s schedule is checked before confirmation. Requests close three days before at 18:00 Japan time.",
    scheduleNote: "Times counted from the start; about two hours in all.",
    taxIncluded: true,
    langTag: "English interpreter included",
    skipSiteFaq: true,
    map: {"lat":34.4737,"lng":132.2408,"zoom":14},
    mapNote: "The pin marks the venue area in Yuki Onsen: about 50 minutes by car from central Hiroshima, 30 minutes from the Itsukaichi interchange, or about 70 minutes by bus from the south exit of JR Itsukaichi station. The exact address comes with your confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 18:00 two days before; after that and until the day before, 50%; on the day, including no-shows, the full price. If the venue or the instructor has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{"until":2,"rate":0},{"until":1,"rate":50},{"until":0,"rate":100}],
    cancellationCutoffTime: "18:00",
    includedShort: "English interpreter for your group · All ingredients · Two konnyaku to take home",
    highlights: [{"icon":"chat","title":"A local master, with an interpreter","body":"A konnyaku master from the village teaches the home method; an English interpreter is with you, so ask anything."},{"icon":"spark","title":"Shape konnyaku by hand","body":"Learn the traditional technique of shaping and boiling the konnyaku."},{"icon":"spark","title":"Two to take home","body":"The pieces you shaped go with you, for your inn or your kitchen."}],
    included: ["About two hours of konnyaku making with a local master","An English interpreter with your group","All ingredients and tools","Two round konnyaku to take home","Tax included"],
    notIncluded: ["Transport to the venue","Food and drinks"],
    schedule: [{"time":"0:00","title":"To begin","body":"The konjac corm and Yuki's konnyaku; wash hands, aprons on."},{"time":"0:15","title":"Knead","body":"Work the grated corm and mix in the setting agent."},{"time":"0:45","title":"Shape","body":"Roll the paste into balls by hand.","img":"/images/partner-listings/hiroshima-konnyaku/konnyaku-hands.webp"},{"time":"1:00","title":"Boil","body":"Into the big pot, then out onto the strainer.","img":"/images/partner-listings/hiroshima-konnyaku/konnyaku-balls.webp"},{"time":"1:40","title":"Pack to take home","body":"Cool and pack the two konnyaku."},{"time":"2:00","title":"End","body":"Two pieces go home with you."}],
    venue: {"known":["An activity centre in Yuki Onsen, Saeki-ku, Hiroshima; the address and directions come with your confirmation","The instructor teaches in Japanese; a KAMEHAME English interpreter comes with your group (included)","Bring a bandana and an apron, and wear clothes that can take a splash","One step uses boiling water; children stay with an adult","The session runs for four guests or more; two or three guests can book by paying for four"],"afterBooking":["The venue's address and directions","Your confirmed start time","A phone number for the day"],"img":"/images/partner-listings/hiroshima-konnyaku/konnyaku-hands.webp","alt":"Guests shaping konnyaku by hand around a bowl"},
    replyNote: "We reply after checking the instructor's schedule; usually within 24 hours",
    notesLabel: "Children's ages, how you will travel (car or bus) and anything else (optional)",
    notesHint: "e.g. two children (5 and 9); we come by rental car; we would like to ask about a transfer from Hiroshima station",
    flow: [{"title":"Choose a date and a party size and send your request","body":"Pick a date at least three days ahead, a preferred start between 9:00 and 15:00, how many of you there are and the children's ages."},{"title":"We confirm the session","body":"We check the instructor's schedule and reply, usually within 24 hours, with the price for your party, interpreter included, and the conditions. Some dates cannot be taken."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The venue's address and directions come with your confirmation."}],
    faq: [{"q":"How is the price worked out?","a":"A per-person rate plus the fee for the English interpreter who comes with your group (¥20,000 per group). The centre runs the session for four guests or more, so parties of two or three pay for four. The totals in the table are what you pay."},{"q":"Is English spoken?","a":"The instructor teaches in Japanese. That is why a KAMEHAME English interpreter comes with every group; the interpreter is included in the price."},{"q":"Where is it held?","a":"At an activity centre in the Yuki Onsen area of Saeki-ku, Hiroshima: about 50 minutes by car from central Hiroshima, or about 70 minutes by bus from JR Itsukaichi station. The exact address and directions come with your confirmation."},{"q":"What should I bring?","a":"A bandana or head scarf and an apron. Water and powder can splash, so wear clothes that can take it."},{"q":"Can children take part?","a":"Yes, with an adult. One step involves boiling water, so small children need an adult beside them. Tell us their ages when you request."},{"q":"What is the cancellation policy?","a":"Free until 18:00 two days before; after that and until the day before, 50%; on the day, including no-shows, the full price. Days are counted in Japan time."},{"q":"How does booking work?","a":"Choose a date and a party size and send a request; it costs nothing. We check the instructor's schedule and reply, usually within 24 hours, with the price and the conditions. Your booking is confirmed when you pay through the link we send."}],
    whatYoullDo: ["Knead konnyaku from the konjac corm","Shape it by hand and boil it","Pack your konnyaku","Take two pieces home"],
    itinerary: ["0:00 — To begin","0:15 — Knead","0:45 — Shape","1:00 — Boil","1:40 — Pack to take home","2:00 — End"],
    goodToKnow: ["About 2 hours, between 9:00 and 17:00; last start 15:00.","2–10 guests; charged from four.","An English interpreter comes with your group (included).","Bring a bandana and an apron."],
    story: {"heading":"The village behind the city","body":"Less than an hour from the Peace Memorial, the hills hold a hot spring, a river and konjac fields: the Hiroshima people live in, not the one on the postcards. The two pieces you shape after the master's hands are your proof you were there."},
  },
  {
    // Same centre. Cost ¥2,000 per person → ¥9,000 under the owner's rule, charged from 4 guests, plus the ¥20,000 interpreter per group. Preview until the owner releases it; ES/FR/ZH-TW fall back to English until translated.
    slug: "hiroshima-yuki-salamander-konnyaku-making", city: "hiroshima", category: "cooking", bookingType: "request", status: "live",
    title: "Giant-Salamander Konnyaku Making in Yuki, Hiroshima: Two Hours, Interpreter Included",
    tagline: "About two hours with a local master at an activity centre in Yuki Onsen. You make a round konnyaku and a second one shaped like the giant salamander that lives in Yuki's rivers, a protected species and the village mascot; the idea came from local high-school students. Take one of each home. An English interpreter comes with your group.",
    overview: ["Yuki's rivers are home to the Japanese giant salamander, one of the largest amphibians in the world. In this session you learn the village's konnyaku from a local master and shape its mascot with your own hands: knead the konjac paste, make one round konnyaku, then use the mould for a wobbly salamander, a local speciality dreamt up by high-school students.","Once boiled, you take one round konnyaku and one salamander home. The venue is an activity centre in Yuki Onsen, about 50 minutes by car from central Hiroshima. The instructor teaches in Japanese, so a KAMEHAME English interpreter comes with your group, included in the price. The session runs for four guests or more; two or three can book by paying for four. Children love this one."],
    duration: "About 2 hours",
    price: "¥56,000",
    priceUnit: "group",
    group: "2–10 guests (charged from 4; interpreter included)",
    ages: "All ages; children with an adult",
    area: "Hiroshima (Yuki Onsen, Saeki-ku)",
    img: "/images/partner-listings/hiroshima-konnyaku/salamander-packs.webp",
    alt: "Giant-salamander konnyaku in its packaging",
    gallery: [{"img":"/images/partner-listings/hiroshima-konnyaku/konnyaku-balls.webp","alt":"Freshly boiled konnyaku balls lifted from the pot in a strainer"},{"img":"/images/partner-listings/hiroshima-konnyaku/konnyaku-hands.webp","alt":"Guests shaping konnyaku by hand around a bowl"},{"img":"/images/partner-listings/hiroshima-konnyaku/salamander-konnyaku.webp","alt":"A konnyaku shaped like a giant salamander"}],
    galleryNote: "Photos from the centre; more to come.",
    partySize: {"min":2,"max":10,"default":4},
    pricing: {"tiers":[{"party":2,"total":56000},{"party":3,"total":56000},{"party":4,"total":56000},{"party":5,"total":65000},{"party":6,"total":74000},{"party":7,"total":83000},{"party":8,"total":92000},{"party":9,"total":101000},{"party":10,"total":110000}]},
    availability: {"daily":false,"startTimes":["09:00","10:00","13:00","14:00","15:00"],"defaultTime":"10:00","cutoffDays":3,"cutoffTime":"18:00","closedWeekdays":[1],"weeklyClosureMoves": YUKI_WEEKLY_CLOSURE_MOVES,"closed":[{"from":"12-29","to":"01-03"},{"from":"08-06","to":"08-06"}]},
    timeLabel: "Preferred start time",
    availabilityNote: "Closed on Mondays (when Monday is a Japanese public holiday, the next weekday that is not a holiday instead), 29 December–3 January and 6 August. The 2026–2027 closure runs from 28 December through 4 January. On other days, sessions run for two hours between 9:00 and 17:00 (last start 15:00). The instructor’s schedule is checked before confirmation. Requests close three days before at 18:00 Japan time.",
    scheduleNote: "Times counted from the start; about two hours in all.",
    taxIncluded: true,
    langTag: "English interpreter included",
    skipSiteFaq: true,
    map: {"lat":34.4737,"lng":132.2408,"zoom":14},
    mapNote: "The pin marks the venue area in Yuki Onsen: about 50 minutes by car from central Hiroshima, 30 minutes from the Itsukaichi interchange, or about 70 minutes by bus from the south exit of JR Itsukaichi station. The exact address comes with your confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 18:00 two days before; after that and until the day before, 50%; on the day, including no-shows, the full price. If the venue or the instructor has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{"until":2,"rate":0},{"until":1,"rate":50},{"until":0,"rate":100}],
    cancellationCutoffTime: "18:00",
    includedShort: "English interpreter for your group · All ingredients · One round konnyaku and one salamander to take home",
    highlights: [{"icon":"spark","title":"The village mascot, by your hand","body":"A konnyaku shaped like the giant salamander of Yuki's rivers: a speciality born from a high-school idea and found nowhere else."},{"icon":"chat","title":"A local master, with an interpreter","body":"The master teaches in Japanese; an English interpreter is with your group throughout."},{"icon":"group","title":"Good with children","body":"The mould makes it easy for small hands. The boiling step is done beside an adult."}],
    included: ["About two hours of konnyaku making with a local master","An English interpreter with your group","All ingredients and tools","One round konnyaku and one salamander konnyaku to take home","Tax included"],
    notIncluded: ["Transport to the venue","Food and drinks"],
    schedule: [{"time":"0:00","title":"To begin","body":"Konnyaku, and the giant salamanders of Yuki."},{"time":"0:15","title":"Knead","body":"Work the grated corm and mix in the setting agent."},{"time":"0:45","title":"Shape and mould","body":"One round konnyaku, and one salamander from the mould.","img":"/images/partner-listings/hiroshima-konnyaku/salamander-konnyaku.webp"},{"time":"1:05","title":"Boil","body":"Into the big pot, then out onto the strainer.","img":"/images/partner-listings/hiroshima-konnyaku/konnyaku-balls.webp"},{"time":"1:45","title":"Pack up","body":"Your konnyaku is cooled and packed to take home."},{"time":"2:00","title":"End","body":"One of each goes home with you."}],
    venue: {"known":["An activity centre in Yuki Onsen, Saeki-ku, Hiroshima; the address and directions come with your confirmation","The instructor teaches in Japanese; a KAMEHAME English interpreter comes with your group (included)","Bring a bandana and an apron, and wear clothes that can take a splash","One step uses boiling water; children stay with an adult","The session runs for four guests or more; two or three guests can book by paying for four"],"afterBooking":["The venue's address and directions","Your confirmed start time","A phone number for the day"],"img":"/images/partner-listings/hiroshima-konnyaku/konnyaku-hands.webp","alt":"Guests shaping konnyaku by hand around a bowl"},
    replyNote: "We reply after checking the instructor's schedule; usually within 24 hours",
    notesLabel: "Children's ages, how you will travel (car or bus) and anything else (optional)",
    notesHint: "e.g. two children (5 and 9); we come by rental car; we would like to ask about a transfer from Hiroshima station",
    flow: [{"title":"Choose a date and a party size and send your request","body":"Pick a date at least three days ahead, a preferred start between 9:00 and 15:00, how many of you there are and the children's ages."},{"title":"We confirm the session","body":"We check the instructor's schedule and reply, usually within 24 hours, with the price for your party, interpreter included, and the conditions. Some dates cannot be taken."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The venue's address and directions come with your confirmation."}],
    faq: [{"q":"Is the salamander real?","a":"No, it is konnyaku, shaped in a mould after the giant salamanders that live in Yuki's rivers. The real ones are a protected species and are not handled."},{"q":"How is this different from the plain konnyaku session?","a":"Here you make one round konnyaku and one salamander. The basic session, where you make two round pieces, is on [its own page](~/hiroshima/hiroshima-yuki-konnyaku-making/)."},{"q":"How is the price worked out?","a":"A per-person rate plus the fee for the English interpreter who comes with your group (¥20,000 per group). The centre runs the session for four guests or more, so parties of two or three pay for four. The totals in the table are what you pay."},{"q":"Is English spoken?","a":"The instructor teaches in Japanese. That is why a KAMEHAME English interpreter comes with every group; the interpreter is included in the price."},{"q":"Where is it held?","a":"At an activity centre in the Yuki Onsen area of Saeki-ku, Hiroshima: about 50 minutes by car from central Hiroshima, or about 70 minutes by bus from JR Itsukaichi station. The exact address and directions come with your confirmation."},{"q":"What should I bring?","a":"A bandana or head scarf and an apron. Water and powder can splash, so wear clothes that can take it."},{"q":"Can children take part?","a":"Yes, with an adult. One step involves boiling water, so small children need an adult beside them. Tell us their ages when you request."},{"q":"What is the cancellation policy?","a":"Free until 18:00 two days before; after that and until the day before, 50%; on the day, including no-shows, the full price. Days are counted in Japan time."},{"q":"How does booking work?","a":"Choose a date and a party size and send a request; it costs nothing. We check the instructor's schedule and reply, usually within 24 hours, with the price and the conditions. Your booking is confirmed when you pay through the link we send."}],
    whatYoullDo: ["Knead konnyaku from the konjac corm","Shape a round konnyaku and a giant salamander","Boil it in the big pot","Take one of each home"],
    itinerary: ["0:00 — To begin","0:15 — Knead","0:45 — Shape and mould","1:05 — Boil","1:45 — Pack up","2:00 — End"],
    goodToKnow: ["About 2 hours, between 9:00 and 17:00; last start 15:00.","2–10 guests; charged from four.","An English interpreter comes with your group (included).","Bring a bandana and an apron. Popular with children."],
    story: {"heading":"The river's elder, in konnyaku","body":"The giant salamanders seen at night in Yuki's rivers can grow past a metre. You cannot touch them, so local high-school students made them in konnyaku instead. Shape one yourself and you understand a little of the village's humour and affection."},
  },
  {
    // Kintsugi studio in Ebisu/Asakusa (not named on the page; brief from Richard 2026-11-28, studio's final corrections 2026-11-30: bookings until an hour before, cancellation until 24 hours before per Bókun, studio-specific weekdays and times, closed 12/28–1/3, Tokyo photos only). No wholesale: direct price ¥22,000 → ¥34,000 under the owner's rule. Preview until the owner releases it; ES/FR/ZH-TW fall back to English until translated.
    slug: "tokyo-traditional-kintsugi-workshop", city: "tokyo", category: "kintsugi", bookingType: "request", status: "preview",
    title: "Traditional Kintsugi Workshop in Tokyo: Real Lacquer and Gold, 90 Minutes",
    tagline: "About ninety minutes with a kintsugi artisan in Ebisu or Asakusa, using real urushi lacquer and 23-karat gold powder. In the first half you try one of the repair's middle steps; in the second you finish a piece with gold and take it home. Ages 12 and over (younger children by arrangement with a guardian).",
    overview: ["Kintsugi is the Muromachi-era craft of mending broken ceramics with lacquer and dressing the seams in gold. Because lacquer takes days to cure, no single piece can be repaired from start to finish in one sitting. So this workshop gives you one of the repair's middle steps in the first half (joining, filling a chip, rust lacquer or black lacquer, decided on the day by the state of the pieces) and the final gold finishing in the second.","The piece you finish was brought to the last step by the studio's own artisans. Most are donated ceramics or chipped Imari ware around a hundred years old, so the workshop is also a way of giving discarded things a second life. You mix red lacquer, brush it on, sprinkle the gold powder, and take the finished piece home, with the history and thinking behind kintsugi told along the way."],
    duration: "About 90 minutes",
    price: "¥34,000",
    priceUnit: "person",
    group: "From 1 guest (session capacity depends on the studio)",
    ages: "Ages 12+ (younger children by arrangement, with a guardian; raw lacquer can irritate skin)",
    area: "Tokyo (Ebisu or Asakusa)",
    img: "/images/partner-listings/tokyo-kintsugi/gold-brush.webp",
    alt: "A gloved hand brushing lacquer along the rim of a bowl",
    gallery: [{"img":"/images/partner-listings/tokyo-kintsugi/finished-cup.webp","alt":"A teacup repaired with a line of gold"},{"img":"/images/partner-listings/tokyo-kintsugi/ebisu-studio.webp","alt":"The glass-fronted Ebisu studio"},{"img":"/images/partner-listings/tokyo-kintsugi/asakusa-studio.webp","alt":"The Asakusa studio from the street"}],
    galleryNote: "Photos from the studio.",
    partySize: {"min":1,"max":8,"default":2},
    availability: {"daily":false,"startTimes":["10:00","14:00","16:00"],"defaultTime":"16:00","cutoffDays":0,"cutoffTime":"18:00","cutoffHours":1,"closedWeekdays":[3],"closed":[{"from":"12-29","to":"01-03"}]},
    timeLabel: "Session",
    availabilityNote: "Ebisu studio: Mondays at 14:00, Fridays, Saturdays and Sundays at 16:00. Asakusa studio: Tuesdays at 14:00, Thursdays and Saturdays at 10:00, Fridays, Saturdays and Sundays at 16:00. Closed on Wednesdays and from 29 December to 3 January. Tell us which studio and session you want. Requests are taken until an hour before the session.",
    scheduleNote: "Times counted from the start; about ninety minutes in all.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In English or Japanese",
    skipSiteFaq: true,
    map: {"lat":35.6467,"lng":139.7101,"zoom":15},
    mapNote: "The pin marks Ebisu station. The Ebisu studio is about 8 minutes on foot from Hiroo station and 12 from Ebisu; the Asakusa studio is 3 minutes from Tawaramachi station. The exact address comes with your confirmation.",
    cancellation: "Free cancellation until 24 hours before your start time, Japan time. Later than that, including the day itself and no-shows, the full price is charged. Arriving late does not extend the session. If you have not arrived 15 minutes after the scheduled start, you will be treated as a no-show and will not receive a refund. If the studio has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{"until":1,"rate":0},{"until":0,"rate":100}],
    includedShort: "Real lacquer and 23-karat gold · The piece you finish is yours · Taught by a kintsugi artisan",
    highlights: [{"icon":"brush","title":"Real lacquer, real gold","body":"No synthetics: urushi lacquer and 23-karat gold powder, the same materials used since the Muromachi era."},{"icon":"spark","title":"Take the piece home","body":"The ceramic you finish with gold is yours to keep; most are chipped Imari ware about a hundred years old."},{"icon":"chat","title":"Taught by an artisan","body":"Not just the handwork: the history and thinking behind kintsugi, from a working kintsugi artisan, in English."}],
    included: ["A workshop of about ninety minutes with a kintsugi artisan","Urushi lacquer, 23-karat gold powder and all tools","The piece you finish in the second half, to take home","Tax included"],
    notIncluded: ["Transport to the studio","The piece used for the first-half step (it stays at the studio to cure)"],
    schedule: [{"time":"0:00","title":"What kintsugi is","body":"The history and the steps; a look at the lacquer and the gold."},{"time":"0:15","title":"One middle step","body":"Joining, filling a chip, rust lacquer or black lacquer, decided by the state of the pieces that day."},{"time":"0:50","title":"Choose your piece","body":"Pick one of the ceramics brought to the last step by the artisans.","img":"/images/partner-listings/tokyo-kintsugi/finished-cup.webp"},{"time":"1:00","title":"Gold finishing","body":"Mix the red lacquer, brush it on, sprinkle the gold.","img":"/images/partner-listings/tokyo-kintsugi/gold-brush.webp"},{"time":"1:30","title":"End","body":"Your finished piece goes home with you."}],
    venue: {"known":["The Ebisu studio in Shibuya (about 8 minutes on foot from Hiroo station) or the Asakusa studio in Taito (3 minutes from Tawaramachi station); the address comes with your confirmation","Sessions depend on the studio and the day (Ebisu: Mondays 14:00, Fridays to Sundays 16:00. Asakusa: Tuesdays 14:00, Thursdays and Saturdays 10:00, Fridays to Sundays 16:00)","Raw lacquer can irritate skin; gloves are provided. Wear clothes that can take a mark","Ages 12 and over; younger children by arrangement when a guardian attends","Arriving late does not extend the session"],"afterBooking":["The studio's address and directions","Your confirmed start time","A phone number for the day"],"img":"/images/partner-listings/tokyo-kintsugi/ebisu-studio.webp","alt":"The glass-fronted Ebisu studio"},
    replyNote: "We reply after the studio confirms your seats; usually within 24 hours",
    notesLabel: "Preferred studio (Ebisu or Asakusa), children's ages and anything else (optional)",
    notesHint: "e.g. we prefer the Asakusa studio; a child of ten joins with a parent",
    flow: [{"title":"Choose a date, a studio and send your request","body":"Pick a date, Ebisu or Asakusa, a session time and how many of you there are, with children's ages. Requests are taken until an hour before the session."},{"title":"We book your seats","body":"We confirm the session with the studio and reply, usually within 24 hours, with the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The studio's address and directions come with your confirmation."}],
    faq: [{"q":"Can I repair my own broken piece?","a":"Not in this workshop: the studio supplies the ceramics, because lacquer takes days to cure and your own piece could not be finished in one visit. Repairing your own piece means the studio's course or its repair service; ask us if that interests you."},{"q":"Can I choose the first-half step?","a":"No. It depends on the state of the pieces that day: joining, filling a chip, rust lacquer or black lacquer."},{"q":"Can children join?","a":"The workshop is for ages 12 and over; younger children can be considered when a guardian attends. Because raw lacquer can irritate skin, we recommend the 60-minute kintsugi-style accessory workshop, which uses no lacquer, for small children."},{"q":"Will the lacquer irritate my skin?","a":"Real urushi can, if it touches skin. Gloves are provided and the artisan shows you how to handle it. Tell us beforehand if you know you are sensitive to lacquer."},{"q":"Where is it held?","a":"At the studio's Ebisu shop in Shibuya (about 8 minutes on foot from Hiroo station, 12 from Ebisu station) or its Asakusa shop in Taito (3 minutes from Tawaramachi station, 5 from Asakusa). Tell us which you prefer; the exact address comes with your confirmation."},{"q":"Which language is the workshop in?","a":"The kintsugi artisans teach in English for overseas guests, and in both languages when Japanese and English speakers share a session. Not every artisan is fluent, but the steps are shown as much as told."},{"q":"What is the cancellation policy?","a":"Free until 24 hours before your start time; later than that, including no-shows, the full price. Counted in Japan time."},{"q":"How does booking work?","a":"Choose a date and a studio and send a request; it costs nothing. We confirm the seats with the studio and reply, usually within 24 hours, with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Hear the history and the steps from a kintsugi artisan","Try one of the repair's middle steps yourself","Mix red lacquer, brush it on and sprinkle gold","Take the piece you finished home"],
    itinerary: ["0:00 — What kintsugi is","0:15 — One middle step","0:50 — Choose your piece","1:00 — Gold finishing","1:30 — End"],
    goodToKnow: ["About 90 minutes, in Ebisu or Asakusa; sessions depend on the studio and the day, closed Wednesdays.","Ages 12+; younger children by arrangement with a guardian.","Real lacquer is used; gloves provided, wear clothes that can take a mark.","In English or Japanese."],
    story: {"heading":"Adding value to what broke","body":"Kintsugi does not hide the break. It dresses the seam in gold and makes the damage part of the piece's story. A chipped Imari bowl a hundred years old, finished by your hand and carried home: that is the ninety minutes."},
  },
  {
    // Same kintsugi studio. Direct price ¥6,600 → ¥14,500 under the owner's rule. Studio's corrections 2026-11-30: what you make is a chopstick rest, earrings or a strap only; no traditional-kintsugi photos; same cutoff, cancellation and schedule as the traditional page. Preview until the owner releases it.
    slug: "tokyo-kintsugi-style-accessory-workshop", city: "tokyo", category: "kintsugi", bookingType: "request", status: "preview",
    title: "Kintsugi-Style Accessory Workshop in Tokyo: 60 Minutes, from Age 6",
    tagline: "An introduction to kintsugi without lacquer. In Ebisu or Asakusa, join ceramic shards with a synthetic resin, add the gold line, and make a chopstick rest, a pair of earrings or a phone strap. About sixty minutes, from age six; no risk of a lacquer rash, so families join together.",
    overview: ["Real kintsugi uses urushi lacquer and takes days to cure. This sixty-minute session is the studio's introduction to the idea, one step before the real thing: a synthetic adhesive and a lacquer-like resin, used to make things that never touch the mouth, so accessories and chopstick rests. With no lacquer there is no risk of a rash, which is why families with small children choose it.","You pick ceramic shards, join them and draw the gold line. The thinking is the same as kintsugi proper: do not hide what broke, make something of it. The chopstick rest, earrings or strap you make go home with you the same day. If it leaves you wanting the real lacquer, the ninety-minute traditional workshop is the next step."],
    duration: "About 60 minutes",
    price: "¥14,500",
    priceUnit: "person",
    group: "From 1 guest (session capacity depends on the studio)",
    ages: "Ages 6+ (small children with a guardian)",
    area: "Tokyo (Ebisu or Asakusa)",
    img: "/images/partner-listings/tokyo-kintsugi/style-pieces.webp",
    alt: "Kintsugi-style accessories made from ceramic shards",
    gallery: [{"img":"/images/partner-listings/tokyo-kintsugi/style-brush.webp","alt":"Painting gold onto a small ceramic accessory"},{"img":"/images/partner-listings/tokyo-kintsugi/ebisu-studio.webp","alt":"The glass-fronted Ebisu studio"},{"img":"/images/partner-listings/tokyo-kintsugi/asakusa-studio.webp","alt":"The Asakusa studio from the street"}],
    galleryNote: "Photos from the studio.",
    partySize: {"min":1,"max":8,"default":2},
    availability: {"daily":false,"startTimes":["10:00","14:00","16:00"],"defaultTime":"16:00","cutoffDays":0,"cutoffTime":"18:00","cutoffHours":1,"closedWeekdays":[3],"closed":[{"from":"12-29","to":"01-03"}]},
    timeLabel: "Session",
    availabilityNote: "Ebisu studio: Mondays at 14:00, Fridays, Saturdays and Sundays at 16:00. Asakusa studio: Tuesdays at 14:00, Thursdays and Saturdays at 10:00, Fridays, Saturdays and Sundays at 16:00. Closed on Wednesdays and from 29 December to 3 January. Tell us which studio and session you want. Requests are taken until an hour before the session.",
    scheduleNote: "Times counted from the start; about sixty minutes in all.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In English or Japanese",
    skipSiteFaq: true,
    map: {"lat":35.6467,"lng":139.7101,"zoom":15},
    mapNote: "The pin marks Ebisu station. The Ebisu studio is about 8 minutes on foot from Hiroo station and 12 from Ebisu; the Asakusa studio is 3 minutes from Tawaramachi station. The exact address comes with your confirmation.",
    cancellation: "Free cancellation until 24 hours before your start time, Japan time. Later than that, including the day itself and no-shows, the full price is charged. Arriving late does not extend the session. If you have not arrived 15 minutes after the scheduled start, you will be treated as a no-show and will not receive a refund. If the studio has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{"until":1,"rate":0},{"until":0,"rate":100}],
    includedShort: "Lacquer-free introduction · Take your accessory home · From age 6",
    highlights: [{"icon":"group","title":"For families, from age 6","body":"No lacquer, so no risk of a rash. Small children take part with a guardian."},{"icon":"spark","title":"Take it home the same day","body":"A chopstick rest, earrings or a strap of joined shards and a gold line. You can take it home the same day. Allow 24 hours for the resin to cure fully. Until then, do not touch the gold areas or use the piece."},{"icon":"brush","title":"The idea of kintsugi in an hour","body":"Do not hide the break; make something of it. One easy step before the real thing."}],
    included: ["A workshop of about sixty minutes","Ceramic shards, adhesive, gold finish and all tools","The accessory you make, to take home","Tax included"],
    notIncluded: ["Transport to the studio"],
    schedule: [{"time":"0:00","title":"What kintsugi is","body":"How this differs from real kintsugi, and the idea of making something of what broke."},{"time":"0:10","title":"Choose your shards","body":"Combine pieces by colour and shape.","img":"/images/partner-listings/tokyo-kintsugi/style-pieces.webp"},{"time":"0:20","title":"Join and gild","body":"Join them with the resin and draw the gold line along the seam.","img":"/images/partner-listings/tokyo-kintsugi/style-brush.webp"},{"time":"0:50","title":"Fittings","body":"Turn it into a chopstick rest, a pair of earrings or a phone strap."},{"time":"1:00","title":"End","body":"Your piece goes home with you."}],
    venue: {"known":["The Ebisu studio in Shibuya (about 8 minutes on foot from Hiroo station) or the Asakusa studio in Taito (3 minutes from Tawaramachi station); the address comes with your confirmation","No lacquer: a synthetic adhesive and resin, so what you make is an accessory or chopstick rest, never tableware","Ages 6 and over; small children with a guardian","Arriving late does not extend the session"],"afterBooking":["The studio's address and directions","Your confirmed start time","A phone number for the day"],"img":"/images/partner-listings/tokyo-kintsugi/ebisu-studio.webp","alt":"The glass-fronted Ebisu studio"},
    replyNote: "We reply after the studio confirms your seats; usually within 24 hours",
    notesLabel: "Preferred studio (Ebisu or Asakusa), children's ages and anything else (optional)",
    notesHint: "e.g. we prefer Ebisu; children of seven and nine join; the adults would like the traditional workshop instead",
    flow: [{"title":"Choose a date, a studio and send your request","body":"Pick a date, Ebisu or Asakusa, a session time and how many of you there are, with children's ages. Requests are taken until an hour before the session."},{"title":"We book your seats","body":"We confirm the session with the studio and reply, usually within 24 hours, with the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The studio's address and directions come with your confirmation."}],
    faq: [{"q":"How is this different from real kintsugi?","a":"Real kintsugi uses urushi lacquer and 23-karat gold and takes days to cure. This introduction uses a synthetic adhesive, a lacquer-like resin and a gold finish, and is done the same day. It is not food-safe, which is why you make accessories and chopstick rests rather than tableware."},{"q":"Can children take part on their own?","a":"Small children need a guardian with them. The workshop is for ages 6 and over."},{"q":"Where is it held?","a":"At the studio's Ebisu shop in Shibuya (about 8 minutes on foot from Hiroo station, 12 from Ebisu station) or its Asakusa shop in Taito (3 minutes from Tawaramachi station, 5 from Asakusa). Tell us which you prefer; the exact address comes with your confirmation."},{"q":"Which language is the workshop in?","a":"The kintsugi artisans teach in English for overseas guests, and in both languages when Japanese and English speakers share a session. Not every artisan is fluent, but the steps are shown as much as told."},{"q":"What is the cancellation policy?","a":"Free until 24 hours before your start time; later than that, including no-shows, the full price. Counted in Japan time."},{"q":"How does booking work?","a":"Choose a date and a studio and send a request; it costs nothing. We confirm the seats with the studio and reply, usually within 24 hours, with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Choose and combine ceramic shards","Join them with resin and draw the gold line","Make a chopstick rest, earrings or a phone strap","Take it home the same day"],
    itinerary: ["0:00 — What kintsugi is","0:10 — Choose your shards","0:20 — Join and gild","0:50 — Fittings","1:00 — End"],
    goodToKnow: ["About 60 minutes, in Ebisu or Asakusa; closed Wednesdays.","Ages 6+; small children with a guardian.","No lacquer, so no risk of a rash.","In English or Japanese."],
    story: {"heading":"A doorway into kintsugi","body":"The studio built this hour for people who hesitate at real lacquer. The feeling of a broken shard turning into something small and precious is the same."},
  },
  {
    // Kyoto studio of the Ebisu/Asakusa kintsugi school (opened 2026-11-01; not named on the page; brief from Richard 2026-11-30). No wholesale: direct price ¥22,000 → ¥34,000 under the owner's rule. Bookings until an hour before and cancellation until 24 hours before (Bókun). Preview until the studio confirms the content; ES/FR/ZH-TW fall back to English.
    slug: "kyoto-traditional-kintsugi-workshop", city: "kyoto", category: "kintsugi", bookingType: "request", status: "preview",
    title: "Traditional Kintsugi Workshop in Kyoto: Real Lacquer and Gold in a Higashiyama Townhouse, 90 Minutes",
    tagline: "About ninety minutes with a kintsugi artisan in a converted wooden townhouse more than seventy years old, ten minutes on foot from Kiyomizu-Gojo station. Real urushi lacquer and 23-karat gold powder: in the first half you try one of the repair's middle steps, in the second you finish a piece with gold and take it home. Ages 12 and over (younger children by arrangement with a guardian).",
    overview: ["Kintsugi is the Muromachi-era craft of mending broken ceramics with lacquer and dressing the seams in gold. Because lacquer takes days to cure, no single piece can be repaired from start to finish in one sitting. So this workshop gives you one of the repair's middle steps in the first half (joining, filling a chip, rust lacquer or black lacquer, decided on the day by the state of the pieces) and the final gold finishing in the second. The piece you finish was brought to the last step by the studio's own artisans; most are donated ceramics or chipped Imari ware around a hundred years old.","The Kyoto studio opened in November 2026, the school's third. It is a wooden house more than seventy years old in a Higashiyama lane, converted with its beams and lattices kept and ceramic shards set into the entrance floor. You work at tables that look onto a small inner garden, with the history and thinking behind kintsugi told along the way. Mix the red lacquer, brush it on, sprinkle the 23-karat gold, and carry the finished piece home the same day in a drying box."],
    duration: "About 90 minutes",
    price: "¥34,000",
    priceUnit: "person",
    group: "1–10 guests",
    ages: "Ages 12+ (younger children by arrangement, with a guardian; raw lacquer can irritate skin)",
    area: "Kyoto (Higashiyama, about 10 minutes on foot from Kiyomizu-Gojo station)",
    img: "/images/partner-listings/kyoto-kintsugi/hands.webp",
    alt: "Holding the pieces of a broken blue-and-white bowl",
    gallery: [{"img":"/images/partner-listings/kyoto-kintsugi/workshop-room.webp","alt":"The Kyoto townhouse workshop, an artisan and guests around the tables"},{"img":"/images/partner-listings/kyoto-kintsugi/exterior.webp","alt":"The Kyoto studio, a wooden townhouse more than seventy years old"},{"img":"/images/partner-listings/tokyo-kintsugi/finished-cup.webp","alt":"A teacup repaired with a line of gold"},{"img":"/images/partner-listings/tokyo-kintsugi/gold-brush.webp","alt":"A gloved hand brushing lacquer along the rim of a bowl"}],
    galleryNote: "Photos from the studio.",
    partySize: {"min":1,"max":10,"default":2},
    availability: {"daily":true,"startTimes":["10:00","14:00","16:00"],"defaultTime":"10:00","cutoffDays":0,"cutoffTime":"18:00","cutoffHours":1,"closedWeekdays":[3],"closed":[{"from":"12-29","to":"01-03"}]},
    timeLabel: "Session",
    availabilityNote: "Three sessions every day except Wednesday at 10:00, 14:00 and 16:00. Closed 29 December to 3 January. Requests are taken until an hour before the session.",
    scheduleNote: "Times counted from the start; about ninety minutes in all.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In English or Japanese",
    skipSiteFaq: true,
    map: {"lat":34.9962,"lng":135.7665,"zoom":15},
    mapNote: "The pin marks Kiyomizu-Gojo station on the Keihan line. The studio is in a Higashiyama lane about 10 minutes on foot from the station; the exact address comes with your confirmation. There is no parking for cars or bicycles.",
    cancellation: "Free cancellation until 24 hours before your start time, Japan time. Later than that, including the day itself and no-shows, the full price is charged. Arriving late does not extend the session. If you have not arrived 15 minutes after the scheduled start, you will be treated as a no-show and will not receive a refund. If the studio has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{"until":1,"rate":0},{"until":0,"rate":100}],
    includedShort: "Real lacquer and 23-karat gold · The piece you finish is yours · Taught by a kintsugi artisan",
    highlights: [{"icon":"brush","title":"Real lacquer, real gold","body":"No synthetics: urushi lacquer and 23-karat gold powder, the same materials used since the Muromachi era."},{"icon":"spark","title":"Take the piece home","body":"The ceramic you finish with gold is yours to keep; most are chipped Imari ware about a hundred years old."},{"icon":"chat","title":"Taught by an artisan","body":"Not just the handwork: the history and thinking behind kintsugi, from a working kintsugi artisan, in English."}],
    included: ["A workshop of about ninety minutes with a kintsugi artisan","Urushi lacquer, 23-karat gold powder and all tools","The piece you finish in the second half, to take home","Tax included"],
    notIncluded: ["Transport to the studio","The piece used for the first-half step (it stays at the studio to cure)"],
    schedule: [{"time":"0:00","title":"What kintsugi is","body":"The history and the steps; a look at the lacquer and the gold."},{"time":"0:15","title":"One middle step","body":"Joining, filling a chip, rust lacquer or black lacquer, decided by the state of the pieces that day."},{"time":"0:50","title":"Choose your piece","body":"Pick one of the ceramics brought to the last step by the artisans.","img":"/images/partner-listings/tokyo-kintsugi/finished-cup.webp"},{"time":"1:00","title":"Gold finishing","body":"Mix the red lacquer, brush it on, sprinkle the gold.","img":"/images/partner-listings/tokyo-kintsugi/gold-brush.webp"},{"time":"1:30","title":"End","body":"Your finished piece goes home with you."}],
    venue: {"known":["The studio is on a quiet residential lane. Please keep your voice down on arrival and departure, photograph only the studio building and wait inside if you arrive early.","A converted wooden townhouse more than seventy years old in a Higashiyama lane, about 10 minutes on foot from Kiyomizu-Gojo station on the Keihan line; the address comes with your confirmation","Open 10:00–18:00, closed Wednesdays. No parking for cars or bicycles","Raw lacquer can irritate skin; gloves are provided. Wear clothes that can take a mark; a hair clip helps if your hair is long","Ages 12 and over; younger children by arrangement when a guardian attends","Arriving late does not extend the session"],"afterBooking":["The studio's address and directions","Your confirmed start time","A phone number for the day"],"img":"/images/partner-listings/kyoto-kintsugi/exterior.webp","alt":"The Kyoto studio, a wooden townhouse more than seventy years old"},
    replyNote: "We reply after the studio confirms your seats; usually within 24 hours",
    notesLabel: "Children's ages and anything else (optional)",
    notesHint: "e.g. a child of ten joins with a parent; we would like the finished piece shipped to our hotel",
    flow: [{"title":"Choose a date and a time and send your request","body":"Pick a date, a session at 10:00, 14:00 or 16:00, how many of you there are and the children's ages. Requests are taken until an hour before the session."},{"title":"We book your seats","body":"We confirm the session with the studio and reply, usually within 24 hours, with the start time, the price for your group and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. The studio's address and directions come with your confirmation."}],
    faq: [{"q":"Can I repair my own broken piece?","a":"Not in this workshop: the studio supplies the ceramics, because lacquer takes days to cure and your own piece could not be finished in one visit. Repairing your own piece means the studio's course or its repair service; ask us if that interests you."},{"q":"Can I choose the first-half step?","a":"No. It depends on the state of the pieces that day: joining, filling a chip, rust lacquer or black lacquer."},{"q":"Can children join?","a":"The workshop is for ages 12 and over; younger children can be considered when a guardian attends. Because raw lacquer can irritate skin, we recommend the 60-minute kintsugi-style accessory workshop, which uses no lacquer, for small children."},{"q":"Will the lacquer irritate my skin?","a":"Real urushi can, if it touches skin. Gloves are provided and the artisan shows you how to handle it. Tell us beforehand if you know you are sensitive to lacquer."},{"q":"Which language is the workshop in?","a":"The kintsugi artisans teach in English for overseas guests, and in both languages when Japanese and English speakers share a session. Not every artisan is fluent, but the steps are shown as much as told."},{"q":"When can I take the finished piece home?","a":"The same day, in a drying box. Keep the box closed in a warm place for at least a day (longer is better). You can also collect it from the studio from the next day, or have it shipped to your hotel or abroad about a week later, for a fee."},{"q":"Where is it held?","a":"At the school's Kyoto studio, a converted wooden townhouse more than seventy years old in a Higashiyama lane, about 10 minutes on foot from Kiyomizu-Gojo station on the Keihan line. The exact address comes with your confirmation. There is no parking."},{"q":"What is the cancellation policy?","a":"Free until 24 hours before your start time; later than that, including no-shows, the full price. Counted in Japan time."},{"q":"How does booking work?","a":"Choose a date and a time and send a request; it costs nothing. We confirm the seats with the studio and reply, usually within 24 hours, with the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then."}],
    whatYoullDo: ["Hear the history and the steps from a kintsugi artisan","Try one of the repair's middle steps yourself","Mix red lacquer, brush it on and sprinkle gold","Take the piece you finished home"],
    itinerary: ["0:00 — What kintsugi is","0:15 — One middle step","0:50 — Choose your piece","1:00 — Gold finishing","1:30 — End"],
    goodToKnow: ["About 90 minutes; sessions at 10:00, 14:00 and 16:00; closed Wednesdays.","1–10 guests. Ages 12+; younger children by arrangement with a guardian.","Real lacquer and 23-karat gold; gloves provided, wear clothes that can take a mark.","In English or Japanese."],
    story: {"heading":"A mended house for mended bowls","body":"The studio opened in a townhouse more than seventy years old that had stood empty, repaired rather than replaced; the shards set into its entrance floor were pieces headed for the bin. The idea of kintsugi, not hiding what broke but making something of it, is in the building itself. The hundred-year-old Imari you finish at its tables is your souvenir of Kyoto."},
  },
  {
    // Hakuba snowshoe operator (not named on the page; listing approved via Richard 2026-12-01). Wholesale = direct price: private ¥20,000 for 1–3 → ¥31,500 under the owner's rule; each extra adult ¥6,000 → ¥14,000, each extra child ¥4,500 → ¥12,000 (children handled in the quote; the table assumes adults). Season early January to end of March per the brief; the operator's page still shows last season's dates, so the wording is to be confirmed before release. Preview until then; ES/FR/ZH-TW fall back to English.
    slug: "hakuba-winter-snowshoe-walk", city: "hakuba", category: "snow", bookingType: "request", status: "preview",
    title: "Winter Snowshoe Walk in Hakuba: Two Guided Hours in the Snow",
    tagline: "A way into winter Hakuba for people who do not ski or snowboard. A guide fits your snowshoes, shows you how to walk, and leads you for about two hours through silent, snow-covered forest, with a tea break in the snow. Priced as a private walk for one to three; from age 6 (foot size 20 cm or more). Early January to the end of March.",
    overview: ["Hakuba sits at the foot of the Northern Alps and gets some of the deepest snow in Japan. Snowshoes are simply a way to walk on it, and the guide teaches you from the first step: how to strap them on, how to move. Nobody needs to be sporty. You meet in front of Escal Plaza at Hakuba Goryu, drive a few minutes to the forest, and walk among tall cedars looking for animal tracks, with nothing to hear but the snow underfoot.","Halfway, the guide sets out hot drinks for a tea break in the snow. The guide can lead the walk in simple English. Snowshoes and poles are included; snow wear and boots can be rented on the spot for a fee (meet 30 minutes earlier if you need them). Some routes need a gondola ticket, paid separately. The walk can be cancelled when snow or weather conditions do not allow it."],
    duration: "About 2 hours from meeting to finish",
    price: "¥25,000",
    priceUnit: "group",
    group: "Private · priced from 1–3 guests (runs with 2 or more; up to 8)",
    ages: "Ages 6+ (foot size 20 cm or more); under-18s with a parent or guardian",
    area: "Hakuba, Nagano (Hakuba Goryu)",
    img: "/images/partner-listings/hakuba-snowshoe/group-forest.webp",
    alt: "Four guests on snowshoes among snow-covered cedars",
    gallery: [{"img":"/images/partner-listings/hakuba-snowshoe/walking-cedars.webp","alt":"Walking in single file between tall cedars"},{"img":"/images/partner-listings/hakuba-snowshoe/forest-guide.webp","alt":"Guests listening to the guide in the snowy forest"},{"img":"/images/partner-listings/hakuba-snowshoe/gear.webp","alt":"Snowshoes and poles propped in the snow"}],
    galleryNote: "Photos from the operator.",
    partySize: {"min":2,"max":8,"default":2},
    pricing: {"tiers":[{"party":1,"total":25000},{"party":2,"total":25000},{"party":3,"total":25000},{"party":4,"total":32500},{"party":5,"total":40000},{"party":6,"total":47500},{"party":7,"total":55000},{"party":8,"total":62500}]},
    availability: {"daily":true,"startTimes":["09:30","13:30"],"defaultTime":"09:30","cutoffDays":3,"cutoffTime":"18:00","closed":[{"from":"04-01","to":"01-04"}]},
    timeLabel: "Meeting time",
    availabilityNote: "Every day from early January to the end of March: a morning walk meeting at 9:30 and an afternoon walk meeting at 13:30. The season can shift with the snow. Meet 30 minutes earlier if you need rental wear. Requests close three days before the date at 18:00 Japan time.",
    scheduleNote: "Times for the morning walk; the afternoon walk follows the same sequence from 13:30.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Guided in simple English",
    skipSiteFaq: true,
    map: {"lat":36.6629,"lng":137.8367,"zoom":15},
    mapNote: "The pin marks the meeting point, Escal Plaza at the Hakuba Goryu ski area: about 10 minutes on foot from JR Kamishiro station, or 10 minutes by car from Hakuba station.",
    cancellation: "Days are counted to the date of your walk, Japan time. From confirmation until 7 days before, 10% of the price; from 6 to 2 days before, 30%; the day before and the day itself, including no-shows, the full price. Changes to a booking are possible until 15:00 the day before. If the operator cancels because of snow or weather, you receive a full refund to your original payment method.",
    cancellationTiers: [{"until":7,"rate":10},{"until":2,"rate":30},{"until":0,"rate":100}],
    includedShort: "Guide · Snowshoes and poles · Tea break in the snow",
    highlights: [{"icon":"flag","title":"No experience needed","body":"The guide teaches everything, from strapping on the snowshoes to walking in them. You do not need to be fit."},{"icon":"spark","title":"Into a silver forest","body":"Walk among tall cedars and look for animal tracks, with nothing to hear but the snow underfoot."},{"icon":"meal","title":"A warm pause","body":"Halfway, the guide sets out hot drinks for a tea break in the snow."}],
    included: ["A guide, leading in simple English","Snowshoes and poles","A tea break during the walk","Tax included"],
    notIncluded: ["Snow wear, boots, gloves and other clothing (rental available for a fee)","A gondola ticket, needed on some routes","Transport to the meeting point"],
    schedule: [{"time":"9:30","title":"Meet and check in","body":"In front of Escal Plaza at Hakuba Goryu; at 9:00 if you need rental wear.","img":"/images/partner-listings/hakuba-snowshoe/gear.webp"},{"time":"9:45","title":"To the forest","body":"A few minutes by car; the guide fits your snowshoes."},{"time":"10:00","title":"The walk","body":"About an hour in the cedar forest, with the tea break in the snow halfway.","img":"/images/partner-listings/hakuba-snowshoe/walking-cedars.webp"},{"time":"11:00","title":"End of the walk","body":"Back to the meeting point."},{"time":"11:30","title":"Finish","body":""}],
    venue: {"known":["Meet in front of Escal Plaza at the Hakuba Goryu ski area: about 10 minutes on foot from JR Kamishiro station, 10 minutes by car from Hakuba station","Bring snow wear (jacket and trousers), snow boots, gloves, goggles or sunglasses and a small backpack. Wear and boots can be rented for a fee (meet 30 minutes earlier)","Ages 6 and over with a foot size of 20 cm or more; under-18s with a parent or guardian","Some routes need a gondola ticket, paid on the day","The walk is cancelled when snow or weather conditions do not allow it, with a full refund"],"afterBooking":["Precise meeting instructions","Your confirmed meeting time","A phone number for the day"],"img":"/images/partner-listings/hakuba-snowshoe/forest-guide.webp","alt":"Guests listening to the guide in the snowy forest"},
    replyNote: "We reply after the operator confirms the date; usually within 24 hours",
    notesLabel: "Children's ages and foot sizes, whether you need rental wear, and anything else (optional)",
    notesHint: "e.g. two children (8 and 11); we would like to rent wear and boots",
    flow: [{"title":"Choose a date and a walk and send your request","body":"Pick a date at least three days ahead, morning or afternoon, how many of you there are and the children's ages."},{"title":"We confirm the date","body":"We check with the operator and reply, usually within 24 hours, with the price for your party (children's rates applied) and the conditions."},{"title":"Pay to confirm","body":"Your booking is confirmed when your payment arrives; cancellation terms start then. Meeting details come with your confirmation."}],
    faq: [{"q":"How is the price worked out?","a":"One to three guests pay the private base price of ¥25,000. From the fourth guest, each adult adds ¥7,500 and each primary-school child ¥5,700. The table assumes adults, and we adjust the quote for any primary-school children added beyond the first three guests."},{"q":"Do I need to be fit?","a":"No. It is a slow walk of about an hour, made for first-timers, and the guide teaches you how to strap on the snowshoes and walk in them. Anyone aged 6 or over with a foot size of 20 cm or more can join."},{"q":"What should I wear and bring?","a":"Snow wear (jacket and trousers), snow boots, gloves, goggles or sunglasses and a small backpack. Wear and boots can be rented on the spot for a fee; meet 30 minutes earlier if you need them."},{"q":"Can I come alone?","a":"The walk runs with two or more guests. Ask us if you are travelling alone."},{"q":"Is English spoken?","a":"The guide leads the walk in simple English."},{"q":"What if there is not enough snow?","a":"The walk can be cancelled when snow or weather conditions do not allow it; if the operator cancels, you receive a full refund. The season itself can shift with the snow."},{"q":"What is the cancellation policy?","a":"From confirmation until 7 days before, 10%; from 6 to 2 days before, 30%; the day before and the day itself, including no-shows, the full price. Changes are possible until 15:00 the day before."},{"q":"How does booking work?","a":"Choose a date and a walk and send a request; it costs nothing. We check with the operator and reply, usually within 24 hours, with the price and the conditions. Your booking is confirmed when you pay through the link we send."}],
    whatYoullDo: ["Learn to strap on and walk in snowshoes","Walk about an hour through the cedar forest","Look for animal tracks","Take a tea break in the snow"],
    itinerary: ["9:30 — Meet in front of Escal Plaza, Hakuba Goryu","9:45 — To the forest; the guide fits your snowshoes","10:00–11:00 — The walk, with a tea break halfway","11:30 — Finish"],
    goodToKnow: ["About 2 hours; meet at 9:30 or 13:30, 30 minutes earlier for rentals.","2–8 guests; one to three pay the private price.","Ages 6+, foot size 20 cm or more; under-18s with a parent.","Guided in simple English."],
    story: {"heading":"Hakuba for people who do not ski","body":"Winter in Hakuba exists beyond the lifts. Two hours of laying your own line of footprints through forest snow nobody has touched; a hot drink taken standing in it; and the realisation that the silence is the real luxury of this valley."},
  },
  {
    // Shigaraki kiln (not named on the page; listing approved via Richard 2026-12-07). Cost ¥25,000 per person for the
    // 7-hour day course → ¥37,500 under the owner's rule (provisional: Richard sets the selling price separately). Overseas
    // shipping ¥8,000 + packing ¥7,000 = ¥15,000 and the accompanying guide ¥30,000 per day are passed through at cost for
    // now. Days, start time, party size, children and cancellation terms are assumptions to confirm with the kiln before
    // going live. Photos from the kiln's website. Address and phone number stay off the page.
    slug: "shigaraki-pottery-one-day-course", city: "shiga", category: "pottery", bookingType: "request", status: "preview",
    title: "A Day at a Shigaraki Kiln: Make Two Tea Bowls from Design to Firing",
    tagline: "About seven hours at a family kiln in Shigaraki, one of Japan's oldest pottery towns, an hour from Kyoto. Design and make two tea bowls, follow them through shaping and finishing to the kiln, and pause for tea and sweets along the way. The finished bowls can be shipped to you overseas. From two guests.",
    overview: [
      "Shigaraki, in the hills of Shiga south-east of Kyoto, has fired clay since the thirteenth century and is one of the Six Ancient Kilns of Japan. The town's coarse, iron-rich clay turns warm orange in the fire and takes a natural ash glaze, and its tanuki figures stand outside shops across the country. This kiln is a working family studio in the old town, with a hand-building room, electric wheels and the kiln that fires everything made here; it has welcomed visitors from abroad as well as the potters who come every week.",
      "The day course was made for KAMEHAME JAPAN guests. Instead of the kiln's usual hour or two, you have the studio for the whole day: time to think about what you want to make, to form two tea bowls at your own pace, to trim and finish them, and to see them through to the firing stage rather than leaving at the end of a lesson. Tea and sweets are served in the studio, and the finished bowls can be packed and shipped to your home.",
    ],
    duration: "About 7 hours", price: "¥37,500", priceUnit: "person", group: "2–6 guests (private for your group)", ages: "Ages 10 and over with an adult (ask us about younger children)", area: "Shigaraki, Shiga (about 1 hour by car from Kyoto)",
    img: "/images/partner-listings/shigaraki-pottery/wheel-lesson.webp", alt: "A guest holding a freshly thrown bowl at the wheel while the potter watches",
    gallery: [
      { img: "/images/partner-listings/shigaraki-pottery/group-session.webp", alt: "A group shaping bowls around the studio table with the potter" },
      { img: "/images/partner-listings/shigaraki-pottery/finished-bowls.webp", alt: "Two guests holding the bowls they made" },
      { img: "/images/partner-listings/shigaraki-pottery/tea-outside.webp", alt: "Tea in the kiln's cups at the table outside the studio" },
    ],
    galleryNote: "Photos from the kiln.",
    partySize: { min: 2, max: 6, default: 2 },
    availability: { daily: false, startTimes: ["10:00"], defaultTime: "10:00", cutoffDays: 7, cutoffTime: "18:00", closedWeekdays: [0, 3] },
    timeLabel: "Start time",
    availabilityNote: "The day course runs from around 10:00 on the kiln's working days (closed Wednesdays and Sundays); the exact days and start time are confirmed in our reply. Requests close seven days before the date.",
    scheduleNote: "A guide to the day; the kiln sets the pace around your pieces.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In Japanese; an accompanying English-speaking guide can be added",
    skipSiteFaq: true,
    map: { lat: 34.8769, lng: 136.061, zoom: 14 },
    mapNote: "The pin marks Shigaraki station on the Shigaraki Kogen Railway; the kiln is in the old town nearby. The exact address and directions come with your confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 7 days before; from 6 to 2 days before, 50% of the price; the day before and on the day, including no-shows, the full price. If the kiln has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 7, rate: 0 }, { until: 2, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "Two tea bowls, from design to firing · Clay, glaze and firing · Tea and sweets",
    highlights: [
      { icon: "brush", title: "The whole process in one day", body: "Not a one-hour taster: you design, shape, finish and glaze two tea bowls and follow them to the kiln, with the studio to yourselves for about seven hours." },
      { icon: "spark", title: "Shigaraki clay, Shigaraki fire", body: "The coarse local clay that turns warm orange in the kiln and takes a natural ash glaze, worked in a town that has fired it for eight hundred years." },
      { icon: "group", title: "Sent home to you", body: "Fired bowls are packed at the kiln and shipped overseas (¥15,000 per shipment to Europe and North America), or collected later in Japan." },
    ],
    included: [
      "The studio for your group for about seven hours, with the kiln's potter",
      "Clay, tools, glaze and firing for two tea bowls per guest",
      "Tea and Japanese sweets during the day",
      "Tax included",
    ],
    notIncluded: [
      "Shipping of the finished bowls (¥15,000 per shipment to Europe and North America, packing included; other countries on request)",
      "An accompanying English-speaking guide from Kyoto (¥30,000 per day for your group; optional)",
      "Lunch (bring your own or eat in town; we tell you the options with your confirmation)",
      "Transport to Shigaraki (meet at the kiln; the address comes with your confirmation)",
    ],
    addOns: [
      { id: "overseas-shipping", name: "Ship the finished bowls overseas", description: "Your fired bowls packed at the kiln and sent to your home. ¥15,000 per shipment to Europe and North America, packing included; other regions quoted with your booking.", price: 15000 },
      { id: "english-guide", name: "English-speaking guide for the day", description: "A guide who travels with you from Kyoto, interprets at the kiln and stays for the day. ¥30,000 per day for your group, travel costs included.", price: 30000 },
    ],
    schedule: [
      { time: "10:00", title: "Arrive at the kiln", body: "Tea first, then a walk through the studio and the kiln, and a look at Shigaraki ware in the potter's hands." },
      { time: "10:30", title: "Design", body: "Decide what your two bowls will be: shape, size, foot and rim, and how the clay and the glaze will show." },
      { time: "11:00", title: "Shape the first bowl", body: "Form the first bowl by hand or on the wheel, with the potter beside you.", img: "/images/partner-listings/shigaraki-pottery/group-session.webp" },
      { time: "12:30", title: "Lunch break", body: "About an hour. Bring something with you or eat in town; we send the options with your confirmation." },
      { time: "13:30", title: "The second bowl, then trimming", body: "Shape the second bowl, then trim the feet and finish the surfaces of both." },
      { time: "15:30", title: "Glaze and the kiln", body: "Choose and apply the glaze, and see your bowls through to the kiln.", img: "/images/partner-listings/shigaraki-pottery/finished-bowls.webp" },
      { time: "16:30", title: "Tea and sweets", body: "A last cup in the kiln's own cups, and the shipping arrangements for your bowls." },
      { time: "17:00", title: "End of the day", body: "Your bowls stay for the firing to finish and are shipped or collected afterwards." },
    ],
    venue: {
      known: ["A working family kiln in the old town of Shigaraki, Koka, Shiga: near Shigaraki station on the Shigaraki Kogen Railway, about an hour by car from Kyoto — the exact address comes with your confirmation", "Hand-building room and electric wheels; your group has the studio for the day", "Clothes that can take clay; aprons are provided", "Parking at the kiln"],
      afterBooking: ["The kiln's address", "Directions from Kyoto by train and by car", "A phone number for the day"],
      img: "/images/partner-listings/shigaraki-pottery/tea-outside.webp", alt: "The table outside the studio where tea is served",
    },
    replyNote: "We reply after the kiln confirms your date; usually within 48 hours",
    notesLabel: "What you would like to make, children's ages, your shipping country and anything else (optional)",
    notesHint: "e.g. we would like to use the wheel; a child of twelve joins; ship the bowls to Germany; we would like the English guide",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date at least seven days ahead and tell us how many of you there are, with children's ages, and whether you would like shipping or the guide." },
      { title: "We check with the kiln", body: "We confirm the date with the potter and reply, usually within 48 hours, with the price for your group and the options." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "¥37,500 per person, tax included, for the day course with two tea bowls, firing, and tea and sweets. Shipping the finished bowls overseas is ¥15,000 per shipment to Europe and North America. An English-speaking guide for the day is ¥30,000 for your group." },
      { q: "Which language is the day in?", a: "The potter teaches in Japanese, with gestures and the work itself doing much of the talking. If you would like everything interpreted, add the English-speaking guide, who travels with you from Kyoto and stays for the day." },
      { q: "Do I use the wheel or my hands?", a: "Either, or both: the studio has a hand-building room and electric wheels. Tell us what you would like to try and the potter plans the day around it." },
      { q: "When do I get my bowls?", a: "Firing and cooling take time after your visit, so the bowls follow later: shipped to your home (¥15,000 per shipment to Europe and North America) or collected in Japan if you are staying longer." },
      { q: "Is lunch included?", a: "No. There is a break of about an hour; bring something with you or eat in town. We send the options with your confirmation." },
      { q: "How do I get to Shigaraki?", a: "About an hour by car from Kyoto, or about an hour and three-quarters by train (JR to Kibukawa, then the Shigaraki Kogen Railway to Shigaraki). The kiln is in the old town near the station; directions come with your confirmation." },
      { q: "Can children join?", a: "From age ten with an adult; ask us about younger children when you request and we confirm with the kiln." },
      { q: "What is the cancellation policy?", a: "Free until 7 days before the date; from 6 to 2 days before, 50%; the day before and on the day, including no-shows, the full price. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We confirm with the kiln and reply, usually within 48 hours, with the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Design two tea bowls of your own", "Shape them by hand or on the wheel with the potter beside you", "Trim, finish and glaze them and see them to the kiln", "Have the fired bowls shipped to your home"],
    master: { title: "Your teachers", bio: "A family kiln in Shigaraki that makes tableware, vases and small figures by hand with the town's natural ash glazes, sells its work online and teaches pottery to beginners and to the regulars of its weekly club. Visitors from abroad have been welcomed here for years; the potters teach in Japanese and let the clay explain the rest.", quote: "" },
    itinerary: ["10:00 — Arrive at the kiln", "10:30 — Design", "11:00 — Shape the first bowl", "12:30 — Lunch break", "13:30 — The second bowl, then trimming", "15:30 — Glaze and the kiln", "16:30 — Tea and sweets", "17:00 — End of the day"],
    goodToKnow: ["About 7 hours with a lunch break; your group only, 2–6 guests.", "Closed Wednesdays and Sundays; the exact days are confirmed with the kiln.", "Wear clothes that can take clay. Aprons are provided.", "In Japanese; add the English-speaking guide if you would like everything interpreted."],
    story: { heading: "A whole day, not a lesson", body: "Most pottery experiences for visitors last an hour or two: you throw a cup, say thank you and leave. A bowl takes longer than that to understand. With the studio for a day you can change your mind, start again, trim what you made in the morning and choose its glaze in the afternoon, in a town where the clay underfoot has been fired for eight hundred years." },
  },
  {
    // Takoyaki class at the shop where takoyaki was first made (Tamade,
    // Nishinari-ku, Osaka). Built 2026-12-15 from the shop's public class
    // notice and Richard's brief: wholesale ¥3,000 per person (same as the
    // shop's own price); selling price by the standard rule, provisional until
    // Richard sets it; English interpreter arranged by us at ¥20,000 per
    // group, passed through at cost. Photos from the shop's website. The
    // shop's booking e-mail and phone stay off the page.
    slug: "osaka-original-takoyaki-class", city: "osaka", category: "cooking", bookingType: "request", status: "preview",
    title: "Learn Takoyaki from the Cooks at the Shop Where It Was Born, Osaka",
    tagline: "About an hour at the Osaka shop that first made takoyaki in 1935 and still runs it the same way three generations on. The shop's cooks show you their method from the batter to the turn of the pick; you fill a griddle, cook around sixteen takoyaki yourself and eat them hot, and take home an original goods set. Mornings every day, afternoons on weekdays.",
    overview: [
      "Takoyaki is Osaka's street food, but it has a birthplace: a shop in Tamade, in the south of the city, where the founder first put Akashi octopus into a seasoned batter in 1935 after two years of selling its ancestor, the radio-yaki, filled with beef and konnyaku. The shop is still there, on a corner a minute from the station, with a red noren and a griddle in the window, and still serves its takoyaki the original way: the dashi is in the batter, so nothing is poured on top and they are eaten as they come, hot or cold.",
      "The class is the shop's own, taught by the cooks who work the griddles every day, and most of its guests are visitors from abroad. You start with the batter and the ingredients, watch the shop's way of filling the griddle and turning the balls with a pick, then take a griddle yourself: around sixteen takoyaki per person, cooked by you and eaten there and then. It takes about an hour, which fits between a morning in Namba and an afternoon elsewhere, and you leave with the shop's original goods.",
    ],
    duration: "About 1 hour", price: "¥5,000", priceUnit: "person", group: "1–8 guests", ages: "All ages with an adult (the griddle is very hot: keep small children close)", area: "Tamade, Nishinari-ku, Osaka (a minute from Tamade station on the Yotsubashi line)",
    img: "/images/partner-listings/osaka-takoyaki/griddle-lesson.webp", alt: "A cook in white turning rows of takoyaki on the shop's griddle",
    gallery: [
      { img: "/images/partner-listings/osaka-takoyaki/on-the-griddle.webp", alt: "Takoyaki browning in the griddle, a piece of octopus showing in one" },
      { img: "/images/partner-listings/osaka-takoyaki/takoyaki-plate.webp", alt: "A plate of the shop's takoyaki, one broken open to show the octopus" },
      { img: "/images/partner-listings/osaka-takoyaki/shopfront.webp", alt: "The shop's red-and-white corner front with its takoyaki sign" },
    ],
    galleryNote: "Photos from the shop.",
    partySize: { min: 1, max: 8, default: 2 },
    availability: { daily: true, startTimes: ["09:30", "14:00"], defaultTime: "09:30", cutoffDays: 2, cutoffTime: "18:00" },
    timeLabel: "Start time",
    availabilityNote: "Every day from 9:30; on weekdays also from 14:00 (no afternoon class on Saturdays, Sundays or public holidays). Places are limited and go in order of request, so ask early for weekends. Requests close two days before the date.",
    scheduleNote: "A guide to the hour; the shop sets the pace around the griddles.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In Japanese and English; an interpreter arranged by us can be added",
    skipSiteFaq: true,
    map: { lat: 34.6238, lng: 135.4904, zoom: 16 },
    mapNote: "The pin marks Tamade station on the Osaka Metro Yotsubashi line; the shop is a minute from exit 1. The exact meeting instructions come with your confirmation.",
    cancellation: "Free cancellation until the day before your class, Japan time. On the day, and for no-shows, the full price is charged. If the shop has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 1, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "About 16 takoyaki per person, cooked and eaten by you · Ingredients and griddle · Original goods",
    highlights: [
      { icon: "spark", title: "At the birthplace", body: "The shop where Osaka's takoyaki was first made in 1935, still run by the founder's family and still cooking it the original way: dashi in the batter, nothing poured on top." },
      { icon: "brush", title: "Taught by the cooks", body: "The people who work the shop's griddles show you the batter, the filling and the turn of the pick, then stand beside you while you cook your own." },
      { icon: "group", title: "An hour, and a plate of your own", body: "Around sixteen takoyaki per person, eaten hot at the shop, plus an original goods set to take home. Fits between other plans in Osaka." },
    ],
    included: [
      "About an hour's class with the shop's cooks",
      "Ingredients and the use of a griddle and tools",
      "Around 16 takoyaki per person, eaten at the shop",
      "An original goods set to take home",
      "Tax included",
    ],
    notIncluded: [
      "An English interpreter arranged by KAMEHAME JAPAN (¥20,000 per group; optional — the cooks already teach in Japanese and English)",
      "Extra toppings (a small charge per piece, paid at the shop)",
      "Transport to Tamade",
    ],
    addOns: [
      { id: "english-interpreter", name: "English interpreter for your group", description: "An interpreter arranged by us who meets you at the shop and interprets the whole class. ¥20,000 per group. The cooks teach in Japanese and English, so this is for groups who want everything, including the conversation, in English.", price: 20000 },
    ],
    schedule: [
      { time: "0:00", title: "Meet at the shop", body: "Come to the shop's waiting room and give the name on your booking at the counter." },
      { time: "0:05", title: "How the class works", body: "The cooks explain the hour, the ingredients and how the griddle is used, in Japanese and English." },
      { time: "0:15", title: "Batter, filling and the pick", body: "Watch the shop's way: the dashi-rich batter, the octopus and the quick turn of the pick that makes the balls round.", img: "/images/partner-listings/osaka-takoyaki/griddle-lesson.webp" },
      { time: "0:25", title: "Your turn at the griddle", body: "Fill your griddle, turn your takoyaki and brown them: around sixteen per person.", img: "/images/partner-listings/osaka-takoyaki/on-the-griddle.webp" },
      { time: "0:45", title: "Eat them hot", body: "Your takoyaki, eaten the shop's way with nothing on top, at the shop." },
      { time: "1:00", title: "End of the class", body: "Collect your original goods set and go on with your day in Osaka." },
    ],
    venue: {
      known: ["The shop's main store in Tamade, Nishinari-ku, Osaka: about a minute from exit 1 of Tamade station on the Osaka Metro Yotsubashi line, about 10 minutes from Namba", "Meet in the shop's waiting room and give the name on your booking", "The griddles are very hot; keep small children close and wear clothes you do not mind a splash on", "No lockers; bring only what you need"],
      afterBooking: ["The shop's address and how to find the waiting room", "Directions from Namba and Umeda by metro", "A contact number for the day"],
      img: "/images/partner-listings/osaka-takoyaki/shopfront.webp", alt: "The corner front of the shop in Tamade", caption: "none",
    },
    replyNote: "We reply after the shop confirms your date and time; usually within 48 hours",
    notesLabel: "Children's ages, allergies and anything else (optional)",
    notesHint: "e.g. two children aged 6 and 9; we would like the English interpreter; one of us does not eat pork",
    flow: [
      { title: "Choose a date and time and send your request", body: "Pick a date at least two days ahead, a 9:30 or (weekdays) 14:00 start, and tell us how many of you there are." },
      { title: "We check with the shop", body: "Places are limited, so we confirm your slot with the shop and reply, usually within 48 hours, with the price for your group." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The meeting details come with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "¥5,000 per person, tax included: the hour's class, ingredients, around sixteen takoyaki eaten at the shop and an original goods set. An English interpreter arranged by us is ¥20,000 per group and is optional." },
      { q: "Which language is the class in?", a: "The cooks teach in Japanese and English and most of the class's guests come from abroad. If you would like everything interpreted, including the conversation, add the interpreter when you request." },
      { q: "I have never cooked takoyaki. Is that a problem?", a: "No. The cooks show every step and stay beside you at the griddle. Most guests are cooking takoyaki for the first time." },
      { q: "Can we come with an allergy?", a: "The batter contains wheat flour and egg and the shop cannot adapt it. Other allergies and preferences: tell us when you request and we check with the shop." },
      { q: "Can children join?", a: "Yes, with an adult. The griddles are very hot, so small children need a grown-up beside them the whole time." },
      { q: "When does it run?", a: "Every day from 9:30, and on weekdays also from 14:00. There is no afternoon class on Saturdays, Sundays or public holidays. Places are limited and go in order of request." },
      { q: "How do I get to the shop?", a: "Take the Osaka Metro Yotsubashi line to Tamade, about 10 minutes from Namba; the shop is a minute from exit 1. Directions and the meeting point come with your confirmation." },
      { q: "What is the cancellation policy?", a: "Free until the day before your class, Japan time. On the day, and for no-shows, the full price." },
      { q: "How does booking work?", a: "Choose a date and time and send a request; it costs nothing. We confirm with the shop and reply, usually within 48 hours. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["See the shop's batter and filling made the original way", "Cook around sixteen takoyaki yourself on the shop's griddle", "Eat them hot, with nothing on top, at the birthplace of takoyaki", "Take home the shop's original goods"],
    master: { title: "Your teachers", bio: "The cooks of a takoyaki shop founded in 1933 in Osaka, where takoyaki as we know it was first made in 1935. The shop is still run by the founder's family, has fed world leaders at a summit in the city and been listed in the Michelin Guide, and has taught its class to guests from around the world.", quote: "" },
    itinerary: ["0:00 — Meet at the shop", "0:05 — How the class works", "0:15 — Batter, filling and the pick", "0:25 — Your turn at the griddle", "0:45 — Eat them hot", "1:00 — End of the class"],
    goodToKnow: ["About 1 hour; 1–8 guests.", "Every day from 9:30; weekdays also from 14:00.", "The batter contains wheat flour and egg and cannot be adapted.", "In Japanese and English; add our interpreter if you would like everything interpreted."],
    story: { heading: "Nothing on top", body: "Most takoyaki you meet in Osaka comes under a flood of sauce, mayonnaise and dancing bonito flakes. The shop where it all began never did that: the dashi is in the batter, the octopus is from Akashi, and the balls are eaten as they are, which is how you will cook and eat yours. It is a small lesson in what the dish was before it became a souvenir." },
  },
  {
    // Taiko session with a professional Osaka troupe at its studio beside
    // Nagai Park (Sumiyoshi-ku). Built 2026-12-15 as a draft from Richard's
    // brief, the troupe's public experience page and the photos its member
    // sent. Wholesale: plan A 60 min ¥8,000 + tax per person from 5; plan B
    // 90 min ¥10,000 (tax treatment and minimum to confirm; priced here as
    // tax-exclusive, from 5); plan C 75 min + 15-minute live by three players
    // from 10 (price to come: offered on request). Group discounts from 15
    // and 20 guests (scope to confirm): quoted, not printed. Selling prices
    // by the standard rule, provisional until Richard sets them. Cancellation
    // terms are the troupe's published ones, to confirm. The troupe's name,
    // address, phone and people stay off the page.
    slug: "osaka-nagai-taiko-session", city: "osaka", category: "performing-arts", bookingType: "request", status: "preview",
    title: "Taiko Drumming with a Professional Troupe by Nagai Park, Osaka",
    tagline: "An hour or ninety minutes in a dedicated taiko studio beside Nagai Park, with players from a professional Osaka troupe. A formal Japanese greeting, a short performance at arm's length, then the sticks are in your hands: your group learns one piece and plays it through together. For groups of five or more; one of the two instructors teaches in English.",
    overview: [
      "Taiko is the sound of Japanese festivals: barrel drums carved from a single trunk, played with the whole body rather than the wrists. You feel it in your chest before you hear it. This studio, five minutes' walk from Nagai station in the south of Osaka, belongs to a professional troupe founded in 1998 that tours in Japan and abroad, and it is full of drums: rows of the mid-sized nagado-daiko you will play, and the big odaiko on their stands along the walls.",
      "The session is built for groups. It opens the Japanese way, with everyone seated and a bow, and with a short piece by the troupe's players so you know what the instrument can do. Then you stand at a drum each, learn the stance, the grip and the strokes, and put a piece together section by section until the whole room plays it as one. It works as a team activity because it cannot be done alone: the piece only lands when everyone arrives on the beat together. No experience is needed, and the sticks are provided.",
    ],
    duration: "60 or 90 minutes", price: "¥12,000", priceUnit: "person", group: "5–40 guests at the studio (private for your group; larger groups on request)", ages: "Adults and children; tell us children's ages when you request", area: "Nagai, Sumiyoshi-ku, Osaka (5 minutes on foot from Nagai station, beside Nagai Park)",
    img: "/images/partner-listings/osaka-taiko/sticks-raised.webp", alt: "A group of visitors at their drums with sticks raised above their heads, mid-piece",
    gallery: [
      { img: "/images/partner-listings/osaka-taiko/studio-greeting.webp", alt: "Guests seated among the drums as two players in black bow to open the session" },
      { img: "/images/partner-listings/osaka-taiko/playing-together.webp", alt: "Guests striking their drums together, laughing" },
      { img: "/images/partner-listings/osaka-taiko/big-drum.webp", alt: "A guest with sticks raised in front of one of the studio's big drums" },
      { img: "/images/partner-listings/osaka-taiko/group-finale.webp", alt: "The group and the two players holding their sticks up for a photo at the end" },
    ],
    galleryNote: "Photos from the troupe, taken at sessions in its studio.",
    partySize: { min: 5, max: 40, default: 5 },
    pricing: { plans: [{ id: "a", regular: 12000 }, { id: "b", regular: 15000 }], planNoun: "plan" },
    planText: {
      a: { label: "Plan A · 60 minutes", name: "60-minute taiko session", performers: "60 minutes · two instructors", blurb: "The greeting, the troupe's short performance, the basics, and one piece learned and played through together." },
      b: { label: "Plan B · 90 minutes", name: "90-minute taiko session", performers: "90 minutes · two instructors", blurb: "The same programme with half an hour more: longer on the basics and on the piece, so it sits in your hands before you play it through." },
    },
    plansLead: "Choose your plan in the booking box. Prices are per person, tax included, for groups of five or more; everyone in your group takes the same plan. A third plan with a mini live is quoted on request.",
    availability: { daily: false, startTimes: ["10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"], defaultTime: "14:00", cutoffDays: 7, cutoffTime: "18:00" },
    timeLabel: "Preferred start time",
    availabilityNote: "By reservation all year, with start times between 10:00 and 19:00. The studio also holds the troupe's weekly classes and rehearsals, so we confirm your date and time with them before the booking is final. Requests close seven days before the date.",
    scheduleNote: "Plan A, 60 minutes. Plan B follows the same order with more time on the basics and the piece.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Taught in Japanese and English",
    skipSiteFaq: true,
    map: { lat: 34.609, lng: 135.5137, zoom: 15 },
    mapNote: "The pin marks Nagai station on the Osaka Metro Midosuji line; the studio is about five minutes on foot from exit 4. The exact address and meeting point come with your confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 15 days before; from 14 to 8 days before, 50% of the price; from 7 days before to the day, including no-shows, the full price. If the troupe has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 8, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "Private session for your group · Two instructors, one English-speaking · Drums and sticks",
    highlights: [
      { icon: "dance", title: "A professional troupe, at arm's length", body: "Every session opens with a short piece by the troupe's own players, in the room where they rehearse. Then they teach you." },
      { icon: "group", title: "One piece, played together", body: "Your group learns a piece section by section and plays it through as one. It only works when everyone lands on the beat, which is why teams remember it." },
      { icon: "chat", title: "In English as well as Japanese", body: "Two instructors lead the session and one of them teaches in English, so nothing needs interpreting." },
    ],
    included: [
      "A private session for your group in the troupe's taiko studio (60 or 90 minutes)",
      "Two instructors from the troupe, one of whom teaches in English",
      "A short performance by the troupe's players at the start",
      "A drum for each guest and sticks for the session",
      "Tax included",
    ],
    notIncluded: [
      "Plan C: a 75-minute session with a 15-minute mini live by three players (groups of 10 or more; quoted on request)",
      "Happi coat and sash rental, and a certificate of completion (optional; quoted with your request)",
      "Transport to Nagai (one minibus can park at the studio; coaches use the Nagai Park car park, booked by your group)",
    ],
    addOns: [
      { id: "mini-live", name: "Plan C: 75-minute session and a 15-minute mini live", description: "For groups of 10 or more: a 75-minute session followed by a 15-minute live performance by three of the troupe's players. Quoted with your request." },
      { id: "happi-rental", name: "Happi coat and sash rental", description: "Play in a happi coat tied with a sash, as the players do. Priced per person; quoted with your request." },
      { id: "certificate", name: "Certificate of completion", description: "A certificate for each guest, presented at the end. Priced per person; quoted with your request." },
    ],
    schedule: [
      { time: "0:00", title: "Arrive at the studio", body: "Shoes off at the door, then find a place among the drums." },
      { time: "0:05", title: "The greeting and a short performance", body: "The session opens the Japanese way, seated, with a bow. The troupe's players then perform a short piece a few metres from you.", img: "/images/partner-listings/osaka-taiko/studio-greeting.webp" },
      { time: "0:15", title: "Stance, grip and the first strokes", body: "A drum each. The instructors show how to stand, how to hold the sticks and how to strike with the whole body." },
      { time: "0:25", title: "Learn the piece", body: "The piece is taught in sections from the chart on the wall, rhythm by rhythm, in Japanese and English.", img: "/images/partner-listings/osaka-taiko/learning-the-piece.webp" },
      { time: "0:45", title: "Play it through together", body: "The whole group plays the finished piece from start to end, shouts included." },
      { time: "0:55", title: "Group photo", body: "Sticks up, with the players, among the drums.", img: "/images/partner-listings/osaka-taiko/group-finale.webp" },
      { time: "1:00", title: "End of the session", body: "Plan B ends at 1:30." },
    ],
    venue: {
      known: ["A dedicated taiko studio in Nagai, Sumiyoshi-ku, Osaka, beside Nagai Park: about five minutes on foot from exit 4 of Nagai station on the Osaka Metro Midosuji line, about 15 minutes from Namba", "Private for your group; up to 40 guests in the studio", "Shoes come off at the door; wear clothes you can move in", "One minibus can park at the studio; coaches use the car park at Nagai Park, which your group books directly"],
      afterBooking: ["The studio's address and the meeting point", "Directions from Namba, Tennoji and Umeda", "A contact number for the day"],
      img: "/images/partner-listings/osaka-taiko/studio-greeting.webp", alt: "The studio, with drums of every size around a red-and-grey floor", caption: "none",
    },
    replyNote: "We reply after the troupe confirms your date and time; usually within 48 hours",
    notesLabel: "Your group (company, school, family), children's ages, options and anything else (optional)",
    notesHint: "e.g. a company group of 18 on an incentive trip; we would like the mini live; two colleagues will watch only",
    flow: [
      { title: "Choose a plan, date and time and send your request", body: "Pick a date at least seven days ahead and a preferred start time, and tell us how many of you there are and which plan you would like." },
      { title: "We check with the troupe", body: "The studio is also the troupe's rehearsal room, so we confirm the slot with them and reply, usually within 48 hours, with the price for your group." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address and meeting point come with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "Plan A (60 minutes) is ¥12,000 per person and Plan B (90 minutes) is ¥15,000 per person, tax included, for groups of five or more. Groups of 13 or more are quoted individually, with group rates from 15 guests. Plan C, with a mini live, is quoted on request." },
      { q: "What is the difference between the plans?", a: "Plan A is 60 minutes: the greeting, the troupe's short performance, the basics and one piece played through together. Plan B is the same programme over 90 minutes, with more time on the basics and the piece. Plan C, for groups of 10 or more, is a 75-minute session followed by a 15-minute live performance by three players." },
      { q: "Which language is it in?", a: "Japanese and English. Two instructors lead the session and one of them teaches in English." },
      { q: "We have never played an instrument. Is that a problem?", a: "No. The piece is taught from nothing, section by section, and the instructors set it to the group in front of them. Most guests are holding taiko sticks for the first time." },
      { q: "How big a group can you take?", a: "From 5 to 40 guests in the studio. For larger groups the troupe can come to you: it has run this session for as many as 330 people at once. Tell us your numbers and venue and we plan it with them." },
      { q: "Can we have a performance only, for an event?", a: "Yes. For conferences, incentives and receptions the troupe also performs without the hands-on session. Send us the date, the venue and the length you have in mind and we reply with a proposal." },
      { q: "Can some of us just watch?", a: "Yes. Companions who watch without playing are welcome for a small per-person charge; tell us how many when you request." },
      { q: "What should we wear?", a: "Clothes you can move in. Shoes come off at the studio door, and sticks are provided. A happi coat and sash can be rented if you would like to play in one." },
      { q: "How do we get there?", a: "Take the Osaka Metro Midosuji line to Nagai, about 15 minutes from Namba; the studio is about five minutes on foot from exit 4. One minibus can park at the studio, and coaches use the car park at Nagai Park." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the date; from 14 to 8 days before, 50%; from 7 days before to the day, including no-shows, the full price. Days are counted in Japan time." },
      { q: "How does booking work?", a: "Choose a plan, a date and a time and send a request; it costs nothing. We confirm with the troupe and reply, usually within 48 hours, with the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Open the session the Japanese way, seated, with a bow", "Watch the troupe's players perform a few metres away", "Learn the stance, the grip and the strokes at a drum of your own", "Build one piece with your group and play it through together"],
    master: { title: "Your teachers", bio: "Players from a professional taiko troupe founded in Osaka in 1998, known for fast, dynamic playing that draws on the formal beauty of Japan's stage arts. The troupe performs across Japan and abroad, plays for schools and events, teaches weekly classes in this studio, and has led this session for groups of up to 330 people.", quote: "" },
    itinerary: ["0:00 — Arrive at the studio", "0:05 — The greeting and a short performance", "0:15 — Stance, grip and the first strokes", "0:25 — Learn the piece", "0:45 — Play it through together", "0:55 — Group photo", "1:00 — End of the session (Plan B: 1:30)"],
    goodToKnow: ["Groups of 5 or more; up to 40 in the studio, larger groups at your venue on request.", "60 minutes (Plan A) or 90 minutes (Plan B); a plan with a mini live is quoted on request.", "Taught in Japanese and English. Sticks are provided; shoes come off at the door.", "Cancellation charges start 14 days before the date."],
    story: { heading: "Why a drum works for a team", body: "A taiko piece is simple enough to learn in an hour and impossible to fake. Nobody can carry it for the others; the room either lands on the beat together or it does not. That is why companies bring their teams here, and why a group that walked in as colleagues, or as three generations of one family, tends to walk out a little louder than it arrived." },
  },
  {
    // Blacksmithing sessions at the public blacksmith hall in Sanjo, Niigata.
    // Built 2026-12-24 as a preview from Richard's brief (Slack, 2026-12-23)
    // and the hall's public pages. The hall is a public facility whose fees
    // are set by ordinance, so the wholesale price equals its published
    // out-of-city fee: nail ¥770, letter opener ¥2,200, knife sharpening ¥770
    // (own knife), knife finishing ¥3,300 plus the blade (¥7,700 / ¥11,000 /
    // ¥12,100). Selling prices leave KAMEHAME 20% of the selling price
    // (cost ÷ 0.8, the owner's rule of 2026-12-24): ¥1,000 / ¥2,750 / ¥1,000 /
    // ¥13,750, and +¥4,125 / +¥5,500 for the other two blades. The trial knife-making session (2–3 hours) has no
    // confirmed price, capacity or age: offered on request. English-speaking
    // staff handle up to six guests; larger groups come with an interpreter.
    // To confirm with the hall before publishing: opening hours, cancellation
    // terms, our booking deadline, the trial session, and use of its photos.
    // The hall's name, address and phone stay off the page.
    slug: "sanjo-blacksmith-workshop", city: "niigata", category: "knife-making", bookingType: "request", status: "preview",
    title: "Blacksmith Workshop in Sanjo, Niigata: Forge a Nail, a Letter Opener or Finish Your Own Knife",
    tagline: "Half an hour at the forge in Sanjo, the town that has made Japan's blades and tools for four centuries. Heat iron in the fire and hammer it into a square Japanese nail, draw a nail out into a letter opener, or put the edge on a kitchen knife and take it home. Taught by the hall's own instructors, in English for small groups.",
    overview: [
      "Sanjo, in Niigata, is where much of Japan's hardware comes from: kitchen knives, chisels, planes, shears. It began with nails. Farmers along the river took up nail-making in the seventeenth century, and the town's smiths still forge the square-shanked Japanese nails used to restore shrines, temples and castles. The city keeps a working forge hall near the station where anyone can pick up a hammer, with staff and volunteer instructors who know the trade.",
      "You choose what to make. The Japanese nail is pure forging: iron heated until it glows, then struck on the anvil into a point and a head. The letter opener starts from a long nail and adds twisting, grinding and polishing. Knife finishing is the last step of knife-making: you buy a blade that has been forged and rough-ground, put the edge on it by hand at the whetstones, and leave with a knife for your kitchen. Each takes about half an hour for one person, and what you make is yours to keep.",
    ],
    duration: "About 30 minutes each (longer for a group)", price: "¥1,000", priceUnit: "person", group: "1–15 guests (English-speaking staff for up to 6)", ages: "Ages 10 and over", area: "Sanjo, Niigata (3 minutes on foot from Kita-Sanjo station; 10 minutes by car from the Tsubame-Sanjo Shinkansen station)",
    img: "/images/partner-listings/sanjo-blacksmith/hammering.webp", alt: "Guests in aprons and gloves holding glowing iron on the anvil with tongs",
    gallery: [
      { img: "/images/partner-listings/sanjo-blacksmith/forge-fire.webp", alt: "Tongs resting in the coals of the forge, flames rising between the firebricks" },
      { img: "/images/partner-listings/sanjo-blacksmith/japanese-nail.webp", alt: "A finished square-shanked Japanese nail leaning on a block of timber" },
      { img: "/images/partner-listings/sanjo-blacksmith/family-at-the-anvil.webp", alt: "A family at the anvil, an instructor guiding a child's hammer beside the forge" },
      { img: "/images/partner-listings/sanjo-blacksmith/whetstones.webp", alt: "Hands working knives across whetstones at the sharpening benches" },
      { img: "/images/partner-listings/sanjo-blacksmith/knife-blanks.webp", alt: "Five rough-ground knife blades before their edges are put on" },
      { img: "/images/partner-listings/sanjo-blacksmith/finished-knives.webp", alt: "Three finished kitchen knives with different wooden handles" },
    ],
    galleryNote: "Photos from the hall.",
    partySize: { min: 1, max: 15, default: 2 },
    pricing: { plans: [{ id: "nail", regular: 1000 }, { id: "opener", regular: 2750 }, { id: "sharpening", regular: 1000 }, { id: "knife", regular: 13750 }], planNoun: "plan" },
    planText: {
      nail: { label: "Japanese nail", name: "Forge a Japanese nail", performers: "About 30 minutes · forging", blurb: "Heat the iron and hammer it into a square-shanked nail of the kind used in shrines and temples. The purest taste of forging, and the place to start." },
      opener: { label: "Letter opener", name: "Forge a letter opener from a nail", performers: "About 30 minutes · forging, twisting, grinding, polishing", blurb: "Draw a long nail out on the anvil, twist the handle, then grind and polish the blade. More of the smith's trade in one piece." },
      sharpening: { label: "Knife sharpening", name: "Knife sharpening lesson", performers: "About 30 minutes · bring your own knife", blurb: "Learn to sharpen on Japanese whetstones with a knife you bring, wrapped safely. Useful if you have just bought one in town." },
      knife: { label: "Knife finishing", name: "Finish your own kitchen knife", performers: "About 30 minutes · the knife is yours", blurb: "Put the edge on a 165 mm santoku that has been forged and rough-ground, and take it home. The price includes the standard blade, white steel with a black forged finish; two other steels are optional extras." },
    },
    plansLead: "Choose what to make in the booking box. Prices are per person, tax included. Everyone in your group takes the same plan; tell us in the notes if you would like to mix them.",
    availability: { daily: false, startTimes: ["09:00", "09:30", "10:00", "10:30", "11:00", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"], defaultTime: "10:00", cutoffDays: 7, cutoffTime: "18:00", closedWeekdays: [1], closed: [{ from: "12-29", to: "01-03" }] },
    timeLabel: "Preferred start time",
    availabilityNote: "Closed on Mondays (when a Monday is a public holiday, the hall closes on the next weekday instead) and from 29 December to 3 January. On other days, sessions start between 9:00 and 11:00 or between 13:00 and 15:30. The hall is also used by schools and groups, so we confirm your date and time before the booking is final. Requests close seven days before the date; groups of ten or more need a month.",
    scheduleNote: "The Japanese nail, about 30 minutes for one person. A group takes turns at the anvils and can take up to two hours.",
    taxIncluded: true,
    interpreter: false,
    langTag: "English-speaking staff for groups of up to 6",
    skipSiteFaq: true,
    map: { lat: 37.6326, lng: 138.9558, zoom: 15 },
    mapNote: "The pin marks Kita-Sanjo station on the JR Yahiko line; the hall is about three minutes on foot from there. The exact address comes with your confirmation.",
    cancellation: "Free cancellation until 3 days before your session, Japan time. From 2 days before to the day, including no-shows, the full price is charged. If the hall has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 3, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Instruction at the forge · Materials and tools · What you make is yours to keep",
    highlights: [
      { icon: "spark", title: "Real fire, real iron", body: "Not a demonstration. You hold the tongs, take the iron from the coals while it glows, and shape it with your own hammer blows." },
      { icon: "brush", title: "In the town that makes the blades", body: "Sanjo has forged nails, knives and carpenters' tools for four hundred years. The instructors are the hall's staff and local volunteers who keep the nail-making craft alive." },
      { icon: "chat", title: "Taught in English for small groups", body: "Several of the staff speak English and teach groups of up to six directly. Larger groups come with an interpreter we arrange." },
    ],
    included: [
      "A hands-on session with the hall's instructors (about 30 minutes per person)",
      "Iron, fuel and the use of the forge, anvils, hammers and whetstones",
      "An apron and gloves for the session",
      "What you make: the nail, the letter opener, or the finished knife",
      "Tax included",
    ],
    notIncluded: [
      "A knife for the sharpening lesson (bring your own, wrapped safely)",
      "Other blades for knife finishing: blue steel with stainless cladding or SLD steel with a hammered finish (optional extras), and premium handles (ask us)",
      "An interpreter for groups of 7 or more (required; quoted with your request)",
      "Transport to Sanjo",
    ],
    addOns: [
      { id: "blade-aogami", name: "Knife finishing: blue steel blade, stainless clad", description: "For the knife finishing plan. A santoku in Aogami blue steel, which holds its edge longer, clad in stainless steel with a pear-skin finish. Per knife.", price: 4125, perGuest: true },
      { id: "blade-sld", name: "Knife finishing: SLD steel blade, hammered finish", description: "For the knife finishing plan. A santoku in SLD steel, clad in stainless with a hammered finish: resists rust and is easy to sharpen. Per knife.", price: 5500, perGuest: true },
      { id: "knife-making", name: "Knife-making session, 2–3 hours (trial programme)", description: "A longer session in which you make a knife, run on a trial basis from 9:00 or 13:00 on limited dates. Price and availability are confirmed with your request." },
      { id: "interpreter", name: "Interpreter for groups of 7 or more", description: "The staff teach up to six guests in English. For seven or more we arrange an interpreter who stays with your group. Quoted with your request." },
    ],
    schedule: [
      { time: "0:00", title: "Arrive at the hall", body: "Apron and gloves on, and a short safety briefing at the forge." },
      { time: "0:05", title: "Heat the iron", body: "The iron goes into the coals until it glows orange.", img: "/images/partner-listings/sanjo-blacksmith/forge-fire.webp" },
      { time: "0:10", title: "Hammer on the anvil", body: "Take it out with the tongs and strike it into a tapering square shank, back to the fire whenever it cools.", img: "/images/partner-listings/sanjo-blacksmith/hammering.webp" },
      { time: "0:20", title: "Form the head", body: "The top is bent and flattened into the nail's head, the part that shows in a finished building." },
      { time: "0:25", title: "Cool it and it is yours", body: "The nail is quenched and handed to you.", img: "/images/partner-listings/sanjo-blacksmith/japanese-nail.webp" },
      { time: "0:30", title: "End of the session", body: "The letter opener adds twisting, grinding and polishing in the same half hour; knife finishing and sharpening take place at the whetstones." },
    ],
    venue: {
      known: ["A public blacksmith hall run by the city of Sanjo, Niigata: about three minutes on foot from Kita-Sanjo station on the JR Yahiko line", "About 10 minutes by car from Tsubame-Sanjo station on the Joetsu Shinkansen (about two hours from Tokyo) and from the Sanjo-Tsubame interchange", "A working forge: wear closed shoes and clothes you do not mind marking, in cotton rather than synthetics", "Shared with other visitors, schools and groups on the day"],
      afterBooking: ["The hall's address", "Directions from Tsubame-Sanjo station and from Niigata", "A contact number for the day"],
      img: "/images/partner-listings/sanjo-blacksmith/family-at-the-anvil.webp", alt: "The forge floor, with an anvil beside the firebrick hearth", caption: "none",
    },
    replyNote: "We reply after the hall confirms your date and time; usually within 48 hours",
    notesLabel: "What each of you would like to make, ages of children, and anything else (optional)",
    notesHint: "e.g. two of us the letter opener, one the knife with the blue steel blade; a child of eleven; we are a group of nine",
    flow: [
      { title: "Choose what to make, a date and a time", body: "Pick a date at least seven days ahead and a preferred start time, and tell us how many of you there are. Groups of ten or more: a month ahead." },
      { title: "We check with the hall", body: "The hall also hosts schools and groups, so we confirm your slot and the instructors and reply, usually within 48 hours, with the price for your group." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address and meeting details come with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "Per person, tax included: the Japanese nail ¥1,000, the letter opener ¥2,750, the knife sharpening lesson ¥1,000, and knife finishing ¥13,750 including the standard blade. For knife finishing, the blue steel blade adds ¥4,125 and the SLD steel blade ¥5,500. Groups of 13 or more are quoted individually." },
      { q: "Which should I choose?", a: "The Japanese nail is the simplest and the most direct: fire, hammer, anvil. The letter opener asks for a little more and gives you something to use at your desk. Knife finishing has no forging; it is patient work at the whetstones, and you leave with a kitchen knife." },
      { q: "Is it in English?", a: "Yes for small groups. Several of the hall's staff speak English and teach groups of up to six directly. For seven or more guests an interpreter comes with you; we arrange one and quote it with your request." },
      { q: "Is it safe? I have never done anything like this.", a: "An instructor stands beside you the whole time and sets the work to your strength. You wear an apron and gloves and handle the iron with tongs. The iron and the forge are extremely hot, so children need an adult with them." },
      { q: "Can children take part?", a: "From age ten (the fourth year of Japanese elementary school). Tell us the ages of any younger children and we check with the hall." },
      { q: "How many of us can take part?", a: "About 15 at a time for the Japanese nail, 12 for the letter opener and 8 for knife sharpening or knife finishing. A group takes turns at the anvils, so allow up to two hours. For ten or more guests, ask us a month ahead." },
      { q: "Can I take a knife home on the plane?", a: "Yes, in checked luggage, never in the cabin. Keep it wrapped, and check your own country's rules on bringing a kitchen knife home." },
      { q: "Can I make a knife from the start?", a: "The hall runs a longer knife-making session of two to three hours on a trial basis, starting at 9:00 or 13:00 on limited dates. Tick the option when you request and we confirm the price and the dates with the hall." },
      { q: "How do I get there?", a: "Take the Joetsu Shinkansen from Tokyo to Tsubame-Sanjo, about two hours, then a taxi for about ten minutes. The hall is also three minutes on foot from Kita-Sanjo station on the JR Yahiko line. Directions come with your confirmation." },
      { q: "When is it closed?", a: "Mondays (when a Monday is a public holiday, the next weekday instead) and from 29 December to 3 January. On other days sessions start between 9:00 and 11:00 or between 13:00 and 15:30." },
      { q: "What is the cancellation policy?", a: "Free until 3 days before your session, Japan time. From 2 days before to the day, including no-shows, the full price." },
      { q: "How does booking work?", a: "Choose a plan, a date and a time and send a request; it costs nothing. We confirm with the hall and reply, usually within 48 hours. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Take glowing iron from the forge with tongs", "Hammer it on the anvil into a Japanese nail or a letter opener", "Or put the edge on a kitchen knife at the whetstones", "Take what you made home with you"],
    master: { title: "Your teachers", bio: "The staff of Sanjo's public blacksmith hall and volunteer instructors from a local group that keeps the craft of the Japanese nail alive. The hall was built by the city to pass on the trade that made the town, and teaches schoolchildren, local people and visitors at the same anvils.", quote: "" },
    itinerary: ["0:00 — Arrive at the hall", "0:05 — Heat the iron", "0:10 — Hammer on the anvil", "0:20 — Form the head", "0:25 — Cool it and it is yours", "0:30 — End of the session"],
    goodToKnow: ["About 30 minutes for one person; a group takes turns and can take up to two hours.", "Ages 10 and over. English-speaking staff for up to 6 guests; larger groups come with an interpreter.", "Closed Mondays and 29 December to 3 January.", "Wear closed shoes and cotton clothes you do not mind marking."],
    story: { heading: "A town that began with a nail", body: "A Japanese nail has a square shank, tapered by hand, and no two are quite alike: carpenters restoring a temple order them to fit the timber in front of them. Sanjo's smiths have made them since farmers along the river took up the hammer in the seventeenth century, and the knives, chisels and planes the town is known for all grew from that. Half an hour at the anvil will not make you a smith. It will show you why the work takes ten years to learn." },
  },
  {
    // Metal chasing at a temple-fittings (kazari-kanagu) workshop in Takeda,
    // Fushimi, Kyoto. Built 2026-12-26 as a preview from Richard's brief
    // (Slack, 2026-12-26), the Kyoto city tourism listing and the twenty
    // photos the workshop supplied with permission to use them, checked
    // against the workshop's own site (its regular sessions are Tuesdays
    // and Fridays at 10:00; other days by arrangement). Wholesale ¥5,000 per person, tax included (its direct price);
    // selling price cost ÷ 0.8 = ¥6,250. Up to four guests; booking and free
    // cancellation until 15:00 the day before, no refund after. No fixed
    // dates: weekdays 8:00–17:00, each request checked with the workshop.
    // The workshop speaks Japanese only; we arrange the interpreter (cost not
    // given: quoted). The art panel is the second plan: wholesale ¥8,000
    // (Richard, 2026-12-26), selling ¥10,000, about 2 hours. The workshop's name, address, phone and brand
    // stay off the page.
    slug: "kyoto-buddha-amulet-metal-chasing", city: "kyoto", category: "metalwork", bookingType: "request", status: "preview",
    title: "Make a Great Buddha Amulet: Metal Chasing at a Temple-Fittings Workshop in Kyoto",
    tagline: "About an hour and a half in a working Kyoto workshop that makes the gilded metal fittings of temples, shrines and household altars. Hear what the fittings are for, walk through the workshop, then take a hammer and punches to a copper plate bearing the Great Buddha: chase your own pattern into the background, rivet on the ornaments you choose, and take the amulet home. Up to four guests.",
    overview: [
      "Look closely at a temple door, a shrine's eaves or a family altar in Japan and you will find kazari-kanagu: small plates of copper and brass, chased with patterns and often gilded, that protect the wood and finish the building. Kyoto, with its temples, is where much of it is made. This workshop in the south of the city started in 1967 making hanging lanterns and now produces fittings for altars, ritual objects and temple and shrine buildings, more than three thousand kinds so far.",
      "The session begins with the real thing: pieces from the workshop's own production and what each is for, then a walk past the benches where they are made. For the amulet you are given a round copper plate on which the Great Buddha has already been chased. The background is yours. You strike patterns into it with steel punches and a hammer, the same way the artisans work, choose small ornaments for the Buddha's head and the pedestal, such as flowers, clouds and lotus leaves, and fix them to the plate with rivets. No two come out alike.",
    ],
    duration: "About 1.5 hours (amulet) or 2 hours (art panel)", price: "¥6,250", priceUnit: "person", group: "1–4 guests", ages: "Recommended for ages 10 and over; younger children may come along and watch", area: "Takeda, Fushimi-ku, Kyoto (about 8 minutes by taxi from Kyoto Station)",
    img: "/images/partner-listings/kyoto-metal-chasing/chasing-hammer.webp", alt: "Hands holding a steel punch to a copper disc while a hammer comes down on it",
    gallery: [
      { img: "/images/partner-listings/kyoto-metal-chasing/finished-amulet.webp", alt: "A finished copper amulet: the Great Buddha among chased stars with a lotus and other ornaments riveted on" },
      { img: "/images/partner-listings/kyoto-metal-chasing/chasing-close.webp", alt: "A punch set on the copper plate, the background already covered in small chased marks" },
      { img: "/images/partner-listings/kyoto-metal-chasing/ornament-parts.webp", alt: "Small copper ornaments laid out around an amulet: flowers, fish, a turtle, clouds" },
      { img: "/images/partner-listings/kyoto-metal-chasing/fixing-rivet.webp", alt: "Hands fitting an ornament to the amulet with a rivet" },
      { img: "/images/partner-listings/kyoto-metal-chasing/background-patterns.webp", alt: "Four amulets side by side, each with a different chased background" },
      { img: "/images/partner-listings/kyoto-metal-chasing/buddha-plate.webp", alt: "The copper plate as you receive it: the Great Buddha chased, the background still plain" },
      { img: "/images/partner-listings/kyoto-metal-chasing/art-panel-heart.webp", alt: "An art panel: a heart built from dozens of small copper fittings on blue felt" },
    ],
    galleryNote: "Photos from the workshop.",
    partySize: { min: 1, max: 4, default: 2 },
    pricing: { plans: [{ id: "amulet", regular: 6250 }, { id: "panel", regular: 10000 }], planNoun: "plan" },
    planText: {
      amulet: { label: "Great Buddha amulet", name: "Great Buddha amulet (metal chasing)", performers: "About 1.5 hours · chasing and riveting", blurb: "Chase your own pattern into the background of a copper plate bearing the Great Buddha, then rivet on the ornaments you choose. The amulet goes home with you." },
      panel: { label: "Art panel", name: "Art panel of metal fittings", performers: "About 2 hours · arranging and riveting", blurb: "Arrange around fifty small fittings inside a 30 cm template (circle, heart, torii gate or swan) on a navy or white panel, then fix each one with a rivet and a hammer. The panel goes home with you." },
    },
    plansLead: "Choose what to make in the booking box. Prices are per person, tax included; everyone in your group takes the same plan. Both begin with the introduction and the workshop tour.",
    availability: { daily: false, startTimes: ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00"], defaultTime: "10:00", cutoffDays: 1, cutoffTime: "15:00", closedWeekdays: [0, 6], closed: [{ from: "12-29", to: "01-05" }] },
    timeLabel: "Preferred start time",
    availabilityNote: "Weekdays only, with a start between 9:00 and 15:00; the workshop is closed on Saturdays, Sundays and public holidays, and over the New Year holiday (29 December to 5 January). There are no fixed dates: we ask the workshop about the day and time you would like and confirm in our reply. Requests close at 15:00 the day before.",
    scheduleNote: "The Great Buddha amulet, about 1.5 hours. The art panel follows the same order and takes about 2 hours. The making can run about 30 minutes shorter or longer, so leave time after it.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In Japanese. An English interpreter can join your group for ¥20,000.",
    skipSiteFaq: true,
    map: { lat: 34.9623, lng: 135.757, zoom: 15 },
    mapNote: "The pin marks Kuinabashi station on the Karasuma subway line; the workshop is about nine minutes on foot from there, or about eight minutes by taxi from Kyoto Station. The exact address comes with your confirmation.",
    cancellation: "Free cancellation until 15:00 on the day before your session, Japan time. After that, and for no-shows, there is no refund. If the workshop has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 1, rate: 0 }, { until: 0, rate: 100 }],
    cancellationCutoffTime: "15:00",
    includedShort: "Talk and workshop tour · Materials and tools · What you make is yours to take home",
    highlights: [
      { icon: "brush", title: "The craft behind Kyoto's temples", body: "Kazari-kanagu are the chased metal fittings on temple doors, shrine eaves and family altars. You learn the craft where it is practised, from the people who make them." },
      { icon: "spark", title: "Hammer and punch, your own pattern", body: "The Great Buddha is already on the plate. The background is yours to chase, mark by mark, and the ornaments are yours to choose and rivet on." },
      { icon: "group", title: "Four guests at most", body: "A small bench session with the artisans beside you, from one guest to four. It suits a couple, a family with older children or a few friends." },
    ],
    included: [
      "An introduction to kazari-kanagu with real pieces, and a tour of the workshop",
      "The copper plate or panel, ornaments, rivets and the use of the tools",
      "Guidance from the workshop's artisans throughout",
      "What you make: the amulet or the art panel",
      "Tax included",
    ],
    notIncluded: [
      "Optional English interpreting (¥20,000 per group)",
      "Anything you buy from the workshop's own range afterwards",
      "Transport to the workshop",
    ],
    addOns: [
      { id: "interpreter", name: "English interpreter (per group)", description: "An English interpreter joins you for the entire workshop. The optional fee is ¥20,000 for the whole group, regardless of group size.", price: 20000, perGuest: false },
    ],
    schedule: [
      { time: "0:00", title: "What kazari-kanagu are", body: "The history and the purpose of the fittings on temples, shrines and altars, with real pieces to handle." },
      { time: "0:15", title: "Through the workshop", body: "Past the benches where the fittings are made: the tools, the techniques and the work in progress." },
      { time: "0:30", title: "Chase the background", body: "With steel punches and a hammer, strike your own pattern into the copper around the Great Buddha.", img: "/images/partner-listings/kyoto-metal-chasing/chasing-close.webp" },
      { time: "1:00", title: "Choose and rivet the ornaments", body: "Pick the small fittings you like for the Buddha's head and the pedestal, and fix them to the plate.", img: "/images/partner-listings/kyoto-metal-chasing/ornament-parts.webp" },
      { time: "1:20", title: "Questions and a look at the shop", body: "Time to talk with the artisans. If you wish, the workshop's own pieces, made with the same techniques, are on sale." },
      { time: "1:30", title: "End of the session", body: "Your amulet goes home with you.", img: "/images/partner-listings/kyoto-metal-chasing/finished-amulet.webp" },
    ],
    venue: {
      known: ["A working metal-fittings workshop in Takeda, Fushimi-ku, in the south of Kyoto", "About 8 minutes by taxi from the Hachijo exit of Kyoto Station", "About 9 minutes on foot from Jujo or Kuinabashi station on the Karasuma subway line, or 10 minutes from Kamitobaguchi station on the Kintetsu Kyoto line", "Younger children may come along and watch at no charge; the making is recommended from age 10"],
      afterBooking: ["The workshop's address", "Directions from Kyoto Station and from the subway", "A contact number for the day"],
      img: "/images/partner-listings/kyoto-metal-chasing/buddha-plate.webp", alt: "The copper plate bearing the Great Buddha, before the background is chased", caption: "none",
    },
    replyNote: "We reply after the workshop confirms your day and time; usually within 48 hours",
    notesLabel: "Children's ages, whether you need the interpreter, and anything else (optional)",
    notesHint: "e.g. a child of eleven takes part and a five-year-old watches; we would like the interpreter; a swan on a navy panel",
    flow: [
      { title: "Choose a weekday and a time", body: "Choose the amulet or the art panel, pick the day and start time you would like, up to 15:00 the day before, and tell us how many of you will take part." },
      { title: "We check with the workshop", body: "There are no fixed dates, so we ask the artisans about your slot and reply, usually within 48 hours, with the price including the interpreter if you need one." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "Per person, tax included: the Great Buddha amulet ¥6,250 and the art panel ¥10,000. Both include the introduction, the workshop tour, materials and tools, and what you make. Optional English interpreting costs an additional ¥20,000 per group." },
      { q: "Do I need an interpreter?", a: "The session is in Japanese. An English interpreter joins you for the entire workshop. The optional fee is ¥20,000 for the whole group, regardless of group size." },
      { q: "Is it difficult? Do I need to be good with my hands?", a: "No. The Great Buddha is already chased into the plate; you work on the background and the ornaments, with an artisan beside you. Each strike leaves a small mark, and the pattern builds from there." },
      { q: "What do I take home?", a: "A round copper amulet with the Great Buddha at its centre, your own pattern in the background and the ornaments you chose riveted on." },
      { q: "Can children take part?", a: "The making is recommended from about age 10 (the upper years of elementary school), at the same price as adults. Younger children may come along and watch at no charge, but do not take part." },
      { q: "How many of us can come?", a: "From one guest to four at a time." },
      { q: "What is the art panel?", a: "A second project the workshop offers: about fifty small fittings arranged inside a 30 cm template in the shape of a circle, heart, torii gate or swan, on a navy or white panel, each fixed with a rivet. It takes about two hours and costs ¥10,000 per person; choose it as your plan in the booking box." },
      { q: "When does it run?", a: "On weekdays, starting between 9:00 and 15:00. The workshop is closed on Saturdays, Sundays and public holidays, and from 29 December to 5 January. We confirm the day and time with the workshop for each request." },
      { q: "How do I get there?", a: "About 8 minutes by taxi from the Hachijo exit of Kyoto Station, or about 9 minutes on foot from Jujo or Kuinabashi station on the Karasuma subway line. Directions come with your confirmation." },
      { q: "What is the cancellation policy?", a: "Free until 15:00 on the day before your session, Japan time. After that, and for no-shows, there is no refund." },
      { q: "How does booking work?", a: "Choose a day and a time and send a request by 15:00 the day before; it costs nothing. We confirm with the workshop and reply, usually within 48 hours. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Handle real temple and altar fittings and hear what they are for", "Walk through the workshop where they are made", "Chase your own pattern into copper with hammer and punch", "Rivet on the ornaments you choose and take the amulet home"],
    master: { title: "Your teachers", bio: "The artisans of a Kyoto workshop founded in 1967 as a maker of hanging lanterns. Today it produces metal fittings for Buddhist altars, ritual objects, and temple and shrine buildings, more than three thousand kinds to date, and opens its benches to visitors a few at a time.", quote: "" },
    itinerary: ["0:00 — What kazari-kanagu are", "0:15 — Through the workshop", "0:30 — Chase the background", "1:00 — Choose and rivet the ornaments", "1:20 — Questions and a look at the shop", "1:30 — End of the session"],
    goodToKnow: ["Amulet about 1.5 hours, art panel about 2 hours; the making can run 30 minutes either way.", "1–4 guests. Recommended from age 10; younger children may watch.", "Weekdays only; request by 15:00 the day before.", "In Japanese. An English interpreter can join your group for ¥20,000."],
    story: { heading: "The metal you have already seen", body: "Visitors to Kyoto photograph kazari-kanagu all day without knowing the word: the gilt plates on a temple's great doors, the caps on the ends of its rafters, the tracery on an altar. Each is cut, chased and finished by hand in workshops like this one, mostly unseen. An hour and a half at the bench does not teach the craft. It changes what you notice at the next temple gate." },
  },
  {
    // Factory visit at a hand-stretched Handa somen maker in Tsurugi,
    // Tokushima. Built 2026-12-26 as a preview from Richard's brief (Slack,
    // 2026-12-26) and the maker's public site, whose content and photos it
    // has agreed we may use. Wholesale (its direct price): adult ¥4,000,
    // ages 3 to elementary school ¥2,000, under 3 free; not yet finally
    // confirmed with the maker. Selling price cost ÷ 0.8: ¥5,000 / ¥2,500,
    // provisional. About two hours, weekdays 13:00–15:00. Not stated in the
    // brief and provisional here: group size, booking deadline, cancellation
    // terms and the language of the tour. The maker's name, address and
    // phone stay off the page. The free places for creators are internal.
    slug: "tokushima-handa-somen-factory-visit", city: "tokushima", category: "cooking", bookingType: "request", status: "preview",
    title: "Handa Somen Factory Visit in Tokushima: Separate the Noodles by Hand and Taste Them Fresh",
    tagline: "Two hours at a hand-stretched noodle maker in the mountains of Tokushima. Explore the factory with Japanese-speaking staff, take the long bamboo chopsticks and part the hanging noodles yourself, then sit down to fresh somen that never leaves the factory, side by side with the dried kind. A pack of somen goes home with you.",
    overview: [
      "Handa somen is the odd one out among Japan's fine wheat noodles: thicker than any other somen, with a firm bite that survives the pot. It has been made for about three hundred years in Handa, a valley below Mount Tsurugi where cold wind comes down off the Shikoku mountains and the Yoshino river runs clear. The work still takes two days. Dough is kneaded with salt water mixed to the morning's weather, twisted, rested, drawn out a little, rested again, and finally hung in long curtains to dry.",
      "The visit takes you onto that floor. Factory staff explain each stage in Japanese, and at the drying racks you do one of them yourself: hashi-ire, sliding a pair of long bamboo chopsticks into the hanging noodles and parting them strand from strand so they dry without sticking. It is a job no machine does. Then comes the tasting. Before it is dried the noodle is soft and springy, and this fresh somen is eaten only at the factory; you try it beside the dried somen made from the same dough, and leave with a pack to cook at home.",
    ],
    duration: "About 2 hours", price: "¥5,000", priceUnit: "person", group: "1–10 guests", ages: "All ages; children 3 to 12 at the child price, under 3 free", area: "Handa, Tsurugi, Tokushima (16 minutes by car from Awa-Handa station)",
    img: "/images/partner-listings/tokushima-somen/separating-noodles.webp", alt: "A noodle maker in cap and mask parting a curtain of hanging somen with long bamboo chopsticks",
    gallery: [
      { img: "/images/partner-listings/tokushima-somen/chopsticks-close.webp", alt: "Hands sliding bamboo chopsticks between strands of hanging somen" },
      { img: "/images/partner-listings/tokushima-somen/drying-aisle.webp", alt: "A worker in the aisle between tall racks of drying somen" },
      { img: "/images/partner-listings/tokushima-somen/dough.webp", alt: "Dough being lifted from the kneading tub" },
      { img: "/images/partner-listings/tokushima-somen/resting-on-rods.webp", alt: "Ropes of dough wound in figures of eight between two rods, resting before they are drawn out" },
      { img: "/images/partner-listings/tokushima-somen/served-somen.webp", alt: "A bowl of thick Handa somen with small dishes around it" },
    ],
    galleryNote: "Photos from the maker.",
    partySize: { min: 1, max: 10, default: 2 },
    availability: { daily: false, startTimes: ["13:00"], defaultTime: "13:00", cutoffDays: 3, cutoffTime: "18:00", closedWeekdays: [0, 6] },
    timeLabel: "Start time",
    availabilityNote: "Weekdays from 13:00 to 15:00. The factory is closed on Saturdays, Sundays and public holidays, and over its summer and New Year breaks; we confirm your date with the maker. Requests close three days before the date.",
    scheduleNote: "A guide to the two hours; the order follows the day's production.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In Japanese. An English interpreter can join your group for ¥20,000.",
    skipSiteFaq: true,
    map: { lat: 34.041, lng: 134.0364, zoom: 13 },
    mapNote: "The pin marks Awa-Handa station on the JR Tokushima line; the factory is 16 minutes from there by car, with free parking for five cars. The exact address comes with your confirmation.",
    cancellation: "Free cancellation until 3 days before your visit, Japan time. From 2 days before to the day, including no-shows, the full price is charged. If the maker has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 3, rate: 0 }, { until: 0, rate: 100 }],
    includedShort: "Factory tour in Japanese · Parting the noodles yourself · Fresh and dried somen tasting · Somen to take home",
    highlights: [
      { icon: "brush", title: "A job no machine does", body: "Hashi-ire: you slide long bamboo chopsticks into a curtain of hanging noodles and part them strand from strand, as the makers do every day." },
      { icon: "meal", title: "Fresh somen, only here", body: "Before drying, the noodle is soft and springy. It is eaten only at the factory, and you taste it beside the dried somen made from the same dough." },
      { icon: "spark", title: "Three hundred years in one valley", body: "Thicker and firmer than any other somen, made over two days in a mountain valley of Tokushima by the same hand-stretching method since the Edo period." },
    ],
    included: [
      "A factory tour led in Japanese by factory staff",
      "The hashi-ire experience at the drying racks",
      "A tasting of fresh somen and dried somen, side by side",
      "A pack of somen to take home",
      "Tax included",
    ],
    notIncluded: [
      "Optional English interpreting (¥20,000 per group)",
      "Transport to the factory (16 minutes by car from Awa-Handa station; free parking for five cars)",
    ],
    addOns: [
      { id: "interpreter", name: "English interpreter (per group)", description: "An English interpreter joins you for the two-hour factory visit. The optional fee is ¥20,000 for the whole group, regardless of group size.", price: 20000, perGuest: false },
    ],
    schedule: [
      { time: "13:00", title: "Arrive at the factory", body: "Meet the factory team and hear how Handa somen came to be thicker than every other somen." },
      { time: "13:15", title: "Through the factory", body: "Follow the noodle through its stages: kneading, twisting, resting and drawing out.", img: "/images/partner-listings/tokushima-somen/dough.webp" },
      { time: "13:50", title: "Part the noodles yourself", body: "At the drying racks, take the bamboo chopsticks and separate the hanging strands.", img: "/images/partner-listings/tokushima-somen/chopsticks-close.webp" },
      { time: "14:20", title: "Fresh against dried", body: "Taste the fresh somen served only at the factory, then the dried somen, and compare.", img: "/images/partner-listings/tokushima-somen/served-somen.webp" },
      { time: "15:00", title: "End of the visit", body: "A pack of somen goes home with you." },
    ],
    venue: {
      known: ["A working somen factory in Handa, Tsurugi, in the mountains of western Tokushima, at the foot of Mount Tsurugi", "16 minutes by car from Awa-Handa station on the JR Tokushima line; a car or taxi is needed", "Free parking for five cars", "A food factory: you may be asked to wear a cap and coat on the floor"],
      afterBooking: ["The factory's address", "Directions by car and from the station", "A contact number for the day"],
      img: "/images/partner-listings/tokushima-somen/drying-aisle.webp", alt: "Tall racks of drying somen on the factory floor", caption: "none",
    },
    replyNote: "We reply after the maker confirms your date; usually within 48 hours",
    notesLabel: "Children's ages, allergies, whether you need the interpreter, and anything else (optional)",
    notesHint: "e.g. two adults and children aged 4 and 9; we come by rental car; we would like the interpreter",
    flow: [
      { title: "Choose a weekday and send your request", body: "Pick a date at least three days ahead and tell us how many adults and children will come, with the children's ages." },
      { title: "We check with the maker", body: "We confirm the date with the factory and reply, usually within 48 hours, with the price for your party." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "¥5,000 per adult and ¥2,500 per child aged 3 to 12 (to the end of elementary school), tax included. Children under 3 are free. The estimate in the booking box counts everyone as an adult; we adjust for children in our reply." },
      { q: "What is hashi-ire?", a: "The step just before drying. The noodles hang in long curtains from rods, and the maker slides a pair of long bamboo chopsticks in from the top and draws them down to part the strands so none stick together. It is done by hand, and you try it yourself." },
      { q: "What is the fresh somen?", a: "Somen before it is dried: softer and springier than the noodle you buy. It does not keep, so it is eaten only at the factory. You taste it next to the dried somen made from the same dough." },
      { q: "Which language is the visit in?", a: "The session is in Japanese. An English interpreter joins you for the two-hour factory visit. The optional fee is ¥20,000 for the whole group, regardless of group size." },
      { q: "Can children come?", a: "Yes, families are welcome. Children aged 3 to 12 pay the child price and those under 3 are free." },
      { q: "We have allergies. Can we take part?", a: "Somen is made from wheat, and the tasting includes it. Tell us about any allergy when you request and we check with the maker." },
      { q: "How do I get there?", a: "The factory is in the mountains: 16 minutes by car from Awa-Handa station on the JR Tokushima line, with free parking for five cars. A rental car or taxi is the practical way. Directions come with your confirmation." },
      { q: "When does it run?", a: "On weekdays from 13:00 to 15:00. The factory is closed on Saturdays, Sundays and public holidays and over its summer and New Year breaks." },
      { q: "What is the cancellation policy?", a: "Free until 3 days before your visit, Japan time. From 2 days before to the day, including no-shows, the full price." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We confirm with the maker and reply, usually within 48 hours. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Tour the factory with the staff", "Part the hanging noodles with long bamboo chopsticks", "Taste fresh somen beside dried somen", "Take a pack of somen home"],
    master: { title: "Your hosts", bio: "A maker of hand-stretched Handa somen in Tsurugi, Tokushima, whose craftsmen have worked the noodle for more than thirty years. Every batch takes two days, and the salt water for the dough is mixed each morning to the day's temperature and humidity.", quote: "" },
    itinerary: ["13:00 — Arrive at the factory", "13:15 — Through the factory", "13:50 — Part the noodles yourself", "14:20 — Fresh against dried", "15:00 — End of the visit"],
    goodToKnow: ["About 2 hours, weekdays from 13:00.", "Adults ¥5,000, children 3 to 12 ¥2,500, under 3 free.", "16 minutes by car from Awa-Handa station; free parking for five cars.", "In Japanese. An English interpreter can join your group for ¥20,000."],
    story: { heading: "Why this somen is thick", body: "By Japan's own standards a noodle this thick should be called hiyamugi, not somen. Handa is allowed the name because it has made it this way since the Edo period. One story says the boatmen of the Yoshino river made it for themselves rather than for sale: less work, and more filling. Whatever the reason, the valley kept it, and the bite is the point." },
  },
  {
    // Indigo-dyeing workshop in Tonomi, Hofu, Yamaguchi. Brief from Richard
    // (Slack, 2026-12-26); the description and photos come from the studio's
    // own site, which it agreed we may use. Selling prices leave 20% of the
    // selling price. The studio's name and address stay off the page, and
    // the session outline and the interpreter's cost are provisional until
    // the studio has seen the preview.
    slug: "hofu-indigo-dyeing-workshop", city: "yamaguchi", category: "dyeing", bookingType: "request", status: "preview",
    title: "Private Indigo Dyeing Workshop by the Sea in Hofu, Yamaguchi",
    tagline: "About two hours at an indigo studio in a house close to a hundred years old in Tonomi, a seaside district of Hofu on the Seto Inland Sea. The vats are built the old way, from fermented indigo leaves and wood-ash lye. Work a T-shirt, a cotton scarf or a noren doorway curtain through the dye with your own hands and take it home. One group at a time, up to eight guests.",
    overview: [
      "Tonomi faces the Seto Inland Sea on the eastern edge of Hofu. It was once a port and a stop on the old San'yo road, and in the last years of the shogunate men bound for Kyoto left from here for Osaka in tobifune, fast boats developed from fishing craft. What stays with visitors now is the colour of the water: a deep blue with brightness inside it. The studio took that blue as its starting point.",
      "It works in a house that has stood in Tonomi for close to a hundred years, renovated with its exterior kept and now an inn with an indigo workshop beside it. The dye is made by natural lye fermentation, the way indigo was built in Japan before synthetic dye: sukumo, indigo leaves that have been fermented, is mixed with lye drawn from ash and left to ferment in the vat. The studio describes cloth dyed this way as gentle on the skin and slow to fade, so it supplies only good natural fabrics, meant to be used for years.",
      "The session is yours alone: the studio takes one group at a time. You lower the cloth into the vat, work the dye through it and watch the colour turn as it meets the air, and how deep the blue goes is your decision. No two pieces come out alike.",
    ],
    duration: "About 2 hours", price: "¥9,625", priceUnit: "person", group: "1–8 guests, one group at a time", ages: "Ages 5 and over; children below school age need an adult's hands-on help", area: "Tonomi, Hofu, Yamaguchi (18 minutes on foot from JR Tonomi Station)",
    img: "/images/partner-listings/yamaguchi-indigo/dyed-shirts.webp", alt: "Indigo-dyed T-shirts on hangers above wrapping cloths and folded pieces in different depths of blue",
    gallery: [
      { img: "/images/partner-listings/yamaguchi-indigo/dye-vat.webp", alt: "Hands lowering a bundle of cloth into a dark indigo vat" },
      { img: "/images/partner-listings/yamaguchi-indigo/drying-cloth.webp", alt: "Bright blue dyed cloth drying on a line, with the hills of Tonomi behind" },
      { img: "/images/partner-listings/yamaguchi-indigo/sukumo-hands.webp", alt: "Two indigo-stained hands holding sukumo, the fermented indigo leaves the dye is made from" },
      { img: "/images/partner-listings/yamaguchi-indigo/rinsing-cloth.webp", alt: "Hands rinsing a freshly dyed blue cloth under running water" },
      { img: "/images/partner-listings/yamaguchi-indigo/dyed-cloths.webp", alt: "Folded cloths dyed from pale to deep indigo beside a bottle wrapped in blue cloth" },
      { img: "/images/partner-listings/yamaguchi-indigo/old-house.webp", alt: "The tiled-roof house, close to a hundred years old, behind a pine in its gravel garden" },
      { img: "/images/partner-listings/yamaguchi-indigo/tonomi-sea.webp", alt: "The blue Seto Inland Sea off Tonomi, with a yellow local train passing along the shore" },
      { img: "/images/partner-listings/yamaguchi-indigo/tonomi-harbour.webp", alt: "Small fishing boats moored in the harbour at Tonomi under wooded hills" },
    ],
    galleryNote: "Photos from the studio.",
    partySize: { min: 1, max: 8, default: 2 },
    pricing: { plans: [{ id: "tee", regular: 9625 }, { id: "noren", regular: 23375 }], planNoun: "plan" },
    planText: {
      tee: { label: "T-shirt or cotton scarf", name: "T-shirt or cotton scarf", performers: "About 2 hours · cloth included", blurb: "Dye a cotton T-shirt or a cotton scarf in the indigo vat. Tell us which one, and the T-shirt size, in the notes. It is yours to take home." },
      noren: { label: "Noren", name: "Noren (doorway curtain)", performers: "About 2 hours · cloth included", blurb: "Dye a noren, the split cloth curtain that hangs in Japanese doorways. A larger piece, with more cloth to work through the vat. It is yours to take home." },
    },
    plansLead: "Choose what to dye in the booking box. Prices are per person, tax included, with the cloth. Everyone in your group takes the same plan; tell us in the notes if you would like to mix them. The studio also keeps stoles, handkerchiefs and other pieces to dye: ask in the notes and we will quote.",
    availability: { daily: true, startTimes: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"], defaultTime: "10:00", cutoffDays: 7, cutoffTime: "18:00" },
    timeLabel: "Preferred start time",
    availabilityNote: "Open most days of the year, with a start between 10:00 and 16:00. The studio takes one group per session, so we check the day and time you would like with it and confirm in our reply. Requests close seven days before.",
    scheduleNote: "An outline of the two hours. The dyers set the pace on the day, and the order can change with the piece you choose.",
    taxIncluded: true,
    interpreter: false,
    langTag: "In Japanese. An English interpreter can join your group for ¥20,000.",
    skipSiteFaq: true,
    map: { lat: 34.0487, lng: 131.6392, zoom: 14 },
    mapNote: "The pin marks JR Tonomi Station on the Sanyo Main Line. The studio is about 18 minutes on foot from there, and a pick-up from the station can be arranged if you tell us in advance. The exact address comes with your confirmation.",
    cancellation: "Free cancellation up to 8 days before your session. From 7 to 2 days before, the fee is 20% of the price; on the day before, 50%; on the day and for no-shows, 100%. If the studio has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 8, rate: 0 }, { until: 2, rate: 20 }, { until: 1, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "Cloth and natural indigo dye · Use of the studio · What you dye is yours",
    highlights: [
      { icon: "brush", title: "A vat built the old way", body: "Fermented indigo leaves and lye from ash, left to ferment in the vat. It is how indigo was dyed in Japan before synthetic dye, and it gives the deep colour known abroad as Japan Blue." },
      { icon: "spark", title: "Your hands in the dye", body: "You work the cloth through the vat yourself and decide how deep the blue goes. Every piece comes out different." },
      { icon: "group", title: "One group at a time", body: "The studio takes a single booking per session, from one guest to eight. For two hours the workshop is yours." },
    ],
    included: [
      "The piece you dye: a T-shirt or a cotton scarf, or a noren",
      "Natural indigo dye and the use of the studio",
      "Guidance from the studio's dyers",
      "Tax included",
    ],
    notIncluded: [
      "Optional English interpreting (¥20,000 per group)",
      "Transport to Tonomi",
      "Anything you buy from the studio's gallery of dyed work",
    ],
    addOns: [
      { id: "interpreter", name: "English interpreter (per group)", description: "An English interpreter joins you for the entire workshop. The optional fee is ¥20,000 for the whole group, regardless of group size.", price: 20000, perGuest: false },
    ],
    schedule: [
      { time: "0:00", title: "Arrive and meet the indigo", body: "The dyers show you the vat and the sukumo it is made from, and explain how natural lye fermentation works.", img: "/images/partner-listings/yamaguchi-indigo/sukumo-hands.webp" },
      { time: "0:20", title: "Choose and prepare your piece", body: "Take the T-shirt, scarf or noren you will dye and get it ready for the vat." },
      { time: "0:30", title: "Dye", body: "Lower the cloth into the indigo and work the dye through it by hand. The colour changes as the cloth meets the air, and you repeat until the blue is as deep as you want.", img: "/images/partner-listings/yamaguchi-indigo/dye-vat.webp" },
      { time: "1:30", title: "Rinse and finish", body: "Wash the piece in running water and open it out to see what you have made.", img: "/images/partner-listings/yamaguchi-indigo/rinsing-cloth.webp" },
      { time: "2:00", title: "End of the session", body: "Your piece goes home with you.", img: "/images/partner-listings/yamaguchi-indigo/drying-cloth.webp" },
    ],
    venue: {
      known: ["An indigo studio beside a renovated house close to a hundred years old, in Tonomi on the Seto Inland Sea coast of Hofu, Yamaguchi", "About 18 minutes on foot from JR Tonomi Station on the Sanyo Main Line; a pick-up from the station can be arranged in advance", "Wear clothes you do not mind staining. There is nothing else to bring", "From age 5; children below school age dye with an adult's hands-on help"],
      afterBooking: ["The studio's address", "Directions from the station, and the pick-up if you asked for one", "A contact number for the day"],
      img: "/images/partner-listings/yamaguchi-indigo/old-house.webp", alt: "The house in Tonomi where the studio works, behind a pine in its garden", caption: "none",
    },
    replyNote: "We reply after the studio confirms your day and time; usually within 48 hours",
    notesLabel: "What each of you will dye, T-shirt sizes, children's ages (optional)",
    notesHint: "e.g. two T-shirts (M and L) and one scarf; a child of six comes with us; we would like the interpreter",
    flow: [
      { title: "Choose a day and a time", body: "Choose what to dye, pick the day and start time you would like, at least seven days ahead, and tell us how many of you will take part." },
      { title: "We check with the studio", body: "The studio takes one group per session, so we ask about your slot and reply, usually within 48 hours, with the price including the interpreter if you need one." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "Per person, tax included: ¥9,625 to dye a T-shirt or a cotton scarf, and ¥23,375 to dye a noren. Both include the cloth, the dye and the two hours in the studio. Optional English interpreting costs an additional ¥20,000 per group." },
      { q: "Do I need an interpreter?", a: "The session is in Japanese. An English interpreter joins you for the entire workshop. The optional fee is ¥20,000 for the whole group, regardless of group size." },
      { q: "What kind of indigo is it?", a: "Natural indigo built by lye fermentation, the traditional Japanese method. Sukumo, fermented indigo leaves, is mixed with lye drawn from ash and fermented in the vat. No synthetic dye is used." },
      { q: "What do I take home?", a: "The piece you dyed: a T-shirt, a cotton scarf or a noren, depending on your plan." },
      { q: "Can I dye something else?", a: "The studio also keeps stoles, handkerchiefs and other pieces. Tell us what you have in mind in the notes and we will check and quote." },
      { q: "Can children take part?", a: "Yes, from age 5, at the same price. Children below school age need an adult working alongside them at the vat." },
      { q: "How many of us can come?", a: "From one guest to eight. The studio takes one group at a time, so the session is private to you." },
      { q: "What should I wear?", a: "Clothes you do not mind staining; indigo marks do not wash out easily. There is nothing you need to bring." },
      { q: "When does it run?", a: "Most days of the year, starting between 10:00 and 16:00. We confirm the day and time with the studio for each request, and requests close seven days before." },
      { q: "How do I get there?", a: "Tonomi is on the JR Sanyo Main Line, between Hofu and Tokuyama. The studio is about 18 minutes on foot from Tonomi Station, and a pick-up from the station can be arranged if you tell us in advance." },
      { q: "What is the cancellation policy?", a: "Free up to 8 days before. From 7 to 2 days before, 20% of the price; the day before, 50%; on the day and for no-shows, 100%." },
      { q: "How does booking work?", a: "Choose a day and a time at least seven days ahead and send a request; it costs nothing. We confirm with the studio and reply, usually within 48 hours. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["See the vat and the fermented indigo leaves the dye is made from", "Work a T-shirt, a scarf or a noren through the indigo with your own hands", "Decide how deep the blue goes", "Rinse it, open it out and take it home"],
    master: { title: "Your teachers", bio: "The dyers of an indigo studio in Tonomi, on the Seto Inland Sea coast of Hofu. They keep vats of natural indigo built by lye fermentation, dye and sell their own work, and open the studio to one group of visitors at a time.", quote: "" },
    itinerary: ["0:00 — Arrive and meet the indigo", "0:20 — Choose and prepare your piece", "0:30 — Dye", "1:30 — Rinse and finish", "2:00 — End of the session"],
    goodToKnow: ["About 2 hours, cloth and dye included.", "1–8 guests, one group at a time. From age 5.", "Most days, starting 10:00–16:00; request at least seven days ahead.", "In Japanese. An English interpreter can join your group for ¥20,000.", "Wear clothes you do not mind staining."],
    story: { heading: "The blue of this coast", body: "Tonomi is a small place: a harbour of fishing boats, a railway that runs along the water, a beach that fills in summer. People come for the colour of the sea, and the studio dyes with a blue that answers it. Two hours here give you something made by your own hands and a quiet stretch of the Inland Sea that few visitors to Japan reach." },
  },
  {
    // SOBAGIRI RAKUJYO (株式会社RAKUJYO), Matsugaya, Taito-ku: 60-minute
    // soba-making class (30 min making, 30 min eating) on Kappabashi
    // kitchenware street near Asakusa. Built 2026-10-22 from the partner's
    // condition sheet (Drive folder SOBAGIRI) and its public site. Provisional cost
    // ¥6,500 (Mon–Thu) / ¥7,500 (Fri–Sun and holidays) incl. tax; the sale
    // prices follow the owner's rule (wholesale + ¥4,500 ad cost, 20% margin,
    // rounded up to ¥500 incl. tax), using provisional costs: ¥14,500 / ¥16,000. The page
    // shows the higher rate and says weekdays are lower. Cancellation terms
    // follow the partner's travel-agency (B2B) scale, to be confirmed. The
    // studio's name may be published per the sheet but stays off the page
    // until the owner decides. Photos from the studio's site, pending the
    // partner's review.
    slug: "asakusa-soba-making-class", city: "tokyo", category: "cooking", bookingType: "request", status: "preview",
    title: "Soba Noodle-Making Class near Asakusa, Tokyo",
    tagline: "Make soba from 100% buckwheat flour with a noodle maker's tools and no machine, then eat what you cut, with a broth of your choice, in a bright studio on Kappabashi kitchenware street. An hour in all: thirty minutes making, thirty eating. Groups of two to six, from age ten.",
    overview: [
      "Kappabashi is the street where Tokyo's restaurants buy their knives, pots and plastic food, a ten-minute walk from Asakusa. The studio on it teaches the one thing the street's tools are for: making noodles by hand. In thirty minutes you mix, knead, roll and cut soba from pure buckwheat flour, the way it has been done since the Edo period, with tools chosen or made for beginners.",
      "Then you eat it. The soba you cut is cooked at once and served the way you choose: a cold Edo-style dipping sauce, a Kyoto-style one, hot wagyu sukiyaki broth, chicken and soft-boiled egg, shrimp and salt, braised pork, walnut sauce, or a vegan broth. The soba itself contains no wheat. Six guests make a session private; smaller groups share the room.",
    ],
    duration: "1 hour", price: "¥16,000", priceUnit: "person", group: "Small class · 2–6 guests", ages: "Ages 10+", area: "Tokyo (Kappabashi, near Asakusa)",
    img: "/images/soba-asakusa-hero.jpg", alt: "Two guests in aprons cutting soba noodles with wide knives at the studio's wooden table",
    gallery: [
      { img: "/images/soba-asakusa-cutting.jpg", alt: "A wide soba knife cutting folded dough into thin noodles" },
      { img: "/images/soba-asakusa-table.jpg", alt: "A group of guests eating the soba they made at a long table" },
      { img: "/images/soba-asakusa-dish.jpg", alt: "A serving of cold soba with dipping sauce and a bowl of hot soba" },
      { img: "/images/soba-asakusa-noodles.jpg", alt: "Freshly cut soba noodles lifted with chopsticks" },
      { img: "/images/soba-asakusa-knife.jpg", alt: "Cutting soba against a wooden guide board" },
    ],
    galleryNote: "Photos from the studio's website, pending the studio's review.",
    partySize: { min: 2, max: 6, default: 2 },
    availability: { daily: true, startTimes: ["11:45", "13:15", "14:45"], defaultTime: "11:45", cutoffDays: 3, cutoffTime: "18:00" },
    timeLabel: "Preferred start time",
    availabilityNote: "Sessions at 11:45, 13:15 and 14:45 on days with bookings; requests close three days before the date.",
    scheduleNote: "Timings counted from the start of your session; the session runs one hour.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese with English materials",
    skipSiteFaq: true,
    map: { lat: 35.7137, lng: 139.7893, zoom: 15 },
    mapNote: "The pin marks Kappabashi kitchenware street; the studio is on it. The exact address comes with your confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 15 days before; from 14 to 8 days before, 30% of the price; 7 days before, half; from 6 days before, including no-shows, the full price. A smaller group than booked is charged for the missing guests on the same scale. Arriving more than 15 minutes late, or not calling before the start time, counts as a cancellation. A change of date is treated as a cancellation and a new booking. If the studio has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 8, rate: 30 }, { until: 7, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "One-hour class · The soba you make, with a broth of your choice · Photos of your session",
    highlights: [
      { icon: "brush", title: "No machine", body: "Mix, knead, roll and cut by hand, with tools the studio chose or made for beginners." },
      { icon: "meal", title: "Eat what you cut", body: "Your noodles, cooked at once, with one of nine broths and sauces, from Edo-style dipping sauce to wagyu sukiyaki." },
      { icon: "photo", title: "Photos included", body: "The studio photographs your session and shares the pictures." },
    ],
    included: [
      "A one-hour class: 30 minutes of noodle-making, 30 minutes to eat",
      "The soba you make, cooked and served with the broth or sauce of your choice (vegan broth ¥500 extra)",
      "Photographs of your session",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the studio (meet on site, on Kappabashi street)",
      "Noodles to take home (none are packed)",
      "Drinks beyond those served with the meal",
    ],
    schedule: [
      { time: "0:00", title: "Flour to dough", body: "Mix pure buckwheat flour with water and knead it into a ball." },
      { time: "0:10", title: "Roll and fold", body: "Roll the dough into a sheet and fold it for cutting." },
      { time: "0:20", title: "Cut", body: "Cut the noodles with the wide soba knife against a guide board.", img: "/images/soba-asakusa-cutting.jpg" },
      { time: "0:30", title: "Eat", body: "Your soba is cooked and served with the broth or sauce you chose." },
      { time: "1:00", title: "End of the session" },
    ],
    venue: {
      known: ["A bright noodle-making studio on Kappabashi kitchenware street, Taito-ku, about ten minutes on foot from Asakusa station (Tsukuba Express) and fifteen from Tawaramachi (Ginza line) — the exact address comes with your confirmation", "Aprons are provided; wear clothes that can take a little flour", "Sessions are shared unless six guests book together", "The staff speak Japanese; the class follows English written materials"],
      afterBooking: ["The studio's name and address", "Directions from Asakusa and Tawaramachi stations", "A phone number for the day"],
      img: "/images/soba-asakusa-table.jpg", alt: "Guests eating the soba they made",
    },
    notesLabel: "Allergies, your choice of broth, children's ages and anything else (optional)",
    notesHint: "e.g. one vegan; we would like the wagyu sukiyaki broth; a child of twelve joins",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date, a start time and how many of you there are, with everyone's ages and countries of residence (the studio asks for them)." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "¥16,000 per person on Fridays, Saturdays, Sundays and public holidays, and ¥14,500 per person from Monday to Thursday; the price in our reply follows your date. Children pay the adult price." },
      { q: "Is the soba gluten-free?", a: "The noodles are 100% buckwheat with no wheat flour. Most broths and sauces contain soy sauce; the vegan broth is made with gluten-free tamari. Tell us about allergies when you request; the studio cannot use ingredients brought by guests." },
      { q: "Which broths can we choose from?", a: "Cold: Edo-style dipping sauce, Kyoto-style dipping sauce, salt only, walnut sauce. Hot: wagyu sukiyaki, chicken and soft-boiled egg, shrimp and salt, braised pork. A vegan broth is ¥500 extra. Choose on the day or tell us in your request." },
      { q: "Which language is the class in?", a: "The instructor speaks Japanese; the steps are shown and English materials are provided. The class is designed so that children can follow it." },
      { q: "Can we have the room to ourselves?", a: "A booking for six makes the session private automatically, from Monday to Thursday. On Fridays, weekends and holidays private sessions are only possible for groups of eight or more, arranged individually." },
      { q: "Can we take noodles home?", a: "No. The soba you make is cooked and eaten in the studio." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the date; 14 to 8 days before, 30%; 7 days before, half; from 6 days before, including no-shows, the full price. Fewer guests than booked are charged on the same scale. Arriving more than 15 minutes late counts as a cancellation, and a change of date is a cancellation and a new booking." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Knead pure buckwheat flour into dough", "Roll and fold it into a sheet", "Cut your noodles with a soba knife", "Eat them with a broth or sauce of your choice"],
    master: { title: "Your instructor", bio: "The studio's noodle maker teaches every session himself and designed the tools and the method so that first-timers, children included, cut good noodles in thirty minutes.", quote: "" },
    itinerary: ["0:00 — Flour to dough", "0:10 — Roll and fold", "0:20 — Cut", "0:30 — Eat", "1:00 — End of the session"],
    goodToKnow: ["One hour: 30 minutes making, 30 minutes eating. Sessions at 11:45, 13:15 and 14:45.", "From age 10. Groups of two to six; six guests make the session private (Monday to Thursday).", "100% buckwheat noodles; nine broths and sauces, one vegan.", "Japanese-speaking staff with English materials. Photos of your session included."],
    story: { heading: "Noodles are science", body: "The studio's owner puts it simply: broth is made by feel and takes years, but noodles are made by science and take thirty minutes. The flour, the water, the fold and the knife are a method anyone can learn in an hour, and the proof is in the bowl." },
  },
  {
    // SOBAGIRI RAKUJYO, Matsugaya: the 60-minute ramen noodle-making class
    // (same studio, conditions and provisional pricing as the soba class;
    // see that entry's comment).
    slug: "asakusa-ramen-making-class", city: "tokyo", category: "ramen", bookingType: "request", status: "preview",
    title: "Ramen Noodle-Making Class near Asakusa, Tokyo",
    tagline: "Make ramen noodles from flour by hand, with no machine, using the soba-cutting technique of the Edo period, then eat them in a bowl of the studio's broth. An hour in a bright studio on Kappabashi kitchenware street: thirty minutes making, thirty eating. Groups of two to six, from age ten.",
    overview: [
      "The studio on Kappabashi street took the hand-cutting technique it teaches for soba and applied it to ramen: a flour developed for noodles, a method that works without a machine, and tools chosen or made so that first-timers can follow it. In thirty minutes you mix, knead, roll and cut your own ramen noodles.",
      "Then they go into a bowl. The noodles you cut are cooked at once and served in the studio's ramen broth, with toppings, at the table where you made them. Six guests make a session private; smaller groups share the room. A ten-minute walk from Asakusa.",
    ],
    duration: "1 hour", price: "¥16,000", priceUnit: "person", group: "Small class · 2–6 guests", ages: "Ages 10+", area: "Tokyo (Kappabashi, near Asakusa)",
    img: "/images/ramen-asakusa-hero.jpg", alt: "A bowl of ramen beside hands cutting fresh noodles with a wide knife",
    gallery: [
      { img: "/images/ramen-asakusa-bowl.jpg", alt: "A bowl of ramen with chashu pork, egg and nori" },
      { img: "/images/soba-asakusa-knife.jpg", alt: "Cutting noodles against a wooden guide board" },
      { img: "/images/soba-asakusa-table.jpg", alt: "A group of guests eating the noodles they made at a long table" },
      { img: "/images/soba-asakusa-cutting.jpg", alt: "A wide noodle knife cutting folded dough" },
    ],
    galleryNote: "Photos from the studio's website, pending the studio's review.",
    partySize: { min: 2, max: 6, default: 2 },
    availability: { daily: true, startTimes: ["11:45", "13:15", "14:45"], defaultTime: "11:45", cutoffDays: 3, cutoffTime: "18:00" },
    timeLabel: "Preferred start time",
    availabilityNote: "Sessions at 11:45, 13:15 and 14:45 on days with bookings; requests close three days before the date.",
    scheduleNote: "Timings counted from the start of your session; the session runs one hour.",
    taxIncluded: true,
    interpreter: false,
    langTag: "Japanese with English materials",
    skipSiteFaq: true,
    map: { lat: 35.7137, lng: 139.7893, zoom: 15 },
    mapNote: "The pin marks Kappabashi kitchenware street; the studio is on it. The exact address comes with your confirmation.",
    cancellation: "Days are counted to the date of your session, Japan time. Free cancellation until 15 days before; from 14 to 8 days before, 30% of the price; 7 days before, half; from 6 days before, including no-shows, the full price. A smaller group than booked is charged for the missing guests on the same scale. Arriving more than 15 minutes late, or not calling before the start time, counts as a cancellation. A change of date is treated as a cancellation and a new booking. If the studio has to cancel, you receive a full refund to your original payment method.",
    cancellationTiers: [{ until: 15, rate: 0 }, { until: 8, rate: 30 }, { until: 7, rate: 50 }, { until: 0, rate: 100 }],
    includedShort: "One-hour class · The ramen you make, in the studio's broth · Photos of your session",
    highlights: [
      { icon: "brush", title: "No machine", body: "Flour, water, a rolling pin and a knife: the Edo-period cutting technique applied to ramen." },
      { icon: "meal", title: "Eat what you cut", body: "Your noodles, cooked at once and served in the studio's broth with toppings." },
      { icon: "photo", title: "Photos included", body: "The studio photographs your session and shares the pictures." },
    ],
    included: [
      "A one-hour class: 30 minutes of noodle-making, 30 minutes to eat",
      "The ramen you make, cooked and served in the studio's broth with toppings",
      "Photographs of your session",
      "Tax included",
    ],
    notIncluded: [
      "Transport to the studio (meet on site, on Kappabashi street)",
      "Noodles to take home (none are packed)",
      "Drinks beyond those served with the meal",
    ],
    schedule: [
      { time: "0:00", title: "Flour to dough", body: "Mix the studio's ramen flour with water and knead it into a ball." },
      { time: "0:10", title: "Roll and fold", body: "Roll the dough into a sheet and fold it for cutting." },
      { time: "0:20", title: "Cut", body: "Cut the noodles with the wide knife against a guide board.", img: "/images/soba-asakusa-knife.jpg" },
      { time: "0:30", title: "Eat", body: "Your noodles are cooked and served in a bowl of ramen." },
      { time: "1:00", title: "End of the session" },
    ],
    venue: {
      known: ["A bright noodle-making studio on Kappabashi kitchenware street, Taito-ku, about ten minutes on foot from Asakusa station (Tsukuba Express) and fifteen from Tawaramachi (Ginza line) — the exact address comes with your confirmation", "Aprons are provided; wear clothes that can take a little flour", "Sessions are shared unless six guests book together", "The staff speak Japanese; the class follows English written materials"],
      afterBooking: ["The studio's name and address", "Directions from Asakusa and Tawaramachi stations", "A phone number for the day"],
      img: "/images/soba-asakusa-table.jpg", alt: "Guests eating the noodles they made",
    },
    notesLabel: "Allergies, children's ages and anything else (optional)",
    notesHint: "e.g. no pork for one of us; a child of eleven joins",
    flow: [
      { title: "Choose a date and send your request", body: "Pick a date, a start time and how many of you there are, with everyone's ages and countries of residence (the studio asks for them)." },
      { title: "We reply within 24 hours", body: "With the session time, the price for your group and the conditions." },
      { title: "Pay to confirm", body: "Your booking is confirmed when your payment arrives; cancellation terms start then. The address comes with your confirmation." },
    ],
    faq: [
      { q: "How much is it?", a: "¥16,000 per person on Fridays, Saturdays, Sundays and public holidays, and ¥14,500 per person from Monday to Thursday; the price in our reply follows your date. Children pay the adult price." },
      { q: "What goes in the bowl?", a: "The studio's ramen broth with toppings such as chashu pork, a seasoned egg and nori. Tell us about allergies or ingredients you avoid when you request; the studio cannot use ingredients brought by guests." },
      { q: "Which language is the class in?", a: "The instructor speaks Japanese; the steps are shown and English materials are provided. The class is designed so that children can follow it." },
      { q: "Can we have the room to ourselves?", a: "A booking for six makes the session private automatically, from Monday to Thursday. On Fridays, weekends and holidays private sessions are only possible for groups of eight or more, arranged individually." },
      { q: "Can we take noodles home?", a: "No. The noodles you make are cooked and eaten in the studio." },
      { q: "What is the cancellation policy?", a: "Free until 15 days before the date; 14 to 8 days before, 30%; 7 days before, half; from 6 days before, including no-shows, the full price. Fewer guests than booked are charged on the same scale. Arriving more than 15 minutes late counts as a cancellation, and a change of date is a cancellation and a new booking." },
      { q: "How does booking work?", a: "Choose a date and send a request; it costs nothing. We reply within 24 hours with the start time, the price and the conditions. Your booking is confirmed when you pay through the link we send, and cancellation terms start then." },
    ],
    whatYoullDo: ["Knead ramen flour into dough by hand", "Roll and fold it into a sheet", "Cut your noodles with a wide knife", "Eat them in a bowl of the studio's ramen"],
    master: { title: "Your instructor", bio: "The studio's noodle maker teaches every session himself and designed the tools and the method so that first-timers, children included, cut good noodles in thirty minutes.", quote: "" },
    itinerary: ["0:00 — Flour to dough", "0:10 — Roll and fold", "0:20 — Cut", "0:30 — Eat", "1:00 — End of the session"],
    goodToKnow: ["One hour: 30 minutes making, 30 minutes eating. Sessions at 11:45, 13:15 and 14:45.", "From age 10. Groups of two to six; six guests make the session private (Monday to Thursday).", "Hand-cut noodles, no machine; served in the studio's broth.", "Japanese-speaking staff with English materials. Photos of your session included."],
    story: { heading: "Not just standing in line", body: "Tokyo has thousands of ramen shops and most of the time you queue for them. An hour on Kappabashi street turns that round: the noodles are yours, cut by your hand, and the bowl they go into was waiting for them." },
  },
  {
    slug: "sushi-masterclass", city: "tokyo", category: "sushi",
    partySize: { min: 1, max: 6 },
    map: { lat: 35.6654, lng: 139.7707, zoom: 14 },
    title: "Edo-mae Sushi Masterclass",
    tagline: "Craft nigiri with a third-generation chef at his own counter",
    duration: "2.5 hours", price: "¥45,000", group: "Private · up to 6", ages: "Ages 8+", area: "Tokyo (Tsukiji area)",
    img: "/images/exp-sushi.jpg", alt: "Quiet hinoki-wood omakase sushi counter",
    gallery: [{ img: "/images/cat-sushi.jpg", alt: "Sushi chef slicing fish on a wooden board" }],
    whatYoullDo: [
      "Take a seat at the chef's own counter — closed to the public for your session.",
      "Learn to shape shari, season neta and press nigiri under his hands-on correction.",
      "Taste each piece the moment it is made, the way Edo-mae sushi is meant to be eaten.",
      "Finish with the chef's own selection, served to you as his guests.",
    ],
    master: { quote: "My grandfather held my hands over the rice. Today, I hold yours.", title: "A third-generation Edo-mae sushi chef", bio: "He trained under his father and grandfather at the same counter where you will stand, in a neighbourhood shaped by the old Tsukiji market. He rarely takes students; this session is the exception. His shop's name is shared once your booking is confirmed." },
    itinerary: ["10:00 — Meet your interpreter guide near the venue", "10:15 — Introductions, apron on, knife work and shari", "11:15 — Shaping nigiri at the counter", "12:00 — Tasting and the chef's finishing course", "12:30 — End of the experience"],
    goodToKnow: ["Held in the morning before the shop opens; exact days depend on the chef's schedule.", "Raw fish is central to the session — tell us about allergies and we will adapt.", "Hands-on and standing for most of the session; aprons are provided.", "Photography is welcome; we ask that the shopfront and signage stay out of frame."],
    story: { heading: "The story of Edo-mae sushi", body: "Edo-mae — 'in front of Edo' — once meant fish pulled from Tokyo Bay and cured, pressed or seared to last a day without ice. The techniques survived refrigeration because they taste better, not because they are old. What you learn at this counter is that repertoire: vinegar, salt, kombu and time, applied piece by piece." },
  },
  {
    slug: "sumo-morning-practice", city: "tokyo", category: "sumo",
    partySize: { min: 1, max: 8 },
    map: { lat: 35.6967, lng: 139.7933, zoom: 14 },
    title: "Inside Sumo Morning Practice",
    tagline: "Ringside at a working stable as the day's training unfolds",
    duration: "2 hours", price: "¥38,000", group: "Small group · up to 8", ages: "Ages 10+", area: "Tokyo (Ryogoku area)",
    img: "/images/exp-sumo.jpg", alt: "Sumo wrestlers training in the ring of a Tokyo stable",
    gallery: [{ img: "/images/cat-sumo.jpg", alt: "Sumo wrestlers performing the ring-entering ceremony" }],
    whatYoullDo: [
      "Enter a working sumo stable with your guide before the city wakes.",
      "Watch keiko — morning practice — from tatami seats a few metres from the ring.",
      "Learn the meaning of each drill and ritual as it happens, in your language.",
      "Meet the wrestlers briefly after practice, as their schedule allows.",
    ],
    master: { quote: "Practice is not a show. But this morning, the door is open for you.", title: "A sumo stable in the Ryogoku district", bio: "The stable has trained ranked wrestlers for decades in Tokyo's historic sumo quarter. Visits are limited so that practice is never disturbed; your guide will brief you on etiquette before you enter. The stable's name is shared once your booking is confirmed." },
    itinerary: ["07:30 — Meet your interpreter guide in Ryogoku", "07:45 — Etiquette briefing, enter the stable", "08:00 — Morning practice, observed from tatami seats", "09:15 — Short greeting with the wrestlers (schedule permitting)", "09:30 — End of the experience"],
    goodToKnow: ["Practice follows the tournament calendar; some weeks are unavailable.", "Silence is required during training; your guide translates in a whisper.", "You will sit on tatami for up to 90 minutes; cushions are provided.", "Dress modestly; no flash photography inside the stable."],
    story: { heading: "The world inside a sumo stable", body: "Professional sumo is lived, not just performed. Wrestlers share a roof, a kitchen and a strict hierarchy, and the morning ring is where all of it becomes visible — juniors sweeping the dohyo, seniors taking the last and hardest bouts. Seeing keiko is seeing the sport's whole society at once." },
  },
  {
    slug: "kimono-photo-walk", city: "tokyo", category: "kimono",
    partySize: { min: 1, max: 4 },
    map: { lat: 35.7147, lng: 139.7966, zoom: 14 },
    title: "Kimono Dressing & Garden Photo Walk",
    tagline: "Dressed by a professional stylist, then a stroll through a classic garden",
    duration: "3 hours", price: "¥40,000", group: "Private · up to 4", ages: "All ages", area: "Tokyo (traditional garden district)",
    img: "/images/exp-kimono.jpg", alt: "Woman in a red kimono beside a koi pond in a Japanese garden",
    gallery: [{ img: "/images/cat-kimono.jpg", alt: "Antique silk kimono with pheasant and peony motif" }],
    whatYoullDo: [
      "Choose from a curated wardrobe of silk kimono matched to the season.",
      "Be dressed properly — every layer, fold and knot — by a professional stylist.",
      "Walk a classic strolling garden while your guide shares its design and history.",
      "Have unhurried time for photographs at the garden's best vantage points.",
    ],
    master: { quote: "A kimono is not worn — it is built. And I will build it on you.", title: "A professional kimono stylist", bio: "She has dressed clients for weddings, ceremonies and film for over twenty years, and chooses each ensemble to suit the wearer and the season rather than from a costume rack. Her studio's location is shared once your booking is confirmed." },
    itinerary: ["10:00 — Meet your interpreter guide at the studio", "10:15 — Kimono selection and dressing", "11:15 — Garden walk and photography", "12:45 — Return, change, and tea", "13:00 — End of the experience"],
    goodToKnow: ["Kimono are available in a wide range of sizes; let us know your height in advance.", "Comfortable walking is part of the experience; tabi socks are provided.", "In rain, the walk moves under the garden's covered paths and teahouse.", "A professional photographer can be added on request."],
    story: { heading: "Why dressing matters", body: "A kimono is not put on; it is built — layer over layer, adjusted to the body until the silhouette is right. Done properly it changes how you stand and walk, which is exactly why the garden comes after the dressing room. The garden was designed for people moving at a kimono's pace." },
  },
  {
    slug: "katana-forge-visit", city: "tokyo", category: "swordsmith",
    partySize: { min: 1, max: 4 },
    map: { lat: 35.6895, lng: 139.6917, zoom: 14 },
    title: "Katana: Visit a Swordsmith's Forge",
    tagline: "Watch a licensed swordsmith fold steel the traditional way",
    duration: "3 hours", price: "¥90,000", group: "Private · up to 4", ages: "Ages 12+", area: "Greater Tokyo (workshop district)",
    img: "/images/cat-sword.jpg", alt: "Polished katana blade photographed on black",
    gallery: [],
    whatYoullDo: [
      "Travel with your guide to a working forge rarely opened to visitors.",
      "Watch tamahagane steel heated, hammered and folded at the anvil.",
      "Handle finished blades and learn how a polisher reveals the hamon.",
      "Ask the smith anything — your guide translates the full conversation.",
    ],
    master: { quote: "Steel remembers every strike. Come and watch it remember.", title: "A licensed Japanese swordsmith", bio: "One of a small number of smiths licensed to forge nihonto today, he works in the traditional charcoal forge with a single apprentice. Forging days are irregular, so dates are confirmed individually. His forge's location is shared once your booking is confirmed." },
    itinerary: ["09:30 — Meet your interpreter guide; travel to the forge together", "10:30 — Introduction to the forge and its tools", "11:00 — Forging demonstration at the anvil", "12:00 — Blade handling, questions with the smith", "12:30 — End of the experience (return travel with your guide)"],
    goodToKnow: ["The forge is hot and loud during demonstrations; ear protection is provided.", "Closed-toe shoes and natural-fibre clothing are required near the fire.", "Forging dates depend on the smith's production schedule — book early.", "Blades are handled only under the smith's direct supervision."],
    story: { heading: "A thousand years in one curve", body: "The Japanese sword survives because its making was never simplified. The same steel is still smelted from iron sand, folded to drive out impurities, and quenched in water to create the curve and the hamon in a single moment of risk. Every licensed smith working today is a direct line to that unbroken method." },
  },
  {
    slug: "anime-nail-art-session", city: "tokyo", category: "anime-nail-art",
    partySize: { min: 1, max: 2 },
    map: { lat: 35.6702, lng: 139.7027, zoom: 14 },
    title: "Anime Nail Art Session",
    tagline: "Your favourite character, painted by a Tokyo nail artist",
    duration: "2 hours", price: "¥18,000", group: "Private · up to 2", ages: "All ages", area: "Tokyo (Akihabara / Harajuku area)",
    img: "/images/cat-nail.jpg", alt: "Neon-lit street in Akihabara at night",
    gallery: [],
    whatYoullDo: [
      "Share your favourite characters or artwork with the artist in advance.",
      "Watch tiny hand-painted illustrations take shape nail by nail.",
      "Chat with the artist about Tokyo's nail and fan-art culture as she works.",
      "Leave with durable gel art — and the artist's care instructions.",
    ],
    master: { quote: "Bring me your favourite character. I will fit them on eight millimetres.", title: "A Tokyo character-art nail artist", bio: "Her order book is filled by fans who fly in for her hand-painted character work, from classic franchises to this season's releases. She paints freehand with brushes finer than a pencil lead. Her salon's location is shared once your booking is confirmed." },
    itinerary: ["14:00 — Meet your interpreter guide at the salon", "14:10 — Design consultation over your references", "14:30 — Painting session", "15:50 — Finishing coat and aftercare", "16:00 — End of the experience"],
    goodToKnow: ["Send reference images at booking so the artist can prepare colours.", "Gel art typically lasts three to four weeks with normal wear.", "Complex designs may extend the session; timing is confirmed in advance.", "This experience sits in a lighter price band than our masterclasses — it is no less crafted."],
    story: { heading: "Fan art you can wear", body: "Nail art grew up alongside Japan's character culture, and in Tokyo the two merged into a genre of its own: micro-illustration, painted on a moving canvas smaller than a stamp. The best artists are booked out weeks ahead by locals. This session opens one of those chairs to you." },
  },
  {
    slug: "evening-with-geiko", city: "kyoto", category: "geisha", bookingType: "request", status: "live",
    partySize: { min: 2, max: 40 },
    pricing: {
      // Repriced 2026-10-06 to test demand: the house's party-size list price
      // less 10% (wholesale) plus ¥35k / 40k / 45k / 55k for 2 / 3 / 4 / 5
      // guests, rounded up to the thousand. Six or more are quoted.
      // Each additional artist costs ¥60,500 in either season.
      // Round ¥60,500 / 0.79 up to the next ¥500 per artist.
      tiers: [{ party: 2, total: 161000 }, { party: 3, total: 182000 }, { party: 4, total: 195000 }, { party: 5, total: 226000 }],
      highSeason: {
        tiers: [{ party: 2, total: 179000 }, { party: 3, total: 209000 }, { party: 4, total: 231000 }, { party: 5, total: 271000 }],
        windows: [{ from: "03-15", to: "05-31" }, { from: "10-01", to: "11-30" }],
      },
      plans: [
        { id: "select", supplement: 0 },
        { id: "signature", supplement: 77000 },
        { id: "reserve", supplement: 154000 },
      ],
    },
    taxIncluded: true,
    interactionTime: "about 1 hour 45 minutes",
    interactionNote: "2 hours in total; your geiko or maiko is at your table for about 1 hour 45 minutes of it.",
    mapNote: "The pin marks Gion-Shijo Station (Keihan line); the venue is about 8 minutes on foot from there. The exact address comes with your confirmation.",
    availability: { daily: true, startTimes: ["12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "20:30"], cutoffDays: 1, cutoffTime: "17:00", closed: [{ from: "12-29", to: "01-03" }] },
    availabilityNote: "Closed over the New Year holidays.",
    map: { lat: 35.0037, lng: 135.7723, zoom: 15 },
    title: "Private Geisha Dining in Kyoto",
    tagline: "Spend two private hours in Kyoto with a geiko or maiko. Share a seasonal Japanese dinner, talk across the table, watch a traditional dance and play ozashiki games together — with an interpreter guide throughout, in English, Spanish or French.",
    duration: "2 hours", price: "¥161,000", priceUnit: "group", group: "Private · 2–40 guests", ages: "All ages", area: "Kyoto (Gion / Higashiyama area)",
    img: "/images/geiko-photo-together.webp", alt: "Two guests and a maiko smiling for a commemorative photo in a private Kyoto room",
    gallery: [
      { img: "/images/geiko-conversation.webp", alt: "Conversation over dinner, with your interpreter carrying both sides", caption: "Conversation over dinner, with your interpreter carrying both sides" },
      { img: "/images/geiko-maiko-fan.webp", alt: "A maiko mid-dance, her fan open over the tatami", caption: "A maiko mid-dance, her fan open over the tatami" },
      { img: "/images/geiko-dance.webp", alt: "A dance performed before the gold screen", caption: "A dance performed before the gold screen" },
      { img: "/images/geiko-dinner-set.webp", alt: "The multi-course Japanese dinner (the menu changes with the season)", caption: "The multi-course Japanese dinner (the menu changes with the season)" },
      { img: "/images/geiko-dance-from-table.webp", alt: "The dance seen from your table; cameras are welcome", caption: "The dance seen from your table; cameras are welcome" },
      { img: "/images/geiko-pouring.webp", alt: "Your host pours; ask her anything", caption: "Your host pours; ask her anything" },
      { img: "/images/geiko-games-table.webp", alt: "Ozashiki parlour games at the table", caption: "Ozashiki parlour games at the table" },
      { img: "/images/geiko-game-konpira.webp", alt: "Konpira Funefune, a rhythm game played across a small stand", caption: "Konpira Funefune, a rhythm game played across a small stand" },
      { img: "/images/geiko-room-upstairs.webp", alt: "An upstairs room built in the style of a Gion teahouse", caption: "An upstairs room built in the style of a Gion teahouse" },
      { img: "/images/geiko-room-garden.webp", alt: "A ground-floor room looking onto the inner garden", caption: "A ground-floor room looking onto the inner garden" },
    ],
    cancellation: "An availability enquiry is free and does not reserve anything. Cancellation charges may begin once formal arrangements for the room or performer are made, including more than 14 days before the experience. Before payment, we tell you the exact start of any charges (Japan time) and the amounts or rates for cancellations, date changes, reductions in party size and no-shows. We proceed with formal arrangements only after you accept those conditions and pay. The cancellation conditions already agreed with you remain valid. Refunds go back by the method you paid. If we cannot provide the agreed experience and no suitable alternative is agreed, you receive a full refund.",
    dietary: ["standard", "vegetarian", "glutenFree", "steakSet"],
    whatYoullDo: [
      "Settle into your own private banquet room — never shared with other guests.",
      "Dine on seasonal Kyoto cuisine as your geiko or maiko joins your table for conversation.",
      "Watch a dance performed an arm's length away, then try ozashiki parlour games together.",
      "Finish with commemorative photos with your hosts.",
    ],
    master: { quote: "For one evening, this room is yours. Come, let us talk.", title: "Geiko and maiko of Kyoto's hanamachi", bio: "Your evening is hosted by working geiko or maiko of Kyoto's flower-and-willow world, arranged especially for your date. The venue is a private banquet house in the Gion / Higashiyama district; its name and address are shared once your booking is confirmed." },
    itinerary: ["10 min before — Arrive at the venue with your guide (address in your confirmation)", "0:00 — Welcome to your private room; the banquet begins", "0:30 — Geiko and maiko join your table; conversation over dinner", "1:00 — Dance performance and ozashiki parlour games", "1:50 — Commemorative photos", "2:00 — End of the evening"],
    goodToKnow: [
      "Held every day except the New Year holidays, with start times from 12:00 to 20:30 — requests close at 5:00 pm JST the day before.",
      "For 2–5 guests, see the group rates and plan supplements in the price table. For six or more, we quote for your date, party and performers.",
      "Peak-season rates apply Mar 15 – May 31 and Oct 1 – Nov 30: 2 guests ¥179,000, 3 guests ¥209,000, 4 guests ¥231,000, 5 guests ¥271,000.",
      "Peak-season example: four adults at ¥52,000 each, four children aged 3–11 at ¥30,500 each and one live shamisen musician at ¥77,000 per group. Estimated total: ¥407,000 including tax. We confirm the price before payment.",
      "Allergies and dietary restrictions are catered for — tell us when you book.",
      "Want live music or a fuller room? Choose With Live Shamisen (a jikata playing shamisen live) or Two Performers (two geiko or maiko plus the jikata).",
    ],
    story: { heading: "The world of the karyukai", body: "Kyoto's 'flower and willow world' has run on introduction and trust for three centuries. A geiko is not a performer for hire but an artist whose evenings are extended through relationships between teahouses and patrons. Being seated in that room, with conversation flowing in your own language, is the rarest kind of access Kyoto offers." },
    includedShort: "Private room · Meal and drinks · Interpreter guide (EN / ES / FR)",
    planText: {
      select: { label: "The Evening", name: "Private Geisha Evening", performers: "One geiko or maiko", blurb: "The essential evening; the dance is performed to recorded music." },
      signature: { label: "With Live Shamisen", name: "Private Geisha Evening with Live Shamisen", performers: "Geiko or maiko + live shamisen", blurb: "One geiko or maiko, joined by a jikata playing shamisen live." },
      reserve: { label: "Two Performers", name: "The Complete Geisha Evening", performers: "Two performers + live shamisen", blurb: "Two geiko or maiko, joined by a jikata for live shamisen. The fullest version of the evening." },
    },
    galleryNote: "The room and the dishes shown are examples; both vary by date and season.",
    highlights: [
      { icon: "group", title: "The room is yours", body: "A private banquet room for your party only — never shared with other guests." },
      { icon: "chat", title: "Conversation, not just a show", body: "Your geiko or maiko joins your table to talk, dances an arm's length away, then plays ozashiki games with you." },
      { icon: "interpreter", title: "Ask anything", body: "An interpreter guide carries the conversation both ways, so your questions reach the room and the answers reach you." },
    ],
    included: [
      "A private tatami room for your party — upstairs rooms are built like a Gion teahouse, ground-floor rooms look onto the inner garden",
      "A multi-course Japanese dinner: seasonal obanzai, sashimi, a meat course, tempura, rice and soup, dessert (changes with the market)",
      "Free-flow drinks throughout — beer, sake, shochu, wine, highballs, umeshu and soft drinks",
      "Your geiko or maiko hosting your table: conversation, one or two dances, and the parlour games Konpira Funefune and Tora-tora (performers by plan)",
      "Photographs and video are welcome, the dance included — no flash, no tripods, and your guide explains the house rules — plus commemorative photos with your host",
      "Four menus to choose from: the standard kaiseki course, vegetarian (with a no-fish-stock option), gluten-free, or a meat-only wagyu steak set — tell us when you request your date",
      "An interpreter guide — English, Spanish or French, your choice — with you from arrival to farewell: they welcome you in, explain Kyoto and the flower-town culture, the dance and each dish, and carry the conversation with your host both ways",
      "Tax and service charge — nothing is added on the day",
    ],
    notIncluded: [
      "Interpreters in languages other than English, Spanish or French: ask when you request your date",
      "Parties of six or more are quoted individually — up to 40 guests, larger groups on request",
    ],
    schedule: [
      { time: "17:50", title: "Arrive with your guide", body: "The address is in your confirmation. Your guide meets you nearby and walks you in." },
      { time: "18:00", title: "Your private room", body: "You are seated on tatami; the first courses and drinks arrive.", img: "/images/geiko-room-upstairs.webp" },
      { time: "18:15", title: "Your geiko or maiko arrives", body: "She joins the table straight from the okiya and stays about 1 hour 45 minutes. Conversation over dinner, with your interpreter carrying both sides.", img: "/images/geiko-conversation.webp" },
      { time: "19:00", title: "The dance", body: "One or two dances before the gold screen, from about 19:00 to 19:30 — to recorded music on The Evening, to live shamisen on the two plans with a jikata. Cameras are welcome.", img: "/images/geiko-dance.webp" },
      { time: "19:30", title: "Ozashiki games", body: "Konpira Funefune, a rhythm game, and Tora-tora, rock-paper-scissors played with the whole body.", img: "/images/geiko-game-konpira.webp" },
      { time: "19:50", title: "Photographs", body: "Commemorative photos with your host.", img: "/images/geiko-photo-together.webp" },
      { time: "20:00", title: "End of the evening" },
    ],
    venue: {
      known: ["Gion / Higashiyama, Kyoto — about 8 minutes on foot from Gion-Shijo Station (Keihan line)", "A private room in a traditional dining house: teahouse-style rooms upstairs, garden-view rooms downstairs", "Seating is on tatami", "Meet on site — no transfers are arranged"],
      afterBooking: ["The house's name and street address", "A map and walking directions from the station", "Your guide's contact for the evening"],
      img: "/images/geiko-room-garden.webp", alt: "A ground-floor tatami room looking onto the inner garden",
    },
    faq: [
      { q: "Will it be a geiko or a maiko?", a: "One geiko or maiko is arranged for your date. The house cannot take requests for a particular person, or for a maiko over a geiko; if you have a preference we will pass it on, without promising." },
      { q: "How long until the date is confirmed?", a: "We reply within 24 hours with room availability, a price and the cancellation conditions, including when charges begin and their amounts or rates. That reply is not yet a booking. Once you accept the conditions and pay, the house begins formal room and performer arrangements at the agreed timing. The performer is confirmed separately. If we cannot provide the agreed experience and no suitable alternative is agreed, you receive a full refund." },
      { q: "Can we add live shamisen or a second host?", a: "Choose live shamisen or two performers with live accompaniment when requesting your date. For six or more guests, your quote includes the performers you select." },
      { q: "Can we take photographs during the dance?", a: "Yes. Photos and video are welcome at any point, the dance included — without flash or tripods, following the house rules your guide explains — and time is set aside at the end for commemorative photos with your host." },
      { q: "Are drinks included? Is there a dress code?", a: "Drinks are free-flow — beer, sake, shochu, wine, highballs, soft drinks — and included, as are tax and service charge. There is no dress code." },
      { q: "Will our host eat and drink with us?", a: "Usually not. Many maiko are under twenty, and by custom geiko and maiko do not eat at the table: they pour, talk, dance and play. Please do not press food or drink on them — it is the one etiquette point your guide will mention." },
      { q: "Can dietary needs and allergies be catered for?", a: "Yes. Choose from the standard kaiseki course, a vegetarian menu (fish stock can be left out), a gluten-free menu, or a wagyu steak set for guests who eat no fish (salad, steak and rice, served all at once, so its pace differs from the other courses). For allergies or religious restrictions, name the ingredients you cannot eat and the kitchen swaps them within the course; there is no certified halal or kosher menu, and cross-contamination cannot be ruled out entirely. Swaps are for allergies and religious needs, not preferences. Tell us in your request and the kitchen's answer comes back with the conditions, before you pay." },
      { q: "Can children join? What do they pay?", a: "Children aged 2 and under can join free without a meal. Ages 3–11 receive a child quote and the same kaiseki meal as adults. Adult rates apply from age 12. Include every guest and give the children’s ages on the day of the experience." },
      { q: "How far ahead must we book?", a: "By 5:00 pm JST the day before at the latest, subject to availability. Early enquiries are recommended, particularly during the spring and autumn peak seasons. For close dates we reply as quickly as possible. The house may need to begin performer arrangements well before the experience, so we confirm the arrangement timing and any cancellation terms before you pay. The final time slot is confirmed with your availability reply." },
    ],
  },
  {
    slug: "tea-ceremony-with-master", city: "kyoto", category: "tea-ceremony",
    partySize: { min: 1, max: 6 },
    map: { lat: 35.0116, lng: 135.7681, zoom: 14 },
    title: "Tea Ceremony with a Tea Master",
    tagline: "A quiet hour of temae in a Kyoto tearoom, whisked bowl by bowl",
    duration: "1.5 hours", price: "¥30,000", group: "Private · up to 6", ages: "All ages", area: "Kyoto (temple district)",
    img: "/images/craft-hands.jpg", alt: "Tea ceremony host placing a tea bowl on tatami before seated guests",
    gallery: [{ img: "/images/cat-tea.jpg", alt: "Host preparing matcha at an outdoor tea gathering" }],
    whatYoullDo: [
      "Enter a working tearoom through its garden path, as guests have for centuries.",
      "Watch a full temae — the choreography of charcoal, water, whisk and bowl.",
      "Whisk your own bowl of matcha under the master's guidance.",
      "Learn how utensils, scroll and flowers are chosen for this day and season.",
    ],
    master: { quote: "One time, one meeting. This bowl of tea will never happen again.", title: "A practising Kyoto tea master", bio: "Licensed in one of the major schools of tea, she has practised for more than three decades and hosts gatherings through the year. Her tearoom sits near one of Kyoto's temple districts; its exact location is shared once your booking is confirmed." },
    itinerary: ["10:00 — Meet your interpreter guide near the tearoom", "10:10 — Garden path, purification and entering the room", "10:20 — The master's temae, first bowls and sweets", "10:50 — Whisk your own bowl; utensil viewing and conversation", "11:30 — End of the experience"],
    goodToKnow: ["Sitting is on tatami; legs may be stretched and low stools are available.", "White socks are appreciated; we will remind you the day before.", "The sweets contain no animal products; other needs are met with notice.", "Movement and photography pause during the temae itself — your guide will cue you."],
    story: { heading: "One time, one meeting", body: "Ichigo ichie — the idea that this gathering, with these people, happens exactly once — is the heart of the tea ceremony. Everything in the room is an answer to the day: the scroll, the flower, the bowl's glaze against the season. The ritual is not performance but attention, offered to guests one bowl at a time." },
  },
  {
    slug: "kimono-higashiyama-walk", city: "kyoto", category: "kimono",
    partySize: { min: 1, max: 4 },
    map: { lat: 34.9985, lng: 135.781, zoom: 14 },
    title: "Kimono & Higashiyama Lantern Walk",
    tagline: "Dressed in silk, then through Kyoto's most storied lanes at golden hour",
    duration: "3 hours", price: "¥40,000", group: "Private · up to 4", ages: "All ages", area: "Kyoto (Higashiyama area)",
    img: "/images/cat-kimono.jpg", alt: "Antique silk kimono with pheasant and peony motif",
    gallery: [{ img: "/images/city-kyoto.jpg", alt: "Lantern-lined Yasaka-dori street at dawn with the Yasaka pagoda" }],
    whatYoullDo: [
      "Be dressed in season-matched silk by a Kyoto kitsuke professional.",
      "Walk the stone lanes of Higashiyama as the lanterns come on.",
      "Hear the history of the pagoda streets from your guide as you go.",
      "Pause for photographs where the crowds thin and the light is best.",
    ],
    master: { quote: "Walk these lanes in silk at lantern hour — you will see why we still dress this way.", title: "A Kyoto kitsuke (kimono dressing) professional", bio: "Trained in formal dressing for Kyoto's ceremony seasons, she selects from a wardrobe of vintage and contemporary silk rather than rental polyester. Her studio in Higashiyama is a short walk from the route; the address is shared once your booking is confirmed." },
    itinerary: ["15:30 — Meet your interpreter guide at the studio", "15:45 — Selection and dressing", "16:45 — Higashiyama walk: stone lanes, pagoda views, lantern light", "18:15 — Return and change", "18:30 — End of the experience"],
    goodToKnow: ["The route is cobbled and gently sloped; sturdy zori are fitted to you.", "Golden-hour slots are limited — book early for autumn and spring.", "In rain the walk continues with traditional umbrellas (they photograph beautifully).", "A professional photographer can be added on request."],
    story: { heading: "Streets built for silk", body: "Higashiyama's lanes were shaped by pilgrims, teahouses and craft shops over five centuries, and their scale still fits a person on foot in kimono. Walking them in silk at lantern hour is not dressing up; it is seeing the streets the way they were designed to be seen." },
  },
  {
    slug: "kyoto-sushi-class", city: "kyoto", category: "sushi",
    partySize: { min: 1, max: 6 },
    map: { lat: 35.0047, lng: 135.763, zoom: 14 },
    title: "Kyoto-style Sushi & Obanzai Class",
    tagline: "Pressed saba-zushi and Kyoto home cooking with a veteran chef",
    duration: "2.5 hours", price: "¥35,000", group: "Private · up to 6", ages: "Ages 8+", area: "Kyoto (city centre)",
    img: "/images/cat-sushi.jpg", alt: "Chef slicing fish on a wooden counter",
    gallery: [],
    whatYoullDo: [
      "Learn why landlocked Kyoto built its own sushi tradition around cured fish.",
      "Press your own saba-zushi — mackerel sushi — in a wooden mould.",
      "Cook two or three obanzai, Kyoto's everyday side dishes, alongside the chef.",
      "Sit down together to eat what you have made, with seasonal tea.",
    ],
    master: { quote: "Kyoto had no ocean, so we invented our own sushi. I will teach you the trick.", title: "A veteran Kyoto chef", bio: "He has cooked Kyoto's home-style cuisine professionally for over thirty years and teaches the pressed-sushi techniques the city developed far from the sea. His kitchen's location is shared once your booking is confirmed." },
    itinerary: ["10:30 — Meet your interpreter guide at the kitchen", "10:45 — Introduction: Kyoto's sushi, cured not raw", "11:00 — Pressing saba-zushi; obanzai cooking", "12:15 — Lunch together at the counter", "13:00 — End of the experience"],
    goodToKnow: ["Cured mackerel is the centrepiece; alternatives are available for allergies.", "Fully hands-on; aprons and all equipment are provided.", "Recipes are provided in English to take home.", "Market-fresh ingredients mean the obanzai dishes change with the season."],
    story: { heading: "Sushi, far from the sea", body: "Before railways, fresh seawater fish could not reach Kyoto — so the city perfected preservation instead. Mackerel salted on the coast travelled the 'saba kaido', the mackerel highway, and was pressed into rice as saba-zushi. Kyoto's sushi is the taste of that geography, and it is still made at home today." },
  },
];

export const tours: Tour[] = [
  {
    slug: "tokyo-private-day-tour", city: "tokyo", bookingType: "request",
    title: "Tokyo Private Day Tour",
    tagline: "Eight hours with a licensed guide, shaped around your interests",
    duration: "8 hours", price: "¥60,000", group: "Private group",
    img: "/images/city-tokyo.jpg", alt: "Kaminarimon gate of Senso-ji temple at night",
    description: "A full day in Tokyo with a private licensed guide, planned around what you care about — food, craft, architecture, pop culture — and able to fold any of our Tokyo masterclasses into the route. Travel, timing and reservations are handled for you; you just walk out of the hotel lobby.",
  },
  {
    slug: "kyoto-private-day-tour", city: "kyoto", bookingType: "request",
    title: "Kyoto Private Day Tour",
    tagline: "Temples, tea and backstreets with a licensed guide who knows the quiet hours",
    duration: "8 hours", price: "¥60,000", group: "Private group",
    img: "/images/tour-journey.jpg", alt: "Vermilion torii gates along a path at Fushimi Inari shrine",
    description: "A full day in Kyoto with a private licensed guide who plans around the crowds — early gates, quiet gardens, the right streets at the right hour. Combine with our tea ceremony, kimono or geiko experiences to build a day that feels like one story rather than a checklist.",
  },
];

// --- language-aware access -------------------------------------------------

import { CANCELLATION_ES, categoriesEs, citiesEs, experiencesEs, toursEs } from "@/lib/catalog.es";
import { CANCELLATION_JA, categoriesJa, citiesJa, experiencesJa, toursJa } from "@/lib/catalog.ja";
import { CANCELLATION_FR, categoriesFr, citiesFr, experiencesFr, toursFr } from "@/lib/catalog.fr";
import { CANCELLATION_ZH, categoriesZh, citiesZh, experiencesZh, toursZh } from "@/lib/catalog.zh-tw";
import type { Lang } from "@/lib/i18n";
import { golfPartySize, golfTiers, isArrangement } from "@/lib/golf-prices";
import { applyGolfBookingCopy } from "@/lib/golf-booking-copy";
import { applyGolfArrangement } from "@/lib/golf-arrangement-copy";

/** The golf page in its current mode (lib/golf-prices.ts GOLF_MODE). */
const golfPage = (e: Experience, lang: Lang) => isArrangement() ? applyGolfArrangement(applyGolfBookingCopy(e, lang), lang) : applyGolfBookingCopy(e, lang);

/** Locale files carry text only; numbers, media and flags come from the
 *  English entry with the same slug so they cannot drift between languages. */
const STRUCTURAL: StructuralKeys[] = ["partySize", "pricing", "video", "status", "bookingType", "priceUnit", "pricePending", "bookingPaused", "consultationOnly", "thumb", "availability", "map", "taxIncluded", "cancellationTiers", "cancellationCutoffTime", "dietary", "interpreter", "skipSiteFaq"];
function withStructure(localized: Experience[]): Experience[] {
  return localized.map((e) => {
    const base = experiences.find((x) => x.slug === e.slug);
    if (!base) return e;
    const merged: Experience = { ...e };
    for (const k of STRUCTURAL) if (base[k] !== undefined) (merged as unknown as Record<string, unknown>)[k] = base[k];
    if (base.variants) {
      merged.defaultVariant = base.defaultVariant;
      merged.variants = base.variants.map((v) => {
        const text = e.variants?.find((x) => x.id === v.id);
        // Structure always from the English entry, whatever the locale file says.
        return { ...v, ...text, tiers: v.tiers, img: v.img, defaultTime: v.defaultTime };
      });
      // Which area each photo shows is structure too.
      merged.gallery = e.gallery.map((g) => ({ ...g, area: base.gallery.find((x) => x.img === g.img)?.area ?? g.area }));
    }
    return merged;
  });
}

/** Keep existing review URLs available when these approved pages go live.
 *  Locales without authored copy retain English content until their own
 *  translation is added. Booking controls still use the selected locale. */
const APPROVED_ENGLISH_FALLBACK = new Set([
  "kyoto-higashiyama-private-tea-ceremony",
  "nerima-herbal-bath-private-spa", "yotsuya-tea-ceremony", "kyoto-ryokan-beauty-clinic",
  "nihonbashi-japanese-dance-salon", "nihonbashi-english-rakugo-salon", "nihonbashi-shamisen-salon",
  // Released 2026-11-27 in English and Japanese; ES/FR/ZH-TW copy to follow.
  "yakushima-jomonsugi-trekking", "yakushima-shiratani-moss-forest", "yakushima-shiratani-taikoiwa", "yakushima-shiratani-taikoiwa-old-growth",
  "yakushima-sea-turtle-snorkeling", "yakushima-discover-scuba-one-dive", "yakushima-discover-scuba-extended-dive", "yakushima-discover-scuba-two-dives",
  "tokyo-ninja-zen-night-walk", "tokyo-matcha-cultural-experience",
  // Released 2026-11-29 on the partner's go-ahead (EN + JA authored).
  "samurai-street-walk-kitasenju", "tokyo-tate-samurai-sword-experience", "kichijoji-japanese-cuisine-class", "asakusa-english-rakugo-walk",
  // Released 2026-11-29 on the owner's go-ahead (EN + JA authored).
  "tokyo-english-rakugo-edo-tokyo-museum", "hiroshima-yuki-konnyaku-making", "hiroshima-yuki-salamander-konnyaku-making",
]);

/** Preview pages and the approved entries above use English only when a
 *  locale has no authored entry. Existing translations always take precedence. */
function withFallback(localized: Experience[]): Experience[] {
  const missing = experiences.filter((e) => (isPreview(e) || APPROVED_ENGLISH_FALLBACK.has(e.slug)) && !localized.some((l) => l.slug === e.slug));
  return [...withStructure(localized), ...missing];
}

import { kohgenCategory, kohgenWorkshop } from "./kohgen-workshop";
function fullCatalog(lang: Lang) {
  const base = baseCatalog(lang);
  return { ...base, categories: [...base.categories, kohgenCategory(lang)], experiences: [...base.experiences, kohgenWorkshop(lang)] };
}
function baseCatalog(lang: Lang) {
  const published = <T,>(list: T[]) => (TOURS_PUBLISHED ? list : []);
  if (lang === "es") return { cities: citiesEs, categories: categoriesEs, experiences: withFallback(experiencesEs), tours: published(toursEs) };
  if (lang === "ja") return { cities: citiesJa, categories: categoriesJa, experiences: withFallback(experiencesJa), tours: published(toursJa) };
  if (lang === "fr") return { cities: citiesFr, categories: categoriesFr, experiences: withFallback(experiencesFr), tours: published(toursFr) };
  if (lang === "zh-tw") return { cities: citiesZh, categories: categoriesZh, experiences: withFallback(experiencesZh), tours: published(toursZh) };
  return { cities, categories, experiences, tours: published(tours) };
}

/** The catalog as the site shows it. With PLACEHOLDERS_PUBLISHED off this is
 *  the signed experiences only, plus the cities and categories they belong to. */
function buildCatalog(lang: Lang) {
  const base = fullCatalog(lang);
  const full = { ...base, experiences: base.experiences.map((e) => golfPage(e, lang)) };
  if (PLACEHOLDERS_PUBLISHED) return full;
  const experiences = full.experiences.filter(isLive);
  return {
    ...full,
    experiences,
    cities: full.cities.filter((c) => experiences.some((e) => e.city === c.slug)),
    categories: full.categories.filter((c) => experiences.some((e) => e.category === c.slug)),
  };
}

import koreanTitles from "./ko-titles.json";
function localizedCatalog() {
  const result = koreanCopy(buildCatalog("ko"));
  const titles: Record<string,string> = koreanTitles;
  for (const row of [...result.cities, ...result.categories]) row.title = titles["/" + row.slug + "/"] ?? row.title;
  for (const row of result.experiences) row.title = titles[`/${row.city}/${row.slug}/`] ?? row.title;
  return result;
}
let koreanCatalog: ReturnType<typeof buildCatalog> | undefined;
export function catalogFor(lang: Lang) {
  if (lang !== "ko") return buildCatalog(lang);
  return koreanCatalog ??= localizedCatalog();
}

/** Experiences in "preview": built, reachable by URL for sign-off, never listed. */
export function previewsFor(lang: Lang) {
  const base = fullCatalog(lang);
  const full = { ...base, experiences: base.experiences.map((e) => golfPage(e, lang)) };
  return { experiences: full.experiences.filter(isPreview), cities: full.cities };
}

const CANCELLATIONS: Record<Lang, string> = {
  en: CANCELLATION,
  ko: koreanCopy(CANCELLATION), es: CANCELLATION_ES, ja: CANCELLATION_JA, fr: CANCELLATION_FR, "zh-tw": CANCELLATION_ZH,
};
export const cancellationFor = (lang: Lang) => CANCELLATIONS[lang];

// --- lookups ---------------------------------------------------------------

export const cityBySlug = (slug: string, lang: Lang = "en") => catalogFor(lang).cities.find((c) => c.slug === slug);
export const categoryBySlug = (slug: string, lang: Lang = "en") => catalogFor(lang).categories.find((c) => c.slug === slug);
export const experienceBySlug = (slug: string, lang: Lang = "en") => catalogFor(lang).experiences.find((e) => e.slug === slug);
export const tourBySlug = (slug: string, lang: Lang = "en") => catalogFor(lang).tours.find((t) => t.slug === slug);

export const experiencesInCity = (city: CitySlug, lang: Lang = "en") => catalogFor(lang).experiences.filter((e) => e.city === city);
export const experiencesInCategory = (category: string, lang: Lang = "en") => catalogFor(lang).experiences.filter((e) => e.category === category);
export const toursInCity = (city: CitySlug, lang: Lang = "en") => catalogFor(lang).tours.filter((t) => t.city === city);
