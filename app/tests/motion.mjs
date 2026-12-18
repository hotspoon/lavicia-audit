import { chromium } from '../../node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try {
  for (const [width,height] of [[390,844],[768,1024],[1440,900]]) {
    const page = await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
    const errors=[]; page.on('pageerror', error=>errors.push(error.message));
    await page.addInitScript(() => {
      window.motionEvents=[];
      document.addEventListener('animationstart', e=>window.motionEvents.push({name:e.animationName,target:e.target.className,at:performance.now()}));
      document.addEventListener('click', e=>{if(e.target.closest('#open-invitation'))window.openTime=performance.now()},true);
    });
    await page.goto(process.env.TEST_URL || 'http://127.0.0.1:4173/');
    await page.waitForFunction(()=>document.documentElement.dataset.invitationState==='cover-ready',{},{timeout:15000});
    const cover=await page.locator('.cover-photo').evaluate(el=>({delay:getComputedStyle(el).animationDelay,duration:getComputedStyle(el).animationDuration}));
    assert.deepEqual(cover,{delay:'1.05s',duration:'1.1s'});
    await page.locator('#open-invitation').click();
    await page.waitForFunction(()=>document.documentElement.dataset.invitationState==='opened');
    await page.locator('#hero-photo').waitFor({state:'visible'});
    await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.photo-hint')).opacity)>.95);
    const stages=await page.evaluate(()=>window.motionEvents.filter(e=>e.name==='layer-in'&&String(e.target).includes('hero-layer')).map(e=>({target:e.target,ms:Math.round(e.at-window.openTime)})));
    assert.equal(stages.length,5);
    for(let i=0;i<stages.length;i++) assert.ok(Math.abs(stages[i].ms-(250+i*450))<200,JSON.stringify(stages));
    await page.locator('#hero-photo').click();
    assert.equal(await page.locator('#hero-photo').getAttribute('aria-pressed'),'true');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#hero-photo').getAttribute('aria-pressed'),'false');
    await page.locator('#rundown').scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>document.querySelector('.rundown-reveal.revealed'));
    await page.locator('#story-next').click();
    assert.equal(await page.locator('#story-title').textContent(),'The Growing Flame');
    assert.equal(errors.length,0,errors.join('\n'));
    console.log(JSON.stringify({width,height,stages,status:'passed'}));
    await page.close();
  }
} finally { await browser.close(); }
