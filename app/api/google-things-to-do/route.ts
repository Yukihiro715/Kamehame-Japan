import { buildGoogleThingsToDoFeed } from "@/lib/google-things-to-do";
import { experienceCheckoutEnabled } from "@/lib/experience-checkout";

export async function GET() {
  // This is a download source, not a Google submission. Refuse to serve an
  // empty or stale snapshot if the existing direct checkout is unavailable.
  const headers = { "cache-control": "no-store", "X-Robots-Tag": "noindex" };
  if (!await experienceCheckoutEnabled()) {
    return Response.json({ error: "checkout_unavailable" }, { status: 503, headers });
  }
  const feed = buildGoogleThingsToDoFeed();
  if (!feed.products.length) {
    return Response.json({ error: "no_eligible_products" }, { status: 503, headers });
  }
  return Response.json(feed, { headers });
}
