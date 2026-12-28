const {
  chromium
} = require('playwright'), assert = require('node:assert/strict'), http = require('node:http'),
  fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '../site'), types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml'
};
const server = http.createServer((req, res) => {
  let route = new URL(req.url, 'http://localhost').pathname;
  if (route.startsWith('/sample-tally/')) route = route.slice('/sample-tally'.length);
  let file = path.resolve(root, '.' + (route === '/' ? '/index.html' : route));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    file = path.join(root, '404.html');
    res.statusCode = 404
  }
  res.setHeader('Content-Type', types[path.extname(file)] || 'text/plain');
  res.end(fs.readFileSync(file))
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/sample-tally/';
  let b;
  try {
    if (!process.env.CHROMIUM_PATH) throw Error('CHROMIUM_PATH required');
    b = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      headless: true
    });
    for (const width of [1280, 768, 390, 320]) for (const reducedMotion of ['reduce', 'no-preference']) {
      const page = await b.newPage({
        viewport: {
          width,
          height: 900
        },
        reducedMotion
      });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url);
      await page.locator('#lab').waitFor({
        state: 'visible'
      });
      assert.equal(await page.locator('#total').textContent(), '495');
      assert.equal(await page.locator('#truth').textContent(), '5.500');
      assert.equal(await page.locator('#expected').textContent(), '5.500');
      assert.equal(await page.locator('#sd').textContent(), '1.343');
      assert.equal(await page.locator('#mean').textContent(), '—');
      await page.locator('#next').click();
      assert.equal(await page.locator('#mean').textContent(), '2.000');
      assert.match(await page.locator('#index').textContent(), /1 of 495/);
      await page.locator('#previous').click();
      assert.match(await page.locator('#index').textContent(), /495 of 495/);
      assert.equal(await page.locator('#mean').textContent(), '9.000');
      await page.locator('#undo').click();
      assert.equal(await page.locator('#mean').textContent(), '2.000');
      await page.locator('#method').selectOption('balanced');
      assert.equal(await page.locator('#total').textContent(), '225');
      assert.equal(await page.locator('#sd').textContent(), '0.428');
      await page.locator('#bins').selectOption('selected');
      assert.equal(await page.locator('#empty').isVisible(), true);
      for (const i of [0, 1]) {
        await page.locator('#token-' + i).focus();
        await page.keyboard.press('Space');
        assert.equal(await page.locator('#token-' + i).evaluate(e => e === document.activeElement),
        true)
      }
      assert.equal(await page.locator('#mean').textContent(), '1.500');
      await page.locator('#token-2').focus();
      await page.keyboard.press('Space');
      assert.equal(await page.locator('#token-2').isChecked(), false);
      assert.match(await page.locator('#message').textContent(), /limits/);
      for (const i of [6, 7]) {
        await page.locator('#token-' + i).focus();
        await page.keyboard.press('Space')
      }
      assert.equal(await page.locator('#mean').textContent(), '4.500');
      assert.match(await page.locator('#complete').textContent(), /^Complete/);
      assert.equal(await page.locator('#histogram tr').count(), 1);
      await page.locator('#undo').click();
      assert.equal(await page.locator('#empty').isVisible(), true);
      await page.locator('#next').click();
      assert.equal(await page.locator('#mean').textContent(), '4.500');
      await page.locator('#clear').click();
      assert.equal(await page.locator('#mean').textContent(), '—');
      await page.locator('#scenario').selectOption('constant');
      assert.equal(await page.locator('#sd').textContent(), '0.000');
      assert.equal(await page.locator('#mae').textContent(), '0.000');
      await page.locator('#size').selectOption('12');
      assert.equal(await page.locator('#total').textContent(), '1');
      await page.locator('#next').click();
      assert.equal(await page.locator('#mean').textContent(), '5.000');
      assert.equal(await page.locator('#histogram tr').count(), 1);
      const overflow = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
        offenders: [...document.querySelectorAll('body *')].filter(e => !e.closest('.table') && e.getBoundingClientRect().width > 0 &&
        e.getBoundingClientRect().right > innerWidth + 1).map(e => [e.tagName, e.id, e.getBoundingClientRect().right])
      }));
      assert.ok(overflow.scroll <= overflow.width + 1, JSON.stringify(overflow));
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS', width, reducedMotion)
    }
    const page = await b.newPage();
    await page.route('**/scenarios.json', r => r.fulfill({
      status: 503,
      body: 'unavailable'
    }));
    await page.goto(url);
    await page.locator('#failure').waitFor({
      state: 'visible'
    });
    await page.unroute('**/scenarios.json');
    await page.locator('#retry').click();
    await page.locator('#lab').waitFor({
      state: 'visible'
    });
    assert.equal((await page.goto(url + 'missing')).status(), 404);
    assert.match(await page.title(), /Tray not found/);
    await page.close()
  } finally {
    if (b) await b.close();
    server.close()
  }
})().catch (e => {
  console.error(e);
  process.exitCode = 1
});
