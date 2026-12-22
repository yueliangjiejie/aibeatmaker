import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const maxLength = Number(html.match(/id="license-key"[^>]*maxlength="(\d+)"/)[1]);
const payload = { v: 1, product: 'aibeatmaker-pro', keyId: 'audit-key', iat: new Date().toISOString(), orderId: 'audit-order' };
assert.ok(maxLength >= `AIM1.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.${'0'.repeat(32)}`.length, 'The input must accept a complete issued key');

const context = vm.createContext({
  titleInput: { value: '' }, genreInput: { options: [] }, kitPreset: { value: '' },
  setTempo() {}, setSwing() {}, setEnergy() {}, renderGrid() {},
});
vm.runInContext(source.slice(0, source.indexOf('const beatTemplates')), context);
vm.runInContext(source.slice(source.indexOf('function applyState('), source.indexOf('function updateHistoryButtons(')), context);
for (const kit of vm.runInContext('Object.keys(proKits)', context)) {
  const state = vm.runInContext(`({ tracks: tracks.map((t, i) => ({ id: t.id, sound: proKits['${kit}'][i], pattern: [0], accents: [0], volume: 61 })) })`, context);
  context.applyState(state);
  assert.equal(vm.runInContext(`tracks.every((t, i) => t.sound === proKits['${kit}'][i] && t.sounds.includes(t.sound))`, context), true, `${kit} must survive save/load and appear in its track menu`);
  const malformed = { tracks: [{ id: 'kick', sound: '<unknown>', pattern: [-1, 0, 32] }] };
  context.applyState(malformed);
  assert.equal(vm.runInContext('tracks[0].sound', context), 'Studio Kick');
  assert.deepEqual([...vm.runInContext('tracks[0].pattern', context)], [0]);
}
console.log('PASS: full license input, every Pro kit round-trip and invalid imported voices/steps remain rejected.');

// Exercise the real client authorization functions without a browser account
// or a real license. API responses and local storage belong to this VM only.
const storage = new Map([['aibeatmaker-pro', '1'], ['aibeatmaker-beats', 'saved-projects-unchanged']]);
let reply = { status: 200, valid: true }, requests = 0;
const status = { textContent: '', classList: { remove() {}, add() {} } };
Object.assign(context, {
  localStorage: { getItem: name => storage.get(name) ?? null, setItem: (name, value) => storage.set(name, value), removeItem: name => storage.delete(name) },
  unlockButton: {}, proChip: {}, licenseKeyInput: { value: 'unit-test-key' }, licenseStatus: status,
  document: { querySelector: () => ({ textContent: '' }) },
  AbortSignal, showStatus() {}, trackEvent() {},
  fetch: async () => { requests++; if (reply === null) throw new Error('offline'); return { ok: reply.status === 200, status: reply.status, async json() { return { valid: reply.valid }; } }; },
});
vm.runInContext(source.slice(source.indexOf('function isPro()'), source.indexOf("unlockButton.addEventListener")), context);
assert.equal(context.isPro(), false, 'A legacy local flag alone is not a validated entitlement');
await context.verifyLicense();
assert.equal(context.isPro(), true);
assert.equal(storage.get('aibeatmaker-license'), 'unit-test-key');
reply = { status: 401, valid: false };
await context.refreshProAccess();
assert.equal(context.isPro(), false);
assert.equal(storage.has('aibeatmaker-license'), false);
reply = { status: 200, valid: true };
context.licenseKeyInput.value = 'unit-test-key'; await context.verifyLicense();
reply = null; await context.refreshProAccess();
assert.equal(context.isPro(), false, 'Offline verification fails closed');
assert.equal(storage.get('aibeatmaker-license'), 'unit-test-key', 'An outage must not destroy the recovery path');
reply = { status: 200, valid: true }; await context.refreshProAccess();
assert.equal(context.isPro(), true);
assert.equal(storage.get('aibeatmaker-beats'), 'saved-projects-unchanged');
const count = requests;
context.licenseKeyInput.value = 'x'.repeat(2049); await context.verifyLicense();
assert.equal(requests, count, 'Overlong pasted keys are rejected without an API call');
let voice;
context.playKick = (_context, _now, track) => { voice = track.sound; };
vm.runInContext(source.slice(source.indexOf('function playSound('), source.indexOf('function trackAudible(')), context);
vm.runInContext('proEnabled = false', context);
const paidTrack = vm.runInContext("({...tracks[0], sound: 'Deluxe Kick'})", context);
context.playSound({}, paidTrack, 0); assert.equal(voice, 'Studio Kick');
vm.runInContext('proEnabled = true', context);
context.playSound({}, paidTrack, 0); assert.equal(voice, 'Deluxe Kick');
assert.equal(paidTrack.sound, 'Deluxe Kick', 'Free fallback must not mutate the saved paid voice');
console.log('PASS: stored-key restore, refund/invalid-key downgrade, network recovery, input limit and Free/Pro audio boundary preserve project data.');

