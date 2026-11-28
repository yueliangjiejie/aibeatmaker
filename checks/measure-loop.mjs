// Measures the home tool loop against the shipped standard:
// 1440x900: inputs, start, result and its controls share one screen — before a run
// AND after exporting (the result/adjust/download state QA measures too).
// 390x844: no page overflow, the tool visible in the first screen, Play after the
// inputs and inside the first screen, every step pad at the 24px target floor.
import { chromium } from "playwright";
import fs from "node:fs";

const URL = process.env.SHIPSITE_URL || "http://localhost:4173/";
const b = await chromium.launch();
let bad = 0;
fs.mkdirSync("shots", { recursive: true });

const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: "networkidle" });
const desk = await page.evaluate(() => {
  const deck = document.querySelector(".deck");
  const pads = [...document.querySelectorAll("button[data-step]")];
  const min = pads.reduce((m, el) => Math.min(m, el.getBoundingClientRect().width, el.getBoundingClientRect().height), 999);
  return {
    sw: document.documentElement.scrollWidth,
    top: deck.getBoundingClientRect().top + scrollY,
    bottom: deck.getBoundingClientRect().bottom + scrollY,
    pads: pads.length,
    minPad: Math.round(min),
  };
});
const okDesk = desk.sw === 1440 && desk.bottom <= 900 && desk.pads === 128 && desk.minPad >= 24;
console.log("MEASURE", JSON.stringify({ name: "home 1440 loop pre-run", ok: okDesk, value: Math.round(desk.bottom - desk.top), unit: "px", detail: `loop ${Math.round(desk.top)}-${Math.round(desk.bottom)} (screen 900), scrollWidth ${desk.sw}/1440, pads ${desk.pads} @ min ${desk.minPad}px` }));
if (!okDesk) bad++;

// post-run state: export a WAV, then the loop with result/adjust/download must still fit
await page.click('[data-tool="export"]');
await page.waitForTimeout(2000);
const post = await page.evaluate(() => {
  const deck = document.querySelector(".deck");
  const wave = document.querySelector(".wave");
  return {
    sw: document.documentElement.scrollWidth,
    bottom: deck.getBoundingClientRect().bottom + scrollY,
    waveShown: wave ? Math.round(wave.getBoundingClientRect().height) : 0,
  };
});
const okPost = post.sw === 1440 && post.bottom <= 900;
console.log("MEASURE", JSON.stringify({ name: "home 1440 loop post-export", ok: okPost, value: Math.round(post.bottom), unit: "px", detail: `deck bottom ${Math.round(post.bottom)} (screen 900), wave ${post.waveShown}px shown, scrollWidth ${post.sw}` }));
if (!okPost) bad++;

const mob = await b.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto(URL, { waitUntil: "networkidle" });
const phone = await mob.evaluate(() => {
  const deck = document.querySelector(".deck");
  const play = document.querySelector('[data-tool="play"]');
  const transport = document.querySelector(".transport");
  const pads = [...document.querySelectorAll("button[data-step]")];
  const min = pads.reduce((m, el) => Math.min(m, el.getBoundingClientRect().width, el.getBoundingClientRect().height), 999);
  return {
    sw: document.documentElement.scrollWidth,
    deckTop: Math.round(deck.getBoundingClientRect().top + scrollY),
    playTop: Math.round(play.getBoundingClientRect().top + scrollY),
    transportTop: Math.round(transport.getBoundingClientRect().top + scrollY),
    pads: pads.length,
    minPad: Math.round(min),
  };
});
const okPhone = phone.sw === 390 && phone.deckTop <= 450 && phone.playTop < 844 && phone.playTop > phone.transportTop && phone.pads === 128 && phone.minPad >= 24;
console.log("MEASURE", JSON.stringify({ name: "home 390 first screen", ok: okPhone, value: phone.sw, unit: "px", detail: `scrollWidth ${phone.sw}/390, deck top ${phone.deckTop}, play top ${phone.playTop} (transport ${phone.transportTop}), pads ${phone.pads} @ min ${phone.minPad}px` }));
if (!okPhone) bad++;

await page.screenshot({ path: "shots/home-1440.jpg", type: "jpeg", quality: 70 });
await mob.screenshot({ path: "shots/home-390.jpg", type: "jpeg", quality: 70 });
console.log(bad ? "MEASURE_LOOP fail" : "MEASURE_LOOP pass");
process.exit(bad ? 1 : 0);
