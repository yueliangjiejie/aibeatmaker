import { pictureGuide, rhythmPicture } from './picture-guide.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Drum-pattern quick-look helpers (2026-12-17): render each starter as a
// 16-step grid and build links that load the exact two-bar pattern onto the
// on-site studio's 32-step grid. The link payload matches what the studio's
// own "Copy share link" produces, so everything loads fully editable — play,
// step-edit, export. No pricing copy: these cards route to the free tool.
const STEP_VOICES = {
  kick: 'Studio Kick', snare: 'Dry Snare', clap: 'Studio Clap', 'closed-hat': 'Closed Hat',
  'open-hat': 'Open Hat', perc: 'Wood Block', ride: 'Ride Bell', bass: 'Sub 808'
};
const drumPatternList = [
  {
    id: 'four-on-the-floor', title: 'Four on the floor', feel: 'Steady dance pulse', genre: 'house', bpm: 124, swing: 0, energy: 'steady',
    blurb: 'The kick marks every quarter note — steps 1, 5, 9 and 13 — so the bar is a steady pulse anything can ride on.',
    rows: { kick: [0, 4, 8, 12], clap: [4, 12], 'closed-hat': [2, 6, 10, 14], bass: [0, 8] }
  },
  {
    id: 'boom-bap', title: 'Boom bap', feel: 'Dusty head-nod', genre: 'hiphop', bpm: 88, swing: 12, energy: 'chill',
    blurb: 'A relaxed 90s kick tucks in around a steady snare backbeat while swing loosens the closed hats.',
    rows: { kick: [0, 7, 10], snare: [4, 12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], bass: [0, 10] }
  },
  {
    id: 'trap', title: 'Trap', feel: 'Rolling hats, sparse kick', genre: 'trap', bpm: 140, swing: 0, energy: 'steady',
    blurb: 'Bursty closed hats land around a sparse kick, the snare snaps in the backbeat, and a low 808 holds the floor.',
    rows: { kick: [0, 6, 10], snare: [4, 12], clap: [12], 'closed-hat': [0, 2, 3, 4, 6, 8, 10, 11, 12, 14], bass: [0, 10] }
  },
  {
    id: 'house', title: 'House', feel: 'Offbeat-hat groove', genre: 'house', bpm: 124, swing: 0, energy: 'steady',
    blurb: 'Four-on-the-floor with shuffling offbeat hats and a clap answering the kick — rounder and deeper than the bare pulse.',
    rows: { kick: [0, 4, 8, 12], clap: [4, 12], 'closed-hat': [2, 6, 10, 14], 'open-hat': [6, 14], bass: [0, 8, 11] }
  },
  {
    id: 'drill', title: 'Drill', feel: 'Off-kilter, sliding feel', genre: 'drill', bpm: 142, swing: 0, energy: 'steady',
    blurb: 'One late snare (step 9), an 808 row shadowing an off-kilter kick, and skippy hats that never quite sit straight.',
    rows: { kick: [0, 7, 10], snare: [8], clap: [8], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], bass: [0, 7, 10] }
  },
  {
    id: 'afrobeat', title: 'Afrobeat', feel: 'Cross-rhythm movement', genre: 'afro', bpm: 102, swing: 8, energy: 'steady',
    blurb: 'Kick hits land between the strong beats while percussion fills the gaps, so the bar keeps tipping sideways.',
    rows: { kick: [0, 5, 8, 11], snare: [4, 12], perc: [3, 7, 11, 15], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], bass: [0, 8, 11] }
  },
  {
    id: 'dembow', title: 'Dembow', feel: 'Reggaeton shell', genre: 'reggaeton', bpm: 96, swing: 0, energy: 'steady',
    blurb: 'A steady kick under the syncopated snare figure on steps 4, 7, 12 and 15 — the rhythm reggaeton is built on.',
    rows: { kick: [0, 4, 8, 12], snare: [3, 6, 11, 14], clap: [14], 'closed-hat': [2, 6, 10, 14], bass: [0, 3, 8, 11] }
  },
  {
    id: 'half-time', title: 'Half-time', feel: 'Slow feel at fast BPM', genre: 'trap', bpm: 140, swing: 0, energy: 'steady',
    blurb: 'The snare lands once per bar (step 13), so the loop feels half as fast even at trap tempo — the space is the instrument.',
    rows: { kick: [0, 10], snare: [12], clap: [12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], bass: [0, 10] }
  }
];
function beatShareHref(pattern) {
  const state = {
    title: pattern.title, tempo: pattern.bpm, swing: pattern.swing, genre: pattern.genre, energy: pattern.energy,
    tracks: Object.keys(STEP_VOICES).map(id => {
      const hits = pattern.rows[id] ?? [];
      return { id, sound: STEP_VOICES[id], pattern: [...hits, ...hits.map(step => step + 16)], accents: [], volume: 80, muted: false, solo: false };
    })
  };
  return `/?beat=${Buffer.from(JSON.stringify(state), 'utf8').toString('base64')}`;
}
const GRID_ROW_LABELS = [['kick', 'Kick'], ['snare', 'Snare'], ['clap', 'Clap'], ['closed-hat', 'Hats'], ['open-hat', 'Open hat'], ['perc', 'Perc'], ['bass', '808']];
function patternGrid(pattern) {
  return GRID_ROW_LABELS.filter(([id]) => (pattern.rows[id] ?? []).length > 0).map(([id, label]) => {
    const hits = pattern.rows[id];
    const cells = Array.from({ length: 16 }, (_, step) => {
      const on = hits.includes(step);
      const cellStyle = on ? 'background:#739b39;border-color:#a9ce63' : 'background:#23241f;border-color:#393b33';
      return `<span aria-hidden="true" style="display:block;height:13px;border-radius:3px;border:1px solid;${cellStyle}"></span>`;
    }).join('');
    return `<div style="display:grid;grid-template-columns:56px repeat(16,1fr);gap:3px;align-items:center;margin:3px 0"><span style="font:10px 'DM Mono',monospace;color:#9b9c91">${label}</span>${cells}</div>`;
  }).join('\n');
}
function patternCard(pattern) {
  return `<article style="border:1px solid #34352e;border-radius:10px;padding:14px;margin:12px 0;background:#191a16">
        <h3 style="margin:0 0 4px;font-size:17px">${pattern.title} <span style="font:10px 'DM Mono',monospace;color:#9b9c91">· ${pattern.feel} · ${pattern.bpm} BPM</span></h3>
        <p style="margin:4px 0 10px;color:#b6b8ac;font-size:14px;line-height:1.55">${pattern.blurb}</p>
        <div style="overflow-x:auto"><div style="min-width:320px">${patternGrid(pattern)}</div></div>
        <p style="margin:10px 0 0"><a class="generate-button content-cta" style="text-decoration:none;font-size:12px" href="${beatShareHref(pattern)}">Load and play in the beat maker <span aria-hidden="true">→</span></a></p>
      </article>`;
}
function drumPatternSections() {
  const cards = drumPatternList.map(patternCard).join('\n');
  const compareRows = drumPatternList.map(pattern => `<tr><td style="padding:7px 10px;border-bottom:1px solid #34352e"><strong>${pattern.title}</strong></td><td style="padding:7px 10px;border-bottom:1px solid #34352e;color:#b6b8ac">${pattern.feel}</td><td style="padding:7px 10px;border-bottom:1px solid #34352e">${pattern.bpm}</td><td style="padding:7px 10px;border-bottom:1px solid #34352e"><a href="${beatShareHref(pattern)}">Load and play →</a></td></tr>`).join('\n');
  return `
      <section>
        <h2>Eight drum patterns at a glance</h2>
        <p>Each card below is one bar of a two-bar loop shown as a 16-step grid: a filled cell means that drum plays on that step. The button on every card loads the pattern — tempo and swing included — straight onto the free 32-step beat maker on this site, where the loop plays and every step stays editable.</p>
        ${cards}
      </section>
      <section>
        <h2>What a two-bar pattern is, and how to read a grid</h2>
        <p>A drum pattern grid reads left to right: sixteen steps, grouped into four beats of four. Steps 1, 5, 9 and 13 are the four beats of the bar, so a kick on step 1 with a snare on step 5 is already a backbeat. Nearly every pattern here lasts two bars: the sixteen steps repeat, and the second bar answers the first with one or two moved hits. On the site's 32-step studio grid, steps 1–16 are bar one and steps 17–32 are bar two — read a grid by finding the steady hits first, then looking for what the second bar changes.</p>
      </section>
      <section>
        <h2>Pick a pattern by style</h2>
        <ul>
          <li><strong>Hip-hop:</strong> start with the <a href="${beatShareHref(drumPatternList[1])}">boom bap card at 88 BPM</a> — a steady snare backbeat with a kick that ducks around it; the <a href="/blog/boom-bap-drum-pattern/">boom bap breakdown</a> explains each row.</li>
          <li><strong>Trap:</strong> the trap card above or the <a href="/?style=trap#studio">Trap preset</a>; <a href="/blog/half-time-drums-explained/">half-time explained</a> covers the slowed feel.</li>
          <li><strong>Drill:</strong> the drill card above or the <a href="/?style=drill#studio">Drill style preset</a> (142 BPM) carries the off-kilter shell.</li>
          <li><strong>Lo-fi:</strong> load <a href="/#beat-templates">Rain Window</a> (76 BPM) from the template library, or slow the boom bap card to 76 and add swing.</li>
          <li><strong>House:</strong> the four-on-the-floor and house cards above; <a href="/blog/four-on-the-floor-beat/">four-on-the-floor explained</a> breaks down why the pulse works.</li>
          <li><strong>Reggaeton:</strong> the dembow card above is the genre's shell — the <a href="/blog/dembow-rhythm-explained/">dembow breakdown</a> walks it step by step.</li>
          <li><strong>Afrobeat:</strong> the afrobeat card above, or the <a href="/blog/afrobeat-percussion-patterns/">percussion patterns guide</a> for where the cross-rhythms come from.</li>
        </ul>
      </section>
      <section>
        <h2>Pick a pattern by BPM</h2>
        <ul>
          <li><strong>Slow, 70–90 BPM:</strong> boom bap and lo-fi. Every drum is easy to hear individually, which makes these the best tempos for a first edit.</li>
          <li><strong>Mid, 90–110 BPM:</strong> dembow at 96 and afrobeat around 100–110. Syncopation reads clearly without feeling rushed.</li>
          <li><strong>Dance, 120+ BPM:</strong> house at 120–128, trap at 130–150 and drill near 142. Let the steady kick carry the speed and keep the other rows sparse.</li>
        </ul>
        <p>Every load link keeps its pattern's tempo; drag the studio's tempo slider afterward to hear the same pattern faster or slower.</p>
      </section>
      <section>
        <h2>Make your first pattern yours in five steps</h2>
        <ol>
          <li>Load the <a href="${beatShareHref(drumPatternList[0])}">four-on-the-floor card</a> and press Play.</li>
          <li>Listen through one full loop before touching anything — the loaded pattern is your reference point.</li>
          <li>Change exactly one kick hit in the second bar, then listen again.</li>
          <li>Add swing (10–15% on the swing slider) and hear the loop loosen.</li>
          <li>Make one more small edit, play it back, then save a copy or export MIDI or WAV.</li>
        </ol>
      </section>
      <section>
        <h2>Four beginner mistakes to skip</h2>
        <ol>
          <li><strong>Filling every step.</strong> Silence is part of the groove — remove hits before adding them.</li>
          <li><strong>Copying bar one onto bar two exactly.</strong> One changed hit per bar keeps a repeated loop alive.</li>
          <li><strong>Accenting everything.</strong> Shift-click accents only the hits a drummer would lean into — usually one or two per bar.</li>
          <li><strong>Editing with playback stopped.</strong> Press Play first; every click on the grid should be judged by ear immediately.</li>
        </ol>
      </section>
      <section>
        <h2>Listen and compare: load any pattern in one click</h2>
        <p>Each row loads straight onto the site's 32-step beat maker with the pattern, tempo and swing already set. Press Play to hear it, then edit any step while it loops.</p>
        <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px;min-width:520px">
          <tr><th style="text-align:left;padding:7px 10px;border-bottom:2px solid #34352e">Pattern</th><th style="text-align:left;padding:7px 10px;border-bottom:2px solid #34352e">Feel</th><th style="text-align:left;padding:7px 10px;border-bottom:2px solid #34352e">BPM</th><th style="text-align:left;padding:7px 10px;border-bottom:2px solid #34352e">Listen</th></tr>
          ${compareRows}
        </table></div>
      </section>
      <section>
        <h2>Load any pattern into the beat maker in three steps</h2>
        <ol>
          <li>Open the <a href="/#beat-templates">pattern library</a> — fifteen named starters across seven styles.</li>
          <li>Press <strong>Load and play</strong>; the pattern, tempo and kit land on the 32-step grid and the loop starts.</li>
          <li>Edit any step, swap sounds per track, then export MIDI or WAV when it feels right.</li>
        </ol>
      </section>
      <section>
        <h2>Switching between patterns</h2>
        <p>Three small moves turn one pattern into another, and each is worth trying on its own:</p>
        <ul>
          <li><strong>Add a beat:</strong> move one kick hit onto a step where nothing plays — one new event per bar changes the whole pocket.</li>
          <li><strong>Move accents:</strong> shift a strong hit one step earlier or later; small moves keep the feel, big moves make a new genre.</li>
          <li><strong>Add swing:</strong> 10–20% on the swing slider delays every other step — boom bap and lo-fi lean on it, house and drill stay straight.</li>
        </ul>
        <p>The <a href="/blog/make-a-beat-bounce/">bounce guide</a> walks through each move with concrete before-and-after edits.</p>
      </section>`;
}

