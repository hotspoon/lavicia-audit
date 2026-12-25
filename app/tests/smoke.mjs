import { chromium } from '../../node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const output=new URL('../test-results/',import.meta.url);await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const profiles=[['mobile',390,844],['tablet',768,1024],['desktop',1440,900]];const results=[];
try{for(const [name,width,height] of profiles){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
 try{
  let rsvpPayload;
  await page.route('**/rest/v1/wedding_rsvps*', async route => {
    const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'apikey, content-type, prefer'};
    if(route.request().method()==='GET')return route.fulfill({status:200,headers,body:JSON.stringify([{guest_name:'Sample Guest',attendance:'attending',wish:'Wishing you both a wonderful marriage.',created_at:'2026-12-18T09:00:00Z'}])});
    if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
    rsvpPayload=route.request().postDataJSON();await route.fulfill({status:201,headers});
  });
  await page.goto(`${process.env.TEST_URL||'http://127.0.0.1:5173/'}?to=Test%20Guest`);await page.locator('#preloader').waitFor({state:'hidden'});assert.equal(await page.locator('[data-guest]').first().textContent(),'Test Guest');
  await page.screenshot({path:new URL(`${name}-cover.png`,output).pathname});
  await page.getByRole('button',{name:'Open invitation'}).click();assert.equal(await page.locator('#cover').isVisible(),false);assert.equal(await page.locator('#reading').isVisible(),true);
  await page.screenshot({path:new URL(`${name}-hero.png`,output).pathname});
  const layout=await page.evaluate(()=>({viewport:innerWidth,column:document.querySelector('.invitation').getBoundingClientRect().width,portrait:document.querySelector('.portrait').getBoundingClientRect().width,scrollWidth:document.documentElement.scrollWidth,heroHeight:document.querySelector('.opened-hero').getBoundingClientRect().height}));
  assert.ok(Math.abs(layout.column-({mobile:390,tablet:360,desktop:388.8}[name]))<2);assert.equal(layout.scrollWidth,width);
  await page.getByRole('button',{name:'Enlarge wedding photo'}).click();assert.equal(await page.locator('.hero-stage').evaluate(el=>el.classList.contains('photo-zoomed')),true);await page.keyboard.press('Escape');assert.equal(await page.locator('#hero-backdrop').isVisible(),false);
  const storyFirst=await page.locator('#story-image').getAttribute('src');await page.getByRole('button',{name:'Next chapter'}).click();assert.notEqual(await page.locator('#story-image').getAttribute('src'),storyFirst);assert.equal(await page.locator('#story-title').textContent(),'Growing Together');await page.getByRole('button',{name:'Previous chapter'}).click();assert.equal(await page.locator('#story-title').textContent(),'Where It All Began');
  await page.getByRole('button',{name:'View photo 1',exact:true}).click();const initial=await page.locator('#lightbox-image').getAttribute('src');await page.getByRole('button',{name:'Next slide'}).click();assert.notEqual(await page.locator('#lightbox-image').getAttribute('src'),initial);await page.getByRole('button',{name:'Close preview'}).click();
  await page.locator('#gift-toggle').click();assert.equal(await page.locator('#gift-content').isVisible(),true);await page.locator('#gift-close').click();assert.equal(await page.locator('#gift-content').isVisible(),false);
  await page.locator('#guest-name').fill('Test Guest');await page.getByText('Attending',{exact:true}).click();await page.locator('input[name="guest_count"][value="1"]').check();await page.getByRole('button',{name:'Send Confirmation'}).click();await page.waitForFunction(()=>/has been received|currently unavailable/.test(document.querySelector('#form-status').textContent));if(rsvpPayload)assert.deepEqual(rsvpPayload,{guest_name:'Test Guest',attendance:'attending',guest_count:1,wish:''});
  if(rsvpPayload)assert.equal(await page.locator('#wish-list .wish-entry').count(),1);
  await page.screenshot({path:new URL(`${name}-full.png`,output).pathname,fullPage:true});
  assert.equal(errors.length,0,errors.join('\n'));results.push({name,status:'passed',layout});
 }catch(e){results.push({name,status:'failed',error:String(e),errors});}finally{await page.close();}
}}finally{await browser.close();await fs.writeFile(new URL('summary.json',output),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));}
if(results.some(x=>x.status!=='passed'))process.exitCode=1;
