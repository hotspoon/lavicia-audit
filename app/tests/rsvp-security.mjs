import assert from 'node:assert/strict';
import { createHandler } from '../api/rsvp.js';
import { createRsvpClient, RsvpError } from '../src/utils/supabase.ts';

const env = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SECRET_KEY: 'sb_secret_test',
  TURNSTILE_SECRET_KEY: 'test_challenge_secret',
  RSVP_IP_HASH_SECRET: 'a'.repeat(48),
  RSVP_ALLOWED_HOSTNAMES: 'example.com,jawa.example.com',
};
const payload = {guest_name:'Test Guest', attendance:'attending', wish:'Congratulations', token:'challenge', website:'', publish_wish:true};
let calls = [];
let verification = {success:true, hostname:'jawa.example.com', action:'wedding_rsvp'};
let dbStatus = 204;
let verifyStatus = 200;
const request = async (url, options) => {
  calls.push({url, options});
  if (url.includes('siteverify')) return new Response(JSON.stringify(verification),{status:verifyStatus});
  return new Response(null,{status:dbStatus});
};
const handler = createHandler({env,request});
async function submit(overrides={},customHandler=handler) {
  const headers = {};
  const result = {headers};
  const res = {
    setHeader(k,v){headers[k]=v;},
    status(value){result.status=value; return this;},
    json(value){result.body=value;return result;},
  };
  await customHandler({method:'POST',headers:{'x-forwarded-for':'192.0.2.10','content-type':'application/json'},body:{...payload},...overrides},res);
  return result;
}
for (const [overrides,status] of [
  [{method:'GET'},405],
  [{headers:{'content-type':'application/json'}},503],
  [{headers:{'x-forwarded-for':'bogus','content-type':'application/json'}},503],
  [{body:{...payload,website:'spam'}},400],
  [{body:{...payload,token:''}},400],
  [{body:{...payload,wish:'x'.repeat(1001)}},400],
  [{body:{...payload,attendance:'invalid'}},400],
  [{headers:{'x-forwarded-for':'192.0.2.10','content-type':'text/plain'}},415],
]) {
  calls=[]; assert.equal((await submit(overrides)).status,status); assert.equal(calls.length,0);
}
calls=[]; assert.equal((await submit({},createHandler({env:{},request}))).status,503); assert.equal(calls.length,0);
for (const invalid of [{success:false},{...verification,hostname:'attacker.example'},{...verification,action:'other'}]) {
  const saved=verification; verification=invalid; calls=[];
  assert.equal((await submit()).status,403); assert.equal(calls.length,1); verification=saved;
}
verifyStatus=500; calls=[]; assert.equal((await submit()).status,503); assert.equal(calls.length,1); verifyStatus=200;
calls=[]; assert.equal((await submit()).status,201); assert.equal(calls.length,2);
assert.equal(calls[1].url,'https://example.supabase.co/rest/v1/rpc/submit_wedding_rsvp');
const rpc=JSON.parse(calls[1].options.body);
assert.match(rpc.p_source_hash,/^[a-f0-9]{64}$/);
assert.equal(rpc.p_publish_wish,true);
assert.equal(Object.hasOwn(rpc,'token'),false);
assert.equal(JSON.stringify(rpc).includes('192.0.2.10'),false);
assert.equal(calls[1].options.headers.apikey,env.SUPABASE_SECRET_KEY);
for (const status of [409,429,500]) {
  dbStatus=status; calls=[];
  assert.equal((await submit()).status,status===500?503:status);
}
dbStatus=204;
let clientCalls=[];
const client=createRsvpClient('https://example.supabase.co','public-test',async(url,options)=>{
  clientCalls.push({url,options}); return new Response(null,{status:201});
},true);
const rsvp={guest_name:'Test Guest',attendance:'attending',wish:'Congratulations'};
await assert.rejects(client.submit(rsvp),e=>e instanceof RsvpError&&e.status===403);
assert.equal(clientCalls.length,0);
await client.submit(rsvp,'token');
assert.equal(clientCalls[0].url,'/api/rsvp');
assert.deepEqual(JSON.parse(clientCalls[0].options.body),{...rsvp,token:'token',website:''});
assert.equal(Object.hasOwn(clientCalls[0].options.headers,'apikey'),false);
console.log('RSVP protection checks passed (mocked Turnstile and Supabase).');