const pages = [
  {
    slug: '808-slide-maker', crumb: '808 slide maker', h1Suffix: 'bend the bass',
    title: '808 Slide Maker Online — Play a Glide and Download WAV',
    lead: 'Pick two notes. The bass holds the first for 400 ms, slides to the second and fades. Try a short lift or a slow octave drop.',
    description: 'Make an 808 slide online with two pitches and adjustable glide time. Preview the synthesized bass and download a free 1.5-second WAV without signing in.',
    ctaHref: '/blog/808-slide-tutorial/', ctaLabel: 'Learn how to slide an 808',
    customBody: `<section><h2>Hear the difference in one take</h2><p>Start with C2 to G2 at 80 ms. Try 400 ms with the same notes. The first lands quickly enough to emphasize G2. The second spends much more of the note travelling. Reverse the pitches for a fall.</p></section>
    <section><h2>Fit the slide to your beat</h2><p>At 120 BPM one sixteenth lasts 125 ms. Use that as a starting glide time, then place the beginning of the WAV 400 ms before you want the bend to start. Trim the tail in your DAW if it covers the next kick.</p><p>Try <a href="/blog/808-slide-patterns/">three slide patterns</a>, compare <a href="/blog/808-glide-vs-portamento/">glide and portamento</a> or build a <a href="/808-beat-maker/">kick and bass pattern</a>.</p></section>`,
    faq: [['Can I slide down?', 'Yes. Set From higher than To. Try C3 to C2 for an octave drop.'], ['What does the WAV include?', 'One synthesized bass sound, mono at 44.1 kHz and 16 bits. It includes the pitch movement and no backing drums.']]
  },
  {
    slug: 'online-drum-sequencer', crumb: 'Online drum sequencer', h1Suffix: 'build a 16-step loop',
    title: 'Online Drum Sequencer — Free 16-Step Loop Maker with WAV Export',
    lead: 'Tap a numbered step to add or remove a hit. Play the loop while you edit. Each group of four steps is one beat.',
    description: 'Program kick, snare and hi-hat on a free 16-step drum sequencer. Change BPM, edit the loop as it plays and download one bar as WAV.',
    ctaHref: '/#studio', ctaLabel: 'Start a separate 32-step beat',
    customBody: `<section><h2>Count one bar in sixteenths</h2><p>Count “one e and a” across steps 1–4. Beat two begins at 5, beat three at 9 and beat four at 13. Tap a row name to audition it. On small screens scroll the grid sideways.</p></section>
    <section><h2>Turn a backbeat into half-time</h2><p>Remove snare hits 5 and 13. Put a single snare on 9 and leave the tempo alone. The snare now marks a wider pulse. Save both versions with Download WAV and compare them.</p><p>Copy these <a href="/blog/16-step-drum-patterns/">16-step patterns</a> or compare a <a href="/blog/drum-machine-vs-sequencer/">drum machine and a sequencer</a>.</p></section>`,
    faq: [['How long is the exported loop?', 'One bar of 4/4. At 120 BPM the file lasts two seconds.'], ['Can I save MIDI?', 'This grid downloads WAV. For MIDI start a separate beat in the full studio. Edits here stay on this page.']]
  },
  {
    slug: 'trap-beat-maker', style: 'trap', name: 'Trap', title: 'Trap Beat Maker Online — Sketch a Trap Drum Pattern',
    description: 'Sketch a trap drum pattern in your browser. Start from a trap preset, edit the kick, snare, hi-hats and 808 bass, then play your two-bar loop.',
    lead: 'Build a trap drum sketch one step at a time. Start with the kick and snare, add an 808 bass pulse, then use the hi-hat row to shape the movement.',
    sections: [
      ['Start with the backbeat', 'Choose Trap in the style menu and set a tempo that feels right for your idea. The preset places the snare on a steady backbeat across two bars. Keep that anchor while you move or remove kick hits to change the pocket.'],
      ['Make room for hi-hat movement', 'The closed-hat row gives you a repeating pulse. Remove a few hits to leave space, or add neighboring steps to create a quicker burst. The editor uses a 32-step grid, so each bar can hold a different variation.'],
      ['Shape the low end', 'The 808 row is a simple synthesized bass tone, not a sampled 808 instrument. Try aligning it with selected kick hits, then remove notes where you want the rhythm to breathe. Press Play and adjust by ear.']
    ], tip: 'A useful first edit is to keep the snare pattern steady and change only one kick or hi-hat step in the second bar. That gives the loop a small variation without losing its reference point.',
    faq: [['Is this an AI trap beat generator?', 'Not yet. This preview uses a local Trap pattern preset and energy setting. The beat name is only a label, and no AI model is connected.'], ['Can I export my trap beat?', 'Yes. Download the browser-synthesized pattern as WAV, or export the note pattern as MIDI.'], ['What makes a trap beat half-time?', 'In a half-time trap pattern the snare lands once per bar instead of twice, so the loop feels slower even at a high BPM. Load the Half-Time 808 template from the beat template library to hear the difference, then reshape it on the grid.']],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: 'lofi-beat-maker', style: 'lofi', name: 'Lo-fi', title: 'Lo-fi Beat Maker Online — Create and Edit a Lo-fi Drum Loop',
    description: 'Make a lo-fi drum loop sketch in your browser. Edit a relaxed kick, snare, hats and bass pattern on a two-bar step sequencer.',
    lead: 'Use a sparse drum pattern as a starting point for a lo-fi idea. The preset leaves space between kick and hat hits so you can decide where the loop should feel fuller or more relaxed.',
    sections: [
      ['Keep the core pattern simple', 'Choose Lo-fi and generate a starting pattern. The preset uses a restrained kick pattern and a regular snare backbeat. Listen to the two bars before adding anything; the empty steps are part of the arrangement.'],
      ['Change the pulse, not every hit', 'The closed-hat row gives the loop a regular reference. Turn off selected hits to make the pulse less busy, or move a few accents by clicking the grid. A small change between bars can make a repeated loop feel less static.'],
      ['Know what this sketch includes', 'This browser preview synthesizes drum-like sounds and a simple bass tone. It includes adjustable swing and exports browser-synthesized audio as WAV. It does not add vinyl noise, sampled drums, chords, or melody. You can use the pattern as a rhythm starting point and continue the production in another tool.']
    ], tip: 'Try lowering the energy setting before adding more steps. Then compare the two-bar loop with one or two extra hat hits in the second bar.',
    faq: [['Does this make a complete lo-fi song?', 'No. It creates and plays a two-bar drum pattern sketch. It does not generate chords, melody, samples, or a finished song.'], ['Can I download the lo-fi loop?', 'Yes. Download the browser-synthesized loop as WAV or the note pattern as MIDI.'], ['What tempo is a lo-fi hip hop beat?', 'Lo-fi drum loops usually sit between 70 and 90 BPM. The beat template library covers that range with starters like Rain Window (76 BPM), Tape Loop (84 BPM) and Soft Crate (90 BPM); you can also type any tempo from 60 to 160.']],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: 'hip-hop-beat-maker', style: 'hiphop', name: 'Hip-hop', title: 'Hip-Hop Beat Maker Online — Sketch a Drum Pattern',
    description: 'Sketch a hip-hop drum beat online with a two-bar step sequencer. Adjust kick, snare, clap, hi-hats and bass, then listen in your browser.',
    lead: 'Start a hip-hop beat sketch with a clear snare backbeat, then use the kick and bass rows to give the loop its own movement.',
    sections: [
      ['Set an anchor first', 'Choose Hip-hop and generate a preset. The snare gives the two bars a repeated reference. Keep it in place while you try different kick placements; changing one row at a time makes each edit easier to hear.'],
      ['Use the second bar as a variation', 'The step sequencer shows two bars of sixteen steps each. Keep the first bar simple, then add or remove a kick or hat hit in the second bar. This creates a clear A/B feel while keeping the loop easy to follow.'],
      ['Balance kick and bass steps', 'The bass row is a short synthesized tone, not a full bass instrument. Try matching its hits to the kick, then remove a bass step if the low end feels too crowded. The sounds are generated locally in your browser.']
    ], tip: 'For a quick experiment, leave the snare unchanged, remove one kick hit, and play the loop again. Compare the groove before editing the hats.',
    faq: [['Is this a full hip-hop production app?', 'It is a small drum-pattern sketchpad. It does not arrange a full track, load sample recordings, or generate chords and melody.'], ['Does the beat name generate the hip-hop beat?', 'No. The current pattern comes from the selected style and energy. The beat name is only a label.'], ['What BPM should a boom bap hip-hop beat use?', 'Boom bap sketches commonly sit between 85 and 95 BPM. The beat template library includes Pocket Drifter (88 BPM), Dusty Backbeat (82 BPM) and Late Night Loop (94 BPM) as starting points.']],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: 'house-beat-maker', style: 'house', name: 'House', title: 'House Beat Maker Online — Build a Four-on-the-Floor Sketch',
    description: 'Start a house drum pattern in your browser. Edit a steady four-on-the-floor kick, clap, snare and offbeat hats in a two-bar grid.',
    lead: 'Use a steady kick pattern as the foundation of a house beat sketch, then edit the clap and hats to change how the two-bar loop moves.',
    sections: [
      ['Begin with the kick pulse', 'Choose House and generate the preset. Its kick marks four evenly spaced quarter-note positions in each bar: steps 1, 5, 9, and 13 on the 16-step row. Keep or remove hits to test a different pulse.'],
      ['Add contrast with hats and clap', 'The preset places closed hats between the main kick positions and layers clap with the snare backbeat. Toggle any cell to simplify the groove or add a different accent. Listen after each change so the kick remains easy to follow.'],
      ['Make a two-bar phrase', 'The sequencer contains two bars. Use the first as your base pattern and change a few cells in the second bar for a variation. Tempo is adjustable from 60 to 160 BPM; choose a value by listening to what suits your track.']
    ], tip: 'If the pattern feels too busy, remove a few hat hits before changing the kick. A steady kick can make smaller edits elsewhere easier to compare.',
    faq: [['Does this house beat maker export audio?', 'Yes. Download a browser-synthesized WAV or export the pattern as MIDI.'], ['Can I customize the house pattern?', 'Yes. Click a step in any instrument row to turn that hit on or off.'], ['What is four-on-the-floor?', 'Four-on-the-floor means the kick plays on every quarter note: steps 1, 5, 9 and 13 in each bar of the grid. The House preset starts from that pulse, and the four-on-the-floor guide breaks down why it works.']],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: 'afrobeat-beat-maker', style: 'afro', name: 'Afrobeat', title: 'Afrobeat Beat Maker Online — Sketch a Syncopated Groove',
    description: 'Explore an Afrobeat-influenced drum pattern in a browser step sequencer. Edit syncopated kick and bass accents, snare, clap and hats.',
    lead: 'Start with an Afrobeat-influenced two-bar rhythm sketch, then adjust the offbeat kick and bass accents until the pattern feels right to you.',
    sections: [
      ['Listen for the accents', 'Choose Afrobeat in the style menu and generate a pattern. The preset places some kick and bass hits between the main quarter-note positions, creating a starting point with more movement than a straight pulse.'],
      ['Edit one layer at a time', 'Keep the snare and clap steady while you move a kick hit, then listen again. Next, try changing a hat step. Editing one instrument row at a time helps you hear which layer changes the groove.'],
      ['Treat the preset as a sketch', 'Afrobeat covers many musical traditions and arrangements. This preset is only a simple browser-generated rhythm exercise, not a representation of the full genre. The sounds are synthesized locally and can be edited on the 32-step grid.']
    ], tip: 'Try removing one kick hit in the first bar and placing it on a nearby offbeat step. Keep the second bar unchanged as a reference while you compare.',
    faq: [['Does this represent every Afrobeat style?', 'No. It is one simple rhythm preset for experimentation; the genre includes a much wider range of sounds and musical traditions.'], ['Is this pattern generated by AI?', 'No. The current preset is created locally from the selected style and energy.'], ['What BPM should an afrobeat pattern use?', 'Afrobeat-influenced sketches often sit between 95 and 115 BPM depending on the tradition you are referencing. Generate the preset, play the loop, and adjust the tempo by ear — the studio accepts any value from 60 to 160.']],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: '808-beat-maker', style: 'trap', name: '808', crumb: '808 beat maker',
    title: '808 Beat Maker Online — Sketch 808 Bass and Drum Patterns',
    description: 'Sketch an 808-style beat in your browser. Edit the 808 bass row, kick, snare and hats on a two-bar grid, then export MIDI or WAV. Free, no sign-up.',
    lead: 'Build an 808-flavored beat sketch one step at a time. Start from a trap preset, keep the kick and the 808 bass row working together, and leave space for hi-hat movement.',
    sections: [
      ['Lock the 808 row to the kick', 'Choose Trap in the style menu and generate a starting pattern. The 808 row is a synthesized sub-bass tone: begin by keeping its hits on the same steps as selected kick hits, then remove one and listen. When bass and kick land together, the low end reads as one motion.'],
      ['Pick the 808 synth kit', 'The synth kit menu includes an 808 kit with a deeper kick and a grittier bass voice. You can also open a track row and choose a different voice for that track alone; every voice can be previewed before you commit to it. All sounds are generated locally in your browser.'],
      ['Give the pattern room', 'Load the Half-Time 808 template from the beat template library to hear a sparse trap sketch at 140 BPM. Notice how few hits it needs: a half-time snare, a low bass note, and open space. Add hi-hat bursts on neighbouring steps only after the skeleton feels solid.']
    ], tip: 'If you are listening on a phone, keep the 808 row on. The bass voice includes an extra overtone so the note stays audible on small speakers, which makes it easier to judge the rhythm before you export.',
    faq: [['Does this use real 808 samples?', 'No. The 808 row is a synthesized bass tone generated in your browser, not a sampled 808 instrument. Export the pattern as MIDI and trigger your own 808 samples in a DAW.'], ['What tempo should an 808 beat use?', 'Trap-style 808 sketches often sit between 130 and 150 BPM. The tempo presets include a Trap option at 140 BPM, and you can type any value from 60 to 160.']]
  },
  {
    slug: 'online-drum-machine', style: 'hiphop', crumb: 'Online drum machine', h1Suffix: 'program it step by step', ctaLabel: 'Open the full drum machine',
    customBody: `<section><h2>Play the drum sounds</h2><p>Tap Kick, Snare or Hat to hear each voice. Play the loop, then try tapping a snare just before beat four. Turn on step 12 to keep that hit in the loop. Scroll sideways for later steps on mobile.</p></section><section><h2>Record a bar</h2><p>Download WAV saves the programmed hits, excluding live taps. For counting exercises try the <a href="/online-drum-sequencer/">16-step sequencer</a>. The full studio starts a separate two-bar beat with eight tracks, mixing and MIDI export.</p></section>`,
    title: 'Free Drum Machine Online — Browser Step Sequencer',
    description: 'Play a free online drum machine. Tap kick, snare and hi-hat pads, program a repeating beat, adjust the tempo and save your loop as WAV.',
    lead: 'Tap the drum names to play live, or switch on numbered hits to repeat them. No install or sign-up.',
    faq: [['Can I play without a loop?', 'Yes. Tap the three drum names while stopped to play individual sounds.'], ['Can I use it on my phone?', 'Yes. Scroll the grid sideways to reach all 16 steps. Use a browser with Web Audio support.']],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: 'beat-generator', crumb: 'Beat generator', h1Suffix: 'a preset, then your edits', ctaLabel: 'Open the beat generator', ctaHref: '/#studio',
    title: 'Beat Generator — Build Editable Beats from Style Presets',
    description: 'Generate a starter beat from five style presets, then edit every step. A free template-based beat generator in your browser — no AI model, no sign-up.',
    lead: 'This beat generator builds a two-bar starter pattern from a style and energy preset, then hands you the grid: change any step, swap sounds, set swing, and export when it fits.',
    sections: [
      ['Pick a style and an energy', 'Choose Hip-hop, Trap, Lo-fi, House or Afrobeat, then set the energy to Chill, Steady or High. Each combination loads a different local two-bar rhythm preset. If you prefer named starting points, the beat template library offers fifteen ready patterns you can load and hear instantly.'],
      ['Edit the generated pattern', 'Nothing is locked after generation. Click or drag across the 32-step grid to add or remove hits, Shift-click for accents, drag the tempo between 60 and 160 BPM, and add swing to delay alternating steps. Undo and redo keep every edit reversible.'],
      ['What this generator is — and is not', 'This is a template-based beat generator: it selects local rhythm presets by style and energy. It does not run an AI model, does not generate melodies or full songs, and the beat name is only a label. When the sketch is right, export MIDI to continue in a DAW or WAV to keep the browser sound.']
    ], tip: 'Generate a pattern, then change exactly one thing — one kick step, five BPM, a little swing — and play it again. Small, single edits teach you more about groove than rewriting the whole grid.',
    faq: [['Is this an AI beat generator?', 'No. It combines local style and energy presets in your browser. No AI model is connected, and no text prompt controls the rhythm.'], ['Is the beat generator free to use?', 'Yes. It is free, runs in your browser, and needs no account. Export MIDI or WAV of what you build.']]
  },
  {
    slug: 'drill-beat-maker', style: 'drill', crumb: 'Drill beat maker', h1Suffix: 'an off-kilter starting point',
    title: 'Drill Beat Maker Online — Sketch an Off-Kilter Groove',
    description: 'Sketch a drill-influenced beat in your browser. Half-time snare, syncopated kick, and an 808 row that shadows it on a two-bar grid. Free, no sign-up.',
    lead: 'Build a drill sketch from a preset that already has the genre’s signatures: one late snare, a kick that lands off the strong beats, and an 808 row locked to it.',
    sections: [
      ['Start from the drill preset', 'Choose Drill in the style menu and set the tempo near 142 BPM using the tempo presets. The generated pattern carries the drill feel in miniature: the snare lands once late in the bar, the kick sits on and around the strong beats, and the 808 row repeats the kick’s moves.'],
      ['Give the 808 its slides — later', 'Drill 808s glide between notes, and this editor plays one synthesized bass tone, so it cannot slide. What you can practice here is placement: which kick hits the bass follows, and where it stops to breathe. Export the pattern as MIDI and assign a real sliding 808 instrument in your DAW.'],
      ['Keep the hats skippy', 'Drill hats are busy but not uniform. After generating, thin the closed-hat row, then add two or three hits on neighbouring steps for a skip. Raising the energy setting adds more hat movement automatically if you want a busier starting point.']
    ], tip: 'Mute everything except kick and snare and listen to just those two rows. If the skeleton still feels like drill, the rest is decoration; if it does not, move one kick hit before touching anything else.',
    faq: [['What BPM is a drill beat?', 'Most drill sits between roughly 138 and 145 BPM. The tempo presets include a Drill option at 142 BPM.'], ['Does this make the sliding 808 sound?', 'No. The 808 row is a single synthesized tone with no pitch glide. Sketch the rhythm here, then export MIDI and use a sliding 808 instrument in your DAW.']]
  },
  {
    slug: 'reggaeton-beat-maker', style: 'reggaeton', crumb: 'Reggaeton beat maker', h1Suffix: 'start from the dembow shell',
    title: 'Reggaeton Beat Maker Online — Start From the Dembow Pattern',
    description: 'Make a reggaeton beat in your browser. The preset loads the classic dembow rhythm — steady kick, syncopated snare shell — on a two-bar grid you can edit.',
    lead: 'The dembow rhythm is the backbone of reggaeton: a steady kick with that unmistakable syncopated snare shell. Load it, hear it, then move it around the grid until it is yours.',
    sections: [
      ['Hear the shell first', 'Choose Reggaeton in the style menu, set the tempo near 96 BPM (the Dembow preset in the tempo menu), and press Play. The kick marks a steady pulse while the snare plays the syncopated dembow figure around it — the pattern the whole genre is built on.'],
      ['Move the snare, keep the feel', 'Try shifting one snare hit a step earlier or later and listen. The dembow shell is sturdy: small moves keep the feel, big moves break it. This is the fastest way to learn what the rhythm actually is — by feeling where it stops being itself.'],
      ['Build around it', 'Once the shell feels right, add percussion on the off-steps, keep hats sparse, and let the 808 row shadow the kick like the preset does. Two bars are enough: most reggaeton grooves repeat with tiny variations, and the second bar is where you put yours.']
    ], tip: 'Solo the snare row and clap along with it until you can predict the next hit. Then unsolo everything — you will hear the whole pattern differently once the shell is in your body.',
    faq: [['What is the dembow pattern?', 'It is the syncopated snare-and-kick rhythm at the core of reggaeton. This tool loads it as the Reggaeton preset so you can hear and edit it directly on the grid.'], ['What BPM is reggaeton?', 'Most reggaeton sits between roughly 88 and 100 BPM. The tempo presets include a Dembow option at 96 BPM.'], ['Can I make a reggaeton beat online for free?', 'Yes. Load the dembow preset, edit it on the two-bar grid, and export MIDI or WAV — all free, with no account or install.']],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: 'keyboard-drum-machine', style: 'hiphop', crumb: 'Keyboard drum machine', h1Suffix: 'your keys are the pads', ctaLabel: 'Open the drum machine', ctaHref: '/#studio',
    title: 'Keyboard Drum Machine — Play Drums Online Free With Number Keys',
    description: 'Play drums online for free with your computer keyboard: number keys 1–8 trigger kick, snare, clap, hats, percussion and 808 live in your browser. No sign-up.',
    lead: 'Number keys 1 to 8 are your pads. Each key triggers one of the eight synthesized voices instantly — jam a groove, then paint the steps you just found onto the grid.',
    sections: [
      ['Eight keys, eight voices', 'Open the beat maker and press 1 through 8. The keys follow the track order in the grid: 1 is the kick, 2 the snare, 3 the clap, 4 and 5 the closed and open hats, 6 and 7 the percussion and ride, and 8 the 808 bass. Each hit respects the track’s volume and mute settings, so your mixer moves apply while you play.'],
      ['From jamming to a pattern', 'Play a rhythm with the keys until something feels good, then click the same rhythm into the grid step by step. Keys for the feel, grid for the precision — that loop is how a lot of drum programming actually gets done. Holding a key repeats the hit like a roll.'],
      ['Keys and shortcuts together', 'Space starts and stops the loop, so you can jam over your own playback. The keys only trigger sounds while you are not typing in a text field, and they never conflict with undo, redo, or the arrow-key track selection — see the keyboard map under the How to edit button.']
    ], tip: 'Set the style to Drill or Reggaeton, press Play, and jam answer phrases with the number keys over the loop. Playing against a steady pattern trains timing faster than playing alone.',
    faq: [['Do the keys work while the beat is playing?', 'Yes. Press Space to start the loop, then play along with number keys 1–8 on top of it.'], ['Which key plays which drum?', 'The keys follow the grid order: 1 kick, 2 snare, 3 clap, 4 closed hat, 5 open hat, 6 percussion, 7 ride, 8 808 bass. The map is also listed in the help dialog.'], ['Can I play drums online for free?', 'Yes. The keyboard pads and the full step sequencer are free in your browser — no download, no account. Export what you play as MIDI or WAV.']],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: 'how-to-make-a-beat', style: 'hiphop', crumb: 'How to make a beat', name: 'beat',
    h1Suffix: 'free guide, no sign-up', ctaLabel: 'Open the beat maker', ctaHref: '/#studio',
    eyebrow: 'FREE GUIDE · NO SIGN-UP',
    heroVideo: '/assets/demo.webm?v=', heroVideoMp4: '/assets/demo.mp4?v=', heroPoster: '/assets/demo-poster.webp?v=', heroImageAlt: 'Short tour of the studio: a starter pattern loads, steps are tapped to reshape it, and the loop keeps playing',
    title: 'How to Make a Beat in Three Steps — Free, No Sign-Up',
    description: 'The three-step method for making a beat: pick a style, edit the two-bar grid, export the file. A free browser beat maker — no account, no install.',
    lead: 'Making a beat is three moves: start from a style preset, edit the two-bar grid until it grooves, and export it. Every step below happens in the free online beat maker — no account, no download. The method is small enough to run in the spare minutes of a day.',
    sections: [
      ['Step 1 · Pick a starting style', 'First time here? Run the full <a href="/blog/how-to-make-beats-online/">How to make beats online walkthrough</a> once — it explains every control in order — then keep this page as the repeat routine. The routine itself starts small: open the studio and choose one of fifteen named templates, or set a style — Hip-hop, Trap, Drill, Lo-fi, House, Reggaeton, Afrobeat — plus an energy level: Chill, Steady, or High. Each combination loads a real two-bar pattern played by eight synthesized voices. Press Play and listen before changing anything; the preset is your reference point.'],
      ['Step 2 · Make it yours on the grid', 'The 32-step grid holds two bars. Click or drag to add and remove hits, Shift-click to accent a hit so it plays louder, and swap any track’s voice from its row menu. Set the tempo between 60 and 160 BPM, add swing to loosen the timing, and lean on undo when an edit goes wrong. Save a copy keeps the beat in this browser; Copy share link packs the whole pattern into a URL.'],
      ['Step 3 · Take it with you', 'When the loop feels finished, export MIDI — one track per instrument, ready for your DAW — or download a WAV of the browser-synthesized sound. That file is yours to use in your own songs, wherever they end up.']
    ],
    tip: 'Make one edit at a time — a single kick move, five BPM, a little swing — and listen after each change. Small, single edits are how a preset becomes your beat.',
    faq: [
      ['Is it really free with no sign-up?', 'Yes. The full studio is free: all fifteen templates, every editing control, and MIDI/WAV export, with no account. Saved beats stay in your browser storage on your device.'],
      ['Do I need to install anything?', 'No. It runs in a modern browser. On phones, use the arrow buttons to reach every step; rotate for a wider editing view. On shorter screens, use Drums or Perc + 808 to choose the instruments.'],
      ['Can I use the beat I make in my own song?', 'Yes — the pattern you program is your work, free to use in personal and commercial projects. The licenses page spells out exactly what that covers.']
    ],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: 'drum-patterns', style: 'hiphop', crumb: 'Drum patterns', name: 'drum patterns',
    h1Suffix: 'free library, load and play', ctaLabel: 'Open the pattern library', ctaHref: '/#beat-templates',
    eyebrow: 'PATTERN LIBRARY · 15 STARTERS',
    title: 'Drum Patterns — Free Library, Load and Play',
    description: 'Fifteen free two-bar drum patterns to load and play: hip-hop, trap, drill, lo-fi, house, reggaeton and afrobeat starters, each editable on the 32-step grid.',
    lead: 'A library of two-bar drum patterns for the free online beat maker: fifteen named starters across seven styles, every one editable on the grid, with breakdowns for the ones worth studying.',
    customBody: `
      <section>
        <h2>Load a pattern by style</h2>
        <p>Every starter below is a two-bar pattern on the 32-step grid. Open the template library, press <strong>Load &amp; play</strong>, and the pattern lands on the grid ready to edit.</p>
        <ul>
          <li><strong>Hip-hop:</strong> <a href="/#beat-templates">Pocket Drifter</a> (88 BPM) · <a href="/#beat-templates">Dusty Backbeat</a> (82 BPM) · <a href="/#beat-templates">Late Night Loop</a> (94 BPM) — study it in the <a href="/blog/boom-bap-drum-pattern/">boom bap breakdown</a></li>
          <li><strong>Trap:</strong> <a href="/#beat-templates">Half-Time 808</a> (140 BPM) · <a href="/#beat-templates">Minimal Bounce</a> (132 BPM) · <a href="/#beat-templates">Hat Roll Study</a> (148 BPM) — pattern guides: <a href="/blog/hi-hat-rolls-tutorial/">hat rolls</a> · <a href="/blog/snare-rolls-tutorial/">snare rolls</a> · <a href="/blog/half-time-drums-explained/">half-time</a></li>
          <li><strong>Drill:</strong> the <a href="/?style=drill#studio">Drill style preset</a> (142 BPM) carries the off-kilter drill shell</li>
          <li><strong>Lo-fi:</strong> <a href="/#beat-templates">Rain Window</a> (76 BPM) · <a href="/#beat-templates">Tape Loop</a> (84 BPM) · <a href="/#beat-templates">Soft Crate</a> (90 BPM)</li>
          <li><strong>House:</strong> <a href="/#beat-templates">Four on the Floor</a> (124 BPM) · <a href="/#beat-templates">Deep Pulse</a> (120 BPM) · <a href="/#beat-templates">Late Club</a> (128 BPM) — study it in <a href="/blog/four-on-the-floor-beat/">four-on-the-floor explained</a></li>
          <li><strong>Reggaeton:</strong> the <a href="/?style=reggaeton#studio">Reggaeton preset</a> (96 BPM) loads the dembow shell — study it in the <a href="/blog/dembow-rhythm-explained/">dembow breakdown</a></li>
          <li><strong>Afrobeat:</strong> <a href="/#beat-templates">Cross Rhythm</a> (102 BPM) · <a href="/#beat-templates">Open Pocket</a> (108 BPM) · <a href="/#beat-templates">Soft Bounce</a> (96 BPM) — study them in the <a href="/blog/afrobeat-percussion-patterns/">percussion patterns guide</a></li>
          <li><strong>808 practice:</strong> <a href="/blog/808-patterns-for-beginners/">three 808 placements to drill</a> · <a href="/blog/808-slide-tutorial/">adding slides in your DAW</a></li>
        </ul>
      </section>
      <section>
        <h2>Wake up any pattern</h2>
        <p>A loaded template is a starting point, not a finished loop. The moves that change the most with the least editing: shift two or three closed-hat hits onto the offbeats, move one kick a step early, accent the hits a real drummer would lean into, and make the second bar answer the first instead of repeating it. The <a href="/blog/make-a-beat-bounce/">bounce guide</a> walks through each move.</p>
      </section>
      <section class="guide-note">
        <h2>Original, synthesized, editable</h2>
        <p>These patterns are original arrangements played with browser-synthesized voices — no sample packs, no licensing chains. Whatever you program with them is yours to use; the licenses page spells out the details. Loading a template only places hits on the grid, so nothing about it is locked.</p>
      </section>
      ${drumPatternSections()}`,
    faq: [
      ['Are these drum patterns royalty-free?', 'Yes. The patterns are original arrangements played with synthesized sounds — no sample recordings behind them. Whatever you program with them is yours to use, including commercial work.'],
      ['Do the patterns work on a phone?', 'Yes. On phones, use the arrow buttons to reach all 32 steps. Every template remains editable. On shorter screens, switch between Drums and Perc + 808; rotate your phone for a wider editing view.'],
      ['Can I edit a pattern after loading it?', 'Every step of it. Loading a template only places hits on the grid; from that moment it behaves exactly like a pattern you built from scratch.'],
      ['What is a two-bar drum pattern?', 'A two-bar pattern is two bars of music shown as one loop of 32 steps — sixteen per bar. The first bar states the groove and the second usually answers it with one or two moved hits.'],
      ['How do I switch a pattern from one style to another?', 'Keep the kick and snare skeleton, then move accents, shift a few hat hits onto the offbeats, and add swing. The switching section above walks through the three moves.'],
      ['Which drum pattern should a beginner start with?', 'Four on the floor or boom bap. Both repeat steadily enough that you can hear what every edit does, and both load into the free beat maker in one click.']
    ],
    updated: 'November 29, 2026', updatedIso: '2026-11-29'
  },
  {
    slug: 'beat-making-tips-for-kids', style: 'hiphop', crumb: 'Beat making tips for kids', name: 'kids',
    h1Suffix: 'a first beat, together, for free', ctaLabel: 'Open the free beat maker', ctaHref: '/#studio',
    eyebrow: 'KIDS & FAMILIES · FREE',
    title: 'Beat Making Tips for Kids — A Free First-Beat Guide for Families',
    description: 'Beat making tips for kids: pick a slow BPM, keep the drums simple, hold the beat steady, and try it hands-on in the free browser beat maker — no sign-up, no install.',
    lead: 'Kids learn beats fastest by doing: choose a slow tempo, keep the drum pattern small, keep it steady, and change one thing at a time. Every tip below works in the free browser beat maker — no account, no download, nothing to buy.',
    sections: [
      ['Start slow: pick a BPM kids can feel', 'Set the tempo between 70 and 90 BPM before anything else. A slow beat gives young ears time to hear each drum land, and it is easier to clap along. The tempo presets include Laid-back at 72 BPM and Boom bap at 84 BPM; press Play and clap with the loop to check the speed feels right before editing anything.'],
      ['Keep the drum pattern simple', 'A good first beat needs only two rows: a kick and a snare. Keep the snare on the steady backbeat — beats two and four — and place just two or three kicks per bar. Load a starter like Pocket Drifter (88 BPM) or Four on the Floor (124 BPM) so the pattern is already playable, then change one hit at a time and listen after every change.'],
      ['Hold the beat steady', 'The secret kids discover quickly: a steady beat sounds better than a busy one. If the pattern starts to feel crowded, remove hits instead of adding them. Leave space around the kick so each hit can be heard, and try moving one hit in the second bar for a small surprise — one change is enough to keep a loop interesting.'],
      ['Make it hands-on with the free beat maker', 'The fastest way to learn these tips is to try them: open the free browser beat maker and let the kids press the number keys 1 to 8 — each key plays a different drum sound like a video-game pad. Then edit the same rhythm on the grid, tap a square to hear it change, and press Play to hear the whole loop. Everything runs in the browser, so it works on the family laptop or tablet with nothing to install. When the beat making moves into a classroom setting, the <a href="/how-to-beat-making-for-elementary-students/">how to beat making for elementary students</a> guide turns these same tips into five progressive class exercises.'],
      ['Keep the results', 'Save a copy keeps today\u2019s beat in the browser for the next session, and Copy share link turns it into a link the whole family can open. When the beat feels finished, export it as MIDI to keep working on it in another music app later. The sounds are synthesized in the browser, so the beats kids make are theirs to keep and use.']
    ],
    tip: 'Cap each session at three edits: move one kick, change the tempo by five BPM, add a little swing — and listen after each change. Small, single edits are how kids learn what a beat is made of.',
    faq: [
      ['What age is beat making good for?', 'About six and up. The grid is visual and reading is not required — younger kids love the number-key pads, while older kids can edit the grid, add accents, and experiment with swing.'],
      ['Is the beat maker free for kids to use?', 'Yes. The studio is free to use in the browser with no account and no install, and saved beats stay on the device. Nothing in the free tool pushes a purchase.'],
      ['What BPM should a kid\u2019s first beat use?', 'Between 70 and 90 BPM. The Laid-back preset (72 BPM) and the Boom bap preset (84 BPM) are both easy to clap along with and leave room to hear every drum.']
    ],
    updated: 'December 10, 2026', updatedIso: '2026-12-10'
  },
  {
    slug: 'how-to-beat-making-for-elementary-students', style: 'hiphop',
    crumb: 'How to beat making for elementary students',
    h1Suffix: 'a free classroom guide, no sign-up', ctaLabel: 'Open the free beat maker', ctaHref: '/#studio',
    eyebrow: 'ELEMENTARY CLASSROOMS · FREE',
    title: 'How to Beat Making for Elementary Students — Free Classroom Guide',
    description: 'How to beat making for elementary students: five progressive classroom exercises on a free browser beat maker, from a four-beat drum pattern to a simple bass-line groove — no accounts, no installs.',
    lead: 'How to beat making for elementary students, step by step: why rhythm comes first, how to start free in the browser, five progressive classroom exercises that build from a four-beat drum pattern to a simple groove, and the tips that keep the session running. Every exercise below runs in the free beat maker on this site — no accounts, no installs, nothing to buy.',
    customBody: `
      <section>
        <h2>Why teach beat making to elementary students</h2>
        <p>Elementary students already carry a steady beat inside them — they clap, skip, and count along to music without being asked. Beat making turns that instinct into a hands-on lesson: press Play and a real groove plays immediately, and every tap on the grid changes something students can hear right away. In a classroom it anchors a music period without a single instrument; after school it runs as a club activity on any laptop or tablet. Because the grid is visual and the free tool needs no account, students from about grade 2 up can all join the same session — and nothing inside the tool pushes a purchase at them.</p>
      </section>
      <section>
        <h2>Start free with the beat maker on this site</h2>
        <p>The main tool for this lesson is the <a href="/#studio">free beat maker on this site</a>: a two-bar step grid with eight synthesized sounds, tempo and swing controls, and undo for every edit. It runs entirely in the browser, so one projector or a cart of shared devices is enough — no installs, no accounts for minors, no ads inside the tool, and sounds are synthesized locally so nothing downloads through the school filter. Load a named starter such as Four on the Floor (124 BPM) from the <a href="/">beat maker home page</a> and the class has a playable groove in under a minute. Everything this guide describes sits on the free tier; the optional paid upgrade is an adult decision made deliberately, and the classroom flow never touches it.</p>
      </section>
      <section>
        <h2>Five progressive classroom exercises</h2>
        <p>Run the five exercises in order across one or several sessions. Each adds exactly one new idea, and each ends with something the class can play out loud.</p>
        <ol>
          <li><strong>Exercise 1 · The four-beat drum pattern.</strong> Load Four on the Floor, press Play, and have the class clap the four even kick hits — beats one, two, three, four. This steady-beat anchor is the foundation every later exercise builds on; ten minutes of clapping and counting here is not wasted time.</li>
          <li><strong>Exercise 2 · Add the backbeat snare.</strong> Point out the snare landing on beats two and four. Remove it, play the loop, and let students describe what went missing — then put it back. “Which beats does the snare live on?” is the question of the day.</li>
          <li><strong>Exercise 3 · Move the hats.</strong> Show how shifting two or three closed-hat hits onto the offbeats makes the same pattern feel bouncy. Let one student move a hat while the class votes keep-or-revert after a listen. Undo makes every vote safe to lose.</li>
          <li><strong>Exercise 4 · Make bar two answer bar one.</strong> Change exactly one hit in the second bar — a kick moved a step early, one accented snare — and listen to how the loop stops feeling like a copy of itself. This is arrangement thinking in miniature.</li>
          <li><strong>Exercise 5 · Add a simple bass line.</strong> Place 808-bass hits on the same steps as some kicks in the <a href="/#studio">free beat maker</a>, then remove one and hear the groove breathe. There is no pitch on the grid — that honesty is the point: students learn placement first, and export the pattern as MIDI when a later DAW lesson adds real notes and melody.</li>
        </ol>
      </section>
      <section class="guide-tip">
        <h2>Common issues and quick fixes</h2>
        <p><strong>The pattern feels crowded:</strong> remove hits instead of adding them — the grid rewards subtraction. <strong>Two students, one device:</strong> put one on the number keys 1–8 as live drum pads while the other edits the grid, then swap. <strong>The tempo feels too fast to follow:</strong> drop to 76–90 BPM before changing anything else; slow beats teach faster. <strong>A student deletes everything:</strong> undo restores it in one click — say so out loud early, because it licenses brave edits. For a ready-made structure around these exercises, the <a href="/blog/beat-making-lesson-plan-for-teachers/">45-minute lesson plan for teachers</a> maps them onto a full class period.</p>
      </section>
      <section class="guide-note">
        <h2>What this guide covers — and what it does not</h2>
        <p>Everything described — templates with their BPMs, the 32-step grid, accents, undo, saving, share links, and MIDI/WAV export — is part of the free tier and was checked against the shipped tool. It teaches rhythm, not melody or full-song arrangement; pitched work continues in a DAW after MIDI export. No accounts are created for students and nothing is collected from them; the <a href="/privacy/">privacy policy</a> spells out exactly what is and is not stored.</p>
      </section>`,
    faq: [
      ['Is the beat maker free for elementary students to use?', 'Yes. The studio is free in the browser with no account and no install, and saved beats stay on the device. Nothing in the free tool pushes a purchase — the optional Pro upgrade is an adult decision made deliberately on the pricing page.'],
      ['Do students need to read music?', 'No. The grid is visual — a bright square means the sound plays — and the number keys 1 to 8 let younger students play the eight drum sounds without reading anything.'],
      ['What grade levels does this suit?', 'About grade 2 and up for grid editing; K–2 classes can stay on the number-key pads and the clapping exercises. Slower templates between 76 and 90 BPM work best for younger groups.'],
      ['Can the class keep what they make?', 'Yes. Save a copy keeps each beat in that browser for the next session, Copy share link turns it into a URL for the class page, and MIDI export archives the notes for a later DAW lesson.']
    ],
    updated: 'December 10, 2026', updatedIso: '2026-12-10'
  },
  {
    slug: 'license', style: 'hiphop', crumb: 'Licenses', name: 'licenses',
    h1Suffix: 'what you can do with your beats', ctaLabel: 'Make a beat now', ctaHref: '/#studio',
    eyebrow: 'USAGE RIGHTS',
    title: 'Licenses — What You Can Do With Your Beats',
    description: 'What you can do with beats made in the free browser studio: use them in songs, videos and commercial work, no credit required. Pro licensing explained plainly.',
    lead: 'Short version: the beats you make with this free beat maker are yours. Use them in songs, videos, and games, commercially or not, with no credit required. Every kit is our own work — synthesized live or rendered in-house — so there is nothing third-party to clear.',
    sections: [
      ['Your patterns are yours', 'Everything you program on the grid — every hit, accent, tempo and swing choice — is your creative work. Use it in songs, beats for other artists, video soundtracks, games, or anything else, including commercial releases. No attribution to aibeatmaker.org is required; a mention is always appreciated but never a condition.'],
      ['Kit-by-kit licensing', 'Every kit is produced in-house, so no sound carries a third-party royalty chain: <strong>Free kits</strong> (Studio, Dusty, Bright, 808, plus every standard per-track voice) — original synthesized sounds, free for personal and commercial use, no attribution required. <strong>Pro synth kits</strong> (808 Deluxe, Tape, Drill, Club, Boom Bap) — original synthesized sounds, licensed for commercial use under your Beatmaker Pro license. <strong>Sample Pack Vol.1</strong> — sample one-shots rendered in-house from layered synthesis (no third-party recordings), licensed for commercial use under your Beatmaker Pro license. Your receipt email and key are your certificate; export the pattern as MIDI to trigger your own samples in a DAW — those follow your sample library’s rules, not ours.'],
      ['The Beatmaker Pro license', 'Pro is a $19 one-time purchase for a lifetime license (new users currently get 50% off with code WSL7DAP6 at checkout — $9.50): removal of the 30-beat local save cap (browser storage limits apply), 24-bit WAV export, and six exclusive kits — five synth kits (808 Deluxe, Tape, Drill, Club, Boom Bap) plus the rendered «Sample Pack Vol.1», royalty-free for commercial use under our license. A license key unlocks Pro in your browser — no account, no subscription. The <a href="/pricing/">pricing page</a> has the full Free-vs-Pro comparison, and the billing section of the terms covers refunds.'],
      ['What you may not do', 'The tool itself — the site, its code, and the template library as a product — is not yours to resell, redistribute, or rebrand as your own service. Everything about your own musical output is covered above. The formal version of both halves lives in the terms of use.']
    ],
    tip: 'Export your finished pattern as MIDI before closing the tab. The file is your work product — it reloads into any DAW, and it documents exactly what you built.',
    faq: [
      ['Can I sell beats I make with this tool?', 'Yes. A pattern you program is your creative work — sell it, license it to artists, or use it in client work. What you cannot sell is the tool itself, or a copy of this site presented as your own product.'],
      ['Do Pro beats sound different from Free beats?', 'Pro removes the 30-beat local save cap (browser storage limits apply) and adds 24-bit WAV export plus six extra kits (808 Deluxe, Tape, Drill, Club, Boom Bap and the rendered «Sample Pack Vol.1») with their own per-track voices. The free tool carries the full grid and all standard voices — Pro is sound, convenience and fidelity, not a creativity unlock.'],
      ['What happens to my Pro license after a refund?', 'Per the refund terms, a refunded Pro license is considered void. The free tool keeps working exactly as before, with no loss to anything you made on the free tier.']
    ],
    updated: 'December 6, 2026', updatedIso: '2026-12-06'
  },
  {
    slug: 'updates', style: 'hiphop', crumb: 'Updates', name: 'updates',
    h1Suffix: 'what’s new on Beatmaker', ctaLabel: 'Open the studio', ctaHref: '/#studio',
    eyebrow: 'CHANGELOG',
    title: 'Updates — What’s New on Beatmaker',
    description: 'What has shipped on aibeatmaker.org: the Pro lifetime license, automatic key delivery through Waffo checkout, pattern guides, and the two-bar studio itself.',
    lead: 'A short, honest changelog for the free beat maker: what shipped, when, and who it matters for. Features land on this page when they are live on the site — not before.',
    customBody: `
      <section>
        <h2>December 8, 2026 — A beat-making lesson plan for teachers</h2>
        <p>New guide: a complete <a href="/blog/beat-making-lesson-plan-for-teachers/">45-minute elementary lesson plan</a> — steady-beat warm-up, guided grid editing, pair work, and MIDI export so each class keeps an archive of its patterns. It runs on one projector plus free classroom devices: no accounts, no installs, no ads, nothing collected from students. Grade adaptations run from K–2 pads-only sessions to middle-school genre stations.</p>
      </section>
      <section>
        <h2>December 8, 2026 — Beginner guides split, honest roundup grown</h2>
        <p>The two beginner guides now have separate jobs instead of near-identical titles: the <a href="/blog/how-to-make-beats-online/">how-to-make-beats-online walkthrough</a> is the full first-beat tour, and <a href="/how-to-make-a-beat/">how to make a beat</a> is the three-step method for repeat sessions — each now points to the other. The family guides (parents, new dads, grandparents) open with tool-agnostic direct answers, the 808 slide guide explains the glide technique for any DAW, and the <a href="/blog/best-free-online-beat-makers/">free beat-maker roundup</a> now covers the no-account tools teachers and families actually find — Chrome Music Lab, Incredibox, BeepBox and more — with our own tool labelled and listed like everyone else's.</p>
      </section>
      <section>
        <h2>December 6, 2026 — Sample Pack Vol.1 joins Pro</h2>
        <p>Pro now includes its first <strong>rendered sample kit</strong>: eight one-shots (kick, snare, clap, hats, perc, ride and a long-gliding 808) rendered offline with layered synthesis, saturation and tuned metallic partials — a noticeably fatter, more "produced" texture than the live synth kits. We render every sample ourselves, so the pack is royalty-free for commercial use under our license. Same price: it lands in the existing Pro at no extra cost.</p>
      </section>
      <section>
        <h2>December 6, 2026 — Three new Pro kits</h2>
        <p>Pro grew from two to five exclusive synth kits: <strong>Drill</strong> (tight punch, cold hats, heavy 808), <strong>Club</strong> (bright four-on-the-floor set) and <strong>Boom Bap</strong> (dusty 90s thump). Same price — every new kit lands in the existing Pro at no extra cost, and every voice is synthesized in your browser.</p>
      </section>
      <section>
        <h2>December 6, 2026 — Pro relaunch at $19 with a new-user 50% code</h2>
        <p>Beatmaker Pro returns to its <a href="/pricing/">$19 one-time anchor price</a>, and the first 100 new users get 50% off with code <strong>WSL7DAP6</strong> at checkout ($19 → $9.50). Checkout runs on Waffo and the key is emailed automatically. The full payment chain — checkout, delivery email, and key activation — was verified with a real transaction before checkout reopened.</p>
      </section>
      <section>
        <h2>December 5, 2026 — Pro price update</h2>
        <p>Beatmaker Pro was listed at <a href="/pricing/">$2.99 one-time</a>. Existing $19 purchases keep their Pro rights. New purchases remained paused on this site while payment and license delivery were verified.</p>
      </section>
      <section>
        <h2>November 28, 2026 — A reachable support inbox</h2>
        <p>Support now runs on a real address: <a href="mailto:support@aibeatmaker.org">support@aibeatmaker.org</a>, linked from every page footer. The <a href="/contact/">contact page</a> was rewritten around it — license delivery, refunds, and data deletion requests all have a clear path now.</p>
      </section>
      <section>
        <h2>November 27, 2026 — Pro, checkout, and automatic key delivery</h2>
        <p>Beatmaker Pro launched: a <a href="/pricing/">$19 one-time lifetime license</a> with two exclusive synth kits (808 Deluxe and Tape), unlimited saved beats, and 24-bit WAV export — unlocked by pasting a license key, with no account. Purchases run through Waffo as Merchant of Record, and the license key is emailed automatically after checkout. The privacy policy gained a data-rights section; the terms gained billing and refund sections.</p>
      </section>
      <section>
        <h2>November 22, 2026 — A quicker answer for beginners</h2>
        <p>The <a href="/blog/how-to-make-beats-online/">beginner walkthrough</a> gained a compressed quick-answer section up top, and the homepage now says plainly what it is: a free, easy beat maker with no sign-up.</p>
      </section>
      <section>
        <h2>November 20, 2026 — Ten pattern and rhythm guides</h2>
        <p>A batch of pattern breakdowns shipped: <a href="/blog/hi-hat-rolls-tutorial/">hi-hat rolls</a>, <a href="/blog/what-is-swing-in-music/">swing</a>, <a href="/blog/half-time-drums-explained/">half-time</a>, <a href="/blog/dembow-rhythm-explained/">dembow</a>, <a href="/blog/make-a-beat-bounce/">bounce</a>, <a href="/blog/boom-bap-drum-pattern/">boom bap</a>, <a href="/blog/afrobeat-percussion-patterns/">afrobeat percussion</a>, <a href="/blog/four-on-the-floor-beat/">four on the floor</a>, <a href="/blog/808-slide-tutorial/">808 slides</a>, and <a href="/blog/snare-rolls-tutorial/">snare rolls</a> — plus a <a href="/blog/what-bpm-should-your-beat-be/">tempo guide by style</a>.</p>
      </section>
      <section>
        <h2>November 19, 2026 — 808 patterns and honest roundups</h2>
        <p>New guides: <a href="/blog/808-patterns-for-beginners/">808 patterns for beginners</a>, an honest <a href="/blog/best-free-online-beat-makers/">free online beat makers roundup</a>, and <a href="/blog/ai-beat-makers-what-they-can-do/">what AI beat makers can and cannot do</a>.</p>
      </section>
      <section>
        <h2>November 14, 2026 — Fifteen template starters</h2>
        <p>The template library grew to fifteen named starters across hip-hop, trap, lo-fi, house, and afrobeat — every one editable, with per-track mixing, accents, swing, and keyboard drumming on number keys 1–8.</p>
      </section>
      <section>
        <h2>November 13, 2026 — First public build</h2>
        <p>The two-bar step sequencer went live: 32 steps, eight synthesized voices, MIDI and WAV export, share links, and saved beats in the browser.</p>
      </section>`,
    faq: [
      ['How often does Beatmaker update?', 'Small fixes land continuously; features ship in batches, roughly weekly at the current pace. This page lists the notable ones with dates.'],
      ['Will updates affect my saved beats?', 'No. Saved beats live in your browser’s local storage and load the same way after every update. If a future change ever affects that, it will be announced here first.'],
      ['Where do I report a bug or request a feature?', 'Email support@aibeatmaker.org or use the contact page — bug reports that include browser and device details get fixed fastest.']
    ],
    updated: 'December 8, 2026', updatedIso: '2026-12-08'
  }
];

