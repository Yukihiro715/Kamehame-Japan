import { catalogFor } from "@/lib/catalog";
import { pick } from "./lang-pick";
import { mailLangOf } from "./mail";
import { isLang } from "@/lib/i18n";
import { checkoutSlotAvailable } from "@/lib/experience-checkout";
import { EXPERIENCE_PRODUCTS, checkoutProductConfigured } from "@/lib/provisional-booking";
import { randomId, type SqlDb } from "@/lib/referral/db";
import { bad, str } from "./util";
import { experienceTitle, isCaseFileKeyFor } from "./cases";
import { sendPortalMail, type PortalMailEnv } from "./mail";

interface GuideRow {
  case_id: string;
  instructions: string | null;
  file_key: string | null;
  token: string | null;
  sent_at: string | null;
  customer_email: string | null;
  lang: string | null;
  experience_slug: string | null;
  preferred_date: string | null;
  public_ref: string;
  time_pref: string | null;
  customer_name: string;
  experience_date: string | null;
  guests: number | null;
  status: string | null;
  payment_status: string | null;
  case_status: string;
}
function read(db: SqlDb, id: string, token = false) {
  return db.first<GuideRow>(
    `SELECT g.instructions,g.file_key,g.token,g.sent_at,c.customer_email,c.lang,c.experience_slug,
    c.public_ref,c.customer_name,c.preferred_date,c.time_pref,r.experience_date,r.guests,
    r.status,r.payment_status,c.status AS case_status FROM partner_cases c
    LEFT JOIN case_guest_guides g ON c.id=g.case_id LEFT JOIN reservations r ON r.id=c.reservation_id
    WHERE ${token ? "g.token" : "c.id"}=?`,
    [id],
  );
}
function canShare(g: GuideRow) {
  return ["confirmed", "completed"].includes(g.status ?? "") &&
    ["paid", "partially_refunded"].includes(g.payment_status ?? "") &&
    !["cancelled", "unavailable"].includes(g.case_status);
}
export function guideUrl(origin: string, token: string) {
  return `${origin}/api/guest-guide/${token}`;
}

interface TicketDelivery {
  destination: "guest" | "guide" | "handed_over";
  recipient: string | null;
  status: string;
  updated_at: string;
}

export async function guideSettings(db: SqlDb, id: string, origin: string) {
  const g = await read(db, id);
  if (!g) throw bad("ticket_unavailable");
  const ready = canShare(g);
  const deliveries = await db.all<TicketDelivery>(`SELECT destination,recipient,status,updated_at
    FROM case_ticket_deliveries WHERE case_id=? ORDER BY updated_at DESC,id`, [id]);
  return {
    instructions: g.instructions ?? "",
    fileKey: g.file_key ?? "",
    url: ready && g.token ? guideUrl(origin, g.token) : null,
    guestEmail: g.customer_email ?? "",
    ticket: ready ? {
      title: experienceTitle(g.experience_slug, mailLangOf(g.lang)),
      lang: mailLangOf(g.lang),
      reference: g.public_ref,
      guest: g.customer_name,
      date: g.experience_date,
      time: g.time_pref,
      guests: g.guests,
    } : null,
    deliveries,
    legacySentAt: g.sent_at,
  };
}
export async function saveGuide(db: SqlDb, id: string, input: Record<string, unknown>) {
  const key = str(input.fileKey, 500);
  if (key) {
    const message = await db.first(
      "SELECT 1 FROM case_messages WHERE case_id=? AND visibility='customer' AND attachment_key=?",
      [id, key],
    );
    if (!message || !isCaseFileKeyFor(key, id)) throw bad("bad_attachment");
  }
  await db.run(
    `INSERT INTO case_guest_guides(case_id,send_mode,instructions,file_key,token)
     VALUES (?,'manual',?,?,?)
     ON CONFLICT(case_id) DO UPDATE SET instructions=excluded.instructions,
     file_key=excluded.file_key, token=COALESCE(case_guest_guides.token,excluded.token)`,
    [id, str(input.instructions, 5000) || null, key || null, randomId() + randomId().slice(0, 10)],
  );
}

export async function publicGuide(db: SqlDb, token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const g = await read(db, token, true);
  if (!g || !canShare(g)) return null;
  return {
    title: experienceTitle(g.experience_slug, mailLangOf(g.lang)),
    lang: mailLangOf(g.lang),
    date: g.experience_date ?? g.preferred_date,
    time: g.time_pref,
    guests: g.guests,
    instructions: g.instructions,
    fileKey: g.file_key,
  };
}
/** Only recommend an additional session on a date the guest is already known
 * to be in Tokyo. Leave the rest of their itinerary unassumed. */
