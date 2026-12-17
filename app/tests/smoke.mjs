import { chromium } from '../../node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const output = new URL('../test-results/', import.meta.url);
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const profiles = [['small-mobile',320,568], ['mobile',390,844], ['tablet',768,1024], ['desktop',1440,900]];
const results = [];
try {
  for (const [name,width,height] of profiles) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce', acceptDownloads: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400 && !response.url().includes('/rest/v1/wedding_rsvps')) errors.push(`${response.status()} ${response.url()}`); });
    try {
      let rsvpPayload;
      let responseCode = 201;
      await page.route('**/rest/v1/wedding_rsvps', async route => {
        const headers = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'apikey, content-type, prefer' };
        if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
        rsvpPayload = route.request().postDataJSON();
        await route.fulfill({ status: responseCode, headers });
      });
      await page.goto(`${process.env.TEST_URL || 'http://127.0.0.1:4173/'}?to=Test%20Guest`);
      assert.equal(await page.locator('[data-guest]').textContent(), 'Test Guest');
      await page.screenshot({ path: new URL(`${name}-cover.png`, output).pathname });
      await page.getByRole('button', { name: 'Buka undangan' }).click();
      assert.equal(await page.locator('#cover').isVisible(), false);
      assert.equal(await page.locator('#reading').isVisible(), true);
      const layout = await page.evaluate(() => ({ viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth, column: document.querySelector('.invitation').getBoundingClientRect().width }));
      assert.equal(layout.scrollWidth, width);
      assert.equal(layout.column, Math.min(width,960));
      await page.screenshot({ path: new URL(`${name}-hero.png`, output).pathname });
      if (await page.locator('#story-next').count()) {
        const original = await page.locator('#story-title').textContent();
        await page.getByRole('button', { name: 'Berikutnya' }).click();
        assert.notEqual(await page.locator('#story-title').textContent(), original);
        await page.getByRole('button', { name: 'Sebelumnya' }).click();
        assert.equal(await page.locator('#story-title').textContent(), original);
      }
      if (await page.locator('[data-calendar]').count()) {
        const download = page.waitForEvent('download');
        await page.locator('[data-calendar]').first().click();
        assert.match((await download).suggestedFilename(), /\.ics$/);
      }
      if (await page.locator('[data-photo]').count()) {
        await page.locator('[data-photo]').first().click();
        assert.equal(await page.locator('#lightbox').isVisible(), true);
        if (await page.locator('[data-photo]').count() > 1) {
          const before = await page.locator('#lightbox-image').getAttribute('src');
          await page.getByRole('button', { name: 'Foto berikutnya' }).click();
          assert.notEqual(await page.locator('#lightbox-image').getAttribute('src'), before);
        }
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#lightbox').isVisible(), false);
      }
      if (await page.locator('#gift-toggle').count()) {
        await page.locator('#gift-toggle').click();
        assert.equal(await page.locator('#gift-content').isVisible(), true);
        await page.locator('#gift-toggle').click();
        assert.equal(await page.locator('#gift-content').isVisible(), false);
      }
      await page.getByRole('button', { name: 'Kirim konfirmasi' }).click();
      assert.equal(rsvpPayload, undefined);
      await page.getByText('Hadir', { exact: true }).click();
      await page.locator('#wish').fill('Selamat!');
      await page.getByRole('button', { name: 'Kirim konfirmasi' }).click();
      await page.waitForFunction(() => /belum dikirim|sudah diterima/.test(document.querySelector('#form-status').textContent));
      if (rsvpPayload) {
        assert.deepEqual(rsvpPayload, { guest_name: 'Test Guest', attendance: 'attending', wish: 'Selamat!' });
        responseCode = 503;
        await page.getByText('Tidak hadir', { exact: true }).click();
        await page.getByRole('button', { name: 'Kirim konfirmasi' }).click();
        await page.waitForFunction(() => document.querySelector('#form-status').textContent.includes('belum dapat dipastikan'));
        assert.equal(await page.getByRole('button', { name: 'Kirim konfirmasi' }).isEnabled(), true);
      } else assert.match(await page.locator('#form-status').textContent(), /belum dikirim/);
      await page.screenshot({ path: new URL(`${name}-full.png`, output).pathname, fullPage: true });
      assert.equal(errors.length, 0, errors.join('\n'));
      results.push({ name, status: 'passed', layout });
    } catch (error) { results.push({ name, status: 'failed', error: String(error), errors }); }
    finally { await page.close(); }
  }
} finally {
  await browser.close();
  await fs.writeFile(new URL('summary.json', output), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}
if (results.some(item => item.status !== 'passed')) process.exitCode = 1;
