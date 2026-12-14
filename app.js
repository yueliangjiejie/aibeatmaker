const stepsPerBar = 16;
const stepCount = stepsPerBar * 2;
// Sample Pack Vol.1: rendered one-shots served from /assets/kits/sample-vol1/.
// Buffers are cached per audio context; a voice that is not decoded yet falls
// back to the track's free voice for that one hit while it loads. The pack is
// our own offline-rendered work, so the commercial-use grant covers it as-is.
const SAMPLE_VOICE_FILES = { 'Sample Kick': 'kick', 'Sample Snare': 'snare', 'Sample Clap': 'clap', 'Sample Hat': 'closedhat', 'Sample Open Hat': 'openhat', 'Sample Perc': 'perc', 'Sample Ride': 'ride', 'Sample 808': 'sub808' };
const sampleKitCache = new WeakMap();
function cachedSample(context, voice) { return sampleKitCache.get(context)?.get(voice); }
async function loadSampleVoice(context, voice) {
  const file = SAMPLE_VOICE_FILES[voice];
  if (!file || !context) return undefined;
  let cache = sampleKitCache.get(context);
  if (!cache) { cache = new Map(); sampleKitCache.set(context, cache); }
  if (cache.has(voice)) return cache.get(voice);
  try {
    const response = await fetch(`/assets/kits/sample-vol1/${file}.mp3`);
    if (!response.ok) throw new Error(String(response.status));
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    cache.set(voice, buffer);
    return buffer;
  } catch {
    return undefined;
  }
}
function preloadSampleKit() {
  if (typeof audioContext !== 'undefined' && audioContext) Object.keys(SAMPLE_VOICE_FILES).forEach(voice => loadSampleVoice(audioContext, voice));
}

const tracks = [
  { id: 'kick', label: 'KICK', note: 36, sound: 'Studio Kick', sounds: ['Studio Kick', 'Deep Kick', 'Tight Kick'], pattern: [0, 10, 16, 24], accents: [], volume: 80, muted: false, solo: false },
  { id: 'snare', label: 'SNARE', note: 38, sound: 'Dry Snare', sounds: ['Dry Snare', 'Bright Snare', 'Soft Snare'], pattern: [4, 12, 20, 28], accents: [], volume: 80, muted: false, solo: false },
  { id: 'clap', label: 'CLAP', note: 39, sound: 'Studio Clap', sounds: ['Studio Clap', 'Wide Clap', 'Finger Snap'], pattern: [12, 28], accents: [], volume: 80, muted: false, solo: false },
  { id: 'closed-hat', label: 'CLOSED HAT', note: 42, sound: 'Closed Hat', sounds: ['Closed Hat', 'Shaker', 'Tambourine'], pattern: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30], accents: [], volume: 80, muted: false, solo: false },
  { id: 'open-hat', label: 'OPEN HAT', note: 46, sound: 'Open Hat', sounds: ['Open Hat', 'Ride', 'Crash'], pattern: [6, 14, 22, 30], accents: [], volume: 80, muted: false, solo: false },
  { id: 'perc', label: 'PERC', note: 60, sound: 'Wood Block', sounds: ['Wood Block', 'Low Tom', 'Rim Click'], pattern: [7, 15, 23, 31], accents: [], volume: 80, muted: false, solo: false },
  { id: 'ride', label: 'RIDE', note: 51, sound: 'Ride Bell', sounds: ['Ride Bell', 'Soft Ride', 'Crash'], pattern: [], accents: [], volume: 80, muted: false, solo: false },
  { id: 'bass', label: '808 BASS', note: 35, sound: 'Sub 808', sounds: ['Sub 808', 'Sine Bass', 'Grit Bass'], pattern: [0, 10, 16, 24], accents: [], volume: 80, muted: false, solo: false }
];
const soundKits = {
  studio: ['Studio Kick', 'Dry Snare', 'Studio Clap', 'Closed Hat', 'Open Hat', 'Wood Block', 'Ride Bell', 'Sub 808'],
  dusty: ['Deep Kick', 'Soft Snare', 'Finger Snap', 'Shaker', 'Ride', 'Low Tom', 'Soft Ride', 'Sine Bass'],
  bright: ['Tight Kick', 'Bright Snare', 'Wide Clap', 'Tambourine', 'Crash', 'Rim Click', 'Ride Bell', 'Grit Bass'],
  808: ['Deep Kick', 'Dry Snare', 'Wide Clap', 'Closed Hat', 'Open Hat', 'Rim Click', 'Ride Bell', 'Grit Bass']
};
// Paid kits are exactly the plan's premium-kit entitlement (808 Deluxe, Tape;
// see PLAN_ENTITLEMENTS.paid in src/subscription.js and /pricing/). The other
// former Pro kits stay selectable as free extras, so saved and shared beats
// keep every voice they were made with.
const paidKits = {
  deluxe808: ['Deluxe Kick', 'Power Snare', 'Arena Clap', 'Deluxe Hat', 'Deluxe Open Hat', 'Deluxe Perc', 'Deluxe Ride', 'Deluxe Sub'],
  tape: ['Tape Kick', 'Tape Snare', 'Tape Clap', 'Tape Hat', 'Tape Open Hat', 'Tape Perc', 'Tape Ride', 'Tape Bass']
};
const freeKits = {
  drillkit: ['Drill Kick', 'Drill Snare', 'Drill Clap', 'Drill Hat', 'Drill Open Hat', 'Drill Perc', 'Drill Ride', 'Drill Sub'],
  clubkit: ['Club Kick', 'Club Snare', 'Club Clap', 'Club Hat', 'Club Open Hat', 'Club Perc', 'Club Ride', 'Club Bass'],
  boombap: ['Boom Kick', 'Boom Snare', 'Boom Clap', 'Boom Hat', 'Boom Open Hat', 'Boom Perc', 'Boom Ride', 'Boom Bass'],
  samplevol1: ['Sample Kick', 'Sample Snare', 'Sample Clap', 'Sample Hat', 'Sample Open Hat', 'Sample Perc', 'Sample Ride', 'Sample 808']
};
Object.assign(soundKits, paidKits, freeKits);
const PRO_KITS = new Set(Object.keys(paidKits));
const PRO_VOICES = new Set(Object.values(paidKits).flat());
tracks.forEach((track, index) => track.sounds.push(...Object.values({ ...paidKits, ...freeKits }).map(voices => voices[index])));
const PRO_KEY = 'aibeatmaker-pro';
const PRO_LICENSE_KEY = 'aibeatmaker-license';
// Itemized paid entitlements; ids match the Worker verify response
// (src/license.js) and PLAN_ENTITLEMENTS.paid in src/subscription.js.
const PRO_ENTITLEMENTS = ['pro-kits', 'unlimited-local-saves', 'export-wav-24bit', 'commercial-license'];
// The cached entitlement flag hydrates the UI; the Worker re-verifies online
// and the studio falls back to the free tier whenever verification fails.
let proEnabled = false;
try { proEnabled = localStorage.getItem(PRO_KEY) === '1' && Boolean(localStorage.getItem(PRO_LICENSE_KEY)); } catch { proEnabled = false; }
let proEntitlements = new Set(proEnabled ? PRO_ENTITLEMENTS : []);
const beatTemplates = [
  { id: 'pocket-drifter', genre: 'hiphop', bpm: 88, energy: 'chill', swing: 10, kit: 'dusty', title: 'Pocket Drifter', changes: { kick: { remove: [7, 23], add: [14, 30] }, 'closed-hat': { remove: [6, 14, 22, 30], add: [3, 11, 19, 27] } } },
  { id: 'dusty-backbeat', genre: 'hiphop', bpm: 82, energy: 'chill', swing: 18, kit: 'dusty', title: 'Dusty Backbeat', changes: { kick: { remove: [10, 26], add: [6, 22] }, clap: { remove: [12, 28] }, perc: { add: [3, 19] } } },
  { id: 'late-night-loop', genre: 'hiphop', bpm: 94, energy: 'steady', swing: 4, kit: 'studio', title: 'Late Night Loop', changes: { kick: { add: [14, 30] }, 'open-hat': { add: [30] }, bass: { add: [22] } } },
  { id: 'half-time-808', genre: 'trap', bpm: 140, energy: 'steady', swing: 0, kit: '808', title: 'Half-Time 808', changes: { snare: { remove: [4, 20], add: [12, 28] }, clap: { remove: [12, 28] }, kick: { remove: [14, 30] }, bass: { add: [22] } } },
  { id: 'minimal-bounce', genre: 'trap', bpm: 132, energy: 'chill', swing: 4, kit: '808', title: 'Minimal Bounce', changes: { kick: { remove: [6, 14, 22, 30], add: [8, 24] }, 'closed-hat': { remove: [3, 11, 19, 27], add: [15, 31] } } },
  { id: 'hat-roll-study', genre: 'trap', bpm: 148, energy: 'high', swing: 0, kit: 'bright', title: 'Hat Roll Study', changes: { 'closed-hat': { add: [5, 7, 13, 15, 21, 23, 29, 31] }, kick: { add: [13, 29] } } },
  { id: 'rain-window', genre: 'lofi', bpm: 76, energy: 'chill', swing: 15, kit: 'dusty', title: 'Rain Window', changes: { 'closed-hat': { remove: [3, 7, 11, 15, 19, 23, 27, 31] }, 'open-hat': { add: [30] }, perc: { add: [23] } } },
  { id: 'tape-loop', genre: 'lofi', bpm: 84, energy: 'chill', swing: 12, kit: 'dusty', title: 'Tape Loop', changes: { kick: { add: [14, 30] }, 'closed-hat': { add: [7, 23] }, ride: { remove: [14, 30] } } },
  { id: 'soft-crate', genre: 'lofi', bpm: 90, energy: 'steady', swing: 8, kit: 'studio', title: 'Soft Crate', changes: { snare: { remove: [20, 28] }, kick: { add: [6, 22] }, perc: { add: [15, 31] } } },
  { id: 'four-on-floor', genre: 'house', bpm: 124, energy: 'steady', swing: 0, kit: 'bright', title: 'Four on the Floor', changes: { 'closed-hat': { add: [0, 8, 16, 24] }, bass: { add: [4, 12, 20, 28] } } },
  { id: 'deep-pulse', genre: 'house', bpm: 120, energy: 'chill', swing: 4, kit: 'dusty', title: 'Deep Pulse', changes: { 'closed-hat': { add: [6, 14, 22, 30] }, clap: { remove: [4, 20] }, ride: { remove: [2, 6, 10, 14, 18, 22, 26, 30] } } },
  { id: 'late-club', genre: 'house', bpm: 128, energy: 'high', swing: 0, kit: 'bright', title: 'Late Club', changes: { ride: { add: [0, 4, 8, 12, 16, 20, 24, 28] }, 'open-hat': { add: [2, 10, 18, 26] } } },
  { id: 'cross-rhythm', genre: 'afro', bpm: 102, energy: 'steady', swing: 8, kit: 'studio', title: 'Cross Rhythm', changes: { kick: { add: [14, 30] }, perc: { add: [5, 21] }, bass: { add: [11, 27] } } },
  { id: 'open-pocket', genre: 'afro', bpm: 108, energy: 'steady', swing: 4, kit: 'bright', title: 'Open Pocket', changes: { 'closed-hat': { remove: [6, 14, 22, 30] }, perc: { add: [1, 9, 17, 25] }, snare: { remove: [20] } } },
  { id: 'soft-bounce', genre: 'afro', bpm: 96, energy: 'chill', swing: 12, kit: 'dusty', title: 'Soft Bounce', changes: { kick: { remove: [11, 27] }, bass: { remove: [8, 24], add: [5, 21] }, perc: { remove: [11, 27], add: [15, 31] } } }
];

