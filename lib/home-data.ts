/** What the home page needs beyond the catalog: the "Popular right now"
 *  cards (lib/popular.ts, from the demand ledger when it is reachable), the
 *  lowest open fare for the shared-bus golf card when it is among them, and
 *  whether the golf cards should open the golf landing. Shared by "/" and
 *  "/{lang}/" so both render the same page. */
import { publicToursFrom, readGolfpaqSnapshot } from "./golfpaq";
import { golfpaqEnabled } from "./golfpaq-env";
import type { Lang } from "./i18n";
import { popularItems, type PopularItem } from "./popular";
import { d1Db, isD1Like } from "./referral/db";

export interface HomeData { popular: PopularItem[]; golfLanding: boolean; busFromYen: number | null }

export async function homeData(lang: Lang): Promise<HomeData> {
  let db = null, kv: Parameters<typeof readGolfpaqSnapshot>[0] = null;
  try {
    const { env } = await import("cloudflare:workers"); const e = env as { DB?: unknown; READY_STATE?: Parameters<typeof readGolfpaqSnapshot>[0] };
    db = isD1Like(e.DB) ? d1Db(e.DB) : null; kv = e.READY_STATE ?? null;
  } catch { db = null; }
  const golfLanding = await golfpaqEnabled();
  const popular = await popularItems(db, lang, new Date(), { bus: golfLanding });
  let busFromYen: number | null = null;
  if (popular.some((item) => item.kind === "bus")) {
    try {
      const open = publicToursFrom(await readGolfpaqSnapshot(kv)).tours.filter((t) => !t.soldOut && t.perPersonYen > 0).map((t) => t.perPersonYen);
      if (open.length) busFromYen = Math.min(...open);
    } catch { busFromYen = null; }
  }
  return { popular, golfLanding, busFromYen };
}
