import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';

const target = 'https://lavicia.id/evelina-kevin/?to=Team%20Lavicia';
const base = path.resolve('reference-audit/phase-3/runtime', new Date().toISOString().replace(/[:.]/g, '-'));
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profiles = [
  ['mobile', {viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true}],
  ['tablet', {viewport:{width:768,height:1024},deviceScaleFactor:2,isMobile:true,hasTouch:true}],
  ['desktop', {viewport:{width:1440,height:900},deviceScaleFactor:1}]
];
const requested = process.argv.slice(2);
const selected = requested.length ? profiles.filter(([name])=>requested.includes(name)) : profiles;
if (!selected.length) throw new Error('Choose mobile, tablet, or desktop');
const mkdir = p=>fs.mkdir(p,{recursive:true});
const hash = data=>createHash('sha256').update(data).digest('hex');
async function write(p,data) {
  const full=path.join(base,p); await mkdir(path.dirname(full));
  await fs.writeFile(full,typeof data==='string'||Buffer.isBuffer(data)?data:JSON.stringify(data,null,2));
}
const safeUrl = raw => { try {const u=new URL(raw); u.username='';u.password='';u.hash='';for(const key of [...u.searchParams.keys()]) if(key!=='ver')u.searchParams.delete(key);return u.toString();} catch{return '[unparseable]';} };
await mkdir(base);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||chrome});
const results=[];
try {
  for(const [name,profile] of selected){
    const folder=name, resources=[], network=[], errors=[], tasks=new Set(), seen=new Set(), snapshots=[], interactions=[];
    const context=await browser.newContext({...profile,recordVideo:{dir:path.join(base,name,'video'),size:profile.viewport}});
    const page=await context.newPage();
    await page.addInitScript(()=>{
      window.__auditEvents=[];
      for(const type of ['animationstart','animationend','animationcancel','transitionrun','transitionend','transitioncancel']){
        document.addEventListener(type,e=>{
          if(window.__auditEvents.length>=15000)return;
          window.__auditEvents.push({type,time:performance.now(),id:e.target.id,cls:e.target.getAttribute?.('class'),name:e.animationName||e.propertyName,elapsed:e.elapsedTime});
        },true);
      }
      document.addEventListener('click',e=>{window.__auditEvents.push({type:'click',time:performance.now(),id:e.target.closest?.('button')?.id||e.target.id});},true);
    });
    page.on('requestfailed',r=>errors.push({type:'requestfailed',url:safeUrl(r.url()),error:r.failure()?.errorText}));
    page.on('pageerror',e=>errors.push({type:'pageerror',error:e.name}));
    page.on('response',response=>{
      const req=response.request(), url=safeUrl(response.url()), mime=(response.headers()['content-type']||'').split(';')[0];
      const type=req.resourceType(), status=response.status();
      network.push({url,method:req.method(),type,status,mime,timing:req.timing()});
      const kind=type==='stylesheet'?'css':type==='script'?'javascript':type==='font'?'fonts':mime.startsWith('audio/')?'audio':type==='image'?'assets':null;
      if(!kind||status<200||status>=300||status===206||!response.url().startsWith('https://lavicia.id/')||seen.has(response.url()))return;
      seen.add(response.url());
      const task=(async()=>{
        try {
          const data=await response.body(); if(!data.length)throw new Error('Empty body');
          const digest=hash(data), filename=path.basename(new URL(response.url()).pathname).replace(/[^\w.-]/g,'_')||'resource';
          const file=`resources/${kind}/${digest.slice(0,16)}-${filename}`;
          await write(file,data);resources.push({url,status,mime,kind,file,bytes:data.length,sha256:digest});
        }catch(e){errors.push({type:'body',url,error:String(e)});}
      })();tasks.add(task);task.finally(()=>tasks.delete(task));
    });
    async function snapshot(label){
      const data=await page.evaluate(()=>({
        viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},scrollY,
        fonts:[...document.fonts].map(f=>({family:f.family,weight:f.weight,style:f.style,status:f.status})),
        audio:[...document.querySelectorAll('audio')].map(e=>({paused:e.paused,muted:e.muted,readyState:e.readyState})),
        animations:document.getAnimations().map(a=>({name:a.animationName,cls:a.effect?.target?.getAttribute?.('class'),timing:a.effect?.getTiming(),keyframes:a.effect?.getKeyframes?.()})),
        elements:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().width>0).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id,cls:e.getAttribute('class'),rect:r.toJSON(),style:Object.fromEntries(['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','position','zIndex','opacity','transform','animation','transition','padding','margin','clipPath','overflowY','display'].map(k=>[k,s[k]]))};})
      }));
      await write(`${folder}/computed/${label}.json`,data);
      await page.screenshot({path:path.join(base,folder,'screenshots',`${label}.png`),scale:'css',timeout:15000});
      snapshots.push({label,viewport:data.viewport,scrollY:data.scrollY});
    }
    try {
      await mkdir(path.join(base,folder,'screenshots'));
      await page.goto(target,{waitUntil:'domcontentloaded',timeout:40000});
      await page.locator('#lv-open-stamp').waitFor({state:'visible',timeout:25000});
      await page.waitForTimeout(3500);
      await write(`${folder}/opening.html`,await page.content());
      await snapshot('opening');
      await page.locator('#lv-open-stamp').click({timeout:12000});
      await page.waitForTimeout(4000);
      await snapshot('opened');
      await write(`${folder}/opened.html`,await page.content());
      interactions.push({action:'opening-click',status:'clicked; inspect screenshot and events for visual verification'});
      await page.evaluate(()=>{
        const candidates=[document.scrollingElement,...document.querySelectorAll('body *')].filter(e=>e&&e.scrollHeight-e.clientHeight>100&&e.clientHeight>100&&(e===document.scrollingElement||/auto|scroll/.test(getComputedStyle(e).overflowY)));
        window.__auditScroll=candidates.sort((a,b)=>(b.scrollHeight-b.clientHeight)-(a.scrollHeight-a.clientHeight))[0]||document.scrollingElement;
      });
      for(let i=0;i<80;i++){
        const moved=await page.evaluate(()=>{const e=window.__auditScroll,before=e.scrollTop;e.scrollTop+=Math.max(100,e.clientHeight*.72);return e.scrollTop!==before;});
        if(!moved)break;
        await page.waitForTimeout(900);await snapshot(`scroll-${String(i).padStart(2,'0')}`);
      }
      await page.screenshot({path:path.join(base,folder,'screenshots','full-document.png'),fullPage:true,scale:'css',timeout:20000});
      await write(`${folder}/animation-events.json`,await page.evaluate(()=>window.__auditEvents));
    }catch(e){errors.push({type:'capture',error:String(e)});}
    finally{
      await Promise.allSettled([...tasks]);
      await context.close();
      await Promise.allSettled([...tasks]);
      await write(`${folder}/resource-manifest.json`,resources);
      await write(`${folder}/network-summary.json`,network);
      await write(`${folder}/errors.json`,errors);
      await write(`${folder}/interactions.json`,interactions);
      results.push({name,snapshots: snapshots.length,resources:resources.length,errors:errors.length,completed:snapshots.some(s=>s.label==='opened')});
      await write('run-summary.json',results);
      console.log(name,results.at(-1));
    }
  }
}finally{await browser.close();}
console.log('Output:',base);
if(results.some(r=>!r.completed))process.exitCode=1;
