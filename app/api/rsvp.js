import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';

// A Vercel Node.js Function. All credentials below are server-only.
const reply = (res, status, code) => {
  res.setHeader('Cache-Control', 'no-store');
  if (status === 429) res.setHeader('Retry-After', '60');
  return res.status(status).json({ code });
};

export function createHandler({env = process.env, request = fetch} = {}) {
  return async (req, res) => {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return reply(res, 405, 'method_not_allowed');
    }
    const database = env.SUPABASE_URL;
    const key = env.SUPABASE_SECRET_KEY;
    const secret = env.TURNSTILE_SECRET_KEY;
    const hashSecret = env.RSVP_IP_HASH_SECRET;
    const hosts = (env.RSVP_ALLOWED_HOSTNAMES || '').split(',').map(h => h.trim().toLowerCase()).filter(Boolean);
    if (!database || !key || !secret || !hashSecret || hashSecret.length < 32 || !hosts.length)
      return reply(res, 503, 'unavailable');
    // Vercel overwrites X-Forwarded-For at its ingress. Do not trust a
    // client-generated fingerprint or a raw IP supplied in the JSON body.
    const ip = req.headers['x-forwarded-for'];
    if (typeof ip !== 'string' || !isIP(ip.trim())) return reply(res, 503, 'unavailable');
    if (typeof req.headers['content-length'] === 'string' && Number(req.headers['content-length']) > 12000)
      return reply(res, 413, 'invalid');
    if (typeof req.headers['content-type'] !== 'string' ||
        !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']))
      return reply(res, 415, 'invalid');
    let body;
    try { body = req.body; } catch { return reply(res, 400, 'invalid'); }
    if (typeof body === 'string') {
      if (body.length > 12000) return reply(res, 413, 'invalid');
      try { body = JSON.parse(body); } catch { return reply(res, 400, 'invalid'); }
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return reply(res, 400, 'invalid');
    const { guest_name, attendance, wish, publish_wish, token, website } = body;
    if (typeof guest_name !== 'string' || guest_name.trim().length < 1 || guest_name.length > 100 ||
        !['attending','not-attending'].includes(attendance) || typeof wish !== 'string' || wish.length > 1000 ||
        (publish_wish !== undefined && typeof publish_wish !== 'boolean') ||
        website !== '' || typeof token !== 'string' || token.length < 1 || token.length > 2048)
      return reply(res, 400, 'invalid');
    try {
      const challenge = await request('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: new URLSearchParams({secret, response:token, remoteip:ip.trim()}),
        signal: AbortSignal.timeout(7000),
      });
      if (!challenge.ok) return reply(res, 503, 'unavailable');
      const result = await challenge.json();
      if (result.success !== true || !hosts.includes(String(result.hostname).toLowerCase()) || result.action !== 'wedding_rsvp')
        return reply(res, 403, 'verification_failed');

      const source = createHmac('sha256', hashSecret).update(ip.trim()).digest('hex');
      const response = await request(database.replace(/\/+$/, '') + '/rest/v1/rpc/submit_wedding_rsvp', {
        method: 'POST',
        headers: {
          apikey: key,
          ...(key.startsWith('eyJ') ? {Authorization:'Bearer '+key} : {}),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({p_guest_name:guest_name.trim(), p_attendance:attendance,
          p_wish:wish.trim(), p_publish_wish:publish_wish === true, p_source_hash:source}),
        signal: AbortSignal.timeout(10000),
      });
      if (response.status === 409) return reply(res, 409, 'duplicate');
      if (response.status === 429) return reply(res, 429, 'rate_limited');
      if (!response.ok) return reply(res, 503, 'unavailable');
      return reply(res, 201, 'accepted');
    } catch {
      return reply(res, 503, 'unavailable');
    }
  };
}
export default createHandler();
