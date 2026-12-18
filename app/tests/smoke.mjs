import { chromium } from '../../node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const output=new URL('../test-results/',import.meta.url);await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const profiles=[['mobile',390,844],['tablet',768,1024],['desktop',1440,900]];const results=[];
try{for(const [name,width,height] of profiles){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
 try{
  await page.goto(`${process.env.TEST_URL||'http://127.0.0.1:4173/'}?to=Team%20Lavicia`);await page.locator('#preloader').waitFor({state:'hidden'});assert.equal(await page.locator('[data-guest]').first().textContent(),'Team Lavicia');
  await page.screenshot({path:new URL(`${name}-cover.png`,output).pathname});
  await page.getByRole('button',{name:'Buka undangan'}).click();assert.equal(await page.locator('#cover').isVisible(),false);assert.equal(await page.locator('#reading').isVisible(),true);
  await page.screenshot({path:new URL(`${name}-hero.png`,output).pathname});
  const layout=await page.evaluate(()=>({viewport:innerWidth,column:document.querySelector('.invitation').getBoundingClientRect().width,portrait:document.querySelector('.portrait').getBoundingClientRect().width,scrollWidth:document.documentElement.scrollWidth,heroHeight:document.querySelector('.opened-hero').getBoundingClientRect().height}));
  assert.ok(Math.abs(layout.column-({mobile:390,tablet:363.1,desktop:387.8}[name]))<2);assert.equal(layout.scrollWidth,width);
  await page.getByRole('button',{name:'Perbesar foto mempelai'}).click();assert.equal(await page.locator('.hero-stage').evaluate(el=>el.classList.contains('photo-zoomed')),true);await page.keyboard.press('Escape');assert.equal(await page.locator('#hero-backdrop').isVisible(),false);
  await page.getByRole('button',{name:'Berikutnya'}).click();assert.equal(await page.locator('#story-title').textContent(),'The Growing Flame');await page.getByRole('button',{name:'Sebelumnya'}).click();assert.equal(await page.locator('#story-title').textContent(),'The First Chapter');
  await page.getByRole('button',{name:'View photo 1',exact:true}).click();const initial=await page.locator('#lightbox-image').getAttribute('src');await page.getByRole('button',{name:'Next slide'}).click();assert.notEqual(await page.locator('#lightbox-image').getAttribute('src'),initial);await page.getByRole('button',{name:'Close preview'}).click();
  await page.locator('#gift-toggle').click();assert.equal(await page.locator('#gift-content').isVisible(),true);await page.locator('#gift-close').click();assert.equal(await page.locator('#gift-content').isVisible(),false);
  await page.locator('#guest-name').fill('Test Guest');await page.getByText('Attending',{exact:true}).click();await page.getByRole('button',{name:'Send Confirmation'}).click();assert.match(await page.locator('#form-status').textContent(),/has not been sent/);
  await page.screenshot({path:new URL(`${name}-full.png`,output).pathname,fullPage:true});
  assert.equal(errors.length,0,errors.join('\n'));results.push({name,status:'passed',layout});
 }catch(e){results.push({name,status:'failed',error:String(e),errors});}finally{await page.close();}
}}finally{await browser.close();await fs.writeFile(new URL('summary.json',output),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));}
if(results.some(x=>x.status!=='passed'))process.exitCode=1;