const sequencer = document.querySelector('#sequencer');
const tempoInput = document.querySelector('#tempo');
const tempoNumber = document.querySelector('#tempo-number');
const tempoPreset = document.querySelector('#tempo-preset');
const swingInput = document.querySelector('#swing');
const swingValue = document.querySelector('#swing-value');
const genreInput = document.querySelector('#genre');
const kitPreset = document.querySelector('#kit-preset');
const titleInput = document.querySelector('#beat-title');
const savedBeats = document.querySelector('#saved-beats');
const undoButton = document.querySelector('#undo');
const redoButton = document.querySelector('#redo');
const helpDialog = document.querySelector('#help-dialog');
let audioContext;
const audioOutputs = new WeakMap();
const sessionStartedAt = Date.now();
let taskStarted = false;
let firstEditTracked = false;
let firstPlaybackTracked = false;
let firstGrooveTracked = false;
let patternEdited = false;
let outputCaptured = false;
let timer;
let currentStep = 0;
let isPlaying = false;
let startingPlayback = false;
let energy = 'chill';
let swing = 0;
let history = [];
let future = [];
let selectedTrack = 0;
let visibleStepStart = 0;
let mobileBank = 0;
let painting = false;
let paintValue = false;
let lastPainted = '';

const requestedStyle = new URLSearchParams(location.search).get('style');
if ([...genreInput.options].some(option => option.value === requestedStyle)) genreInput.value = requestedStyle;
const sharedBeat = new URLSearchParams(location.search).get('beat');
let sharedBeatLoaded = false;
if (sharedBeat) {
  try {
    const bytes = Uint8Array.from(atob(sharedBeat), char => char.charCodeAt(0));
    applyState(JSON.parse(new TextDecoder().decode(bytes)));
    patternEdited = true;
    sharedBeatLoaded = true;
    trackTaskStart('share_link');
  } catch { showStatus('This shared beat link could not be opened.'); }
}

function captureState() {
  return {
    title: titleInput.value, tempo: Number(tempoInput.value), swing, genre: genreInput.value, energy,
    tracks: tracks.map(track => ({ id: track.id, sound: track.sound, pattern: [...track.pattern], accents: [...track.accents], volume: track.volume, muted: track.muted, solo: track.solo }))
  };
}

function pushHistory() {
  history.push(captureState());
  if (history.length > 50) history.shift();
  future = [];
  updateHistoryButtons();
}

function applyState(state) {
  if (!state || typeof state !== 'object' || !Array.isArray(state.tracks)) throw new Error('Invalid beat');
  tracks.forEach(track => { track.pattern = []; track.accents = []; track.sound = track.sounds[0]; track.volume = 80; track.muted = false; track.solo = false; });
  for (const saved of state.tracks) {
    if (!saved || typeof saved !== 'object') continue;
    const track = tracks.find(item => item.id === saved.id);
    if (!track || !Array.isArray(saved.pattern)) continue;
    track.pattern = saved.pattern.filter(step => Number.isInteger(step) && step >= 0 && step < stepCount);
    track.accents = (Array.isArray(saved.accents) ? saved.accents : []).filter(step => track.pattern.includes(step));
    if (track.sounds.includes(saved.sound)) track.sound = saved.sound;
    if (Number.isFinite(saved.volume)) track.volume = Math.min(100, Math.max(0, saved.volume));
    track.muted = saved.muted === true; track.solo = saved.solo === true;
  }
  if (Number.isFinite(Number(state.tempo))) setTempo(state.tempo);
  setSwing(state.swing ?? 0);
  if ([...genreInput.options].some(option => option.value === state.genre)) genreInput.value = state.genre;
  if (['chill', 'steady', 'high'].includes(state.energy)) setEnergy(state.energy);
  if (typeof state.title === 'string' && state.title) titleInput.value = state.title.slice(0, 48);
  kitPreset.value = Object.entries(soundKits).find(([, voices]) => tracks.every((track, index) => track.sound === voices[index]))?.[0] || 'custom';
  renderGrid();
}

function updateHistoryButtons() {
  undoButton.disabled = history.length === 0;
  redoButton.disabled = future.length === 0;
}

function undo() {
  if (!history.length) return;
  future.push(captureState());
  applyState(history.pop());
  updateHistoryButtons();
  showStatus('Change undone.');
}

function redo() {
  if (!future.length) return;
  history.push(captureState());
  applyState(future.pop());
  updateHistoryButtons();
  showStatus('Change restored.');
}

// Simple line pictograms per instrument row — readable without text.
const TRACK_ICONS = {
  kick: '<svg class="tic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/></svg>',
  snare: '<svg class="tic" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="8.5" rx="7.5" ry="3"/><path d="M4.5 8.5v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/><path d="M12 11.5V3.5M9 5.5 7 3.5M15 5.5l2-2"/></svg>',
  clap: '<svg class="tic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>',
  'closed-hat': '<svg class="tic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h16M4 11.5h16M12 11.5V19M8 21h8"/></svg>',
  'open-hat': '<svg class="tic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 13.5h16M12 6.5 4 13.5M12 13.5V19M8 21h8"/></svg>',
  perc: '<svg class="tic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="11" rx="2"/><path d="M9 12.5h6"/></svg>',
  ride: '<svg class="tic" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="8" rx="8.5" ry="2.5"/><path d="M12 10.5V19M8 21h8M17 4l2-2"/></svg>',
  bass: '<svg class="tic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c1.5-4.5 3.5-4.5 5 0s3.5 4.5 5 0 3.5-4.5 5 0 3 3 3 0"/></svg>'
};

