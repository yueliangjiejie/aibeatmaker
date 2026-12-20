'use strict';
const padRoot = document.querySelector('.beat-pad');
const get = id => padRoot.querySelector('#' + id);
const keys = '1234qwerasdfzxcv';
const names = ['Ride', 'Bell', 'Shaker', 'Crash', 'Tom', 'Block', 'Rim', 'Sub', 'Hat', 'Open hat', 'Clap', 'Snap', 'Kick', 'Deep kick', 'Snare', 'Soft snare'];
const rows = ['ride','ride','closed-hat','open-hat','perc','perc','perc','bass','closed-hat','open-hat','clap','clap','kick','kick','snare','snare'];
const rate = 44100;
const loop = Array.from({length:32}, () => new Set());
const pads = [...padRoot.querySelectorAll('[data-pad]')];
let ctx, bank, timer, origin, next, recording = false;
// An early tap is already audible. Do not trigger it again at the next grid line.
const liveHits = new Set();
const stepTime = () => 15 / Number(get('pad-bpm').value);
const statusLine = get('pad-message');

// Render once per kit so a tap, a scheduled hit and the WAV use identical samples.
function voice(i) {
  const pitch = Number(get('pad-kit').value);
  const length = [.5,.28,.1,.72,.26,.09,.06,.48,.055,.31,.16,.085,.28,.42,.19,.14][i];
  const samples = new Float32Array(Math.ceil(rate * length));
  const hz = [630,970,0,420,154,750,1320,53,0,0,0,510,58,42,188,240][i];
  let previous = 0;
  for (let n=0; n<samples.length; n++) {
    const t = n/rate, phase = 2*Math.PI*pitch*hz*t;
    const noise = Math.random()*2-1, bright = (noise-previous)*.5;
    previous = noise;
    let wave = Math.sin(phase);
    if (i===12 || i===13 || i===4) wave = Math.sin(phase + 26*(1-Math.exp(-55*t)));
    else if (i===0 || i===1 || i===3) wave = .35*wave+.25*Math.sin(phase*2.73)+bright;
    else if (i===2 || i===8 || i===9) wave = bright*Math.sin(22000*pitch*t);
    else if (i===10) wave = noise*(t<.036 && t%.012>.006 ? .1 : 1);
    else if (i===11 || i>=14) wave = .38*wave+.7*noise;
    samples[n] = .48*wave*Math.exp(-5*t/length);
  }
  return samples;
}
function audio() {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  bank ??= [...names, 'Click'].map((_,i) => {
    const data = i===16 ? Float32Array.from({length:1200}, (_,n)=>.22*Math.sin(n*.18)*Math.exp(-n/300)) : voice(i);
    const buffer = ctx.createBuffer(1,data.length,rate);
    buffer.copyToChannel(data,0);
    return buffer;
  });
}
function sound(i,time) {
  const source = ctx.createBufferSource();
  source.buffer = bank[i];
  source.connect(ctx.destination);
  source.start(time);
  if (i<16) pads[i].animate([{filter:'brightness(1.75)',transform:'scale(.95)'},{}],{duration:150,delay:Math.max(0,(time-ctx.currentTime)*1000)});
}
function update() {
  const empty = !loop.some(step=>step.size);
  get('wave').disabled = get('edit').disabled = get('clear').disabled = empty;
  get('play-loop').disabled = empty && !timer;
  get('play-loop').textContent = timer ? 'Stop' : 'Loop';
  get('record').setAttribute('aria-pressed',recording);
  get('record').textContent = recording ? 'End take' : 'Record';
  get('pad-bpm').disabled = get('pad-kit').disabled = !!timer;
  statusLine.textContent = recording ? 'Recording · tap again on the next pass to layer hits' : timer ? 'Looping · press Record to overdub' : empty ? 'Tap a pad to play. Press Record to keep your hits.' : 'Loop ready · record another layer or export';
}
function tick() {
  const now = ctx.currentTime;
  next = Math.max(next, Math.floor((now-origin)/stepTime()));
  while (origin+next*stepTime() <= now+.04) {
    const time = origin+next*stepTime();
    loop[next%32].forEach(i=>{
      if (!liveHits.delete(i)) sound(i,time);
    });
    if (get('click-track').checked && next%4===0) sound(16,time);
    get('position').value = next%32+1;
    next++;
  }
}
function start() {
  audio();
  origin = ctx.currentTime;
  next = 0;
  timer = setInterval(tick,20);
  tick();
}
function stopLoop() {
  clearInterval(timer);
  liveHits.clear();
  timer = null;
  recording = false;
  get('position').value = 0;
  update();
}
function hit(i) {
  audio();
  sound(i,ctx.currentTime);
  if (recording) {
    const position = Math.round((ctx.currentTime-origin)/stepTime());
    if (position === next) liveHits.add(i);
    loop[position%32].add(i);
    update();
  }
}
pads.forEach((pad,i)=>{
  pad.innerHTML = '<kbd>'+keys[i].toUpperCase()+'</kbd>'+names[i];
  pad.onpointerdown = e=>{ if (e.button===0) hit(i); };
  pad.onclick = e=>{ if (e.detail===0) hit(i); };
});
window.addEventListener('keydown',e=>{
  if (e.repeat || e.metaKey || e.altKey || e.ctrlKey || e.target.closest('input,select,textarea,[contenteditable]')) return;
  const i = keys.indexOf(e.key.toLowerCase());
  if (i>=0 && e.key.length===1) hit(i);
});
get('pad-kit').onchange = ()=>{ bank = null; };
get('pad-bpm').oninput = e=>{ get('tempo-value').value = e.target.value; };
get('record').onclick = ()=>{
  if (recording) return stopLoop();
  recording = true;
  if (!timer) start();
  get('record').focus({preventScroll:true});
  update();
};
get('play-loop').onclick = ()=>{ if (timer) return stopLoop(); start(); update(); };
get('clear').onclick = ()=>{ loop.forEach(step=>step.clear()); stopLoop(); };
get('wave').onclick = ()=>{
  stopLoop();
  audio();
  const samples = new Float32Array(Math.round(32*rate*stepTime()));
  loop.forEach((step,s)=>step.forEach(i=>{
    const offset = Math.round(s*rate*stepTime());
    bank[i].getChannelData(0).forEach((v,n)=>{ samples[(offset+n)%samples.length]+=v; });
  }));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(encodeWav(samples,rate));
  link.download = 'beat-pad.wav';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
get('edit').onclick = ()=>{
  stopLoop();
  const tracks = [...new Set(rows)].map(id=>({id,pattern:loop.flatMap((step,s)=>[...step].some(i=>rows[i]===id)?[s]:[])}));
  const beat = {title:'Pad loop',tempo:Number(get('pad-bpm').value),swing:0,tracks};
  location.href = '/?beat='+encodeURIComponent(btoa(JSON.stringify(beat)))+'#studio';
};
window.addEventListener('pagehide',stopLoop);
update();
