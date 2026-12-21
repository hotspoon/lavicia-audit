"""Summarize captured motion metadata without copying third-party markup or code."""
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CAPTURE = ROOT / 'reference-audit/phase-3/runtime/2026-12-17T16-00-34-644Z'

class Inventory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.widgets = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        try:
            settings = json.loads(attrs.get('data-settings', '{}'))
        except (ValueError, TypeError):
            return
        if '_animation' not in settings:
            return
        self.widgets.append({
            'id': attrs.get('data-id'),
            'type': attrs.get('data-widget_type', attrs.get('data-element_type')),
            'animation': settings['_animation'],
            'slow_class': 'animated-slow' in attrs.get('class', '').split(),
            'initially_hidden': 'elementor-invisible' in attrs.get('class', '').split(),
            'explicit_delay_ms': settings.get('_animation_delay', settings.get('animation_delay')),
        })

parser = Inventory()
parser.feed((ROOT / 'index.html').read_text())
counts = {profile: {} for profile in ['mobile', 'tablet', 'desktop']}
for profile in counts:
    events = json.loads((CAPTURE / profile / 'animation-events.json').read_text())
    for name in ['zoomIn', 'fadeIn']:
        relevant = [e for e in events if e.get('name') == name]
        starts = [e for e in relevant if e['type'] == 'animationstart']
        ends = [e for e in relevant if e['type'] == 'animationend']
        counts[profile][name] = {
            'starts': len(starts), 'ends': len(ends),
            'completed_duration_seconds': dict(Counter(e['elapsed'] for e in ends))
        }

styles = CAPTURE / 'resources/css/06e84209875d1e31-frontend.min.css'
assert '.animated.animated-slow{animation-duration:2s}' in styles.read_text()
result = {
    'source': 'captured public HTML, stylesheet and runtime event metadata',
    'widget_count': len(parser.widgets),
    'by_type': dict(Counter(w['type'] for w in parser.widgets)),
    'by_animation': dict(Counter(w['animation'] for w in parser.widgets)),
    'slow_class_count': sum(w['slow_class'] for w in parser.widgets),
    'slow_class_duration_seconds': 2,
    'widgets': parser.widgets,
    'runtime': counts,
    'limitations': [
        'Runtime starts can exceed HTML widget count because of viewport variants and repeated activation.',
        'No exact trigger threshold or complete gallery scroll-entrance timing was established.',
        'No third-party source code or artwork is incorporated into the A&A implementation.'
    ],
}
target = ROOT / 'reference-audit/phase-10/widget-motion-inventory.json'
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps({k:v for k,v in result.items() if k != 'widgets'}, indent=2))
