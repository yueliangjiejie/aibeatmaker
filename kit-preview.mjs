// Generates kit-preview.html: a local, offline audition page for every synth
// kit (free and Pro). It embeds the REAL synthesis functions sliced out of
// app.js, so what you hear is exactly what production plays. Not deployed,
// not part of build.sh - it is a development tool for kit sound design.
//
// Usage: node kit-preview.mjs && open kit-preview.html
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const source = await readFile('app.js', 'utf8');

// Slice a top-level const array/object literal or function by brace balance.
function slice(startMarker, kind = 'brace') {
  const start = source.indexOf(startMarker);
  if (start === -1) throw new Error(`marker not found: ${startMarker}`);
  const open = source.indexOf(kind === 'brace' ? '{' : '[', start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === (kind === 'brace' ? '{' : '[')) depth++;
    else if (source[i] === (kind === 'brace' ? '}' : ']')) {
      depth--;
      if (depth === 0) return source.slice(start, i + 1) + ';';
    }
  }
  throw new Error(`unbalanced block after: ${startMarker}`);
}

function sliceFunction(name) {
  const start = source.indexOf(`function ${name}(`);
  if (start === -1) throw new Error(`function not found: ${name}`);
  // Skip the parameter list first: destructured params like ({ a, b }) contain
  // braces that must not be mistaken for the function body.
  let paren = 1, i = source.indexOf('(', start) + 1;
  for (; i < source.length && paren > 0; i++) {
    if (source[i] === '(') paren++;
    else if (source[i] === ')') paren--;
  }
  while (source[i] !== '{') i++;
  let depth = 0;
  for (; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`unbalanced function: ${name}`);
}

const pieces = [
  slice('const tracks = [', 'bracket'),
  slice('const soundKits = {'),
  slice('const proKits = {'),
  'Object.assign(soundKits, proKits);',
  'const PRO_VOICES = new Set(Object.values(proKits).flat());',
  'const audioOutputs = new Map();',
  sliceFunction('noiseBuffer'),
  sliceFunction('getAudioOutput'),
  sliceFunction('playTone'),
  sliceFunction('playKick'),
  sliceFunction('playSnare'),
  sliceFunction('playBass'),
  sliceFunction('playNoise'),
  sliceFunction('playSound'),
  // The audition page is an owner tool: everything is unlocked locally.
  'const isPro = () => true;'
].join('\n\n');

// Rendered sample pack (offline ffmpeg synthesis - original works, no third
// party licensing). Embedded as base64 so the page works from file://.
const sampleDir = 'media-src/sample-vol1';
const samples = {};
for (const file of (await readdir(sampleDir)).filter(f => f.endsWith('.mp3')).sort()) {
  samples[file.replace(/\.mp3$/, '')] = (await readFile(join(sampleDir, file))).toString('base64');
}
const samplesJs = JSON.stringify(samples);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Beatmaker kit audition (local)</title>
<style>
  body{margin:0;background:#11120f;color:#f1f0e9;font-family:ui-sans-serif,system-ui;padding:28px}
  h1{font-size:20px;margin:0 0 4px} p{color:#9b9c91;font-size:12px;margin:0 0 24px}
  h2{font-size:14px;margin:26px 0 10px;color:#c7f36b}
  .row{display:flex;flex-wrap:wrap;gap:8px}
  button{background:#20211c;color:#f1f0e9;border:1px solid #34352e;border-radius:8px;padding:10px 14px;font-size:13px;cursor:pointer}
  button:hover{border-color:#c7f36b}
  .free h2{color:#9b9c91}
</style>
</head>
<body>
<h1>Beatmaker kit audition</h1>
<p>Local preview generated from app.js - real synthesis code, nothing deployed. Click a voice to hear it. Pro kits are unlocked here for sound design only.</p>
<h2 style="color:#ee906d">A/B 对比 · 同一个鼓 × 所有 kit 依次播放（差异最明显的听法）</h2>
<div class="row" id="compare"></div>
<p id="now" style="color:#c7f36b;font-size:15px;min-height:22px;margin-top:12px"></p>
<h2 style="color:#c7f36b">Sample Pack Vol.1 —— 离线渲染采样（拟作为新 Pro kit，这就是"采样质感"方向）</h2>
<div class="row" id="samples"></div>
<p id="sample-status" style="color:#9b9c91;font-size:12px"></p>
<h2 style="color:#9b9c91">逐个试听（浏览器实时合成 kit）</h2>
<div id="app"></div>
<script>
${pieces}

const SAMPLES = ${samplesJs};

const context = new (window.AudioContext || window.webkitAudioContext)();
document.getElementById('app').innerHTML = Object.entries(soundKits).map(([kit, voices]) => {
  const pro = kit in proKits;
  return '<section class="' + (pro ? 'pro' : 'free') + '"><h2>' + kit + (pro ? ' ✦ Pro' : ' (free)') + '</h2><div class="row">'
    + voices.map((voice, index) => '<button onclick="audition(\\'' + kit + '\\',' + index + ')">' + tracks[index].label + ' · ' + voice + '</button>').join('')
    + '</div></section>';
}).join('');
document.getElementById('compare').innerHTML = tracks.map((track, index) => '<button onclick="compareTrack(' + index + ')">对比 ' + track.label + '</button>').join('');
document.getElementById('samples').innerHTML = Object.keys(SAMPLES).map(name => '<button onclick="playSample(\\'' + name + '\\')">' + name + '</button>').join('');

function audition(kit, index) {
  context.resume();
  const voice = soundKits[kit][index];
  playSound(context, { id: tracks[index].id, sound: voice, sounds: [voice] }, context.currentTime + 0.03, 1);
}

let compareToken = 0;
function compareTrack(index) {
  context.resume();
  const token = ++compareToken;
  const entries = Object.entries(soundKits).map(([kit, voices]) => [kit, voices[index]]);
  entries.forEach(([kit, voice], order) => {
    playSound(context, { id: tracks[index].id, sound: voice, sounds: [voice] }, context.currentTime + 0.05 + order * 0.6, 1);
    setTimeout(() => { if (token === compareToken) document.getElementById('now').textContent = (order + 1) + '/' + entries.length + ' · ' + kit + ' · ' + voice; }, 50 + order * 600);
  });
  setTimeout(() => { if (token === compareToken) document.getElementById('now').textContent = '播完了 · 再点一次重听'; }, 50 + entries.length * 600);
}

const sampleBuffers = {};
async function playSample(name) {
  context.resume();
  document.getElementById('sample-status').textContent = name + ' · 解码中…';
  if (!sampleBuffers[name]) {
    const raw = atob(SAMPLES[name]);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    sampleBuffers[name] = await context.decodeAudioData(bytes.buffer);
  }
  const source = context.createBufferSource();
  source.buffer = sampleBuffers[name];
  source.connect(getAudioOutput(context));
  source.start();
  document.getElementById('sample-status').textContent = name + ' · 播放中';
}
</script>
</body>
</html>`;

await writeFile('kit-preview.html', html);
console.log('kit-preview: wrote kit-preview.html');
