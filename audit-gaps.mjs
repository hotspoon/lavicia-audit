import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';

const source = 'https://lavicia.id/evelina-kevin/?to=Team%20Lavicia';
const root = path.resolve('reference-audit/phase-4/follow-up', new Date().toISOString().replace(/[:.]/g,'-'));
const gaps = JSON.parse(await fs.readFile('reference-audit/phase-4/resource-gaps.json','utf8'));
const targets = [...gaps.external_font_requests.map(q=>({url:q.url,kind:'font'})),...gaps.unmatched_static.filter(q=>q.reason==='audio; full binary missing').map(q=>({url:q.url,kind:'audio'}))];
const results=[];
await fs.mkdir(root,{recursive:true});
const save=(p,v)=>fs.writeFile(path.join(root,p),JSON.stringify(v,null,2));
for(const target of targets){
  try{
    const response=await fetch(target.url,{signal:AbortSignal.timeout(20000),redirect:'error'});
    if(response.status!==200)throw new Error(`HTTP ${response.status}; full 200 body required`);
    const mime=response.headers.get('content-type')||'';
    const data=Buffer.from(await response.arrayBuffer());
    const valid=target.kind==='font'?['wOF2','wOFF'].includes(data.subarray(0,4).toString()):mime.startsWith('audio/')&&(data.subarray(0,3).toString()==='ID3'||(data[0]===255&&(data[1]&224)===224));
    if(!valid||!data.length)throw new Error(`Unexpected ${mime} or file signature`);
    const sha256=createHash('sha256').update(data).digest('hex');
    const name=`${sha256.slice(0,16)}-${path.basename(new URL(target.url).pathname).replace(/[^\w.-]/g,'_')}`;
    await fs.writeFile(path.join(root,name),data);results.push({...target,status:'saved',file:name,sha256,bytes:data.length,mime});
  }catch(e){results.push({...target,status:'failed',error:String(e)});}
  console.log(target.kind,results.at(-1).status,target.url);
  await save('asset-results.json',results);
}
if(process.argv.includes('--assets-only')){if(results.some(x=>x.status!=='saved'))process.exitCode=1;}
else{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 const cleanUrl=raw=>{try{const u=new URL(raw);u.search='';u.hash='';u.username='';u.password='';return u.href;}catch{return '';}};
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'lavicia-har-'));
 const profiles=[['mobile',{viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true}],['tablet',{viewport:{width:768,height:1024},deviceScaleFactor:2,isMobile:true,hasTouch:true}],['desktop',{viewport:{width:1440,height:900},deviceScaleFactor:1}]];
 const checks=[];
 try{
  for(const [name,profile] of profiles){
   const har=path.join(temp,`${name}.har`);
   const ctx=await browser.newContext({...profile,recordHar:{path:har,content:'omit'}});
   const page=await ctx.newPage();const evidence={profile:name};
   try{
    await page.goto(source,{waitUntil:'domcontentloaded',timeout:45000});
    await page.locator('#namini3').waitFor({state:'detached',timeout:25000});
    await page.locator('.lv2-stage.lv2-play').waitFor({state:'visible',timeout:15000});
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    await page.waitForTimeout(3300);
    await page.screenshot({path:path.join(root,`${name}-cover-stable.png`),scale:'css'});
    evidence.cover={width:await page.evaluate(()=>innerWidth),height:await page.evaluate(()=>innerHeight),preloader:await page.locator('#namini3').count()};
    await page.locator('#lv-open-stamp').click({timeout:12000});
    await page.waitForTimeout(4000);
    const audio=()=>page.locator('audio#song').evaluate(e=>({paused:e.paused,readyState:e.readyState,currentTime:e.currentTime}));
    evidence.audio={before:await audio()};
    const control=page.locator('.elementor-sticky--active .wdp-audio-wrapper').first();
    if(await control.isVisible()){
      await control.click();await page.waitForTimeout(500);evidence.audio.afterPause=await audio();
      await control.click();await page.waitForTimeout(500);evidence.audio.afterResume=await audio();
      evidence.audio.verified=evidence.audio.afterPause.paused&&!evidence.audio.afterResume.paused;
    }
    const gallery=page.locator('a[href*="Evelina-Kevin-3.jpg"]').first();
    await gallery.click({timeout:10000});
    const lightbox=page.locator('.elementor-lightbox');await lightbox.waitFor({state:'visible',timeout:10000});
    const active=()=>lightbox.locator('.swiper-slide-active img').first().getAttribute('src',{timeout:5000});
    evidence.gallery={before:cleanUrl(await active())};
    await page.getByRole('button',{name:'Next slide'}).click();await page.waitForTimeout(800);evidence.gallery.after=cleanUrl(await active());
    evidence.gallery.changed=Boolean(evidence.gallery.before&&evidence.gallery.after&&evidence.gallery.before!==evidence.gallery.after);
    await page.getByRole('button',{name:'Close (Esc)'}).click();await lightbox.waitFor({state:'hidden',timeout:5000});evidence.gallery.closed=true;
   }catch(e){evidence.error=String(e);}
   finally{
    await ctx.close();
    try{
     const raw=JSON.parse(await fs.readFile(har,'utf8'));const log=raw.log;
     const clean={log:{version:log.version,creator:log.creator,pages:(log.pages||[]).map(p=>({startedDateTime:p.startedDateTime,id:p.id,title:'Reference',pageTimings:p.pageTimings})),entries:log.entries.map(e=>({pageref:e.pageref,startedDateTime:e.startedDateTime,time:e.time,request:{method:e.request.method,url:cleanUrl(e.request.url),httpVersion:e.request.httpVersion,headers:[],queryString:[],cookies:[],headersSize:-1,bodySize:-1},response:{status:e.response.status,statusText:e.response.statusText,httpVersion:e.response.httpVersion,headers:[],cookies:[],content:{size:e.response.content.size,mimeType:e.response.content.mimeType},redirectURL:cleanUrl(e.response.redirectURL),headersSize:-1,bodySize:e.response.bodySize},cache:{},timings:e.timings}))}};
     await save(`${name}-sanitized.har`,clean);
    }catch(e){evidence.harError=String(e);}
    checks.push(evidence);await save('interaction-results.json',checks);console.log(name,evidence.error?'partial':'captured');
   }
  }
 }finally{await browser.close();await fs.rm(temp,{recursive:true,force:true});}
 if(checks.some(x=>x.error||x.harError||!x.audio?.verified||!x.gallery?.changed))process.exitCode=1;
}
console.log('Output:',root);