const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const safeJson = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const outDir = process.argv[2] ?? 'dist';

const updated = 'November 20, 2026';
const updatedIso = '2026-11-20';
const ogImage = 'https://aibeatmaker.org/og.png';
const footerNav = '<nav class="footer-nav" aria-label="Site"><a href="/about/">About</a><a href="/blog/">Blog</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/pricing/">Pricing</a><a href="/contact/">Contact</a><a href="mailto:support@aibeatmaker.org">support@aibeatmaker.org</a></nav>';

for (const page of pages) {
  const slide = page.slug === '808-slide-maker';
  const drums = ['online-drum-machine', 'online-drum-sequencer'].includes(page.slug);
  const instrument = slide || drums ? `<div class="instrument" data-mode="${slide ? 'slide' : 'drums'}">
    ${slide ? '<label>From <select id="from"></select></label> → <label>To <select id="to"></select></label>' : '<div id="pads"></div>'}
    <label>${slide ? 'Glide' : 'Tempo'} <output id="amount">${slide ? 120 : 100}</output> ${slide ? 'ms' : 'BPM'}
    <input id="speed" type="range" ${slide ? 'min="10" max="800" step="10" value="120"' : 'min="60" max="180" value="100"'}></label>
    <button id="listen">${slide ? 'Play slide' : 'Play loop'}</button><button id="save-wave">Download WAV</button>
    </div><script defer src="/wav.js"></script><script defer src="/instruments.js"></script>` : '';
  const canonical = `https://aibeatmaker.org/${page.slug}/`;
  const crumb = page.crumb ?? `${page.name} beat maker`;
  const h1Suffix = page.h1Suffix ?? 'start with a pattern';
  const ctaHref = page.ctaHref ?? `/?style=${encodeURIComponent(page.style)}#studio`;
  const ctaLabel = page.ctaLabel ?? `Open the ${page.name} preset`;
  const pageUpdated = instrument || page.slug === '808-beat-maker' ? 'December 17, 2026' : !['license', 'updates'].includes(page.slug) ? 'December 6, 2026' : page.updated ?? updated;
  const pageUpdatedIso = instrument || page.slug === '808-beat-maker' ? '2026-12-17' : !['license', 'updates'].includes(page.slug) ? '2026-12-06' : page.updatedIso ?? updatedIso;
  // Section bodies are author-controlled prose: escape everything, then restore
  // the whitelisted inline markup (links, bold, italic) the copy relies on.
  const richBody = value => escapeHtml(value)
    .replaceAll(/&lt;(\/?)(a|strong|em)&gt;/g, '<$1$2>')
    .replaceAll(/&lt;a href=&quot;([^&]*?)&quot;&gt;/g, '<a href="$1">');
  const standardBody = page.sections ? [
    ...page.sections.map(([heading, body]) => `<section><h2>${escapeHtml(heading)}</h2><p>${richBody(body)}</p></section>`),
    `<section class="guide-tip"><h2>Try this edit</h2><p>${escapeHtml(page.tip)}</p></section>`,
    `<section><h2>How to use the beat sketchpad</h2><ol><li>Open the ${escapeHtml(ctaLabel.replace(/^Open the /, ''))} from this page.</li><li>Choose an energy, set the tempo, and adjust swing if you want a looser pulse.</li><li>Select <strong>Generate a beat</strong> to create a local pattern from the preset.</li><li>Click grid cells to turn hits on or off, Shift-click a hit to accent it, then press <strong>Play</strong> to listen.</li><li>Download the synthesized sound as WAV or the note pattern as MIDI.</li></ol></section>`,
    `<section class="guide-note"><h2>Prototype limits</h2><p>This is a browser-based pattern sketch, not an AI audio generator. The beat name does not determine the rhythm. Sounds are synthesized locally or, for Pro kits, rendered in-house; MIDI and WAV export are available. The editor loads no third-party sample recordings, does not generate chords, and does not compose a complete song.</p></section>`
  ].join('\n') : '';
  const faq = page.faq.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('\n');
  const breadcrumbs = [{ name: 'Home', item: 'https://aibeatmaker.org/' }, { name: crumb, item: canonical }];
  const structuredData = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: page.title, description: page.description, mainEntityOfPage: canonical, author: { '@type': 'Organization', name: 'Beatmaker Studio', url: 'https://aibeatmaker.org/' }, publisher: { '@type': 'Organization', name: 'Beatmaker Studio', url: 'https://aibeatmaker.org/' }, dateModified: pageUpdatedIso, inLanguage: 'en' },
    { '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.item })) },
    { '@type': 'FAQPage', mainEntity: page.faq.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) }
  ] };
  const breadcrumbNav = `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span aria-current="page">${escapeHtml(crumb)}</span></nav>`;
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="theme-color" content="#11120f">
  <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">
  <link rel="alternate icon" href="/favicon.ico">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Beatmaker">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="aibeatmaker.org — free online beat maker">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ogImage}">
  <title>${escapeHtml(page.title)} | Beatmaker</title>
  <script type="application/ld+json">${safeJson(structuredData)}</script>
  <script type="text/javascript">(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zl4gzdtang");</script>
  <script defer data-domain="aibeatmaker.org" src="https://plausible.shipsolo.io/js/script.js"></script>
  ${page.heroVideo ? `  <link rel="preload" as="image" href="${page.heroPoster}" fetchpriority="high">` : ''}
  <link rel="preconnect" href="https://www.clarity.ms">
  <link rel="preconnect" href="https://plausible.shipsolo.io" crossorigin>
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/dm-sans-latin-var.woff2?v=">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/space-grotesk-latin-var.woff2?v=">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/content.css">
  <script src="/search.js" defer></script>
</head>
<body>
  <header class="topbar"><a class="brand" href="/" aria-label="Beatmaker home"><span class="brand-mark">a</span><span>beat<span class="brand-light">maker</span></span></a><nav><a href="/">Studio</a><a class="nav-active" href="#guide">${escapeHtml(crumb)}</a></nav><div class="top-actions"><span class="beta-label"><i></i> BROWSER PREVIEW</span></div></header>
  <main class="content-main" id="guide">
    ${breadcrumbNav}
    <header class="content-hero"><span class="eyebrow">${escapeHtml(page.eyebrow ?? 'BEAT MAKER GUIDE')}</span><h1>${escapeHtml(crumb)}: <em>${escapeHtml(h1Suffix)}</em></h1><p>${escapeHtml(page.lead)}</p>${instrument}<a class="generate-button content-cta" href="${ctaHref}">${escapeHtml(ctaLabel)} <span aria-hidden="true">→</span></a>${page.heroVideo ? `<figure class="hero-demo"><video poster="${page.heroPoster}" autoplay loop muted playsinline width="880" height="430" aria-label="${escapeHtml(page.heroImageAlt ?? 'Studio demo')}"><source src="${page.heroVideo}" type="video/webm"><source src="${page.heroVideoMp4}" type="video/mp4"></video></figure>` : page.heroImage ? `<figure class="hero-demo"><img src="${page.heroImage}" alt="${escapeHtml(page.heroImageAlt ?? 'Studio demo')}" width="880" height="431"></figure>` : ''}</header>
    <div class="content-body">
      ${!instrument && !['license', 'updates'].includes(page.slug) ? pictureGuide() + rhythmPicture(page.slug) : ''}
      ${page.slug === '808-beat-maker' ? '<section><h2>Need a pitch bend?</h2><p>Use the <a href="/808-slide-maker/">808 slide maker</a> to render a separate bass glide as WAV.</p></section>' : ''}
      ${page.customBody ?? standardBody}
      <section class="guide-meta"><p><strong>Maintained by Beatmaker Studio</strong> · Updated ${pageUpdated}</p><p>This guide describes the controls and locally generated patterns in the browser tool. Genre presets are starting points, not comprehensive definitions of a musical tradition.</p><p>Related guides: ${pages.filter(item => item.slug !== page.slug).map(item => `<a href="/${item.slug}/">${escapeHtml(item.crumb ?? `${item.name} beat maker`)}</a>`).join(' · ')} · <a href="/blog/">All guides and tutorials</a></p></section>
      <section class="faq"><h2>Frequently asked questions</h2>${faq}</section>
    </div>
    <p class="back-link"><a href="/">← Back to the beat maker studio</a></p>
  </main>
  <footer><span>© 2026 Beatmaker Studio</span>${footerNav}<span>Made for the first spark.</span></footer>
</body>
</html>`;
  const directory = join(outDir, page.slug);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), html);
}
