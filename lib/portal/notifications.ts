import type { SqlDb } from "@/lib/referral/db";
import { CASE_ROLES, hasSiteRole, type Principal } from "./auth";
import { parseFeatures } from "./partner";

const published = "(a.site_id IS NULL OR a.site_id=?) AND a.published_at<=? AND (a.expires_at IS NULL OR a.expires_at>?)";

export interface PartnerNotice {
  id: string;
  kind: "announcement" | "message" | "quote" | "confirmation" | "payment" | "update";
  title: string;
  detail: string;
  createdAt: string;
}

export async function partnerNotifications(db: SqlDb, p: Principal, site: string, limit: number, offset: number) {
  const now = new Date().toISOString();
  const params: unknown[] = [site, now, now, p.userId];
  const sources = [`SELECT a.id,'announcement' kind,a.title,a.body detail,a.published_at createdAt
    FROM partner_announcements a WHERE ${published}
    AND NOT EXISTS (SELECT 1 FROM partner_announcement_reads r WHERE r.announcement_id=a.id AND r.user_id=?)`];
  if (hasSiteRole(p, site, ...CASE_ROLES)) {
    const hotel = await db.first<{ features_json: string }>("SELECT features_json FROM hotels WHERE id=?", [site]);
    if (parseFeatures(hotel?.features_json).cases) {
      const own = !hasSiteRole(p, site, "partner_manager");
      sources.push(`SELECT c.id, CASE WHEN m.author_kind!='system' THEN 'message'
        WHEN m.id LIKE 'quote-shared:%' THEN 'quote' WHEN m.id LIKE 'quote-payment:%' THEN 'payment'
        WHEN m.id LIKE 'booking-confirmed:%' THEN 'confirmation' ELSE 'update' END,
        c.customer_name,c.public_ref,m.created_at
        FROM partner_cases c JOIN case_messages m ON m.rowid=(
          SELECT MAX(n.rowid) FROM case_messages n WHERE n.case_id=c.id AND n.visibility!='internal' AND n.author_kind!='partner')
        LEFT JOIN case_message_reads r ON r.case_id=c.id AND r.user_id=?
        WHERE c.site_id=? AND m.rowid>COALESCE(r.last_message_rowid,0)
        ${own ? "AND (c.created_by_user_id=? OR c.assignee_user_id=?)" : ""}`);
      params.push(p.userId, site, ...(own ? [p.userId,p.userId] : []));
    }
  }
  const result = await db.all<PartnerNotice & {total: number; unreadChats:number}>(
    `WITH notices AS (${sources.join(" UNION ALL ")}), page AS (
       SELECT * FROM notices ORDER BY createdAt DESC,kind,id LIMIT ? OFFSET ?
     ) SELECT page.*,counts.total,counts.unreadChats FROM (SELECT count(*) AS total,count(*) FILTER (WHERE kind!='announcement') AS unreadChats FROM notices) counts
       LEFT JOIN page ON TRUE ORDER BY createdAt DESC,kind,id`, [...params, limit, offset]);
  return { rows: result.filter(row => row.id).map(({ id, kind, title, detail, createdAt }) => ({ id, kind, title, detail, createdAt })), total: result[0].total, unreadChats:result[0].unreadChats };
}

export async function readAnnouncement(db: SqlDb, p: Principal, site: string, id: string) {
  const now = new Date().toISOString();
  await db.run(`INSERT OR IGNORE INTO partner_announcement_reads (announcement_id,user_id)
    SELECT a.id,? FROM partner_announcements a WHERE a.id=? AND ${published}`, [p.userId, id, site, now, now]);
}
