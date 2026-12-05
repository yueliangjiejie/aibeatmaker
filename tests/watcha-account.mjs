import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const worker = (await import('data:text/javascript;base64,'+Buffer.from(readFileSync('src/index.js')).toString('base64'))).default;
const db = new DatabaseSync(':memory:');
db.exec(readFileSync('migrations/0001_accounts.sql','utf8'));
const AUTH_DB = { prepare(sql) { return { bind(...args) { return {
 async first() { return db.prepare(sql).get(...args) || null; },
 async run() { const r=db.prepare(sql).run(...args);return {meta:{changes:r.changes}}; }
}; } }; } };
let now=Date.now();Date.now=()=>now;
let code, access='purchase_required', providerUser;
const env={AUTH_DB,AUTH_SECRET:'test-secret',WATCHA_API_KEY:'test-key',WATCHA_ENTITLEMENT_ID:'ent_test',EMAIL:{async send(m){code=m.text.match(/\b\d{6}\b/)[0]}}};
globalThis.fetch=async(url,opts)=>{providerUser=JSON.parse(opts.body).user_id;return Response.json({access,entitlement:{type:'permanent'},...(access==='purchase_required'?{purchase:{url:'https://pay.watcha.cn/test'}}:{})})};
const req=(path,body={},cookie='')=>new Request('https://aibeatmaker.org'+path,{method:'POST',headers:{origin:'https://aibeatmaker.org','content-type':'application/json',cookie},body:JSON.stringify(body)});
const run=(path,body,cookie)=>worker.fetch(req(path,body,cookie),env);
let cookie,userId;
for(let i=0;i<5;i++){
 const sent=await run('/api/account/request-code',{email:'test@example.com'});assert.equal(sent.status,200);
 const verified=await run('/api/account/verify-code',{email:'test@example.com',code});assert.equal(verified.status,200);
 cookie=verified.headers.get('set-cookie').split(';')[0];
 const replay=await run('/api/account/verify-code',{email:'test@example.com',code});assert.equal(replay.status,401);
 const lookup=await run('/api/watcha/access',{},cookie);assert.equal(lookup.status,200);
 userId ??=providerUser;assert.equal(providerUser,userId);
 now+=61000;
}
assert.equal((await run('/api/account/request-code',{email:'test@example.com'})).status,429);
access='granted';assert.equal((await (await run('/api/watcha/access',{},cookie)).json()).access,'granted');
access='unknown';assert.equal((await run('/api/watcha/access',{},cookie)).status,502);
assert.equal((await run('/api/account/logout',{},cookie)).status,200);
assert.equal((await run('/api/watcha/access',{},cookie)).status,401);
now+=86400000;assert.equal((await run('/api/account/request-code',{email:'test@example.com'})).status,200);
console.log('PASS: real SQLite migration, stable account recovery, code replay rejection, daily limit after successful logins, daily reset, granted/unknown provider responses, logout revocation.');
