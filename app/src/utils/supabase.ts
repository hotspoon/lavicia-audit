export type Rsvp = {
  guest_name: string;
  attendance: 'attending' | 'not-attending';
  wish: string;
  publish_wish?: boolean;
};
export type PublicWish = Pick<Rsvp,'guest_name'|'attendance'|'wish'> & {created_at:string};

export class RsvpError extends Error {
  readonly status: number;
  constructor(status: number) { super('RSVP request failed (HTTP '+status+')'); this.status = status; }
}

export function createRsvpClient(url?: string, key?: string, request = fetch, secure = false) {
  if (!url || !key) return null;
  const endpoint = `${url.replace(/\/+$/, '')}/rest/v1/wedding_rsvps`;

  async function send(target:string, init:RequestInit){
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), secure ? 25000 : 15000);
    try {
      const response = await request(target, {...init, signal:controller.signal});
      if (!response.ok) throw new RsvpError(response.status);
      return response;
    } finally { clearTimeout(timeout); }
  }

  return {
    async submit(rsvp: Rsvp, token?: string, website = ''): Promise<void> {
      if (secure) {
        if (!token) throw new RsvpError(403);
        await send('/api/rsvp', {
          method: 'POST', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({...rsvp, token, website}),
        });
        return;
      }
      if (website) throw new RsvpError(400);
      await send(endpoint, {
        method: 'POST',
        headers: { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(rsvp),
      });
    },
    async listWishes(offset=0,limit=11):Promise<PublicWish[]>{
      const query=new URLSearchParams({
        select:'guest_name,attendance,wish,created_at',
        order:'created_at.desc',
        offset:String(offset),limit:String(limit),
      });
      const response=await send(endpoint+'?'+query,{headers:{apikey:key}});
      return await response.json() as PublicWish[];
    },
  };
}

export const turnstileSiteKey = import.meta.env?.VITE_TURNSTILE_SITE_KEY || '';
export const supabase = createRsvpClient(
  import.meta.env?.VITE_SUPABASE_URL || import.meta.env?.NEXT_PUBLIC_SUPABASE_URL,
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env?.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  fetch, Boolean(turnstileSiteKey),
);
