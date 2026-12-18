type Widget = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  execute: (id: string) => void;
  remove: (id: string) => void;
};
const widget = () => (window as Window & {turnstile?: Widget}).turnstile;
let loader: Promise<Widget> | undefined;
function load(): Promise<Widget> {
  if (widget()) return Promise.resolve(widget()!);
  if (!loader) loader = new Promise<Widget>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const failure = () => { clearTimeout(timeout); script.remove(); reject(new Error('Verification unavailable')); };
    const timeout = window.setTimeout(failure, 12000);
    script.onerror = failure;
    script.onload = () => {
      clearTimeout(timeout);
      if (widget()) resolve(widget()!);
      else failure();
    };
    document.head.append(script);
  }).catch(error => { loader = undefined; throw error; });
  return loader;
}

export async function verifyGuest(siteKey: string, container: HTMLElement): Promise<string> {
  const api = await load();
  return new Promise<string>((resolve, reject) => {
    let id: string | undefined;
    let settled = false;
    function finish(token?: string) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      if (id !== undefined) api.remove(id);
      if (token) resolve(token);
      else reject(new Error('Verification unsuccessful'));
    }
    const timeout = window.setTimeout(() => finish(), 120000);
    try {
      id = api.render(container, {
        sitekey: siteKey, action: 'wedding_rsvp', execution: 'execute',
        appearance: 'interaction-only', size: container.clientWidth < 300 ? 'compact' : 'normal', 'response-field': false,
        callback: (token: string) => finish(token),
        'error-callback': () => finish(),
        'expired-callback': () => finish(),
        'timeout-callback': () => finish(),
      });
      api.execute(id);
    } catch { finish(); }
  });
}