// Slow verification must not create duplicate playback schedulers/renders.
const buttons = new Map();
context.document.querySelector = selector => {
  if (!buttons.has(selector)) buttons.set(selector, { disabled: false, setAttribute() {}, textContent: '' });
  return buttons.get(selector);
};
let release, starts = 0, renders = 0, exports = 0;
const messages = [];
context.refreshProAccess = () => new Promise(resolve => { release = resolve; });
Object.assign(context, {
  isPlaying: false, startingPlayback: false, audioContext: null,
  tempoInput: { value: '92' }, swing: 0,
  maybeTrackFirstGroove() {}, scheduleStep() { starts++; }, trackTaskStart() {},
  window: { AudioContext: class { async resume() {} } },
});
const play = context.togglePlayback();
await Promise.resolve();
assert.equal(await context.togglePlayback(), false);
release(); await play;
assert.equal(starts, 1);
assert.equal(buttons.get('#play').disabled, false);
context.window.OfflineAudioContext = class {
  async startRendering() { renders++; return { getChannelData: () => new Float32Array(4) }; }
};
Object.assign(context, { patternEdited: false, showStatus: message => messages.push(message), trackAudible: () => true, playSound() {}, URL: { createObjectURL: () => 'blob:unit-test' }, encodeWav() { return {}; }, downloadUrl() { exports++; } });
const exportEvents = [];
context.trackEvent = name => exportEvents.push(name);
context.taskCompleted = false;
vm.runInContext(source.slice(source.indexOf('function trackFirstExport('), source.indexOf('function maybeTrackFirstGroove(')), context);
vm.runInContext(source.slice(source.indexOf('async function downloadWav('), source.indexOf('function showStatus(')), context);
const wav = context.downloadWav();
await context.downloadWav();
release(); await wav;
assert.equal(renders, 1);
assert.equal(exports, 1);
assert.equal(messages.at(-1), 'WAV downloaded.');
assert.equal(buttons.get('#download-wav').disabled, false);
console.log('PASS: delayed verification permits only one playback start and one WAV render per action.');

// An explicit Pro export request must open the offer before any render/download.
let offers = 0, bitDepth;
context.openProOffer = source => { assert.equal(source, 'wav24'); offers++; };
context.refreshProAccess = async () => {};
vm.runInContext('proEnabled = false', context);
await context.downloadWav({ requirePro: true });
assert.equal(offers, 1);
assert.equal(renders, 1, 'A locked export must not render');
assert.equal(exports, 1, 'A locked export must not download');
assert.equal(buttons.get('#download-wav').disabled, false);
context.encodeWav = (_samples, _rate, bits) => { bitDepth = bits; return {}; };
await context.downloadWav();
assert.equal(bitDepth, 16, 'Free audio download remains available');
vm.runInContext('proEnabled = true', context);
await context.downloadWav({ requirePro: true });
assert.equal(bitDepth, 24, 'Verified Pro receives the advertised bit depth');
assert.equal(offers, 1, 'Verified Pro should not see an upgrade gate');
assert.equal(exportEvents.filter(name => name === 'task_complete').length, 1);
assert.equal(exportEvents.filter(name => name === 'export').length, exports);
console.log('PASS: explicit 24-bit upgrade gate blocks Free renders; Free 16-bit and verified Pro 24-bit exports work.');

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Transport reordering must preserve unique IDs');
assert.ok(html.indexOf('id="sequencer"') < html.indexOf('id="beat-settings"'), 'Real tool precedes configuration');
assert.ok(html.indexOf('id="sequencer"') < html.indexOf('id="beat-templates"'), 'Real tool precedes template explanations');
const quickOptions = html.match(/id="quick-template"[\s\S]*?<\/select>/)[0];
assert.equal([...quickOptions.matchAll(/<option value="[^"]+"/g)].length, 15);
assert.ok(html.includes('id="pro-checkout" href="https://pancake.waffo.ai/'), 'Upgrade includes the live original Pro checkout');
console.log('PASS: editor-first order, unique controls, 15 immediate template choices and real Pro checkout entry.');

// Editing after pressing Play must still be counted, without duplicate funnel events.
const funnel = [], funnelContext = vm.createContext({ taskStarted: false, firstEditTracked: false, firstPlaybackTracked: false, trackEvent: (name, props) => funnel.push({ name, props }) });
vm.runInContext(source.slice(source.indexOf('function trackTaskStart('), source.indexOf('function maybeTrackFirstGroove(')), funnelContext);
for (const action of ['play_button', 'playback', 'playback', 'grid', 'preset', 'grid']) funnelContext.trackTaskStart(action);
assert.equal(funnel.filter(event => event.name === 'First Playback').length, 1);
assert.equal(funnel.filter(event => event.name === 'First Edit').length, 1);
assert.equal(funnel.find(event => event.name === 'First Edit').props.source, 'grid');
console.log('PASS: first playback/edit funnel events remain distinct after Play and count once per page visit.');
