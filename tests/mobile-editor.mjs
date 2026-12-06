import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const controls = new Map();
const element = name => {
  if (!controls.has(name)) controls.set(name, { hidden: false, disabled: false, textContent: '', scrollLeft: 0 });
  return controls.get(name);
};
const rows = Array.from({ length: 8 }, () => ({ hidden: false, steps: Array.from({ length: 32 }, (_, step) => ({ dataset: { step }, hidden: false })), querySelectorAll() { return this.steps; } }));
const beats = Array.from({ length: 8 }, () => ({ hidden: false }));
const banks = [0, 1].map(bank => ({ dataset: { trackBank: String(bank) }, setAttribute(key, value) { this[key] = value; } }));
const classes = new Set();
const context = vm.createContext({
  window: { innerWidth: 390, innerHeight: 844 },
  visibleStepStart: 0, mobileBank: 0,
  sequencer: { querySelectorAll: () => rows },
  document: {
    body: { classList: { toggle(name, value) { value ? classes.add(name) : classes.delete(name); } } },
    querySelector: element,
    querySelectorAll: selector => selector.includes('step-count') ? beats : banks,
  },
});
vm.runInContext(source.slice(0, source.indexOf('const beatTemplates')), context);
vm.runInContext(source.slice(source.indexOf('function getStepViewport('), source.indexOf('function noiseBuffer(')), context);
const pattern = vm.runInContext('JSON.stringify(tracks)', context);
const visible = row => row.steps.flatMap((step, index) => step.hidden ? [] : [index]);

context.updateStepViewport();
assert.deepEqual(visible(rows[0]), [0, 1, 2, 3]);
assert.equal(rows.filter(row => !row.hidden).length, 8);
assert.equal(element('#steps-prev').disabled, true);
const visited = [];
for (let page = 0; page < 8; page++) {
  visited.push(...visible(rows[0]));
  if (page < 7) context.changeStepPage(1);
}
assert.deepEqual(visited, Array.from({ length: 32 }, (_, step) => step), 'Every step must be reachable once without horizontal scrolling');
assert.equal(element('#steps-next').disabled, true);
assert.equal(element('#step-range').textContent, '29–32 / 32');
context.changeStepPage(1);
assert.equal(element('#step-range').textContent, '29–32 / 32', 'End of pattern must not wrap or produce an empty page');

context.window.innerWidth = 844; context.window.innerHeight = 390;
context.updateStepViewport();
assert.deepEqual(visible(rows[0]), [24, 25, 26, 27, 28, 29, 30, 31], 'Rotation retains the currently edited region');
assert.equal(classes.has('phone-landscape'), true);
assert.deepEqual(rows.map(row => !row.hidden), [true, true, true, true, false, false, false, false]);
context.mobileBank = 1; context.updateStepViewport();
assert.deepEqual(rows.map(row => !row.hidden), [false, false, false, false, true, true, true, true]);
assert.equal(banks[1]['aria-pressed'], 'true', 'The bank containing 808 must be reachable and announced');

context.window.innerWidth = 320; context.window.innerHeight = 823;
context.updateStepViewport();
assert.equal(rows.filter(row => !row.hidden).length, 8, 'Rotation to portrait must reveal both instrument groups');
assert.deepEqual(visible(rows[7]), [24, 25, 26, 27]);
context.window.innerHeight = 667; context.updateStepViewport();
assert.equal(rows.filter(row => !row.hidden).length, 4, 'Short portrait also gets accessible instrument groups');
assert.equal(rows[7].hidden, false, 'The current 808 group remains selected on a short phone');
context.window.innerWidth = 1280; context.window.innerHeight = 800;
context.updateStepViewport();
assert.equal(element('#step-pages').hidden, true);
assert.equal(visible(rows[7]).length, 32, 'Desktop restores the complete grid');
assert.equal(beats.filter(beat => !beat.hidden).length, 8);
assert.equal(vm.runInContext('JSON.stringify(tracks)', context), pattern, 'Viewport, paging and bank selection must not alter any musical state');

for (const [width, height, size, landscape] of [[320, 667, 4, false], [390, 844, 4, false], [568, 320, 8, true], [667, 375, 8, true], [844, 390, 8, true], [1024, 768, 32, false]]) {
  const result = context.getStepViewport(width, height);
  assert.equal(result.pageSize, size, `${width}x${height}`);
  assert.equal(result.landscape, landscape);
}
console.log('PASS: all 32 steps reachable, page boundaries, 808 bank, phone rotation, desktop recovery and unchanged musical state.');