function renderGrid() {
  sequencer.replaceChildren();
  tracks.forEach((track, index) => {
    const row = document.createElement('div');
    row.className = `track-row${index === selectedTrack ? ' track-selected' : ''}${track.muted ? ' track-muted' : ''}${track.solo ? ' track-solo' : ''}`;
    row.dataset.track = track.id;
    const head = document.createElement('div'); head.className = 'track-head';
    const name = document.createElement('button'); name.type = 'button'; name.className = 'track-name';
    name.setAttribute('aria-label', `Preview ${track.label} sound`);
    name.title = `Tap to hear ${track.label}`;
    name.addEventListener('click', () => playTrackNow(track.id));
    name.innerHTML = `<i class="track-dot"></i>${TRACK_ICONS[track.id] || ''}${track.label}`;
    const trackActions = document.createElement('div'); trackActions.className = 'track-actions';
    [['<svg class="ttic" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>', 'muted', 'Mute'], ['<svg class="ttic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="2"/><rect x="17" y="14" width="4" height="6" rx="2"/></svg>', 'solo', 'Solo']].forEach(([icon, property, title]) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = `track-toggle${track[property] ? ' active' : ''}`;
      button.innerHTML = icon; button.title = `${title} ${track.label}`; button.setAttribute('aria-label', button.title); button.setAttribute('aria-pressed', track[property]);
      button.addEventListener('click', () => { pushHistory(); patternEdited = true; track[property] = !track[property]; renderGrid(); showStatus(`${track.label} ${track[property] ? (property === 'muted' ? 'muted' : 'soloed') : (property === 'muted' ? 'unmuted' : 'solo off')}.`); });
      trackActions.append(button);
    });
    head.append(name, trackActions);
    const sound = document.createElement('select');
    sound.className = 'track-sound';
    sound.setAttribute('aria-label', `${track.label} sound, select to preview`);
    track.sounds.forEach(label => {
      const option = document.createElement('option'); option.value = label; option.textContent = PRO_VOICES.has(label) ? `${label} ✦ Pro` : label; option.selected = track.sound === label; sound.append(option);
    });
    sound.addEventListener('change', async () => {
      try {
        audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
        await audioContext.resume();
      } catch { sound.value = track.sound; showStatus('Audio could not start. Please try again.'); return; }
      if (PRO_VOICES.has(sound.value)) await refreshProAccess();
      if (PRO_VOICES.has(sound.value) && !entitled('pro-kits')) {
        sound.value = track.sound;
        showStatus('This voice belongs to a Pro kit. Free kits stay fully open — see /pricing/.');
        openProOffer();
        return;
      }
      pushHistory(); patternEdited = true; track.sound = sound.value; kitPreset.value = 'custom';
      clearTemplateSelection();
      playSound(audioContext, track, audioContext.currentTime, track.volume / 100);
      trackTaskStart('sound_preview');
      trackEvent('Preview Sound');
      showStatus(`${track.sound} preview.`);
    });
    const mix = document.createElement('label'); mix.className = 'track-mix'; mix.title = `${track.label} level ${track.volume}%`;
    const level = document.createElement('input'); level.type = 'range'; level.min = 0; level.max = 100; level.value = track.volume;
    level.setAttribute('aria-label', `${track.label} volume`);
    level.addEventListener('pointerdown', pushHistory);
    level.addEventListener('input', () => { patternEdited = true; track.volume = Number(level.value); mix.title = `${track.label} level ${track.volume}%`; });
    level.addEventListener('keydown', event => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) pushHistory(); });
    level.addEventListener('change', () => showStatus(`${track.label} level ${track.volume}%.`));
    mix.append(level);
    const steps = document.createElement('div');
    steps.className = 'steps';
    for (let i = 0; i < stepCount; i++) {
      const step = document.createElement('button');
      step.className = `step${track.pattern.includes(i) ? ' on' : ''}${track.accents.includes(i) ? ' accented' : ''}`;
      step.dataset.step = i;
      step.setAttribute('aria-label', `${track.label}, step ${i + 1}${track.accents.includes(i) ? ', accented' : ''}`);
      step.setAttribute('aria-pressed', track.pattern.includes(i));
      if (isPlaying && i === currentStep) {
        step.classList.add('playhead');
        step.setAttribute('aria-current', 'step');
      }
      steps.append(step);
    }
    row.append(head, sound, mix, steps);
    sequencer.append(row);
  });
  updateStepViewport();
}

// Pagination changes the view only. The pattern, playback and exports stay 32 steps.
function getStepViewport(width, height, firstStep = 0) {
  const mobile = width <= 1000;
  const landscape = mobile && width > height && height <= 500;
  const pageSize = mobile ? (width > 600 || landscape ? 8 : 4) : 32;
  const first = Math.max(0, Math.min(32 - pageSize, Math.floor(firstStep / pageSize) * pageSize));
  return { pageSize, first, end: first + pageSize, landscape, banked: mobile && (landscape || height <= 740) };
}

