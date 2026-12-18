import assert from 'node:assert/strict';
import { createRsvpClient } from '../src/utils/supabase.ts';
const calls=[];
const sample={guest_name:'Test Guest',attendance:'attending',wish:'Congratulations!',created_at:'2026-12-18T10:00:00Z'};
const client=createRsvpClient('https://example.supabase.co/','test-key',async(url,options)=>{
  calls.push({url,options});
  return options.method==='POST'?new Response(null,{status:201}):new Response(JSON.stringify([sample]),{status:200});
});
assert.deepEqual(await client.listWishes(10,11),[sample]);
const query=new URL(calls[0].url).searchParams;
assert.equal(query.get('select'),'guest_name,attendance,wish,created_at');
assert.equal(query.get('offset'),'10');
assert.equal(query.get('limit'),'11');
await client.submit({guest_name:'Test Guest',attendance:'attending',wish:'Congratulations!',publish_wish:true});
assert.equal(JSON.parse(calls[1].options.body).publish_wish,true);
await client.submit({guest_name:'Private Guest',attendance:'not-attending',wish:'Private wish'});
assert.equal(Object.hasOwn(JSON.parse(calls[2].options.body),'publish_wish'),false);
console.log('Wedding wishes API checks passed.');
