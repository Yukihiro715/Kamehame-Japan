/**
 * srcset and sizes for a site photo, so a phone downloads a copy near the size
 * it shows instead of the full-width original.
 *
 * Spread the result onto an <img> whose `src` does not change on the same
 * element: `<img src={src} {...responsive(src, "card")} />`. An element that
 * is later given another photo (a lightbox, a switcher) must not carry a
 * srcset, or the browser keeps showing the first one. A source without
 * copies (an SVG, a remote or uploaded photo) returns nothing and the image
 * renders exactly as before.
 *
 * The copies come from scripts/generate-image-variants.mjs, which runs before
 * every build and makes them for every photo this rule matches; the Worker
 * sends a request for a copy that is missing to the original.
 */

/** Keep in step with SAFE in scripts/generate-image-variants.mjs. */
const HAS_COPIES = /^\/images\/[A-Za-z0-9/_.-]+\.(?:jpe?g|png|webp)$/i;

/** How wide the photo is shown, as the browser's `sizes` hint. On phones the
 *  hint is a little under the real width so a 3x screen takes the 1080 px copy. */
const SIZES = {
  /** Edge to edge: a page hero or the main photo of a gallery. */
  full: "(max-width: 700px) 92vw, 100vw",
  /** About half the page on a desktop, the full column on a phone. */
  half: "(max-width: 700px) 92vw, 46vw",
  /** A listing card: two per row on a phone, three or four on a desktop. */
  card: "(max-width: 700px) 46vw, 30vw",
  /** A single-column card on a phone that becomes a third of the row. */
  tile: "(max-width: 700px) 92vw, 30vw",
  /** City, category and theme cards. */
  small: "(max-width: 700px) 46vw, 22vw",
  /** Fixed-width art of about 280 px. */
  fixed: "280px",
  /** Small thumbnails beside text. */
  thumb: "140px",
} as const;
export type ImageLayout = keyof typeof SIZES;

/** The copy of a photo at one width, or the photo itself when it has none. */
export function responsiveUrl(src: string, width: 640 | 1080): string {
  return HAS_COPIES.test(src) ? `/img-r/${width}${src}.webp` : src;
}

export function responsive(src: string | null | undefined, layout: ImageLayout): { srcSet?: string; sizes?: string } {
  if (!src || !HAS_COPIES.test(src)) return {};
  // The original is the largest candidate. Its label need not be its true width:
  // it only has to rank above the copies, for desktop screens that need more than 1080 px.
  return { srcSet: `${responsiveUrl(src, 640)} 640w, ${responsiveUrl(src, 1080)} 1080w, ${src} 1600w`, sizes: SIZES[layout] };
}
