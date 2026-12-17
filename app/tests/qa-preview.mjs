import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const port = Number(process.env.QA_PORT || 4174);
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const harness = `<script>
(() => {
  const state = document.documentElement.dataset;
  const scenario = new URLSearchParams(location.search).get('qa');
  state.qaMode = 'mock-only';
  window.fetch = async (url, options) => {
    if (!String(url).endsWith('/rest/v1/wedding_rsvps') || options?.method !== 'POST') throw new Error('Network blocked in QA');
    state.qaRsvp = options.body;
    state.qaRsvpCount = String(Number(state.qaRsvpCount || 0) + 1);
    return new Response(null, { status: scenario === 'error' ? 503 : 201 });
  };
  const blobs = new Map();
  const create = URL.createObjectURL.bind(URL);
  URL.createObjectURL = blob => { const url = create(blob); blobs.set(url, blob); return url; };
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    const blob = blobs.get(this.href);
    if (this.download && blob) {
      state.qaDownload = this.download;
      blob.text().then(value => { state.qaCalendar = value; });
      return;
    }
    return click.call(this);
  };
})();
</script>`;

const server = createServer(async (req,res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const base = resolve(dist);
    const file = resolve(base, '.' + (pathname === '/' ? '/index.html' : decodeURIComponent(pathname)));
    if (!file.startsWith(base + sep) || !(await stat(file)).isFile()) throw new Error('not found');
    const body = await readFile(file);
    res.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    // The QA server never allows a live connection from the invitation.
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'none'; object-src 'none'; base-uri 'none'");
    res.end(extname(file) === '.html' ? body.toString().replace('</head>', `${harness}</head>`) : body);
  } catch { res.statusCode = 404; res.end('Not found'); }
});
server.listen(port, '127.0.0.1', () => console.log(`QA preview (mock-only) http://127.0.0.1:${port}/?to=Tamu%20Uji`));
