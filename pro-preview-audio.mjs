// Reproduce the two fixed promo examples offline; ffmpeg is only needed to
// regenerate the checked-in MP3s, not for site builds. No service or model calls.
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
const rate = 44100;
const source = await readFile('instruments.js', 'utf8');
const context = vm.createContext({ Math: Object.create(Math), Float32Array, rate, tau: Math.PI * 2 });
let seed = 42;
context.Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
vm.runInContext(source.slice(source.indexOf('function drum('), source.indexOf('const sounds =')), context);
const free = Array.from({length: 3}, (_, i) => context.drum(i));
function ffmpeg(args, input) {
  const r = spawnSync('ffmpeg', ['-hide_banner','-loglevel','error', ...args], {input, maxBuffer: 8_000_000});
  if (r.status !== 0) throw new Error(r.stderr?.toString() || 'ffmpeg failed');
  return r.stdout;
}
const pro = ['kick','snare','closedhat'].map(name => {
  const b = ffmpeg(['-i', `assets/kits/sample-vol1/${name}.mp3`, '-ar', String(rate), '-ac','1','-f','f32le','-']);
  return Float32Array.from({length: b.length / 4}, (_,i) => b.readFloatLE(i*4));
});
// Same 100 BPM grid, two bars. Use the actual free instrument sounds vs
// existing rendered sample kit voices, at the same per-track levels.
const patterns = [[0, 6, 8, 16, 22, 24],[4,12,20,28],[0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30]];
function mix(voices, file) {
  const data = new Float32Array(Math.round(rate*4.8));
  const gain=[0.64,0.64,0.32];
  voices.forEach((samples,row)=>patterns[row].forEach(step=>{
    const start=Math.round(step*0.15*rate);
    for(let k=0;k<samples.length && start+k<data.length;k++) data[start+k]+=samples[k]*gain[row];
  }));
  // Match RMS loudness for a fair comparison rather than make Pro sound
  // better by making it louder. Retain headroom on both.
  let sum=0,peak=0; for(const v of data){sum+=v*v;peak=Math.max(peak,Math.abs(v));}
  const scale=Math.min(10**(-24/20)/Math.sqrt(sum/data.length),0.85/peak);
  const bytes=Buffer.alloc(data.length*4);
  for(let i=0;i<data.length;i++){ const tail=Math.min(1,(data.length-i)/220);bytes.writeFloatLE(data[i]*scale*tail,i*4); }
  ffmpeg(['-y','-f','f32le','-ar',String(rate),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k',file],bytes);
}
mix(free,'assets/pro-preview-free.mp3');mix(pro,'assets/pro-preview-sample.mp3');
