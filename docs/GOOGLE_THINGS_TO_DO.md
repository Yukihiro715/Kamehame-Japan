# Google Things to do — direct integration pilot

This implements a Google ProductFeed JSON snapshot from the published catalog,
not a Merchant Center product feed. No listing is submitted or activated by this
change, no Google account is created, no ads are enabled, and no booking behavior
or customer data is changed.

## Generate / verify

- Production download source after deployment:
  https://kamehame-japan.com/api/google-things-to-do
- A non-200 response or empty feed must never be uploaded.
- Test: `node --test tests/google-things-to-do.test.mjs` after installing dependencies.
- Initial pilot: two ramen experiences, three Nihonbashi cultural experiences,
  Yotsuya tea ceremony, kanji calligraphy. Minimum group prices are full totals.
- The source uses checkout readiness and excludes paused/unpublished/unpriced
  products and mismatched checkout amounts. The pilot deliberately excludes
  quote-only golf arrangements, medical consultations, weapons-related products,
  seasonal or complicated plans, and products without checkout integration.
- Before any sandbox or production upload, review image distribution rights, actual availability in the next 30 days,
  Google POI matches (public area only), price and checkout flow before submission.
  No private venue address, fabricated reviews, or operator-direct status is sent.
  No instant confirmation is claimed for provisional booking.
- The localized titles and product landing links come from the existing catalog;
  absent translations use English as the fallback. JPY is the authoritative
  checkout currency. UTM campaign: things_to_do, source: google, medium: organic.
  Keep paid ads separate; review click attribution before activating ads.

## Google onboarding (manual, external approval required)

1. Apply: https://services.google.com/fb/forms/partnerintakeform-thingstodo/
   Describe KAMEHAME JAPAN as an online seller of bookable Japanese tours and
   activities, using its own catalog and checkout. Use the verified corporate
   legal name/address, authorized signatory and technical contact.
2. Upon approval, complete the content license agreement and receive Partner
   Portal / SFTP onboarding credentials. Do not put credentials in this repo.
3. Validate the JSON against the official schema, confirm candidate POI matches,
   review the live booking flow, rates, media rights and upcoming availability.
4. Upload the complete snapshot to the assigned sandbox SFTP; review feed status,
   product issues and landing page diagnostics in Partner Portal.
5. After Google approval, upload to production SFTP. Use daily snapshot automation
   with unique file names and fail-closed HTTP/JSON/empty-feed checks; Google requires
   regular uploads at least every 30 days. Configure credentials and remote paths
   in a secure secret store only after they are issued. Do not send a partial
   snapshot on errors; Google treats a successful snapshot as the whole catalog.
6. Add verified additional products and localization, including golf bus tours
   once their specific departure, all-inclusive price and booking flow are ready.
   Do not present golf arrangement fees as full round prices.

Official references:
- https://developers.google.com/actions-center/verticals/things-to-do/overview
- https://developers.google.com/actions-center/verticals/things-to-do/reference/feed-spec/product-feed
- https://developers.google.com/actions-center/verticals/things-to-do/reference/feed-spec/json_schema
- https://developers.google.com/actions-center/verticals/things-to-do/guides/partner-integration/landing-page-guidelines
