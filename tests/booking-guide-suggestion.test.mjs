import assert from 'node:assert/strict';
import test, {after} from 'node:test';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const vite = await createServer({root, configFile:false, resolve:{alias:{'@':root}}, server:{middlewareMode:true}});
after(() => vite.close());
const {extraTokyoSession} = await vite.ssrLoadModule('/lib/portal/guest-guide.ts');
const booking = {experience_slug:'tokyo-ninja-zen-night-walk', experience_date:'2027-01-19', guests:2, lang:'zh-tw', status:'confirmed'};
const origin = 'https://example.org';
const now = Date.parse('2027-01-15T08:00:00Z');

test('the additional experience fits the confirmed day and party and carries campaign attribution', () => {
  const message = extraTokyoSession(booking, origin, now);
  const url = new URL(message.trim().split('\n').at(-1));
  assert.equal(url.pathname, '/zh-tw/tokyo/tokyo-matcha-cultural-experience/');
  assert.equal(url.searchParams.get('date'), booking.experience_date);
  assert.equal(url.searchParams.get('guests'), '2');
  assert.equal(url.searchParams.get('utm_campaign'), 'tokyo_add_on');
  for (const change of [{experience_date:null},{guests:9},{status:'completed'},{experience_slug:'tokyo-matcha-cultural-experience'},{experience_slug:'evening-with-geiko'}])
    assert.equal(extraTokyoSession({...booking,...change}, origin, now), '');
  assert.equal(extraTokyoSession(booking, origin, Date.parse('2027-01-18T00:00:00Z')), '');
});
