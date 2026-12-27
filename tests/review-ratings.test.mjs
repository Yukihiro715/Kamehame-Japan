import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const vite = await createServer({ configFile: false, appType: 'custom', root, resolve: { alias: { '@': root } }, server: { middlewareMode: true } });
after(() => vite.close());
const { aggregateFor, ownAggregateFor, ownReviewsFor, distributionFor, reviewsFor, ratingReviewsFor } = await vite.ssrLoadModule('/lib/published-reviews.ts');
const { productJsonLd } = await vite.ssrLoadModule('/lib/seo.ts');
const golf = 'mt-fuji-golf-day';

test('golf headline and structured rating count only the verified bookings', () => {
  assert.equal(reviewsFor(golf).length, 7);
  assert.deepEqual(aggregateFor(golf), { average: 5, count: 2 });
  assert.deepEqual(ownAggregateFor(golf), aggregateFor(golf));
  assert.deepEqual(ratingReviewsFor(golf).map(r => r.author), ['Suan', 'Tyler']);
  assert.equal(distributionFor(golf).reduce((n, d) => n + d.count, 0), 2);
  const schema = productJsonLd('Golf', 'Booking service', '/golf.webp', '/en/golf/', '¥15,000', golf);
  assert.equal(schema.aggregateRating.reviewCount, 2);
  assert.equal(schema.aggregateRating.ratingValue, 5);
});

test('partner group keeps its own rating and histogram', () => {
  assert.deepEqual(aggregateFor(golf, 'partner'), { average: 4.8, count: 5 });
  const dist = distributionFor(golf, 'partner');
  assert.equal(dist[0].count, 4);
  assert.equal(dist[1].count, 1);
  assert.ok(ratingReviewsFor(golf, 'partner').every(r => r.source === 'partner'));
});

test('unrelated partner-only experiences and unknown experiences retain their behavior', () => {
  assert.deepEqual(aggregateFor('kanji-name-calligraphy'), { average: 4.8, count: 5 });
  assert.equal(ownAggregateFor('kanji-name-calligraphy'), null);
  assert.equal(aggregateFor('unknown-experience'), null);
});


test('shared-bus feedback stays separate from Mt. Fuji golf ratings', () => {
  assert.deepEqual(ratingReviewsFor('golf-bus').map(r => r.author), ['Adrian', 'Neil', 'Mitch', 'Lisa', 'Lisa']);
  assert.deepEqual(ownAggregateFor('golf-bus'), { average: 5, count: 5 });
  assert.ok(!reviewsFor(golf).some(r => ['Adrian', 'Neil', 'Mitch', 'Lisa'].includes(r.author)));
  const lisa = ownReviewsFor('golf-bus').find(r => r.author === 'Lisa');
  assert.equal(lisa.body, 'Quick response to enquiry, well organized');
  assert.equal(lisa.date, '2026-12-18');
  assert.equal(lisa.verified, true);
  assert.equal(lisa.photos, undefined);
  const mashiko = ownReviewsFor('golf-bus').find(r => r.id === 'lisa-golf-bus-2026-12-20');
  assert.equal(mashiko.body, 'Well organized, great experience');
  assert.equal(mashiko.date, '2026-12-20');
  assert.equal(mashiko.verified, true);
  assert.equal(mashiko.photos, undefined);
  const adrian = ownReviewsFor('golf-bus').find(r => r.id === 'adrian-golf-bus-2026-12');
  assert.equal(adrian.verified, true);
  assert.equal(adrian.date, '2026-12-26');
  assert.deepEqual(adrian.photos, ['/images/reviews/adrian-2026-12/course.webp']);
  assert.equal(reviewsFor('golf-bus')[0].date, '2026-12-26');
});