function updateStepViewport() {
  const view = getStepViewport(window.innerWidth, window.innerHeight, visibleStepStart);
  visibleStepStart = view.first;
  document.body.classList.toggle('mobile-steps', view.pageSize < 32);
  document.body.classList.toggle('wide-steps', view.pageSize === 8);
  document.body.classList.toggle('phone-landscape', view.landscape);
  document.body.classList.toggle('track-paged', view.banked);
  document.querySelector('#step-pages').hidden = view.pageSize === 32;
  document.querySelector('#step-range').textContent = `${view.first + 1}–${view.end} / 32`;
  document.querySelector('#steps-prev').disabled = view.first === 0;
  document.querySelector('#steps-next').disabled = view.end === 32;
  sequencer.querySelectorAll('.track-row').forEach((row, index) => {
    row.hidden = view.banked && Math.floor(index / 4) !== mobileBank;
    row.querySelectorAll('.step').forEach(step => {
      const number = Number(step.dataset.step);
      step.hidden = number < view.first || number >= view.end;
    });
  });
  document.querySelectorAll('.step-count>span').forEach((beat, index) => {
    beat.hidden = index * 4 < view.first || index * 4 >= view.end;
  });
  document.querySelectorAll('[data-track-bank]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.trackBank) === mobileBank)));
  if (view.pageSize < 32) document.querySelector('.pattern-scroll').scrollLeft = 0;
}

function changeStepPage(direction) {
  const view = getStepViewport(window.innerWidth, window.innerHeight, visibleStepStart);
  visibleStepStart += direction * view.pageSize;
  updateStepViewport();
}

function noiseBuffer(context, duration) {
  const buffer = context.createBuffer(1, context.sampleRate * duration, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function getAudioOutput(context) {
  if (audioOutputs.has(context)) return audioOutputs.get(context);
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -12;
  compressor.knee.value = 18;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.22;
  const output = context.createGain();
  output.gain.value = 0.86;
  compressor.connect(output).connect(context.destination);
  audioOutputs.set(context, compressor);
  return compressor;
}

function playTone(context, now, { frequency, endFrequency, duration, gainValue, type = 'sine' }) {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  osc.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain).connect(getAudioOutput(context)); osc.start(now); osc.stop(now + duration + 0.01);
}

function playKick(context, now, track, velocity = 1) {
  const deep = track.sound === 'Deep Kick';
  const tight = track.sound === 'Tight Kick';
  if (track.sound === 'Deluxe Kick') {
    playTone(context, now, { frequency: 160, endFrequency: 30, duration: 0.14, gainValue: 0.78 * velocity });
    playTone(context, now, { frequency: 2400, endFrequency: 1200, duration: 0.01, gainValue: 0.1 * velocity, type: 'triangle' });
    return;
  }
  if (track.sound === 'Tape Kick') {
    playTone(context, now, { frequency: 92, endFrequency: 26, duration: 0.18, gainValue: 0.62 * velocity });
    playNoise(context, now, { duration: 0.03, frequency: 800, gainValue: 0.05 * velocity, type: 'lowpass' });
    return;
  }
  if (track.sound === 'Drill Kick') {
    playTone(context, now, { frequency: 145, endFrequency: 30, duration: 0.12, gainValue: 0.76 * velocity });
    playTone(context, now, { frequency: 2600, endFrequency: 1100, duration: 0.01, gainValue: 0.12 * velocity, type: 'triangle' });
    return;
  }
  if (track.sound === 'Club Kick') {
    playTone(context, now, { frequency: 165, endFrequency: 50, duration: 0.14, gainValue: 0.8 * velocity });
    playTone(context, now, { frequency: 2800, endFrequency: 1300, duration: 0.012, gainValue: 0.14 * velocity, type: 'triangle' });
    return;
  }
  if (track.sound === 'Boom Kick') {
    playTone(context, now, { frequency: 108, endFrequency: 42, duration: 0.19, gainValue: 0.68 * velocity });
    playNoise(context, now, { duration: 0.035, frequency: 500, gainValue: 0.06 * velocity, type: 'lowpass' });
    return;
  }
  playTone(context, now, { frequency: deep ? 105 : tight ? 175 : 145, endFrequency: deep ? 32 : tight ? 48 : 40, duration: tight ? 0.09 : 0.15, gainValue: 0.72 * velocity });
  playTone(context, now, { frequency: tight ? 2100 : 1450, endFrequency: tight ? 900 : 700, duration: 0.012, gainValue: (tight ? 0.12 : 0.075) * velocity, type: 'triangle' });
}

function playSnare(context, now, track, velocity = 1) {
  const body = { 'Soft Snare': 145, 'Power Snare': 230, 'Tape Snare': 120, 'Drill Snare': 260, 'Club Snare': 210, 'Boom Snare': 155 }[track.sound] ?? 175;
  playTone(context, now, { frequency: body, endFrequency: body * 0.72, duration: 0.095, gainValue: 0.12 * velocity, type: 'triangle' });
  playNoise(context, now, { duration: 0.12, frequency: { 'Bright Snare': 2200, 'Power Snare': 2500, 'Tape Snare': 1100, 'Drill Snare': 3200, 'Club Snare': 2000, 'Boom Snare': 1400 }[track.sound] ?? 1300, gainValue: { 'Soft Snare': 0.18, 'Power Snare': 0.3, 'Tape Snare': 0.16, 'Drill Snare': 0.32, 'Club Snare': 0.28, 'Boom Snare': 0.34 }[track.sound] ?? 0.26, });
}

function playBass(context, now, track, velocity = 1) {
  const bassSettings = {
    'Sub 808': { fundamental: 62, endFrequency: 42, duration: 0.24, gainValue: 0.34, type: 'triangle', harmonicGain: 0.14, harmonicType: 'triangle', harmonicDuration: 0.2 },
    'Sine Bass': { fundamental: 92, endFrequency: 48, duration: 0.24, gainValue: 0.34, type: 'sine', harmonicGain: 0.14, harmonicType: 'triangle', harmonicDuration: 0.2 },
    'Grit Bass': { fundamental: 82, endFrequency: 48, duration: 0.24, gainValue: 0.34, type: 'triangle', harmonicGain: 0.14, harmonicType: 'sawtooth', harmonicDuration: 0.2 },
    'Deluxe Sub': { fundamental: 58, endFrequency: 36, duration: 0.3, gainValue: 0.4, type: 'triangle', harmonicGain: 0.18, harmonicType: 'sawtooth', harmonicDuration: 0.26 },
    'Tape Bass': { fundamental: 96, endFrequency: 40, duration: 0.26, gainValue: 0.34, type: 'sine', harmonicGain: 0.08, harmonicType: 'triangle', harmonicDuration: 0.2 },
    'Drill Sub': { fundamental: 48, endFrequency: 28, duration: 0.42, gainValue: 0.45, type: 'triangle', harmonicGain: 0.18, harmonicType: 'sawtooth', harmonicDuration: 0.34 },
    'Club Bass': { fundamental: 82, endFrequency: 52, duration: 0.2, gainValue: 0.34, type: 'triangle', harmonicGain: 0.12, harmonicType: 'triangle', harmonicDuration: 0.18 },
    'Boom Bass': { fundamental: 88, endFrequency: 44, duration: 0.27, gainValue: 0.37, type: 'triangle', harmonicGain: 0.16, harmonicType: 'triangle', harmonicDuration: 0.22 }
  };
  // Unknown names keep the original default: a plain triangle bass at 82 Hz.
  const bass = bassSettings[track.sound] ?? { fundamental: 82, endFrequency: 48, duration: 0.24, gainValue: 0.34, type: 'triangle', harmonicGain: 0.14, harmonicType: 'triangle', harmonicDuration: 0.2 };
  playTone(context, now, { frequency: bass.fundamental, endFrequency: bass.endFrequency, duration: bass.duration, gainValue: bass.gainValue, type: bass.type });
  // A quiet second harmonic keeps the bass line audible on small speakers while the sub stays intact.
  playTone(context, now, { frequency: bass.fundamental * 2, endFrequency: bass.endFrequency * 2, duration: bass.harmonicDuration, gainValue: bass.harmonicGain, type: bass.harmonicType });
}

function playNoise(context, now, { duration, frequency, gainValue, type = 'highpass', bursts = 1 }) {
  for (let burst = 0; burst < bursts; burst++) {
    const start = now + burst * 0.018;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noiseBuffer(context, duration); filter.type = type; filter.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, start); gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    source.connect(filter).connect(gain).connect(getAudioOutput(context)); source.start(start);
  }
}

function playSound(context, track, now, velocity = 1) {
  // Preserve paid voices in saved/shared projects; Free playback uses its free voice.
  if (PRO_VOICES.has(track.sound) && !entitled('pro-kits')) track = { ...track, sound: track.sounds[0] };
  if (SAMPLE_VOICE_FILES[track.sound]) {
    const buffer = cachedSample(context, track.sound);
    if (!buffer) {
      loadSampleVoice(context, track.sound).catch(() => {});
      return playSound(context, { ...track, sound: track.sounds[0] }, now, velocity);
    }
    const voice = context.createGain();
    voice.gain.value = velocity;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(voice).connect(getAudioOutput(context));
    source.start(now);
    return;
  }
  if (track.id === 'kick') return playKick(context, now, track, velocity);
  if (track.id === 'snare') return playSnare(context, now, track, velocity);
  if (track.id === 'clap') {
    const frequency = { 'Finger Snap': 2600, 'Arena Clap': 1200, 'Drill Clap': 2400, 'Club Clap': 1250, 'Boom Clap': 1150 }[track.sound] ?? 1400;
    const gainValue = { 'Tape Clap': 0.11, 'Drill Clap': 0.08, 'Club Clap': 0.17, 'Boom Clap': 0.12 }[track.sound] ?? 0.14;
    const bursts = { 'Wide Clap': 5, 'Arena Clap': 6, 'Drill Clap': 2, 'Club Clap': 8, 'Boom Clap': 3 }[track.sound] ?? 3;
    return playNoise(context, now, { duration: 0.1, frequency, gainValue: gainValue * velocity, bursts });
  }
  if (track.id === 'closed-hat') {
    const frequency = { 'Shaker': 4200, 'Tambourine': 6000, 'Deluxe Hat': 8200, 'Tape Hat': 4500, 'Drill Hat': 9500, 'Club Hat': 8500, 'Boom Hat': 6000 }[track.sound] ?? 7500;
    const duration = { 'Tape Hat': 0.07, 'Drill Hat': 0.04, 'Club Hat': 0.045, 'Boom Hat': 0.07 }[track.sound] ?? 0.055;
    const gainValue = { 'Deluxe Hat': 0.09, 'Tape Hat': 0.06, 'Drill Hat': 0.06, 'Club Hat': 0.095, 'Boom Hat': 0.07 }[track.sound] ?? 0.08;
    return playNoise(context, now, { duration, frequency, gainValue: gainValue * velocity, bursts: track.sound === 'Shaker' ? 2 : 1 });
  }
  if (track.id === 'open-hat') {
    const frequency = { 'Ride': 5200, 'Tape Open Hat': 5000, 'Deluxe Open Hat': 6800, 'Drill Open Hat': 8000, 'Club Open Hat': 6400, 'Boom Open Hat': 4800 }[track.sound] ?? 6500;
    const duration = { 'Crash': 0.32, 'Tape Open Hat': 0.22, 'Deluxe Open Hat': 0.18, 'Drill Open Hat': 0.12, 'Club Open Hat': 0.26, 'Boom Open Hat': 0.2 }[track.sound] ?? 0.16;
    const gainValue = { 'Deluxe Open Hat': 0.11, 'Crash': 0.1, 'Drill Open Hat': 0.07, 'Club Open Hat': 0.1, 'Boom Open Hat': 0.075 }[track.sound] ?? 0.08;
    return playNoise(context, now, { duration, frequency, gainValue: gainValue * velocity });
  }
  if (track.id === 'perc') {
    const settings = { 'Low Tom': { frequency: 180, duration: 0.16, type: 'lowpass', tone: { frequency: 190, endFrequency: 95, duration: 0.22, gainValue: 0.3, type: 'sine' } }, 'Rim Click': { frequency: 2400, duration: 0.045 }, 'Deluxe Perc': { frequency: 900, duration: 0.09, type: 'bandpass' }, 'Tape Perc': { frequency: 700, duration: 0.12, type: 'lowpass' }, 'Drill Perc': { frequency: 1800, duration: 0.04, type: 'bandpass' }, 'Club Perc': { frequency: 3400, duration: 0.07, type: 'highpass' }, 'Boom Perc': { frequency: 450, duration: 0.12, type: 'lowpass', tone: { frequency: 180, endFrequency: 90, duration: 0.2, gainValue: 0.3, type: 'sine' } } };
    const hit = settings[track.sound] ?? { frequency: 1250, duration: 0.07, type: 'bandpass' };
    // Low-passed perc noise alone disappears on laptop speakers; entries with
    // a pitched tone body stay audible everywhere.
    if (hit.tone) playTone(context, now, { ...hit.tone, gainValue: hit.tone.gainValue * velocity });
    return playNoise(context, now, { frequency: hit.frequency, duration: hit.duration, type: hit.type, gainValue: 0.16 * velocity });
  }
  if (track.id === 'ride') {
    const settings = { 'Deluxe Ride': { duration: 0.22, frequency: 7800, gainValue: 0.08 }, 'Tape Ride': { duration: 0.3, frequency: 4200, gainValue: 0.06 }, 'Drill Ride': { duration: 0.15, frequency: 9000, gainValue: 0.055 }, 'Club Ride': { duration: 0.28, frequency: 8000, gainValue: 0.075 }, 'Boom Ride': { duration: 0.3, frequency: 4600, gainValue: 0.06 } };
    if (settings[track.sound]) return playNoise(context, now, { ...settings[track.sound], gainValue: settings[track.sound].gainValue * velocity });
    return playNoise(context, now, { duration: track.sound === 'Crash' ? 0.32 : 0.2, frequency: track.sound === 'Soft Ride' ? 4800 : 7200, gainValue: 0.075 * velocity });
  }
  if (track.id === 'bass') return playBass(context, now, track, velocity);
}

function tick() {
  const playedStep = currentStep;
  tracks.forEach(track => {
    const row = sequencer.querySelector(`[data-track="${track.id}"]`);
    const step = row?.querySelectorAll('.step')[currentStep];
    if (!step) return;
    row.querySelector('.step.playhead')?.classList.remove('playhead');
    row.querySelector('.step[aria-current="step"]')?.removeAttribute('aria-current');
    step.classList.add('playhead'); step.setAttribute('aria-current', 'step');
    step.classList.add('playing'); setTimeout(() => step.classList.remove('playing'), 90);
    if (track.pattern.includes(currentStep) && trackAudible(track)) playSound(audioContext, track, audioContext.currentTime, (track.accents.includes(currentStep) ? 1 : 0.72) * track.volume / 100);
  });
  currentStep = (currentStep + 1) % stepCount;
  return playedStep;
}

function stepDuration(step = currentStep) {
  const base = 60000 / Number(tempoInput.value) / 4;
  return base * (step % 2 ? 1 - swing / 100 : 1 + swing / 100);
}

function scheduleStep() {
  if (!isPlaying) return;
  const playedStep = tick();
  timer = setTimeout(scheduleStep, stepDuration(playedStep));
}

async function togglePlayback() {
  const playButton = document.querySelector('#play');
  if (isPlaying) {
    clearTimeout(timer); timer = undefined; isPlaying = false;
    sequencer.querySelectorAll('.playhead').forEach(step => step.classList.remove('playhead'));
    sequencer.querySelectorAll('[aria-current="step"]').forEach(step => step.removeAttribute('aria-current'));
    playButton.setAttribute('aria-pressed', 'false'); playButton.setAttribute('aria-label', 'Play beat');
    document.querySelector('#play-icon').innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5v13l11-6.5z"/></svg>'; document.querySelector('#play-label').textContent = 'Play';
    showStatus('Playback paused.');
    return true;
  }
  if (startingPlayback) return false;
  startingPlayback = true;
  playButton.disabled = true;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    await audioContext.resume();
    await refreshProAccess();
  } catch {
    showStatus('Audio could not start. Check browser audio settings and try again.');
    return false;
  } finally {
    startingPlayback = false;
    playButton.disabled = false;
  }
  isPlaying = true;
  trackTaskStart('playback');
  playButton.setAttribute('aria-pressed', 'true'); playButton.setAttribute('aria-label', 'Pause beat');
  document.querySelector('#play-label').textContent = 'Pause';
  maybeTrackFirstGroove();
    document.querySelector('#play-icon').innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
  showStatus(`Playing ${titleInput.value || 'beat'} at ${tempoInput.value} BPM.`);
  scheduleStep();
  return true;
}

