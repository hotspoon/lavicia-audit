import { chromium } from '../../node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
const output = new URL('../test-results/', import.meta.url);
await mkdir(output, { recursive: true });
try {
  for (const width of [320, 390, 768, 1025, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    try {
      await page.goto(process.env.TEST_URL || 'http://127.0.0.1:5181/');
      await page.locator('#open-invitation').click();
      await page.locator('#reading').waitFor({ state: 'visible' });
      await page.evaluate(() => document.fonts.ready);
      const metrics = await page.evaluate(() => {
        const css = el => getComputedStyle(el);
        const reading = document.querySelector('#reading');
        const nodes = [...reading.querySelectorAll('h2,h3,.person-name,.person-degree,.rundown-list time,.rundown-list li span,#story-copy,.countdown,.card-names')];
        return {
          width: document.documentElement.scrollWidth,
          fonts: ['Bickham', 'Ibarra', 'DM Sans'].map(font => [font, document.fonts.check('16px "'+font+'"')]),
          overflow: nodes.filter(el => !el.classList.contains('visually-hidden') && el.scrollWidth > el.clientWidth + 2).map(el => [el.className, el.textContent, el.scrollWidth, el.clientWidth]),
          time: css(document.querySelector('.rundown-list time')).fontSize,
          event: css(document.querySelector('.rundown-list li')).fontSize,
          body: css(document.querySelector('#story-copy')).fontSize,
        };
      });
      assert.equal(metrics.width, width, 'Document horizontal overflow');
      assert.ok(metrics.fonts.every(([, ready]) => ready), 'Required font not loaded');
      assert.ok(parseFloat(metrics.event) >= 16 && parseFloat(metrics.time) >= 14);
      assert.ok(parseFloat(metrics.body)>=16 && parseFloat(metrics.body)<=18);
      console.log(width, JSON.stringify(metrics));
      if (width === 390) {
        for (const section of ['#rundown','#couple','#details','#story','#wishes']) {
          await page.locator(section).screenshot({ path: new URL('typography-'+section.slice(1)+'.png', output).pathname });
        }
      }
      assert.deepEqual(metrics.overflow, [], 'Text overflow');
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
