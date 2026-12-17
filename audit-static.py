#!/usr/bin/env python3
import hashlib, json, re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'reference-audit' / 'phase-3' / 'static'
SOURCE = ROOT / 'index.html'
BASE = 'https://lavicia.id/evelina-kevin/'

class Collector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = Counter(); self.resources = {}; self.blocks = []; self.current = None; self.generators = []

    def resource(self, raw, role):
        if not raw or raw.startswith(('data:', 'javascript:', '#', 'mailto:', 'tel:')): return
        url = urljoin(BASE, raw.strip())
        if urlsplit(url).scheme not in ('http', 'https'): return
        self.resources.setdefault(url, set()).add(role)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs); self.tags[tag] += 1
        if tag in ('script', 'style'):
            self.current = [tag, a, []]
        if tag == 'meta' and a.get('name') == 'generator': self.generators.append(a.get('content'))
        if tag in ('script', 'img', 'source', 'audio', 'video', 'iframe'):
            self.resource(a.get('src'), tag + ':src')
        if tag == 'link' and any(x in (a.get('rel') or '').split() for x in ('stylesheet','preload','icon','prefetch','modulepreload')):
            self.resource(a.get('href'), 'link:' + a.get('rel',''))
        if tag == 'a' and re.search(r'\.(?:png|jpe?g|webp|gif|svg)(?:[?#]|$)', a.get('href',''), re.I): self.resource(a.get('href'), 'gallery:href')
        for key in ('srcset','data-srcset'):
            for part in (a.get(key) or '').split(','):
                if part.strip(): self.resource(part.strip().split()[0], tag + ':' + key)
        for key in ('data-src','data-lazy-src','poster'):
            self.resource(a.get(key), tag + ':' + key)
        self.css_urls(a.get('style',''), 'style-attribute')

    def css_urls(self, content, role):
        for match in re.finditer(r'url\(\s*[\"\']?([^\"\')]+)[\"\']?\s*\)', content, re.I): self.resource(match.group(1), role)

    def handle_data(self, data):
        if self.current: self.current[2].append(data)

    def handle_endtag(self, tag):
        if self.current and self.current[0] == tag:
            kind, attrs, parts = self.current; body = ''.join(parts)
            if body.strip():
                self.blocks.append((kind, attrs, body))
                if kind == 'style': self.css_urls(body,'inline-css')
            self.current = None

OUT.mkdir(parents=True, exist_ok=True)
parser = Collector(); raw = SOURCE.read_bytes(); parser.feed(raw.decode('utf-8', errors='replace'))
blocks = []
for i, (kind, attrs, body) in enumerate(parser.blocks, 1):
    ext = 'css' if kind == 'style' else ('json' if 'json' in attrs.get('type','') else 'js')
    file = OUT / 'inline' / f'{i:03d}.{ext}'; file.parent.mkdir(exist_ok=True)
    file.write_text(body, encoding='utf-8')
    blocks.append({'file':str(file.relative_to(OUT)), 'kind':kind, 'id':attrs.get('id'), 'type':attrs.get('type'), 'bytes':len(body.encode()), 'sha256':hashlib.sha256(body.encode()).hexdigest()})
css = '\n'.join(b for t,a,b in parser.blocks if t=='style')
js = '\n'.join(b for t,a,b in parser.blocks if t=='script')
resources = [{'url':u,'roles':sorted(roles),'downloaded':False} for u,roles in sorted(parser.resources.items())]
report = {'scope':'local index.html; static declarations only', 'source_bytes':len(raw), 'source_sha256':hashlib.sha256(raw).hexdigest(), 'generators':parser.generators, 'tags':dict(parser.tags), 'unique_resources':len(resources),'external_scripts':sum('script:src' in r['roles'] for r in resources),'external_stylesheets':sum(any(role.startswith('link:') and 'stylesheet' in role for role in r['roles']) for r in resources),'inline_blocks':blocks,'keyframes':sorted(set(re.findall(r'@(?:-webkit-)?keyframes\s+([\w-]+)',css))),'css_media_queries':sorted(set(x.strip() for x in re.findall(r'@media\s*([^{}]+)\{',css))), 'js_mentions':{x:len(re.findall(x,js,re.I)) for x in ['IntersectionObserver','requestAnimationFrame','classList','addEventListener','gsap','ScrollTrigger','Lenis',r'\.play\(',r'\.pause\(','fetch\\(','XMLHttpRequest']}}
for filename, data in [('source-inventory.json',report),('resource-references.json',resources)]:
    (OUT/filename).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
print(json.dumps({k:v for k,v in report.items() if k not in ('inline_blocks','tags','css_media_queries')},indent=2))