function setTempo(value) {
  const tempo = Math.min(160, Math.max(60, Math.round(Number(value) || 92)));
  tempoInput.value = tempo; tempoNumber.value = tempo;
  clearTemplateSelection();
  if (isPlaying) { clearTimeout(timer); timer = setTimeout(scheduleStep, stepDuration((currentStep + stepCount - 1) % stepCount)); }
}

function setSwing(value) {
  swing = Math.min(50, Math.max(0, Math.round(Number(value) || 0)));
  swingInput.value = swing;
  swingValue.textContent = `${swing}%`;
  clearTemplateSelection();
  if (isPlaying) { clearTimeout(timer); timer = setTimeout(scheduleStep, stepDuration((currentStep + stepCount - 1) % stepCount)); }
}

function setEnergy(value) {
  energy = value;
  document.querySelector('.energy.active')?.classList.remove('active');
  document.querySelector(`.energy[data-energy="${value}"]`)?.classList.add('active');
  clearTemplateSelection();
}

function clearTemplateSelection() {
  const quickTemplate = document.querySelector('#quick-template');
  if (quickTemplate) quickTemplate.value = '';
  document.querySelectorAll('.preset-load.selected').forEach(button => {
    button.classList.remove('selected');
    button.setAttribute('aria-pressed', 'false');
  });
}

function generatePattern({ record = true, announce = true } = {}) {
  if (record) pushHistory();
  if (announce) clearTemplateSelection();
  const genre = genreInput.value;
  const base = {
    hiphop: { kick: [0, 7, 10], snare: [4, 12], clap: [12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], 'open-hat': [6, 14], perc: [7, 15], ride: [], bass: [0, 10] },
    trap: { kick: [0, 6, 10, 14], snare: [4, 12], clap: [12], 'closed-hat': [0, 2, 3, 4, 6, 8, 10, 11, 12, 14], 'open-hat': [6, 14], perc: [7, 15], ride: [], bass: [0, 10, 14] },
    drill: { kick: [0, 7, 10], snare: [8], clap: [8], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], 'open-hat': [6, 14], perc: [11, 15], ride: [], bass: [0, 7, 10] },
    lofi: { kick: [0, 10], snare: [4, 12], clap: [], 'closed-hat': [0, 3, 4, 7, 8, 11, 12, 15], 'open-hat': [14], perc: [7], ride: [14], bass: [0, 10] },
    house: { kick: [0, 4, 8, 12], snare: [4, 12], clap: [4, 12], 'closed-hat': [2, 6, 10, 14], 'open-hat': [6, 14], perc: [], ride: [2, 6, 10, 14], bass: [0, 8] },
    reggaeton: { kick: [0, 4, 8, 12], snare: [3, 6, 11, 14], clap: [14], 'closed-hat': [2, 6, 10, 14], 'open-hat': [6], perc: [5, 13], ride: [], bass: [0, 3, 8, 11] },
    afro: { kick: [0, 5, 8, 11], snare: [4, 12], clap: [12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], 'open-hat': [6, 14], perc: [3, 7, 11, 15], ride: [], bass: [0, 8, 11] }
  }[genre];
  tracks.forEach(track => {
    const firstBar = [...base[track.id]], secondBar = firstBar.map(step => step + stepsPerBar);
    if (track.id === 'kick' && !['house', 'reggaeton'].includes(genre)) secondBar.push(22);
    if (track.id === 'closed-hat' && energy === 'high') secondBar.push(19, 27);
    if (track.id === 'perc' && energy === 'high') secondBar.push(19, 27);
    track.pattern = [...firstBar, ...secondBar];
    const accentSteps = {
      kick: [0], snare: [4, 12], clap: [12], 'closed-hat': [0, 8],
      'open-hat': [6, 14], perc: [7, 15], ride: [2, 10], bass: [0]
    }[track.id];
    track.accents = track.pattern.filter(step => accentSteps.includes(step % stepsPerBar));
    if (energy === 'steady' && track.id.includes('hat')) track.pattern.push(1, 9, 17, 25);
    if (energy === 'high' && track.id.includes('hat')) track.pattern.push(1, 3, 9, 11, 17, 21, 25, 29);
    track.pattern = [...new Set(track.pattern)].sort((a, b) => a - b);
  });
  if (!titleInput.value || titleInput.value === 'Untitled groove') {
    titleInput.value = `${genreInput.selectedOptions[0].text} groove`;
  }
  renderGrid();
  if (announce) showStatus(`${genreInput.selectedOptions[0].text} ${energy} pattern ready. Press Play to hear it.`);
}

