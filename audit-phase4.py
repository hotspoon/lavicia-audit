#!/usr/bin/env python3
import collections, hashlib, json, re, subprocess, sys
from pathlib import Path
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parent
RUNTIME=ROOT/'reference-audit/phase-3/runtime'
RUN=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else next(p for p in sorted(RUNTIME.iterdir(),reverse=True) if (p/'run-summary.json').is_file())
OUT=ROOT/'reference-audit/phase-4'
OUT.mkdir(parents=True,exist_ok=True)

def read(p): return json.loads(p.read_text())
def write(name,data): (OUT/name).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def urlkey(u):
    p=urlsplit(u); return (p.scheme,p.netloc,p.path)
def sips(f):
    p=subprocess.run(['sips','-g','pixelWidth','-g','pixelHeight','-g','hasAlpha',str(f)],capture_output=True,text=True)
    if p.returncode: return {'decode_error':p.stderr.strip()}
    vals=dict(re.findall(r'^\s*(pixelWidth|pixelHeight|hasAlpha):\s*(.*)$',p.stdout,re.M))
    return {'width':int(vals['pixelWidth']),'height':int(vals['pixelHeight']),'has_alpha_channel':vals.get('hasAlpha')=='yes'}

by_hash={}; by_url={}; requests={}; failures=[]; layouts={}; timelines={}; typography={}; screenshots=[]
for profile in ['mobile','tablet','desktop']:
    folder=RUN/profile
    for r in read(folder/'resource-manifest.json'):
        file=RUN/r['file']; data=file.read_bytes() if file.is_file() else b''
        actual=hashlib.sha256(data).hexdigest() if file.is_file() else None
        row=by_hash.setdefault(r['sha256'],{'sha256':r['sha256'],'kind':r['kind'],'mime':r['mime'],'bytes':r['bytes'],'urls':[],'files':[],'profiles':[],'integrity':'ok'})
        if r['url'] not in row['urls']: row['urls'].append(r['url'])
        if r['file'] not in row['files']: row['files'].append(r['file'])
        if profile not in row['profiles']:row['profiles'].append(profile)
        if actual!=r['sha256'] or len(data)!=r['bytes']: row['integrity']='failed';failures.append({'file':r['file'],'profile':profile})
        if r['kind']=='assets' and 'dimensions' not in row and file.is_file(): row['dimensions']=sips(file)
        by_url[urlkey(r['url'])]=row
    for q in read(folder/'network-summary.json'):
        requests[urlkey(q['url'])]=q
    for f in sorted((folder/'screenshots').glob('*.png')):
        screenshots.append({'profile':profile,'file':str(f.relative_to(RUN)),'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),**sips(f),'baseline':'preloader, not stable cover' if f.stem=='opening' else 'animated state, inspect before pixel comparison' if f.stem=='opened' else 'scroll sample, dynamic content may need masking' if f.stem.startswith('scroll-') else 'overview only; fixed elements not represented at each scroll position'})
    profile_layout={}; fonts={}
    for label in ['opening','opened']:
        d=read(folder/'computed'/f'{label}.json'); selected=[]
        for e in d['elements']:
            c=(e.get('cls') or '').split()
            if any(x in c for x in ['lv2-stage','lv2-asset','lv-stage','lv-asset','lv2-initial','lv2-stamp-inner','elementor-element-1a3122ea','elementor-element-6c61bfd3','elementor-element-2c6b713','elementor-element-cc46ff9']):
                selected.append({'id':e['id'],'class':e['cls'],'tag':e['tag'],'rect_css_px':{k:round(v,3) for k,v in e['rect'].items()},'style':e['style']})
        profile_layout[label]={'viewport':d['viewport'],'scroll_y':d['scrollY'],'elements':selected,'state_warning':'preloader still visible; underlying DOM geometry only' if label=='opening' else 'ambient motions active; snapshot rects include transforms'}
    d=read(folder/'computed'/'opened.json')
    for face in d['fonts']:
        family=face['family']; group=fonts.setdefault(family,{'loaded':0,'declared':0,'variants':[]}); group['declared']+=1;group['loaded']+=face['status']=='loaded';group['variants'].append({'weight':face['weight'],'style':face['style'],'status':face['status']})
    usage=collections.Counter((e['style']['fontFamily'],e['style']['fontSize'],e['style']['fontWeight'],e['style']['color']) for e in d['elements'] if e['tag'] in ['P','H1','H2','H3','H4','SPAN','BUTTON','A','LABEL'])
    typography[profile]={'font_face_status':fonts,'computed_style_top':[{ 'family':x[0],'size':x[1],'weight':x[2],'color':x[3],'element_count':n} for x,n in usage.most_common(40)],'scope':'all measured nonzero-width elements, not exclusively in viewport'}
    layouts[profile]=profile_layout
    events=read(folder/'animation-events.json'); click=next(e['time'] for e in events if e['type']=='click' and e.get('id')=='lv-cover-open')
    sequence=[]
    for e in events:
        if e['type'] not in ('animationstart','animationend','animationcancel') or not (e.get('name') or '').startswith('lv'):continue
        sequence.append({**e,'click_relative_ms':round(e['time']-click,2)})
    timelines[profile]={'event_count':len(events),'counts':dict(collections.Counter(x['type'] for x in events)),'click_time_performance_ms':click,'envelope_event_sequence':sequence,'note':'Event clock is performance.now, not aligned to the video frame clock. Bubble click recorded twice; lv-cover-open marker is the reference. Negative values precede click.'}
static=read(ROOT/'reference-audit/phase-3/static/resource-references.json')
gaps=[]
for s in static:
    if urlkey(s['url']) in by_url:continue
    url=s['url']; ext=Path(urlsplit(url).path).suffix.lower(); role=' '.join(s['roles']); q=requests.get(urlkey(url));
    if ext=='.mp3': reason='audio; full binary missing'
    elif 'srcset' in role and 'src' not in s['roles']:reason='responsive alternative; confirm actual required DPR'
    elif ext in ('.woff','.woff2','.ttf','.otf'):reason='declared font; distinguish loaded vs unused'
    elif 'icon' in role:reason='site icon; not invitation body'
    else:reason='static reference; check runtime request and necessity'
    gaps.append({**s,'reason':reason,'network_observed':bool(q),'network_status':q.get('status') if q else None})
external=[{**q,'reason':'external font binary excluded by collector origin policy'} for q in requests.values() if q.get('type')=='font' and urlsplit(q['url']).hostname!='lavicia.id']
write('asset-inventory.json',{'run':str(RUN.relative_to(ROOT)),'unique_hash_count':len(by_hash),'unique_normalized_urls':len(by_url),'kind_counts':dict(collections.Counter(r['kind'] for r in by_hash.values())),'total_unique_bytes':sum(r['bytes'] for r in by_hash.values()),'integrity_failures':failures,'items':sorted(by_hash.values(),key=lambda x:(x['kind'],x['urls'][0]))})
write('resource-gaps.json',{'matching':'scheme, host, path; query ignored for comparison only','static_reference_count':len(static),'unmatched_static_count':len(gaps),'unmatched_static':gaps,'external_font_requests':external,'note':'Unmatched does not mean required. Some are responsive alternates and unused global fonts; versioned assets require exact checks.'})
write('responsive-layout.json',layouts);write('runtime-timeline.json',timelines);write('typography.json',typography);write('screenshot-index.json',screenshots)
print('Asset hashes:',len(by_hash),'failures:',len(failures),'asset decode errors:',sum('decode_error' in x.get('dimensions',{}) for x in by_hash.values()))
print('Screenshot records:',len(screenshots),'event count:',sum(t['event_count'] for t in timelines.values()),'unmatched static refs:',len(gaps),'external font requests:',len(external))
