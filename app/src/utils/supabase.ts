export type Rsvp = {
  guest_name: string;
  attendance: 'attending' | 'not-attending';
  wish: string;
};

export function createRsvpClient(url?: string, key?: string, request = fetch) {
  if (!url || !key) return null;
  const endpoint = `${url.replace(/\/+$/, '')}/rest/v1/wedding_rsvps`;

  return {
    async submit(rsvp: Rsvp): Promise<void> {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await request(endpoint, {
          method: 'POST',
          headers: {
            apikey: key,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          },
          body: JSON.stringify(rsvp),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`RSVP request failed (HTTP ${response.status})`);
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}

export const supabase = createRsvpClient(
  import.meta.env?.VITE_SUPABASE_URL || import.meta.env?.NEXT_PUBLIC_SUPABASE_URL,
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env?.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