function applyBeatTemplate(template) {
  genreInput.value = template.genre;
  setEnergy(template.energy);
  setTempo(template.bpm);
  tempoPreset.value = '';
  setSwing(template.swing);
  titleInput.value = template.title;
  tracks.forEach((track, index) => {
    track.sound = soundKits[template.kit][index];
    track.muted = false;
    track.solo = false;
  });
  kitPreset.value = template.kit;
  generatePattern({ record: false, announce: false });
  for (const [trackId, edits] of Object.entries(template.changes)) {
    const track = tracks.find(item => item.id === trackId);
    track.pattern = [...new Set(track.pattern.filter(step => !edits.remove?.includes(step)).concat(edits.add ?? []))].sort((a, b) => a - b);
  }
  currentStep = 0;
  const quickTemplate = document.querySelector('#quick-template');
  if (quickTemplate) quickTemplate.value = template.id;
  document.querySelectorAll('.preset-load').forEach(button => {
    const active = button.dataset.template === template.id;
    button.classList.toggle('selected', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

async function loadBeatTemplate(id) {
  const template = beatTemplates.find(item => item.id === id);
  if (!template) return;
  patternEdited = false;
  if (isPlaying) await togglePlayback();
  pushHistory();
  applyBeatTemplate(template);
  renderGrid();
  trackEvent('Load Template');
  trackTaskStart('preset');
  try {
    const started = await togglePlayback();
    showStatus(started ? `${template.title} loaded and playing. Edit any step or press Pause.` : `${template.title} loaded. Press Play to listen.`);
  } catch {
    showStatus(`${template.title} loaded. Press Play to preview the beat.`);
  }
}

function trackAudible(track) {
  const soloed = tracks.some(item => item.solo);
  return track.volume > 0 && !track.muted && (!soloed || track.solo);
}

function clearBeat() {
  pushHistory(); patternEdited = true; tracks.forEach(track => { track.pattern = []; track.accents = []; });
  renderGrid(); showStatus('Beat cleared. Undo to restore it.');
}

function setStep(track, stepNumber, enabled) {
  if (lastPainted === `${track.id}:${stepNumber}`) return;
  lastPainted = `${track.id}:${stepNumber}`;
  const exists = track.pattern.includes(stepNumber);
  if (exists === enabled) return false;
  clearTemplateSelection();
  track.pattern = enabled ? [...track.pattern, stepNumber].sort((a, b) => a - b) : track.pattern.filter(step => step !== stepNumber);
  if (!enabled) track.accents = track.accents.filter(step => step !== stepNumber);
  patternEdited = true;
  trackTaskStart('grid');
  const button = sequencer.querySelector(`[data-track="${track.id}"] [data-step="${stepNumber}"]`);
  button.classList.toggle('on', enabled); button.setAttribute('aria-pressed', enabled);
  button.setAttribute('aria-label', `${track.label}, step ${stepNumber + 1}${track.accents.includes(stepNumber) ? ', accented' : ''}`);
  if (enabled) previewStep(track, stepNumber);
  maybeTrackFirstGroove();
  return true;
}

async function previewStep(track, stepNumber) {
  if (!trackAudible(track)) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    await audioContext.resume();
    const velocity = (track.accents.includes(stepNumber) ? 1 : 0.72) * track.volume / 100;
    playSound(audioContext, track, audioContext.currentTime, velocity);
    trackTaskStart('grid');
    showStatus(`${track.label} preview.`);
  } catch {
    showStatus('Audio preview is unavailable in this browser.');
  }
}

// Keyboard drums: number keys 1-8 trigger the eight synthesized voices live.
const drumKeys = { 1: 'kick', 2: 'snare', 3: 'clap', 4: 'closed-hat', 5: 'open-hat', 6: 'perc', 7: 'ride', 8: 'bass' };

async function playTrackNow(trackId) {
  const track = tracks.find(item => item.id === trackId);
  if (!track || !trackAudible(track)) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    await audioContext.resume();
    playSound(audioContext, track, audioContext.currentTime, Math.max(track.volume / 100, 0.4));
    trackTaskStart('keyboard');
  } catch {
    showStatus('Audio is unavailable in this browser.');
  }
  const row = sequencer.querySelector(`[data-track="${trackId}"]`);
  if (row) {
    row.classList.add('track-flash');
    setTimeout(() => row.classList.remove('track-flash'), 140);
  }
}

function handleStepPointer(event) {
  const button = event.target.closest('.step');
  if (!button) return;
  const track = tracks.find(item => item.id === button.closest('.track-row').dataset.track);
  const stepNumber = Number(button.dataset.step);
  if (event.type === 'pointerdown') {
    event.preventDefault(); pushHistory(); lastPainted = '';
    if (event.shiftKey && track.pattern.includes(stepNumber)) {
      patternEdited = true;
      track.accents = track.accents.includes(stepNumber) ? track.accents.filter(step => step !== stepNumber) : [...track.accents, stepNumber];
      button.classList.toggle('accented', track.accents.includes(stepNumber));
      button.setAttribute('aria-label', `${track.label}, step ${stepNumber + 1}${track.accents.includes(stepNumber) ? ', accented' : ''}`);
      previewStep(track, stepNumber);
      return;
    }
    paintValue = !track.pattern.includes(stepNumber); painting = true; setStep(track, stepNumber, paintValue);
  } else if (painting) setStep(track, stepNumber, paintValue);
}

function handleStepKeyboard(event) {
  if (event.detail !== 0) return;
  const button = event.target.closest('.step');
  if (!button) return;
  const track = tracks.find(item => item.id === button.closest('.track-row').dataset.track);
  const stepNumber = Number(button.dataset.step);
  pushHistory();
  if (event.shiftKey && track.pattern.includes(stepNumber)) {
    patternEdited = true;
    track.accents = track.accents.includes(stepNumber) ? track.accents.filter(step => step !== stepNumber) : [...track.accents, stepNumber];
    button.classList.toggle('accented', track.accents.includes(stepNumber));
    button.setAttribute('aria-label', `${track.label}, step ${stepNumber + 1}${track.accents.includes(stepNumber) ? ', accented' : ''}`);
    previewStep(track, stepNumber);
    return;
  }
  setStep(track, stepNumber, !track.pattern.includes(stepNumber));
}

function serializeShare() {
  const bytes = new TextEncoder().encode(JSON.stringify(captureState()));
  let binary = ''; bytes.forEach(byte => binary += String.fromCharCode(byte));
  return btoa(binary);
}

async function saveBeat() {
  await refreshProAccess();
  const beat = captureState();
  beat.id = `${Date.now()}`;
  const library = readSavedBeats();
  const maxSaves = entitled('unlimited-local-saves') ? Number.MAX_SAFE_INTEGER : 30;
  if (library.length >= maxSaves) {
    showStatus('30 beats saved — that is the free cap. Pro lifts it; see /pricing/.');
    openProOffer('save_cap');
    return;
  }
  library.unshift(beat);
  try {
    localStorage.setItem('aibeatmaker-beats', JSON.stringify(library.slice(0, maxSaves)));
    refreshSavedBeats(); savedBeats.value = beat.id;
    outputCaptured = true;
    trackTaskStart('save_project'); trackEvent('save_project', { method: 'localstorage' }); trackEvent('Save Beat');
    showStatus('Saved in this browser.');
  } catch { showStatus('Could not save this beat in browser storage.'); }
}

function readSavedBeats() {
  try {
    const saved = JSON.parse(localStorage.getItem('aibeatmaker-beats') || '[]');
    return Array.isArray(saved) ? saved.filter(beat => beat && typeof beat.id === 'string' && Array.isArray(beat.tracks)) : [];
  } catch { return []; }
}

function refreshSavedBeats() {
  const selected = savedBeats.value;
  const library = readSavedBeats();
  savedBeats.replaceChildren(new Option('Saved beats', ''));
  library.forEach(beat => {
    const title = typeof beat.title === 'string' && beat.title ? beat.title : 'Untitled groove';
    const tempo = Number.isFinite(Number(beat.tempo)) ? Number(beat.tempo) : 92;
    savedBeats.add(new Option(`${title} · ${tempo} BPM`, beat.id));
  });
  if (library.some(beat => beat.id === selected)) savedBeats.value = selected;
}

function downloadMidi() {
  const vlq = value => { let buffer = value & 0x7f; const bytes = []; while ((value >>= 7)) { buffer <<= 8; buffer |= ((value & 0x7f) | 0x80); } while (true) { bytes.push(buffer & 0xff); if (buffer & 0x80) buffer >>= 8; else break; } return bytes; };
  const writeText = value => [...new TextEncoder().encode(value)];
  const tempo = Math.round(60000000 / Number(tempoInput.value));
  const stepTick = step => Math.floor(step / 2) * 240 + (step % 2 ? Math.round(120 * (1 + swing / 100)) : 0);
  const chunk = (id, data) => [...writeText(id), (data.length >>> 24) & 255, (data.length >>> 16) & 255, (data.length >>> 8) & 255, data.length & 255, ...data];
  const trackChunk = events => {
    events.sort((a, b) => a.tick - b.tick || a.order - b.order);
    let previous = 0; const data = [];
    for (const event of events) { data.push(...vlq(event.tick - previous), ...event.bytes); previous = event.tick; }
    data.push(...vlq(Math.max(0, 3840 - previous)), 0xff, 0x2f, 0);
    return chunk('MTrk', data);
  };
  const conductor = [
    { tick: 0, order: 0, bytes: [0xff, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255] },
    { tick: 0, order: 1, bytes: [0xff, 0x58, 4, 4, 2, 24, 8] }
  ];
  const chunks = [trackChunk(conductor)];
  tracks.forEach(track => {
    const name = writeText(track.label);
    const events = [{ tick: 0, order: -1, bytes: [0xff, 0x03, ...vlq(name.length), ...name] }];
    const channel = track.id === 'bass' ? 0 : 9;
    track.pattern.forEach(step => {
      const start = stepTick(step);
      const next = step === stepCount - 1 ? 3840 : stepTick(step + 1);
      if (!trackAudible(track)) return;
      const velocity = Math.round((track.accents.includes(step) ? 122 : 82) * track.volume / 100);
      events.push({ tick: start, order: 1, bytes: [0x90 + channel, track.note, velocity] });
      events.push({ tick: Math.min(start + 80, next - 1), order: 0, bytes: [0x80 + channel, track.note, 0] });
    });
    chunks.push(trackChunk(events));
  });
  const file = new Uint8Array([...chunk('MThd', [0, 1, 0, chunks.length, 1, 0xe0]), ...chunks.flat()]);
  const url = URL.createObjectURL(new Blob([file], { type: 'audio/midi' }));
  downloadUrl(url, '.mid');
  outputCaptured = true;
  trackTaskStart('export');
  trackEvent('task_complete', { bars: '2', bpm: String(tempoInput.value), tracks_used: String(tracks.filter(track => track.pattern.length && trackAudible(track)).length), format: 'midi' });
  trackEvent('Export MIDI');
  showStatus('MIDI downloaded.');
}

function safeFilename(extension) {
  const name = titleInput.value.trim().normalize('NFKD').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'beat';
  return `${name}${extension}`;
}

function downloadUrl(url, extension) {
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = safeFilename(extension); anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function encodeWav(samples, sampleRate, bitsPerSample = 16) {
  const is24 = bitsPerSample === 24;
  const bytesPerSample = is24 ? 3 : 2;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const write = (offset, value) => [...value].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  write(0, 'RIFF'); view.setUint32(4, 36 + dataSize, true); write(8, 'WAVE');
  write(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true); view.setUint16(34, bitsPerSample, true); write(36, 'data'); view.setUint32(40, dataSize, true);
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  const gain = peak > 0.94 ? 0.94 / peak : 1;
  for (let index = 0; index < samples.length; index++) {
    const sample = Math.max(-1, Math.min(1, samples[index] * gain));
    if (is24) {
      const val = Math.round(sample * 0x7fffff) & 0xffffff;
      view.setUint8(44 + index * 3, val & 255); view.setUint8(44 + index * 3 + 1, (val >> 8) & 255); view.setUint8(44 + index * 3 + 2, (val >> 16) & 255);
    } else {
      view.setInt16(44 + index * bytesPerSample, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

async function downloadWav({ requirePro = false } = {}) {
  const button = document.querySelector('#download-wav');
  if (button.disabled) return;
  button.disabled = true;
  showStatus('Rendering WAV…');
  try {
    await refreshProAccess();
    if (requirePro && !entitled('export-wav-24bit')) {
      openProOffer('wav24');
      showStatus('24-bit WAV is a Pro export. The free 16-bit WAV and MIDI stay open — see /pricing/.');
      return;
    }
    const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineContext) throw new Error('WAV export is not supported in this browser.');
    const sampleRate = 44100;
    const duration = (stepCount * 60000 / Number(tempoInput.value) / 4) / 1000 + 1;
    const context = new OfflineContext(1, Math.ceil(sampleRate * duration), sampleRate);
    const sampleVoices = tracks.filter(track => SAMPLE_VOICE_FILES[track.sound]).map(track => track.sound);
    if (sampleVoices.length) await Promise.all(sampleVoices.map(voice => loadSampleVoice(context, voice)));
    let start = 0;
    const baseStep = 60000 / Number(tempoInput.value) / 4 / 1000;
    for (let step = 0; step < stepCount; step++) {
      for (const track of tracks) {
        if (track.pattern.includes(step) && trackAudible(track)) playSound(context, track, start, (track.accents.includes(step) ? 1 : 0.72) * track.volume / 100);
      }
      start += baseStep * (step % 2 ? 1 - swing / 100 : 1 + swing / 100);
    }
    const rendered = await context.startRendering();
    const url = URL.createObjectURL(encodeWav(rendered.getChannelData(0), sampleRate, entitled('export-wav-24bit') ? 24 : 16));
    downloadUrl(url, '.wav');
    outputCaptured = true;
    trackTaskStart('export');
    trackEvent('task_complete', { bars: '2', bpm: String(tempoInput.value), tracks_used: String(tracks.filter(track => track.pattern.length && trackAudible(track)).length), format: 'wav' });
    trackEvent('export', { duration_seconds: String(Math.round(duration * 100) / 100), format: 'wav', from: patternEdited ? 'edited' : 'demo' });
    trackEvent('Export WAV');
    showStatus('WAV downloaded.');
  } catch (error) {
    showStatus(error.message || 'Could not render WAV.');
  } finally {
    button.disabled = false;
  }
}

function showStatus(message) {
  const status = document.querySelector('#status-message'); status.textContent = message;
  clearTimeout(showStatus.timer); showStatus.timer = setTimeout(() => status.textContent = '', 3500);
}

// Aggregate conversion events (self-hosted Plausible, no cookies). Guarded so the tool still works when the script is blocked.
function trackEvent(name, props) {
  if (typeof plausible !== 'function') return;
  if (props) plausible(name, { props });
  else plausible(name);
}

function trackTaskStart(source) {
  if (!firstPlaybackTracked && source === 'playback') {
    firstPlaybackTracked = true;
    trackEvent('First Playback');
  }
  if (!firstEditTracked && ['grid', 'preset'].includes(source)) {
    firstEditTracked = true;
    trackEvent('First Edit', { source });
  }
  if (taskStarted) return;
  taskStarted = true;
  trackEvent('task_start', { source });
}

function maybeTrackFirstGroove() {
  if (firstGrooveTracked || !isPlaying || Date.now() - sessionStartedAt > 60000) return;
  const stepsPlaced = tracks.reduce((total, track) => total + (trackAudible(track) ? track.pattern.length : 0), 0);
  if (stepsPlaced < 4) return;
  firstGrooveTracked = true;
  trackEvent('first_groove', { steps_placed: String(stepsPlaced) });
}

function selectTrack(delta) {
  selectedTrack = (selectedTrack + delta + tracks.length) % tracks.length;
  mobileBank = Math.floor(selectedTrack / 4);
  renderGrid();
  sequencer.querySelector(`[data-track="${tracks[selectedTrack].id}"] .step:not([hidden])`)?.focus();
}

function setEnergyFromButton(button) { setEnergy(button.dataset.energy); }

function applySoundKit(name) {
  const voices = soundKits[name];
  if (!voices) {
    if (name === 'custom') showStatus('Custom kit: set each track sound with its own selector.');
    return;
  }
  pushHistory();
  clearTemplateSelection();
  patternEdited = true;
  tracks.forEach((track, index) => { track.sound = voices[index]; });
  trackTaskStart('kit');
  renderGrid(); trackEvent('Select Sound Kit'); showStatus(`${kitPreset.selectedOptions[0].text} synth kit selected.`);
}

tempoInput.addEventListener('input', () => { trackTaskStart('tempo'); patternEdited = true; tempoPreset.value = ''; setTempo(tempoInput.value); });
tempoNumber.addEventListener('change', () => { trackTaskStart('tempo'); patternEdited = true; tempoPreset.value = ''; setTempo(tempoNumber.value); });
tempoPreset.addEventListener('change', () => { if (tempoPreset.value) { trackTaskStart('tempo'); patternEdited = true; setTempo(tempoPreset.value); showStatus(`${tempoPreset.selectedOptions[0].text} selected.`); } });
swingInput.addEventListener('input', () => { trackTaskStart('swing'); patternEdited = true; setSwing(swingInput.value); });
document.querySelectorAll('.energy').forEach(button => button.addEventListener('click', () => { trackTaskStart('energy'); patternEdited = true; setEnergyFromButton(button); }));
kitPreset.addEventListener('change', async () => {
  if (PRO_KITS.has(kitPreset.value)) await refreshProAccess();
  if (PRO_KITS.has(kitPreset.value) && !entitled('pro-kits')) {
    const freeMatch = Object.entries(soundKits).find(([name, voices]) => !PRO_KITS.has(name) && tracks.every((track, index) => track.sound === voices[index]));
    kitPreset.value = freeMatch?.[0] || 'custom';
    showStatus('This kit is locked — Pro unlocks 808 Deluxe and Tape. See /pricing/.');
    openProOffer();
    return;
  }
  applySoundKit(kitPreset.value);
  if (kitPreset.value === 'samplevol1') preloadSampleKit();
});
document.querySelector('#generate').addEventListener('click', () => { trackTaskStart('generator'); patternEdited = true; generatePattern(); trackEvent('Generate Beat'); });
document.querySelectorAll('.preset-load').forEach(button => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => { loadBeatTemplate(button.dataset.template); });
});
document.querySelector('#steps-prev').addEventListener('click', () => changeStepPage(-1));
document.querySelector('#steps-next').addEventListener('click', () => changeStepPage(1));
document.querySelectorAll('[data-track-bank]').forEach(button => button.addEventListener('click', () => {
  mobileBank = Number(button.dataset.trackBank);
  updateStepViewport();
}));
window.addEventListener('resize', updateStepViewport);

document.querySelector('#play').addEventListener('click', () => { trackTaskStart('play_button'); togglePlayback(); });
document.querySelector('#clear').addEventListener('click', clearBeat);
document.querySelector('#save-beat').addEventListener('click', saveBeat);
document.querySelector('#download-midi').addEventListener('click', downloadMidi);
document.querySelector('#download-wav').addEventListener('click', downloadWav);
document.querySelector('#download-pro-wav').addEventListener('click', () => downloadWav({ requirePro: true }));
document.querySelector('#quick-template').addEventListener('change', event => { if (event.target.value) loadBeatTemplate(event.target.value); });
document.querySelector('#toggle-mixer').addEventListener('click', event => {
  const expanded = document.querySelector('#beat-editor').classList.toggle('show-mixer');
  event.currentTarget.setAttribute('aria-pressed', String(expanded));
});
// #pro-checkout is optional: with the paid tier live, buying happens at
// /pricing/, so the studio may render no checkout button at all.
document.querySelector('#pro-checkout')?.addEventListener('click', () => trackEvent('Pro Checkout Click', { from: proOfferSource }));
// Keep the transport uncluttered after choosing a menu action.
document.querySelectorAll('.tool-menu-panel button, .tool-menu-panel a').forEach(button => button.addEventListener('click', () => { button.closest('details').open = false; }));
document.addEventListener('click', event => {
  document.querySelectorAll('.tool-menu[open]').forEach(menu => { if (!menu.contains(event.target)) menu.open = false; });
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') document.querySelectorAll('.tool-menu[open]').forEach(menu => { menu.open = false; menu.querySelector('summary').focus(); });
});

document.querySelector('#share-beat').addEventListener('click', async () => {
  trackTaskStart('share'); trackEvent('Copy Share Link');
  const url = new URL(location.href); url.searchParams.delete('style'); url.searchParams.set('beat', serializeShare());
  try { await navigator.clipboard.writeText(url.href); showStatus('Share link copied.'); }
  catch { window.history.replaceState(null, '', url); showStatus('Share link is ready in the address bar.'); }
});
document.querySelector('#help').addEventListener('click', () => helpDialog.showModal());
document.querySelector('#undo').addEventListener('click', undo);
document.querySelector('#redo').addEventListener('click', redo);
savedBeats.addEventListener('change', () => {
  const beat = readSavedBeats().find(item => item.id === savedBeats.value);
  if (beat) { pushHistory(); applyState(beat); patternEdited = true; trackTaskStart('saved_project'); trackEvent('Load Saved Beat'); showStatus('Beat loaded.'); }
});
sequencer.addEventListener('pointerdown', handleStepPointer);
sequencer.addEventListener('pointerenter', handleStepPointer, true);
sequencer.addEventListener('click', handleStepKeyboard);
document.addEventListener('pointerup', () => { painting = false; lastPainted = ''; });
document.addEventListener('keydown', event => {
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
  const interactive = event.target.closest('button, a, input, textarea, select, [contenteditable="true"]');
  if (!typing && !event.metaKey && !event.ctrlKey && !event.altKey && drumKeys[event.key]) { playTrackNow(drumKeys[event.key]); return; }
  if (event.code === 'Space' && !interactive) { event.preventDefault(); trackTaskStart('keyboard'); togglePlayback(); }
  if (event.key === '?' && !typing && !helpDialog.open) helpDialog.showModal();
  if (!typing && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); event.shiftKey ? redo() : undo(); }
  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !typing) { trackTaskStart('generator'); patternEdited = true; generatePattern(); trackEvent('Generate Beat'); }
  if (!typing && event.key === 'ArrowDown') { event.preventDefault(); selectTrack(1); }
  if (!typing && event.key === 'ArrowUp') { event.preventDefault(); selectTrack(-1); }
  if (!typing && event.key === 'Delete' && (!interactive || event.target.closest('.step'))) clearBeat();
});

// ---- Pro license (stateless key verified by the Worker at /api/license/verify) ----
const licenseDialog = document.querySelector('#license-dialog');
const licenseKeyInput = document.querySelector('#license-key');
const licenseStatus = document.querySelector('#license-status');
const unlockButton = document.querySelector('#unlock-pro');
const proChip = document.querySelector('#pro-chip');

const entitled = id => proEntitlements.has(id);
const isPro = () => proEntitlements.size > 0;
// A valid receipt key grants exactly the entitlements the Worker confirmed;
// an invalid, refunded or unreachable check clears them back to the free tier.
function setPro(valid, granted = valid ? PRO_ENTITLEMENTS : []) {
  proEnabled = Boolean(valid);
  proEntitlements = new Set(valid ? granted.filter(id => PRO_ENTITLEMENTS.includes(id)) : []);
  try { localStorage.setItem(PRO_KEY, proEnabled ? '1' : '0'); } catch { /* The current tab still works if storage is unavailable. */ }
  updateProUI();
  renderGrid();
}
// Paid entitlements come itemized from /api/license/verify. A valid response
// without an itemized list still means every paid item of the plan.
function entitlementsFromResult(result) {
  if (!result || result.valid !== true) return [];
  if (Array.isArray(result.entitlements) && result.entitlements.length > 0) return PRO_ENTITLEMENTS.filter(id => result.entitlements.includes(id));
  return [...PRO_ENTITLEMENTS];
}

function rememberProKind(result) {
  try {
    if (result && result.kind === 'subscription') localStorage.setItem('aibeatmaker-pro-kind', JSON.stringify({ kind: result.kind, renewsAt: result.renewsAt }));
    else localStorage.removeItem('aibeatmaker-pro-kind');
  } catch { /* Storage blocked: the chip falls back to the lifetime label. */ }
}

function proChipLabel() {
  try {
    const meta = JSON.parse(localStorage.getItem('aibeatmaker-pro-kind') ?? 'null');
    if (meta && meta.kind === 'subscription' && meta.renewsAt && Number.isFinite(Date.parse(meta.renewsAt))) {
      return 'PRO · RENEWS ' + new Date(meta.renewsAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
    }
  } catch { /* fall through to the lifetime label. */ }
  return 'PRO · LIFETIME';
}

async function refreshProAccess() {
  let key;
  try { key = localStorage.getItem(PRO_LICENSE_KEY); } catch { return; }
  if (!key) return;
  try {
    const response = await fetch('/api/license/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key }), signal: AbortSignal.timeout(8000) });
    const result = await response.json();
    if (key !== localStorage.getItem(PRO_LICENSE_KEY)) return;
    setPro(response.ok && result.valid === true, entitlementsFromResult(result));
    rememberProKind(result);
    if (response.status === 401) {
      localStorage.removeItem(PRO_LICENSE_KEY);
      showStatus('This Pro license is no longer active. Your saved beats are safe; use your receipt key or contact support.');
    } else if (!response.ok) {
      showStatus('Pro verification is temporarily unavailable. Your saved beats are safe; retry when connected.');
    }
  } catch {
    setPro(false);
    showStatus('Pro could not be verified. Free features remain available; reconnect to restore Pro.');
  }
}

function updateProUI() {
  const pro = isPro();
  const wav24 = entitled('export-wav-24bit');
  unlockButton.hidden = pro;
  proChip.hidden = !pro;
  proChip.textContent = pro ? proChipLabel() : 'PRO · LIFETIME';
  document.querySelector('#wav-label').textContent = wav24 ? 'WAV · 24-bit' : 'WAV · Free';
  document.querySelector('#download-pro-wav').hidden = wav24;
}

async function verifyLicense() {
  const key = licenseKeyInput.value.trim();
  licenseStatus.classList.remove('error');
  if (!key) { licenseStatus.textContent = 'Paste the license key from your email first.'; licenseStatus.classList.add('error'); return; }
  if (key.length > 2048) { licenseStatus.textContent = 'That key is too long. Paste only the key from your receipt.'; licenseStatus.classList.add('error'); return; }
  licenseStatus.textContent = 'Verifying with the license server…';
  try {
    const response = await fetch('/api/license/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key }), signal: AbortSignal.timeout(8000) });
    const result = await response.json().catch(() => null);
    if (response.ok && result && result.valid === true) {
      try { localStorage.setItem(PRO_LICENSE_KEY, key); } catch { /* Re-enter the receipt key next visit if storage is blocked. */ }
      setPro(true, entitlementsFromResult(result));
      rememberProKind(result);
      licenseKeyInput.value = '';
      licenseStatus.textContent = 'Pro unlocked — commercial use license active. Every Pro kit is cleared for your releases; keep the receipt key to restore Pro elsewhere.';
      trackEvent('Unlock Pro');
    } else {
      licenseStatus.textContent = 'That key is not valid. Check the email and try again.';
      licenseStatus.classList.add('error');
    }
  } catch {
    licenseStatus.textContent = 'Could not reach the license server. Please retry in a moment.';
    licenseStatus.classList.add('error');
  }
}

let proOfferSource = 'studio';
function openProOffer(source = 'sound_kit') {
  proOfferSource = source;
  trackEvent('Pro Offer Viewed', { from: source });
  licenseDialog.showModal();
}
// Locked premium items point at /pricing/ — buying happens there, so nothing
// in the tool can read as an already-completed purchase.
const proPricingLink = document.createElement('a');
proPricingLink.href = '/pricing/';
proPricingLink.className = 'utility-button';
proPricingLink.textContent = 'See free vs Pro at /pricing/';
const proCheckoutAction = document.querySelector('#pro-checkout');
if (proCheckoutAction) proCheckoutAction.insertAdjacentElement('beforebegin', proPricingLink);
else licenseDialog.append(proPricingLink);
// Visible lock markers on the paid kits in the kit selector.
[...kitPreset.options].forEach(option => {
  if (PRO_KITS.has(option.value) && !option.textContent.includes('✦')) option.textContent += ' ✦ Pro';
});
unlockButton.addEventListener('click', () => openProOffer('studio'));
proChip.addEventListener('click', () => licenseDialog.showModal());
document.querySelector('#verify-license').addEventListener('click', verifyLicense);
licenseKeyInput.addEventListener('keydown', event => { if (event.key === 'Enter') verifyLicense(); });
licenseDialog.addEventListener('close', () => { if (!licenseStatus.classList.contains('error')) { licenseStatus.textContent = ''; licenseKeyInput.value = ''; } });
updateProUI();
refreshProAccess();
window.addEventListener('focus', refreshProAccess);
setInterval(() => { if (document.visibilityState === 'visible') refreshProAccess(); }, 300000);

if (!sharedBeatLoaded) {
  const template = beatTemplates.find(item => item.genre === genreInput.value) || beatTemplates[0];
  applyBeatTemplate(template);
  patternEdited = false;
}
refreshSavedBeats(); renderGrid(); updateHistoryButtons();

// First-visit nudge: the starter pattern is already on the grid, so point at
// Play once and get out of the way on the first interaction anywhere.
try {
  if (!localStorage.getItem('aibeatmaker-onboarded') && !sharedBeatLoaded && !requestedStyle) {
    localStorage.setItem('aibeatmaker-onboarded', '1');
    const playButton = document.querySelector('#play');
    const hint = document.querySelector('#onboard-hint');
    if (playButton && hint) {
      playButton.classList.add('nudge');
      hint.textContent = 'Press play — then tap squares to change the beat.';
      hint.hidden = false;
      let nudgeDone = false;
      const dismissNudge = () => {
        if (nudgeDone) return;
        nudgeDone = true;
        playButton.classList.remove('nudge');
        hint.hidden = true;
      };
      playButton.addEventListener('click', dismissNudge);
      document.addEventListener('pointerdown', dismissNudge, true);
      setTimeout(dismissNudge, 20000);
    }
  }
} catch { /* storage unavailable: skip the nudge entirely */ }

// Output capture: autosave an edited draft when the tab hides, offer it back on
// the next load, and nudge once toward save/export if a session ends with edits
// but no output. Drafts live under their own key and never touch the saved-beats
// library or its 30-beat cap. See COORDINATION.md, ownership transfer 2026-12-06.
const DRAFT_KEY = 'aibeatmaker-draft';
const KEEP_HINT_DELAY = 45000;
const KEEP_HINT_LIFE = 15000;
const DRAFT_HINT_LIFE = 20000;

function saveDraft(state = captureState()) {
  if (!state.tracks.some(track => track.pattern.length)) return false;
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...state, savedAt: Date.now() }));
    return true;
  } catch { return false; }
}

function readDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    return draft && Array.isArray(draft.tracks) ? draft : null;
  } catch { return null; }
}