export function extraTokyoSession(g: Pick<GuideRow, "experience_slug" | "experience_date" | "guests" | "lang" | "status">, origin: string, now = Date.now()) {
  const date = g.experience_date;
  if (!date || g.status !== "confirmed" || !g.guests || !Number.isInteger(g.guests)) return "";
  const lang = g.lang && isLang(g.lang) ? g.lang : "en";
  const experiences = catalogFor(lang).experiences;
  const original = experiences.find(x => x.slug === g.experience_slug);
  // These evening experiences have a fixed start, leaving room for the
  // 90-minute Yotsuya class at 11:00 and travel between venues.
  if (!original || !["tokyo-ninja-zen-night-walk", "tokyo-idol-live-night"].includes(original.slug)) return "";
  const starts = original.availability?.startTimes;
  if (!starts?.length || !starts.every(t => t >= "16:00")) return "";
  const matcha = experiences.find(x => x.slug === "tokyo-matcha-cultural-experience");
  if (!matcha || matcha.status !== "live" || matcha.bookingPaused || matcha.consultationOnly || matcha.pricePending) return "";
  const product = EXPERIENCE_PRODUCTS[matcha.slug];
  if (!product || g.guests < product.min || g.guests > product.max || !checkoutProductConfigured(matcha.slug)
      || !checkoutSlotAvailable(matcha, date, "11:00", now)) return "";
  const url = new URL(`/${lang}/tokyo/${matcha.slug}/`, origin);
  url.search = new URLSearchParams({ utm_source: "booking_confirmation", utm_medium: "email", utm_campaign: "tokyo_add_on", date, guests: String(g.guests) }).toString();
  const label = lang === "ja" ? "同日の午前に追加でお申し込みいただける体験（空き確認制）" : "Optional morning experience on the same date (subject to host confirmation)";
  return `\n\n${label}\n${date} · 11:00 · ${matcha.title} · ${matcha.price} / ${matcha.priceUnit}\n${url}`;
}
export async function deliverTicket(
  db: SqlDb,
  env: PortalMailEnv,
  id: string,
  origin: string,
  input: Record<string, unknown>,
  actor: string,
) {
  const g = await read(db, id);
  if (!g || !canShare(g)) throw bad("ticket_unavailable");
  const destination = input.destination;
  const at = new Date().toISOString();
  if (destination === "handed_over") {
    await db.run(`INSERT INTO case_ticket_deliveries
      (id,case_id,destination,status,updated_at,actor) VALUES (?,?,'handed_over','handed_over',?,?)
      ON CONFLICT DO NOTHING`, [randomId(), id, at, actor]);
    return "handed_over";
  }
  if (destination !== "guest" && destination !== "guide") throw bad("bad_ticket_destination");
  const recipient = str(destination === "guest" ? g.customer_email : input.recipient, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) throw bad("bad_email");

  // Issue the private link on the first explicit send if CS hasn't saved a guide.
  const guide = await db.first<{ token: string }>(
    `INSERT INTO case_guest_guides(case_id,send_mode,token) VALUES (?,'manual',?)
     ON CONFLICT(case_id) DO UPDATE SET token=COALESCE(case_guest_guides.token,excluded.token) RETURNING token`,
    [id, randomId() + randomId().slice(0, 10)],
  );
  const expired = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const delivery = await db.first<{ id: string }>(
    `INSERT INTO case_ticket_deliveries(id,case_id,destination,recipient,status,updated_at,actor)
     VALUES (?,?,?,?,'sending',?,?)
     ON CONFLICT(case_id,recipient) WHERE recipient IS NOT NULL DO UPDATE SET
     status='sending',updated_at=excluded.updated_at,actor=excluded.actor
     WHERE case_ticket_deliveries.status NOT IN ('sent','sending')
        OR (case_ticket_deliveries.status='sending' AND case_ticket_deliveries.updated_at<?)
     RETURNING id`,
    [randomId(), id, destination, recipient, at, actor, expired],
  );
  if (!delivery) {
    const existing = await db.first<{ status: string }>(
      "SELECT status FROM case_ticket_deliveries WHERE case_id=? AND recipient=?", [id, recipient],
    );
    return existing?.status ?? "sending";
  }
  const lang = mailLangOf(g.lang);
  const title = experienceTitle(g.experience_slug, lang);
  const outcome = await sendPortalMail(env, {
    to: recipient,
    subject: pick(lang, `【KAMEHAME JAPAN】予約確認・チケット｜${title}`, `[KAMEHAME JAPAN] Booking confirmation & tickets — ${title}`, `[KAMEHAME JAPAN] Confirmación y entradas — ${title}`),
    text: [
      pick(lang, "ご予約が確定しました。下記のリンクから体験のご案内とチケットをご確認ください。", "The booking is confirmed. Open the link below for the booking details and any tickets.", "La reserva está confirmada. Abra el enlace para ver los detalles y las entradas disponibles."),
      title,
      [g.experience_date, g.time_pref].filter(Boolean).join(" · "),
      guideUrl(origin, guide!.token) + (destination === "guest" ? extraTokyoSession(g, origin) : ""),
    ].filter(Boolean).join("\n\n"),
    idempotencyKey: "case-ticket/" + delivery.id,
  });
  await db.run("UPDATE case_ticket_deliveries SET status=?,updated_at=? WHERE id=? AND updated_at=?",
    [outcome, new Date().toISOString(), delivery.id, at]);
  return outcome;
}
