import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

test('checkout retains the public hostname for both return paths', async () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const vite = await createServer({ appType: 'custom', configFile: false, root,
    resolve: { alias: { '@': root } }, server: { middlewareMode: true } });
  try {
    const { checkoutParameters } = await vite.ssrLoadModule('/lib/experience-checkout.ts');
    for (const lang of ['en', 'ja', 'fr', 'es', 'zh-tw']) {
      const args = [{ lang, city: 'kyoto', slug: 'sample', quantity: 2 }, 'example', 0];
      const plain = checkoutParameters(...args);
      const www = checkoutParameters(...args, true);
      for (const key of ['success_url', 'cancel_url']) {
        assert.equal(new URL(plain.get(key)).hostname, 'kamehame-japan.com');
        assert.equal(new URL(www.get(key)).hostname, 'www.kamehame-japan.com');
        www.set(key, www.get(key).replace('https://www.', 'https://'));
      }
      assert.equal(www.toString(), plain.toString());
    }
  } finally { await vite.close(); }
});