function clearDraft() {
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && patternEdited) saveDraft();
});

// Offer a saved draft back on a fresh load (not after a shared link or an
// already-edited session). Dismissing keeps the draft; the next hide overwrites it.
(function offerDraft() {
  const hint = document.querySelector('#draft-hint');
  if (!hint || patternEdited || sharedBeatLoaded) return;
  const draft = readDraft();
  if (!draft) return;
  const text = document.createElement('span');
  const savedAt = Number(draft.savedAt);
  text.textContent = Number.isFinite(savedAt) && savedAt > 0
    ? `You left an unsaved beat here at ${new Date(savedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`
    : 'You left an unsaved beat here.';
  const restore = document.createElement('button');
  restore.type = 'button';
  restore.textContent = 'Restore';
  restore.addEventListener('click', () => {
    hint.hidden = true;
    const saved = readDraft();
    if (!saved) return;
    try {
      applyState(saved);
      clearDraft();
      patternEdited = true;
      showStatus('Draft restored — save it to keep it.');
    } catch {
      clearDraft();
      showStatus('That draft could not be restored.');
    }
  });
  hint.replaceChildren(text, restore);
  hint.hidden = false;
  const hideDraftHint = () => { hint.hidden = true; };
  document.addEventListener('pointerdown', event => { if (!hint.contains(event.target)) hideDraftHint(); }, true);
  setTimeout(hideDraftHint, DRAFT_HINT_LIFE);
})();

// One keep-nudge per session: edits happened but nothing was saved or exported.
(function watchForKeepNudge() {
  const hint = document.querySelector('#keep-hint');
  if (!hint) return;
  const watch = setInterval(() => {
    if (outputCaptured) { clearInterval(watch); return; }
    if (!patternEdited) return;
    clearInterval(watch);
    setTimeout(() => {
      if (outputCaptured || !patternEdited) return;
      hint.textContent = 'Keep this beat — save a copy or download it from the tool menus.';
      hint.hidden = false;
      const hideKeepHint = () => { hint.hidden = true; };
      document.addEventListener('pointerdown', hideKeepHint, true);
      setTimeout(hideKeepHint, KEEP_HINT_LIFE);
    }, KEEP_HINT_DELAY);
  }, 1000);
})();
