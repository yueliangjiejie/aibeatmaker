const tracks = [
  { id: 'kick', label: 'KICK', color: 'lime', pattern: [0, 8] },
  { id: 'snare', label: 'SNARE', color: 'orange', pattern: [4, 12] },
  { id: 'hat', label: 'HI-HAT', color: 'blue', pattern: [0, 2, 4, 6, 8, 10, 12, 14] }
];

const sequencer = document.querySelector('#sequencer');
const tempoInput = document.querySelector('#tempo');
const tempoValue = document.querySelector('#tempo-value');
const promptInput = document.querySelector('#prompt');
let audioContext;
let timer;
let currentStep = 0;
let isPlaying = false;
let energy = 'chill';

function renderGrid() {
  sequencer.replaceChildren();
  for (const track of tracks) {
    const row = document.createElement('div');
    row.className = 'track-row';
    row.dataset.track = track.id;
    const name = document.createElement('div');
    name.className = 'track-name';
    name.innerHTML = `<i class="track-dot"></i>${track.label}`;
    const steps = document.createElement('div');
    steps.className = 'steps';
    for (let i = 0; i < 16; i++) {
      const step = document.createElement('button');
      step.className = `step${track.pattern.includes(i) ? ' on' : ''}`;
      step.setAttribute('aria-label', `${track.label}, step ${i + 1}`);
      step.setAttribute('aria-pressed', track.pattern.includes(i));
      step.addEventListener('click', () => {
        track.pattern = track.pattern.includes(i) ? track.pattern.filter(n => n !== i) : [...track.pattern, i].sort((a, b) => a - b);
        step.classList.toggle('on');
        step.setAttribute('aria-pressed', step.classList.contains('on'));
      });
      steps.append(step);
    }
    row.append(name, steps);
    sequencer.append(row);
  }
}

function playSound(track) {
  const ctx = audioContext;
  const now = ctx.currentTime;
  if (track === 'kick') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    gain.gain.setValueAtTime(0.75, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.19);
  } else if (track === 'snare') {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const noise = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    noise.buffer = buffer; filter.type = 'highpass'; filter.frequency.value = 1000;
    gain.gain.setValueAtTime(0.28, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    noise.connect(filter).connect(gain).connect(ctx.destination); noise.start(now);
  } else {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.035, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    noise.buffer = buffer; filter.type = 'highpass'; filter.frequency.value = 7500;
    gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    noise.connect(filter).connect(gain).connect(ctx.destination); noise.start(now);
  }
}

function tick() {
  const rows = [...sequencer.querySelectorAll('.track-row')];
  rows.forEach((row, index) => {
    const step = row.querySelectorAll('.step')[currentStep];
    step.classList.add('playing');
    setTimeout(() => step.classList.remove('playing'), 90);
    if (tracks[index].pattern.includes(currentStep)) playSound(tracks[index].id);
  });
  currentStep = (currentStep + 1) % 16;
}

async function togglePlayback() {
  if (isPlaying) {
    clearInterval(timer); timer = undefined; isPlaying = false;
    document.querySelector('#play-icon').textContent = '▶';
    document.querySelector('#play-label').textContent = 'Play';
    return;
  }
  audioContext ||= new AudioContext();
  await audioContext.resume();
  isPlaying = true;
  document.querySelector('#play-icon').textContent = 'Ⅱ';
  document.querySelector('#play-label').textContent = 'Pause';
  tick();
  timer = setInterval(tick, 60000 / Number(tempoInput.value) / 4);
}

function generatePattern() {
  const genre = document.querySelector('#genre').value;
  const base = {
    hiphop: { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    trap: { kick: [0, 6, 10, 14], snare: [4, 12], hat: [0, 2, 3, 4, 6, 8, 10, 11, 12, 14] },
    lofi: { kick: [0, 10], snare: [4, 12], hat: [0, 3, 4, 7, 8, 11, 12, 15] },
    house: { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] },
    afro: { kick: [0, 5, 8, 11], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }
  }[genre];
  const density = energy === 'high' ? 0.88 : energy === 'steady' ? 0.55 : 0.25;
  tracks.forEach(track => {
    track.pattern = [...base[track.id]];
    for (let step = 0; step < 16; step++) {
      if (!track.pattern.includes(step) && Math.random() < density * (track.id === 'hat' ? 0.28 : 0.12)) track.pattern.push(step);
    }
    track.pattern.sort((a, b) => a - b);
  });
  renderGrid();
  const mood = promptInput.value.trim().split(/\s+/).slice(0, 3).join(' ').toUpperCase();
  document.querySelector('#beat-name').textContent = mood || `${genre.toUpperCase()} GROOVE`;
}

tempoInput.addEventListener('input', () => {
  tempoValue.textContent = tempoInput.value;
  if (isPlaying) { clearInterval(timer); timer = setInterval(tick, 60000 / Number(tempoInput.value) / 4); }
});
promptInput.addEventListener('input', () => { document.querySelector('#char-count').textContent = `${promptInput.value.length} / 180`; });
document.querySelectorAll('.quick-prompts button').forEach(button => button.addEventListener('click', () => {
  promptInput.value = button.dataset.prompt;
  promptInput.dispatchEvent(new Event('input'));
}));
document.querySelectorAll('.energy').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.energy.active').classList.remove('active');
  button.classList.add('active'); energy = button.dataset.energy;
}));
document.querySelector('#generate').addEventListener('click', generatePattern);
document.querySelector('#play').addEventListener('click', togglePlayback);
document.querySelector('#clear').addEventListener('click', () => { tracks.forEach(track => track.pattern = []); renderGrid(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) generatePattern();
});

renderGrid();
