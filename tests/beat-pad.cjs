const {chromium}=require('playwright'), assert=require('node:assert/strict'), fs=require('node:fs');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
// Run against the built static site with Playwright and Chrome.
const root=process.argv[2]||'http://127.0.0.1:8916';
for(const width of [375,1280]){
 const p=await browser.newPage({viewport:{width,height:812},hasTouch:true});
 p.setDefaultTimeout(5000);
 const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort());
 await p.goto(root+'/beat-pad-online/');
 assert.equal(await p.locator('[data-pad]').count(),16);
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await fits();
 await p.selectOption('#pad-kit','0.78');
 await p.click('#record');
 const client=await p.context().newCDPSession(p);
 const touchPoints=await p.locator('[data-pad]').evaluateAll(a=>[8,12].map(i=>{const {x,y}=a[i].getBoundingClientRect(); return {x:x+12,y:y+12,id:i}}));
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await p.keyboard.press('c');
 await p.click('#record');
 await p.click('#play-loop');
 assert.equal(await p.innerText('#play-loop'),'Stop');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#wave')]);
 const wav=fs.readFileSync(await dl.path());
 assert.equal(wav.length,44+44100*4.8*2);
 assert(wav.slice(44).some(v=>v>0));
 await p.click('#edit');
 await p.waitForURL('**/?beat=*');
 await p.waitForSelector('.step.on');
 await fits();
 const grid=()=>p.locator('.step.on').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')));
 const before=await grid(); console.log(width,wav.length,before);
 assert.equal(before.length,3);
 await p.click('#randomize');
 assert.notDeepEqual(await grid(),before);
 await p.click('.more-menu summary'); await p.click('#undo');
 assert.deepEqual(await grid(),before);
 await p.goto(root+'/beat-generator/');
 await p.locator('a[href="/?random=1#studio"]').first().click();
 await p.waitForSelector('.step.on');
 const r=await grid();await p.click('#generate');assert.notDeepEqual(await grid(),r);
 assert.deepEqual(errs,[]);
 await p.close();
}
}finally{await browser.close()}
})();
