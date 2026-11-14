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
  }
];

const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const safeJson = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const outDir = process.argv[2] ?? 'dist';

for (const page of pages) {
  const canonical = `https://aibeatmaker.org/${page.slug}/`;
  const sections = page.sections.map(([heading, body]) => `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(body)}</p></section>`).join('\n');
  const faq = page.faq.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('\n');
  const breadcrumbs = [{ name: 'Home', item: 'https://aibeatmaker.org/' }, { name: `${page.name} beat maker`, item: canonical }];
  const structuredData = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: page.title, description: page.description, mainEntityOfPage: canonical, author: { '@type': 'Organization', name: 'Beatmaker Studio', url: 'https://aibeatmaker.org/' }, publisher: { '@type': 'Organization', name: 'Beatmaker Studio', url: 'https://aibeatmaker.org/' }, dateModified: '2026-11-14', inLanguage: 'en' },
    { '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.item })) }
  ] };
  const breadcrumbNav = `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span aria-current="page">${escapeHtml(page.name)} beat maker</span></nav>`;
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="theme-color" content="#11120f">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Beatmaker">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${canonical}">
  <title>${escapeHtml(page.title)} | Beatmaker</title>
  <script type="application/ld+json">${safeJson(structuredData)}</script>
  <script defer data-domain="aibeatmaker.org" src="https://plausible.shipsolo.io/js/script.js"></script>
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/content.css">
</head>
<body>
  <header class="topbar"><a class="brand" href="/" aria-label="Beatmaker home"><span class="brand-mark">a</span><span>beat<span class="brand-light">maker</span></span></a><nav><a href="/">Studio</a><a class="nav-active" href="#guide">${escapeHtml(page.name)} guide</a></nav><div class="top-actions"><span class="beta-label"><i></i> BROWSER PREVIEW</span></div></header>
  <main class="content-main" id="guide">
    ${breadcrumbNav}
    <header class="content-hero"><span class="eyebrow">BEAT MAKER GUIDE</span><h1>${escapeHtml(page.name)} beat maker: <em>start with a pattern</em></h1><p>${escapeHtml(page.lead)}</p><a class="generate-button content-cta" href="/?style=${encodeURIComponent(page.style)}#studio">Open the ${escapeHtml(page.name)} preset <span aria-hidden="true">→</span></a></header>
    <div class="content-body">
      ${sections}
      <section class="guide-tip"><h2>Try this edit</h2><p>${escapeHtml(page.tip)}</p></section>
      <section><h2>How to use the beat sketchpad</h2><ol><li>Open the ${escapeHtml(page.name)} preset from this page.</li><li>Choose an energy, set the tempo, and adjust swing if you want a looser pulse.</li><li>Select <strong>Generate a beat</strong> to create a local pattern from the preset.</li><li>Click grid cells to turn hits on or off, Shift-click a hit to accent it, then press <strong>Play</strong> to listen.</li><li>Download the synthesized sound as WAV or the note pattern as MIDI.</li></ol></section>
      <section class="guide-note"><h2>Prototype limits</h2><p>This is a browser-based pattern sketch, not an AI audio generator. The beat name does not determine the rhythm. Sounds are synthesized locally; MIDI and WAV export are available. The editor does not load licensed sample recordings, generate chords, or compose a complete song.</p></section>
      <section class="guide-meta"><p><strong>Maintained by Beatmaker Studio</strong> · Updated November 14, 2026</p><p>This guide describes the controls and locally generated patterns in the browser tool. Genre presets are starting points, not comprehensive definitions of a musical tradition.</p><p>Related guides: ${pages.filter(item => item.slug !== page.slug).map(item => `<a href="/${item.slug}/">${escapeHtml(item.name)} beat maker</a>`).join(' · ')} · <a href="/blog/how-to-make-beats-online/">Beginner beat-making guide</a></p></section>
      <section class="faq"><h2>Frequently asked questions</h2>${faq}</section>
    </div>
    <p class="back-link"><a href="/">← Back to the beat maker studio</a></p>
  </main>
  <footer><span>© 2026 Beatmaker Studio</span><span>Made for the first spark.</span></footer>
</body>
</html>`;
  const directory = join(outDir, page.slug);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), html);
}
