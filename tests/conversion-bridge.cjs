const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
// Local/synthetic fixtures only; no event collector or checkout is contacted.
const root = process.argv[2] || 'http://127.0.0.1:8916';
const opts = process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {channel:'chrome'};
async function browserChecks(){
 const browser = await chromium.launch({...opts,headless:true,args:['--no-sandbox']});
 try {
  for(const width of [390,1280]){
   const p=await browser.newPage({viewport:{width,height:844},acceptDownloads:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort());
   await p.addInitScript(()=>{window.qaEvents=[];window.plausible=(...args)=>window.qaEvents.push(args);});
   for(const [path,entry] of [['/online-drum-machine/','online_drum_machine'],['/blog/808-slide-tutorial/','808_slide_tutorial']]){
    await p.goto(root+path);const card=p.locator('.guide-pro-offer');assert.equal(await card.count(),1);
    assert(await card.innerText().then(x=>x.includes('$19 once')&&x.includes('$9.50')&&x.includes('WSL7DAP6')));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(entry==='online_drum_machine'){
     await p.click('#listen');assert.equal(await p.innerText('#listen'),'Stop'); await p.click('#listen');
     await p.getByRole('button',{name:'Kick step 2',exact:true}).click();
     const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#save-wave')]);const wav=fs.readFileSync(await dl.path());assert.equal(wav.toString('ascii',0,4),'RIFF');assert(wav.length>100000);
    }
    for(const player of await card.locator('audio').all()){
     await player.evaluate(el=>el.play());await p.waitForFunction(()=>[...document.querySelectorAll('.guide-pro-offer audio')].some(el=>el.currentTime>0));
     const duration=await player.evaluate(el=>el.duration);assert(duration>=4.7&&duration<5.0);
     // Let the fixed clip actually finish instead of equating a click with playback.
     await player.evaluate(el=>new Promise((resolve,reject)=>{if(el.ended)return resolve();el.addEventListener('ended',resolve,{once:true});el.addEventListener('error',reject,{once:true});}));
    }
    assert.deepEqual(await p.evaluate(()=>window.qaEvents),[],'webdriver must produce no production custom events');
    await card.getByRole('link',{name:'Compare Free & Pro'}).click();
    assert.equal(new URL(p.url()).pathname,'/pricing/');assert.equal(new URL(p.url()).searchParams.get('from'),entry);
    assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://aibeatmaker.org/pricing/');
    assert((await p.innerText('.plan.pro')).includes('$19') && (await p.innerText('.plan.pro')).includes('$9.50'));
    assert((await p.locator('#pro-checkout').getAttribute('href')).includes('type=onetime'));
    // No click on the actual merchant checkout.
    await p.goBack();assert.equal(new URL(p.url()).pathname,path);assert.equal(await card.count(),1);
   }
   assert.deepEqual(errors,[]);await p.close();console.log(`PASS ${width}px: two bridges, 4 complete preview playbacks, free drum WAV, pricing source/canonical/back, no external traffic`);
  }
 } finally {await browser.close()}
}
function fixtureChecks(){
 const source=fs.readFileSync('guide-conversion.js','utf8');const checkout=fs.readFileSync('pricing/checkout-intent.js','utf8');
 function run(script,{webdriver=false, gpc=false,dnt='0',raw='online_drum_machine'}={}){
  let observe; const events=[],listeners={};const link={addEventListener:(n,fn)=>listeners[n]=fn};const offer={dataset:{guideSource:'online_drum_machine'},querySelector:()=>link,querySelectorAll:()=>[]};
  const context=vm.createContext({navigator:{webdriver,globalPrivacyControl:gpc,doNotTrack:dnt},location:{search:'?from='+raw},URLSearchParams,window:{plausible:(n,o)=>events.push([n,o.props]),IntersectionObserver:1},document:{querySelector:()=>offer,querySelectorAll:()=>[],getElementById:()=>link},IntersectionObserver:class{constructor(cb){observe=cb} observe(){} disconnect(){}}});
  vm.runInContext(script,context);observe([{isIntersecting:true,intersectionRatio:0.6}]);listeners.click({isTrusted:true});listeners.click({isTrusted:true});return events;
 }
 const events=run(source);assert.deepEqual(events.map(e=>e[0]),['Pro Offer Viewed','Pro Pricing Click']);assert.equal(events[1][1].from,'online_drum_machine');
 const p=run(checkout);assert.deepEqual(p.map(e=>e[0]),['Pro Pricing Offer Viewed','Pro Checkout Click']);assert.equal(p[1][1].entry,'online_drum_machine');assert.equal(p[1][1].from,'pricing');
 assert.equal(run(checkout,{raw:'attacker@example.com'})[0][1].entry,undefined);
 for(const opt of [{webdriver:true},{gpc:true},{dnt:'1'}]){assert.equal(run(source,opt).length,0);assert.equal(run(checkout,opt).length,0)}
 console.log('PASS event fixtures: visible offer, link/checkout unique per page visit, fixed source allowlist, opt-out + automated exclusion. No network.');
}
(async()=>{fixtureChecks();await browserChecks()})().catch(e=>{console.error(e);process.exitCode=1});
