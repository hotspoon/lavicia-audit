export type Rsvp = {
  guest_name: string;
  attendance: 'attending' | 'not-attending';
  guest_count: 1 | 2;
  wish: string;
  publish_wish?: boolean;
};
export type PublicWish = Pick<Rsvp,'guest_name'|'attendance'|'guest_count'|'wish'> & {created_at:string};

export class RsvpError extends Error {
  readonly status: number;
  readonly code?: string;
  constructor(status: number, message = '', code?: string) {
    super(message || 'RSVP request failed (HTTP ' + status + ')');
    this.status = status;
    this.code = code;
  }
}

export class RsvpError extends Error {
  readonly status: number;
  constructor(status: number) { super('RSVP request failed (HTTP '+status+')'); this.status = status; }
}

export function createRsvpClient(url?: string, key?: string, request = fetch) {
  if (!url || !key) return null;
  const endpoint = `${url.replace(/\/+$/, '')}/rest/v1/wedding_rsvps`;

  async function send(target:string, init:RequestInit){
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await request(target, {...init, signal:controller.signal});
      if (!response.ok) {
        const body = await response.text();
        let detail: { code?: string; message?: string } = {};
        try { detail = JSON.parse(body) as typeof detail; } catch { /* plain response */ }
        throw new RsvpError(response.status, detail.message, detail.code);
      }
      return response;
    } finally { clearTimeout(timeout); }
  }

  return {
    async submit(rsvp: Rsvp, website = ''): Promise<void> {
      if (website) throw new RsvpError(400);
      const init: RequestInit = {
        method: 'POST',
        headers: { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(rsvp),
      };
      try {
        await send(endpoint, init);
      } catch (error) {
        if (!(error instanceof RsvpError) || !missingGuestCount(error)) throw error;
        const { guest_count: _guestCount, ...legacyRsvp } = rsvp;
        await send(endpoint, { ...init, body: JSON.stringify(legacyRsvp) });
      }
    },
    async listWishes(offset=0,limit=11):Promise<PublicWish[]>{
      const query=new URLSearchParams({
        select:'guest_name,attendance,guest_count,wish,created_at',
        order:'created_at.desc',
        offset:String(offset),limit:String(limit),
      });
      try {
        const response=await send(endpoint+'?'+query,{headers:{apikey:key}});
        return await response.json() as PublicWish[];
      } catch (error) {
        if (!(error instanceof RsvpError) || !missingGuestCount(error)) throw error;
        query.set('select', 'guest_name,attendance,wish,created_at');
        const response=await send(endpoint+'?'+query,{headers:{apikey:key}});
        return (await response.json() as Omit<PublicWish, 'guest_count'>[]).map(item => ({ ...item, guest_count: 1 }));
      }
    },
  };
}

function missingGuestCount(error: RsvpError) {
  return error.code === 'PGRST204' && /guest_count/i.test(error.message);
}

export const supabase = createRsvpClient(
  import.meta.env?.VITE_SUPABASE_URL || import.meta.env?.NEXT_PUBLIC_SUPABASE_URL,
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env?.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
