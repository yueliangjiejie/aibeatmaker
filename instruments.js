'use strict';
const panel = document.querySelector('.instrument');
const control = id => panel.querySelector('#' + id);
const slide = panel.dataset.mode === 'slide';
const rate = 44100;
const tau = Math.PI * 2;
let audio, source, frame;
const play = control('listen');
const cells = [];
const voices = ['Kick', 'Snare', 'Hat'];
const patterns = [[1, 7, 9], [5, 13], [1, 3, 5, 7, 9, 11, 13, 15]];

function bass() {
  const hz = id => 440 * 2 ** ((Number(control(id).value) - 69) / 12);
  const from = hz('from'), to = hz('to');
  const glide = Number(control('speed').value) / 1000;
  let phase = 0;
  return Float32Array.from({length: rate * 1.5}, (_, i) => {
    const t = i / rate;
    const progress = Math.min(1, Math.max(0, t - 0.4) / glide);
    phase += tau * (from * (to / from) ** progress + 85 * Math.exp(-80 * t)) / rate;
    const envelope = Math.min(1, t * 250, (1.5 - t) * 18) * Math.exp(-1.1 * t);
    return envelope * (0.7 * Math.sin(phase) + 0.18 * Math.sin(phase * 2));
  });
}

function drum(row) {
  let previous = 0;
  return Float32Array.from({length: Math.round(rate * [0.32, 0.21, 0.09][row])}, (_, i) => {
    const t = i / rate;
    if (!row) return 0.64 * Math.sin(tau * (54*t + 3*(1-Math.exp(-45*t)))) * Math.exp(-18*t);
    const noise = Math.random() * 2 - 1;
    const high = noise - previous;
    previous = noise;
    return row === 1 ? (0.28*noise + 0.2*Math.sin(tau*185*t))*Math.exp(-24*t) : high*0.13*Math.exp(-60*t);
  });
}
const sounds = voices.map((_, row) => drum(row));
function render() {
  if (slide) return bass();
  const mix = new Float32Array(Math.round(rate * 240 / control('speed').value));
  cells.forEach((cell, i) => {
    if (cell.getAttribute('aria-pressed') !== 'true') return;
    const start = Math.round(i % 16 * mix.length / 16);
    sounds[Math.floor(i / 16)].forEach((sample, j) => mix[(start+j)%mix.length] += sample);
  });
  return mix;
}

function stop() {
  cancelAnimationFrame(frame);
  if (source) { source.onended = null; source.stop(); source = null; }
  play.textContent = slide ? 'Play slide' : 'Play loop';
  cells.forEach(cell => cell.classList.remove('now'));
}
function sound(samples, loop = false, offset = 0) {
  audio ??= new AudioContext();
  audio.resume();
  const node = audio.createBufferSource();
  node.buffer = audio.createBuffer(1, samples.length, rate);
  node.buffer.copyToChannel(samples, 0);
  node.loop = loop;
  node.connect(audio.destination);
  node.start(0, offset);
  return node;
}
let start;
play.onclick = event => {
  if (source) return stop();
  source = sound(render(), !slide);
  source.onended = stop;
  play.textContent = 'Stop';
  if (event?.isTrusted) window.beatGuideEvent?.('First Playback');
  start = audio.currentTime;
  function tick() {
    const step = Math.floor((audio.currentTime-start) / source.buffer.duration * 16) % 16;
    cells.forEach((cell, i) => cell.classList.toggle('now', i % 16 === step));
    frame = requestAnimationFrame(tick);
  }
  if (!slide) tick();
};
function refresh() {
  if (source) { stop(); play.click(); }
}
if (slide) {
  for (const id of ['from', 'to']) {
    for (let n = 24; n <= 60; n++) {
      const name = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[n%12] + (Math.floor(n/12)-1);
      control(id).add(new Option(name, n));
    }
    control(id).value = id === 'from' ? 36 : 43;
    control(id).onchange = refresh;
  }
} else {
  voices.forEach((name, row) => {
    const pad = document.createElement('button');
    pad.textContent = name;
    pad.onclick = event => { sound(sounds[row]); if (event.isTrusted) window.beatGuideEvent?.('First Playback'); };
    control('pads').append(pad);
    for (let n = 1; n <= 16; n++) {
      const cell = document.createElement('button');
      cell.setAttribute('aria-label', name + ' step ' + n);
      cell.setAttribute('aria-pressed', patterns[row].includes(n));
      cell.textContent = n;
      cell.onclick = event => {
        cell.setAttribute('aria-pressed', cell.getAttribute('aria-pressed') !== 'true');
        if (event.isTrusted) window.beatGuideEvent?.('First Edit', { source: 'grid' });
        if (source) {
          const offset = (audio.currentTime - start) % source.buffer.duration;
          source.onended = null;
          source.stop();
          source = sound(render(), true, offset);
        }
        else if (cell.getAttribute('aria-pressed') === 'true') sound(sounds[row]);
      };
      cells.push(cell);
      control('pads').append(cell);
    }
  });
}
control('speed').oninput = event => { control('amount').value = event.target.value; };
control('speed').onchange = refresh;
control('save-wave').onclick = event => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(encodeWav(render(), rate));
  link.download = slide ? '808-slide.wav' : 'drums.wav';
  link.click();
  if (event.isTrusted) { window.beatGuideEvent?.('Export WAV', { stage: 'download_initiated' }, false); }
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
window.addEventListener('pagehide', stop);
