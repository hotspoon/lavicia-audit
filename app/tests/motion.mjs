import { chromium } from '../../node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ headless:true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
try {
  for (const [width,height] of [[320,568], [390,844], [768,1024], [1440,900]]) {
    const page = await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
    const errors=[]; page.on('pageerror', error=>errors.push(error.message));
    await page.goto(process.env.TEST_URL || 'http://127.0.0.1:4173/');
    await page.waitForFunction(()=>document.documentElement.dataset.invitationState==='cover-ready');
    await page.locator('#open-invitation').click();
    await page.waitForFunction(()=>document.documentElement.dataset.invitationState==='opened');
    assert.equal(await page.locator('#cover').isVisible(), false);
    assert.equal(await page.locator('#hero-heading').isVisible(), true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth), width);
    if (await page.locator('#story-next').count()) await page.locator('#story-next').click();
    assert.equal(errors.length,0,errors.join('\n'));
    console.log(JSON.stringify({width,height,status:'passed'}));
    await page.close();
  }
} finally { await browser.close(); }
