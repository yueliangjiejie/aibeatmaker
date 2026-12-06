import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Draft autosave contract: the draft lives under its own key, never touches the
// saved-beats library or its 30-beat cap, and survives the applyState round-trip.
const source = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

assert.ok(html.includes('id="draft-hint"'), 'The studio must carry a draft-offer element');
assert.ok(html.includes('id="keep-hint"'), 'The studio must carry a keep-nudge element');
assert.ok(source.includes("const DRAFT_KEY = 'aibeatmaker-draft'"), 'Drafts must use their own storage key');

const listeners = {};
const titleStub = { value: 'Unit' };
const tempoStub = { value: '94' };
const genreStub = { options: [] };
const kitStub = { value: '' };
const context = vm.createContext({
  location: { search: '' },
  URLSearchParams,
  setTempo() {}, setSwing() {}, setEnergy() {}, renderGrid() {}, showStatus() {}, trackTaskStart() {},
  document: {
    visibilityState: 'hidden',
    // Real elements for the fields captureState reads; null everywhere else so
    // the draft/keep wiring IIFEs bail out and only the pure functions are tested.
    querySelector: selector => (
      selector === '#beat-title' ? titleStub
        : selector === '#tempo' ? tempoStub
          : selector === '#genre' ? genreStub
            : selector === '#kit-preset' ? kitStub : null
    ),
    addEventListener: (type, handler) => { listeners[type] = handler; },
  },
});
vm.runInContext(source.slice(0, source.indexOf('function captureState(')), context);
vm.runInContext(source.slice(source.indexOf('function captureState('), source.indexOf('function pushHistory(')), context);
vm.runInContext(source.slice(source.indexOf('function applyState('), source.indexOf('function updateHistoryButtons(')), context);
vm.runInContext(source.slice(source.indexOf("const DRAFT_KEY = 'aibeatmaker-draft'")), context);

const storage = new Map([['aibeatmaker-beats', 'saved-projects-unchanged']]);
context.localStorage = {
  getItem: name => storage.get(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: name => storage.delete(name),
};

const draft = {
  title: 'Night', tempo: 94, swing: 4, genre: 'hiphop', energy: 'steady',
  tracks: [{ id: 'kick', sound: 'Studio Kick', pattern: [0, 10, 16, 24], accents: [10], volume: 80, muted: false, solo: false }],
};
const empty = { ...draft, tracks: [{ id: 'kick', sound: 'Studio Kick', pattern: [], accents: [], volume: 80, muted: false, solo: false }] };

assert.equal(context.saveDraft(empty), false, 'An empty pattern must not create a draft');
assert.equal(storage.has('aibeatmaker-draft'), false);
assert.equal(context.saveDraft(draft), true, 'An edited pattern must be drafted');
const stored = JSON.parse(storage.get('aibeatmaker-draft'));
assert.equal(stored.title, 'Night');
assert.equal(stored.tempo, 94);
assert.equal(stored.savedAt > 0, true, 'The draft must carry a timestamp');
assert.deepEqual(stored.tracks[0].pattern, [0, 10, 16, 24]);
assert.equal(storage.get('aibeatmaker-beats'), 'saved-projects-unchanged', 'Drafts must never touch the saved-beats library');

assert.deepEqual(JSON.parse(JSON.stringify(context.readDraft())), stored);
storage.set('aibeatmaker-draft', '{not json');
assert.equal(context.readDraft(), null, 'Corrupt draft JSON reads as no draft');
storage.set('aibeatmaker-draft', '{"savedAt":1}');
assert.equal(context.readDraft(), null, 'A draft without tracks reads as no draft');
context.clearDraft();
assert.equal(storage.has('aibeatmaker-draft'), false);
assert.equal(context.readDraft(), null);
console.log('PASS: draft save/read/clear under their own key, corrupt drafts rejected, saved-beats library untouched.');

// The hide-tab handler autosaves the live state only through the draft key.
assert.equal(typeof listeners.visibilitychange, 'function', 'The autosave must listen for visibilitychange');
vm.runInContext('patternEdited = true', context);
listeners.visibilitychange();
const autoDraft = JSON.parse(storage.get('aibeatmaker-draft'));
assert.equal(autoDraft.title, 'Unit');
assert.ok(autoDraft.tracks.some(track => track.pattern.length), 'The autosaved draft must snapshot live tracks');
context.clearDraft();
console.log('PASS: hiding the tab autosaves the edited live state.');

// A restored draft must survive the same applyState path as saved beats.
context.applyState(structuredClone(draft));
assert.deepEqual([...vm.runInContext('tracks[0].pattern', context)], [0, 10, 16, 24]);
assert.equal(vm.runInContext('tracks[0].sound', context), 'Studio Kick');
assert.deepEqual([...vm.runInContext('tracks[0].accents', context)], [10]);
assert.throws(() => context.applyState({ tracks: 'nope' }), /Invalid beat/, 'applyState must reject a malformed draft');
context.applyState({ tracks: [{ id: 'kick', sound: '<unknown>', pattern: [-1, 0, 32] }] });
assert.equal(vm.runInContext('tracks[0].sound', context), 'Studio Kick', 'An unknown drafted voice falls back to the free default');
assert.deepEqual([...vm.runInContext('tracks[0].pattern', context)], [0], 'Out-of-range drafted steps are filtered');
console.log('PASS: restored drafts round-trip through applyState and malformed drafts are rejected.');
