import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const pages = [
  {
    slug: 'trap-beat-maker', style: 'trap', name: 'Trap', title: 'Trap Beat Maker Online — Sketch a Trap Drum Pattern',
    description: 'Sketch a trap drum pattern in your browser. Start from a trap preset, edit the kick, snare, hi-hats and 808 bass, then play your two-bar loop.',
    lead: 'Build a trap drum sketch one step at a time. Start with the kick and snare, add an 808 bass pulse, then use the hi-hat row to shape the movement.',
    sections: [
      ['Start with the backbeat', 'Choose Trap in the style menu and set a tempo that feels right for your idea. The preset places the snare on a steady backbeat across two bars. Keep that anchor while you move or remove kick hits to change the pocket.'],
      ['Make room for hi-hat movement', 'The closed-hat row gives you a repeating pulse. Remove a few hits to leave space, or add neighboring steps to create a quicker burst. The editor uses a 32-step grid, so each bar can hold a different variation.'],
      ['Shape the low end', 'The 808 row is a simple synthesized bass tone, not a sampled 808 instrument. Try aligning it with selected kick hits, then remove notes where you want the rhythm to breathe. Press Play and adjust by ear.']
    ], tip: 'A useful first edit is to keep the snare pattern steady and change only one kick or hi-hat step in the second bar. That gives the loop a small variation without losing its reference point.',
    faq: [['Is this an AI trap beat generator?', 'Not yet. This preview uses a local Trap pattern preset and energy setting. The beat name is only a label, and no AI model is connected.'], ['Can I export my trap beat?', 'Yes. Download the browser-synthesized pattern as WAV, or export the note pattern as MIDI.']]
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
    faq: [['Does this make a complete lo-fi song?', 'No. It creates and plays a two-bar drum pattern sketch. It does not generate chords, melody, samples, or a finished song.'], ['Can I download the lo-fi loop?', 'Yes. Download the browser-synthesized loop as WAV or the note pattern as MIDI.']]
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
    faq: [['Is this a full hip-hop production app?', 'It is a small drum-pattern sketchpad. It does not arrange a full track, load sample recordings, or generate chords and melody.'], ['Does the beat name generate the hip-hop beat?', 'No. The current pattern comes from the selected style and energy. The beat name is only a label.']]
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
    faq: [['Does this house beat maker export audio?', 'Yes. Download a browser-synthesized WAV or export the pattern as MIDI.'], ['Can I customize the house pattern?', 'Yes. Click a step in any instrument row to turn that hit on or off.']]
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
    faq: [['Does this represent every Afrobeat style?', 'No. It is one simple rhythm preset for experimentation; the genre includes a much wider range of sounds and musical traditions.'], ['Is this pattern generated by AI?', 'No. The current preset is created locally from the selected style and energy.']]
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
    slug: 'online-drum-machine', style: 'hiphop', crumb: 'Online drum machine', h1Suffix: 'program it step by step', ctaLabel: 'Open the drum machine',
    title: 'Online Drum Machine — Free Browser Step Sequencer',
    description: 'A free online drum machine in your browser. Program kick, snare, clap, hats, percussion and bass on a 32-step grid, balance each track, and export MIDI or WAV.',
    lead: 'Use this browser drum machine like a step sequencer: pick a voice for each track, place hits on the two-bar grid, balance the levels, and play the loop. No install, no sign-up.',
    sections: [
      ['Eight tracks, 32 steps', 'The grid holds eight synthesized tracks — kick, snare, clap, closed hat, open hat, percussion, ride and 808 bass — across two bars of sixteen steps each. Click or drag across cells to add or remove hits, and Shift-click to accent a hit so it plays louder.'],
      ['Mixer controls on every track', 'Each row has a volume fader plus mute and solo buttons, so you can hear how any pair of tracks sits together before you build the rest. Swap a track voice from its row menu and audition it with a click; four preset kits change every track at once.'],
      ['From the grid to your DAW', 'Export the pattern as MIDI with one track per instrument, or download the browser-synthesized loop as WAV. Patterns save in this browser, and a share link carries the full pattern, tempo and swing so someone else can open your groove and edit it.']
    ], tip: 'Try soloing only the kick and closed hat, then adding one snare hit. Hearing the pattern in layers makes it obvious which row is crowding the groove.',
    faq: [['Is this online drum machine free?', 'Yes. It runs in your browser with no sign-up and no install. Saved beats stay in this browser on your device.'], ['Can I use a drum machine online on my phone?', 'Yes. The grid scrolls sideways on small screens, and you can swipe across steps. Every control, including export, works on a phone browser.']]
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
    faq: [['What is the dembow pattern?', 'It is the syncopated snare-and-kick rhythm at the core of reggaeton. This tool loads it as the Reggaeton preset so you can hear and edit it directly on the grid.'], ['What BPM is reggaeton?', 'Most reggaeton sits between roughly 88 and 100 BPM. The tempo presets include a Dembow option at 96 BPM.']]
  },
  {
    slug: 'keyboard-drum-machine', style: 'hiphop', crumb: 'Keyboard drum machine', h1Suffix: 'your keys are the pads', ctaLabel: 'Open the drum machine', ctaHref: '/#studio',
    title: 'Keyboard Drum Machine — Play Drums With Number Keys',
    description: 'Play a drum machine with your computer keyboard: number keys 1–8 trigger kick, snare, clap, hats, percussion and 808 live in your browser. Free, no sign-up.',
    lead: 'Number keys 1 to 8 are your pads. Each key triggers one of the eight synthesized voices instantly — jam a groove, then paint the steps you just found onto the grid.',
    sections: [
      ['Eight keys, eight voices', 'Open the beat maker and press 1 through 8. The keys follow the track order in the grid: 1 is the kick, 2 the snare, 3 the clap, 4 and 5 the closed and open hats, 6 and 7 the percussion and ride, and 8 the 808 bass. Each hit respects the track’s volume and mute settings, so your mixer moves apply while you play.'],
      ['From jamming to a pattern', 'Play a rhythm with the keys until something feels good, then click the same rhythm into the grid step by step. Keys for the feel, grid for the precision — that loop is how a lot of drum programming actually gets done. Holding a key repeats the hit like a roll.'],
      ['Keys and shortcuts together', 'Space starts and stops the loop, so you can jam over your own playback. The keys only trigger sounds while you are not typing in a text field, and they never conflict with undo, redo, or the arrow-key track selection — see the keyboard map under the How to edit button.']
    ], tip: 'Set the style to Drill or Reggaeton, press Play, and jam answer phrases with the number keys over the loop. Playing against a steady pattern trains timing faster than playing alone.',
    faq: [['Do the keys work while the beat is playing?', 'Yes. Press Space to start the loop, then play along with number keys 1–8 on top of it.'], ['Which key plays which drum?', 'The keys follow the grid order: 1 kick, 2 snare, 3 clap, 4 closed hat, 5 open hat, 6 percussion, 7 ride, 8 808 bass. The map is also listed in the help dialog.']]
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
  const canonical = `https://aibeatmaker.org/${page.slug}/`;
  const crumb = page.crumb ?? `${page.name} beat maker`;
  const h1Suffix = page.h1Suffix ?? 'start with a pattern';
  const ctaHref = page.ctaHref ?? `/?style=${encodeURIComponent(page.style)}#studio`;
  const ctaLabel = page.ctaLabel ?? `Open the ${page.name} preset`;
  const sections = page.sections.map(([heading, body]) => `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(body)}</p></section>`).join('\n');
  const faq = page.faq.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('\n');
  const breadcrumbs = [{ name: 'Home', item: 'https://aibeatmaker.org/' }, { name: crumb, item: canonical }];
  const structuredData = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: page.title, description: page.description, mainEntityOfPage: canonical, author: { '@type': 'Organization', name: 'Beatmaker Studio', url: 'https://aibeatmaker.org/' }, publisher: { '@type': 'Organization', name: 'Beatmaker Studio', url: 'https://aibeatmaker.org/' }, dateModified: updatedIso, inLanguage: 'en' },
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
  <script defer data-domain="aibeatmaker.org" src="https://plausible.shipsolo.io/js/script.js"></script>
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/fonts.css">
  <link rel="stylesheet" href="/content.css">
</head>
<body>
  <header class="topbar"><a class="brand" href="/" aria-label="Beatmaker home"><span class="brand-mark">a</span><span>beat<span class="brand-light">maker</span></span></a><nav><a href="/">Studio</a><a class="nav-active" href="#guide">${escapeHtml(crumb)}</a></nav><div class="top-actions"><span class="beta-label"><i></i> BROWSER PREVIEW</span></div></header>
  <main class="content-main" id="guide">
    ${breadcrumbNav}
    <header class="content-hero"><span class="eyebrow">BEAT MAKER GUIDE</span><h1>${escapeHtml(crumb)}: <em>${escapeHtml(h1Suffix)}</em></h1><p>${escapeHtml(page.lead)}</p><a class="generate-button content-cta" href="${ctaHref}">${escapeHtml(ctaLabel)} <span aria-hidden="true">→</span></a></header>
    <div class="content-body">
      ${sections}
      <section class="guide-tip"><h2>Try this edit</h2><p>${escapeHtml(page.tip)}</p></section>
      <section><h2>How to use the beat sketchpad</h2><ol><li>Open the ${escapeHtml(ctaLabel.replace(/^Open the /, ''))} from this page.</li><li>Choose an energy, set the tempo, and adjust swing if you want a looser pulse.</li><li>Select <strong>Generate a beat</strong> to create a local pattern from the preset.</li><li>Click grid cells to turn hits on or off, Shift-click a hit to accent it, then press <strong>Play</strong> to listen.</li><li>Download the synthesized sound as WAV or the note pattern as MIDI.</li></ol></section>
      <section class="guide-note"><h2>Prototype limits</h2><p>This is a browser-based pattern sketch, not an AI audio generator. The beat name does not determine the rhythm. Sounds are synthesized locally; MIDI and WAV export are available. The editor does not load licensed sample recordings, generate chords, or compose a complete song.</p></section>
      <section class="guide-meta"><p><strong>Maintained by Beatmaker Studio</strong> · Updated ${updated}</p><p>This guide describes the controls and locally generated patterns in the browser tool. Genre presets are starting points, not comprehensive definitions of a musical tradition.</p><p>Related guides: ${pages.filter(item => item.slug !== page.slug).map(item => `<a href="/${item.slug}/">${escapeHtml(item.crumb ?? `${item.name} beat maker`)}</a>`).join(' · ')} · <a href="/blog/">All guides and tutorials</a></p></section>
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
