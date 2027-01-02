# Search and AI-readable content

Experience pages use `lib/experience-seo.ts` for both their visible basic facts and JSON-LD. The commercial entity links to the global organization and website IDs. Product offers must use the catalog price tables, state JPY and their party-size unit, and must never assert that an unconfirmed date is available. Consultation-only, paused and pending-price listings do not publish offers; preview pages omit the experience graph and remain noindex. Only first-party published ratings are declared.

The detail FAQ graph receives the exact FAQ displayed by the page, including provisional-booking copy. Keep these together when editing booking conditions. General language, transport, inclusion and cancellation guidance lives in `lib/booking-guidance.ts`; these conditions vary by product.

The kendo and Kyoto tea comparison articles render their tables from current catalog entries. An option without a translation links to its existing English route and is labelled English. Do not create nonexistent localized links or copy prices into article prose. Private venue names and addresses remain private; access estimates remain in the separately sourced access profiles.

`serializeJsonLd` escapes HTML delimiters in structured data. Use it for new JSON-LD scripts. Validate the actual built HTML with `tests/experience-seo.test.mjs` as well as catalog-level assertions. The sitemap tracks changes to the shared facts and comparison data, excludes previews, and advertises only existing locale routes.

Structured data and accessible text support discovery; they do not guarantee indexing, rich results or AI citations.

## llms.txt

`/llms.txt` is served by the Worker from `lib/llms-txt.ts`. It is built from `catalogFor("en")` and `articlesFor("en")`, the lists the pages render, so previews, withheld listings and unpublished articles cannot appear. Each experience line carries the page's own duration, group size and starting-price facts from `experienceFacts`; do not write prices or availability into the file by hand. The golf landing pages are listed only when `GOLFPAQ_LIVE` is on, as in the sitemap. The Worker has no `ASSETS` binding in production, so the route must not read files at request time. `tests/llms-txt.test.mjs` requires every link to be a page the sitemap generator lists. The major AI services have not committed to reading this file, so treat it as a low-cost aid, not a ranking lever.

## Telling search engines about changes (IndexNow)

The production deploy runs `scripts/indexnow.mjs`: `capture` keeps the live sitemap before publishing and `submit`, after the deploy is verified and the new sitemap is live, sends the URLs whose sitemap entry was added, changed or removed. Bing and the other IndexNow engines share submissions; ChatGPT search and Copilot read Bing's index. The key in the script is published at `/<key>.txt` by design and is not a secret. Only sitemap URLs are sent, staging is never announced, and a failure never fails the deploy. Google does not use IndexNow; it reads the sitemap.

## AI crawler access and measurement

`recordAiVisit` (`lib/portal/listing-metrics.ts`) writes one Workers Logs line, event `ai_public_html`, for each public HTML page an AI agent reads: the self-reported agent, the page kind, language and slug, and the earlier `topic` where one applies. `lib/public-pages.ts` names a page only when it is a listed city, category, experience, article or fixed landing page; any other path, including quote and review links a guest may paste into an assistant, is counted as kind `other` with no slug. Never add the URL, query string, IP or headers. AI agents are not counted as guest page views. Visits that arrive from an AI answer are reported separately from GA4 (`lib/business/google-search.ts`).

Cloudflare decides which AI agents reach the Worker, in the zone's AI crawler access setting, not in this repository; `robots.txt` allows everything. Until 2027-01-02 that setting answered 403 to the training crawlers (GPTBot, ClaudeBot, anthropic-ai, CCBot, Bytespider, Amazonbot, cohere-ai) while the search and user-triggered agents were let through. The owner then allowed training crawlers, and a re-check the same day with self-declared user agents returned the pages to all of them. If an agent is missing from the log above, test it with its user agent first: a 403 with the body "Your request was blocked." comes from that Cloudflare setting, before the Worker runs.

## Company facts and page descriptions

The About page ends with "At a glance" (`lib/company-facts.ts`): the service, the operator, its address and corporate number from the legal notice, the number of experiences and cities counted from the catalog at render time, the site languages, contact and the official profiles. It exists so that a person or an assistant asked "what is KAMEHAME JAPAN" finds facts, not only the approach. Add a figure there only when the owner has confirmed it (the January 2023 establishment was confirmed on 2027-01-02); the number of listings is counted, not written, because it keeps growing. The Organization data in `app/layout.tsx` carries the same one-sentence description and the profiles in `sameAs`.

The home description names what is on sale now rather than what is planned; rewrite it when the range changes. A category's `lead` is its meta description, so it must be a sentence, never the title alone. Pages that render another language's copy (the Spanish and French bus-tour pages) point their canonical at the original and stay out of the sitemap.

