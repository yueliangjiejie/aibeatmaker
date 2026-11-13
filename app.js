const stepsPerBar = 16;
const stepCount = stepsPerBar * 2;
const tracks = [
  { id: 'kick', label: 'KICK', pattern: [0, 10, 16, 24] },
  { id: 'snare', label: 'SNARE', pattern: [4, 12, 20, 28] },
  { id: 'clap', label: 'CLAP', pattern: [12, 28] },
  { id: 'closed-hat', label: 'CLOSED HAT', pattern: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30] },
  { id: 'open-hat', label: 'OPEN HAT', pattern: [6, 14, 22, 30] },
  { id: 'bass', label: '808 BASS', pattern: [0, 10, 16, 24] }
];

const sequencer = document.querySelector('#sequencer');
const tempoInput = document.querySelector('#tempo');
const tempoValue = document.querySelector('#tempo-value');
const promptInput = document.querySelector('#prompt');
const genreInput = document.querySelector('#genre');
let audioContext;
let timer;
let currentStep = 0;
let isPlaying = false;
let energy = 'chill';

const requestedStyle = new URLSearchParams(location.search).get('style');
if ([...genreInput.options].some(option => option.value === requestedStyle)) genreInput.value = requestedStyle;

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
    for (let i = 0; i < stepCount; i++) {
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

function noiseBuffer(duration) {
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * duration, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function playKick(now) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.frequency.setValueAtTime(145, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
  gain.gain.setValueAtTime(0.75, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(now); osc.stop(now + 0.19);
}

function playNoise(now, { duration, frequency, gainValue, type = 'highpass', bursts = 1 }) {
  for (let burst = 0; burst < bursts; burst++) {
    const start = now + burst * 0.018;
    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    source.buffer = noiseBuffer(duration);
    filter.type = type;
    filter.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    source.connect(filter).connect(gain).connect(audioContext.destination);
    source.start(start);
  }
}

function playSound(trackId) {
  const now = audioContext.currentTime;
  if (trackId === 'kick') return playKick(now);
  if (trackId === 'snare') return playNoise(now, { duration: 0.12, frequency: 1000, gainValue: 0.28 });
  if (trackId === 'clap') return playNoise(now, { duration: 0.1, frequency: 1400, gainValue: 0.14, bursts: 3 });
  if (trackId === 'closed-hat') return playNoise(now, { duration: 0.035, frequency: 7500, gainValue: 0.08 });
  if (trackId === 'open-hat') return playNoise(now, { duration: 0.16, frequency: 6500, gainValue: 0.1 });

  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(70, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
  gain.gain.setValueAtTime(0.32, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(now); osc.stop(now + 0.29);
}

function tick() {
  const rows = [...sequencer.querySelectorAll('.track-row')];
  rows.forEach((row, index) => {
    const step = row.querySelectorAll('.step')[currentStep];
    step.classList.add('playing');
    setTimeout(() => step.classList.remove('playing'), 90);
    if (tracks[index].pattern.includes(currentStep)) playSound(tracks[index].id);
  });
  currentStep = (currentStep + 1) % stepCount;
}

function stepDuration() {
  return 60000 / Number(tempoInput.value) / 4;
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
  timer = setInterval(tick, stepDuration());
}

function generatePattern() {
  const genre = document.querySelector('#genre').value;
  const base = {
    hiphop: { kick: [0, 7, 10], snare: [4, 12], clap: [12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], 'open-hat': [6, 14], bass: [0, 10] },
    trap: { kick: [0, 6, 10, 14], snare: [4, 12], clap: [12], 'closed-hat': [0, 2, 3, 4, 6, 8, 10, 11, 12, 14], 'open-hat': [6, 14], bass: [0, 10, 14] },
    lofi: { kick: [0, 10], snare: [4, 12], clap: [], 'closed-hat': [0, 3, 4, 7, 8, 11, 12, 15], 'open-hat': [14], bass: [0, 10] },
    house: { kick: [0, 4, 8, 12], snare: [4, 12], clap: [4, 12], 'closed-hat': [2, 6, 10, 14], 'open-hat': [6, 14], bass: [0, 8] },
    afro: { kick: [0, 5, 8, 11], snare: [4, 12], clap: [12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], 'open-hat': [6, 14], bass: [0, 8, 11] }
  }[genre];
  const density = energy === 'high' ? 0.88 : energy === 'steady' ? 0.55 : 0.25;
  tracks.forEach(track => {
    const firstBar = [...base[track.id]];
    const secondBar = firstBar.map(step => step + stepsPerBar);
    if (track.id === 'kick' && genre !== 'house') secondBar.push(22);
    if (track.id === 'closed-hat' && energy === 'high') secondBar.push(19, 27);
    track.pattern = [...firstBar, ...secondBar];
    for (let step = 0; step < stepCount; step++) {
      const chance = density * (track.id.includes('hat') ? 0.28 : 0.12);
      if (!track.pattern.includes(step) && Math.random() < chance) track.pattern.push(step);
    }
    track.pattern.sort((a, b) => a - b);
  });
  renderGrid();
  const mood = promptInput.value.trim().split(/\s+/).slice(0, 3).join(' ').toUpperCase();
  document.querySelector('#beat-name').textContent = mood || `${genre.toUpperCase()} GROOVE`;
}

tempoInput.addEventListener('input', () => {
  tempoValue.textContent = tempoInput.value;
  if (isPlaying) { clearInterval(timer); timer = setInterval(tick, stepDuration()); }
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
