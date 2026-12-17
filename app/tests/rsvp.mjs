import assert from 'node:assert/strict';
import { createRsvpClient } from '../src/utils/supabase.ts';

const payload = { guest_name: 'Test Guest', attendance: 'attending', wish: 'Congratulations!' };
let captured;
const client = createRsvpClient('https://example.supabase.co/', 'sb_publishable_test', async (url, options) => {
  captured = { url, ...options };
  return new Response(null, { status: 201 });
});
await client.submit(payload);
assert.equal(captured.url, 'https://example.supabase.co/rest/v1/wedding_rsvps');
assert.equal(captured.method, 'POST');
assert.equal(captured.headers.apikey, 'sb_publishable_test');
assert.equal(captured.headers.Prefer, 'return=minimal');
assert.deepEqual(JSON.parse(captured.body), payload);
assert.equal(createRsvpClient(undefined, undefined), null);
const failing = createRsvpClient('https://example.supabase.co', 'sb_publishable_test', async () => new Response(null, { status: 403 }));
await assert.rejects(failing.submit(payload), /HTTP 403/);
const offline = createRsvpClient('https://example.supabase.co', 'sb_publishable_test', async () => { throw new Error('Network unavailable'); });
await assert.rejects(offline.submit(payload), /Network unavailable/);
console.log('RSVP client tests passed (mocked; no data sent).');
