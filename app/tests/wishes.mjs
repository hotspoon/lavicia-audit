import assert from 'node:assert/strict';
import { createRsvpClient, RsvpError } from '../src/utils/supabase.ts';
const calls=[];
const sample={guest_name:'Test Guest',attendance:'attending',wish:'Congratulations!',created_at:'2026-12-18T10:00:00Z'};
const client=createRsvpClient('https://example.supabase.co/','test-key',async(url,options)=>{
  calls.push({url,options});
  return options.method==='POST'?new Response(null,{status:201}):new Response(JSON.stringify([sample]),{status:200});
});
assert.deepEqual(await client.listWishes(10,11),[sample]);
const query=new URL(calls[0].url).searchParams;
assert.equal(query.get('select'),'guest_name,attendance,guest_count,wish,created_at');
assert.equal(query.get('offset'),'10');
assert.equal(query.get('limit'),'11');
await client.submit({guest_name:'Test Guest',attendance:'attending',guest_count:1,wish:'Congratulations!',publish_wish:true});
assert.equal(JSON.parse(calls[1].options.body).publish_wish,true);
await client.submit({guest_name:'Private Guest',attendance:'not-attending',guest_count:1,wish:'Private wish'});
assert.equal(Object.hasOwn(JSON.parse(calls[2].options.body),'publish_wish'),false);
assert.equal(calls[1].url, 'https://example.supabase.co/rest/v1/wedding_rsvps');
assert.equal(calls[1].options.headers.apikey, 'test-key');
await assert.rejects(client.submit({guest_name:'Bot',attendance:'attending',guest_count:1,wish:''}, 'filled'), error => error instanceof RsvpError && error.status === 400);
assert.equal(calls.length, 3);
for (const status of [409, 429]) {
  const guardedClient = createRsvpClient('https://example.supabase.co', 'test-key',
    async () => new Response(null, {status}));
  await assert.rejects(guardedClient.submit({guest_name:'Test Guest',attendance:'attending',guest_count:1,wish:''}),
    error => error instanceof RsvpError && error.status === status);
}
console.log('Wedding wishes API checks passed.');
