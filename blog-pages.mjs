import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Blog post content. The generator emits static HTML so every post shares the
// same head block: canonical, Open Graph (with og:image), Plausible, Article +
// BreadcrumbList JSON-LD, and the site footer navigation.

const ogImage = 'https://aibeatmaker.org/og.png';
const footerNav = '<nav class="footer-nav" aria-label="Site"><a href="/about/">About</a><a href="/blog/">Blog</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/contact/">Contact</a></nav>';

const posts = [
  {
    slug: 'how-to-make-beats-online',
    title: 'How to Make Beats Online — Free Beginner Guide',
    description: 'Learn how to make beats online with a free browser beat maker. Set BPM and swing, edit a two-bar drum pattern, and export MIDI or WAV without signing up.',
    eyebrow: 'BEGINNER TUTORIAL',
    h1Lead: 'How to make beats online:',
    h1Em: 'a free beginner guide',
    intro: 'You can create a drum beat in a browser without installing a DAW or signing up. This walkthrough uses a free online beat maker to build a short, editable rhythm sketch.',
    cta: { href: '/#studio', label: 'Open the beat maker' },
    updated: 'November 14, 2026', updatedIso: '2026-11-14',
    crumb: 'How to make beats online',
    body: `
      <section>
        <h2>1. Choose a starting style</h2>
        <p>Open the beat maker and choose Hip-hop, Trap, Lo-fi, House, or Afrobeat. Set the energy to Chill, Steady, or High. These settings choose a local two-bar rhythm template; the beat name is only a label and does not generate the music.</p>
      </section>
      <section>
        <h2>2. Set the tempo and swing</h2>
        <p>Use the BPM field, slider, or tempo presets to set a pulse from 60 to 160 BPM. Keep Swing at zero for even timing, then raise it to delay alternating sixteenth notes and loosen the groove.</p>
      </section>
      <section>
        <h2>3. Generate and edit the pattern</h2>
        <p>Select <strong>Generate a beat</strong> to load a starting pattern on the 32-step grid. Click a cell to add or remove a hit, or drag across cells to paint a run of steps. Shift-click an active hit to accent it. Select a sound in a track row to audition that synthesized voice.</p>
      </section>
      <section>
        <h2>4. Listen, save, and export</h2>
        <p>Press Play or Space to hear the loop. Save copy stores the beat in this browser on this device; it is not cloud storage. Share copies a link with the pattern settings. Download WAV renders the browser-synthesized audio, while MIDI exports the note pattern and tempo for a DAW.</p>
      </section>
      <section>
        <h2>5. Continue the sketch in a DAW</h2>
        <p>Choose MIDI when you want editable notes on separate instrument tracks. Import the .mid file into your DAW, then assign your own drum or instrument sounds to those tracks. Choose WAV when you want to keep the sound of this browser preview: it is one combined mono mix, not separate audio stems. MIDI does not contain the browser sounds.</p>
      </section>
      <section class="guide-note">
        <h2>What this free beat maker does</h2>
        <p>This is an online beat generator for editable drum patterns, not a DJ mixing deck or a complete AI music generator. It uses local presets and browser-synthesized sounds; it does not load licensed sample packs or create chords and melodies.</p>
      </section>`,
    metaNote: 'Method and sources: this walkthrough documents the current browser tool and its visible controls. The BPM, editing, save, share, and export steps were checked against the tool; no external claims about genre history or production standards are made here.',
    faq: [
      ['Can I make beats online for free without an account?', 'Yes. The browser tool is free to use and does not require sign-up. Your saved beats stay in local browser storage.'],
      ['Does the beat generator use AI?', 'No. It selects a local rhythm pattern from the style and energy settings. AI generation is not connected.'],
      ['Does WAV export give me separate instrument stems?', 'No. WAV is one combined mono mix of the browser-synthesized preview. Download MIDI for editable notes separated by track, then assign sounds in your DAW.'],
      ['Can I use it as a DJ beat maker?', 'You can create drum patterns, but the tool does not mix songs or provide DJ decks, turntables, or live mixing controls.']
    ]
  },
  {
    slug: 'how-to-make-a-trap-beat',
    title: 'How to Make a Trap Beat — Beginner Walkthrough',
    description: 'Learn how to make a trap beat step by step: half-time snare, sparse kick, 808 bass and hi-hat movement. Build the skeleton in a free browser sequencer, then export MIDI.',
    eyebrow: 'TRAP TUTORIAL',
    h1Lead: 'How to make a trap beat:',
    h1Em: 'a beginner walkthrough',
    intro: 'Trap beats sound busy, but the skeleton is small: one half-time snare, a deep kick, an 808 bass that follows it, and hi-hats that carry the motion. This walkthrough builds that skeleton in a browser step sequencer, then shows where to take it next.',
    cta: { href: '/?style=trap#studio', label: 'Open the trap preset' },
    updated: 'November 19, 2026', updatedIso: '2026-11-19',
    crumb: 'How to make a trap beat',
    body: `
      <section>
        <h2>1. Know the ingredients first</h2>
        <p>Most trap beats sit between 130 and 150 BPM. Instead of a snare on every backbeat, trap usually drops to one snare hit per bar (a half-time feel), which makes the tempo read slower than it is. The kick is sparse and deep, the 808 bass shadows the kick, and the hi-hats do the busy work: straight notes with occasional bursts and rolls.</p>
      </section>
      <section>
        <h2>2. Set the tempo and load a starting point</h2>
        <p>Open the <a href="/trap-beat-maker/">trap beat maker</a> and set the tempo to 140 BPM using the Trap preset in the tempo menu, or load the <strong>Half-Time 808</strong> template from the beat template library, which already runs at 140 BPM. Press Play and listen before you change anything, so you know what the preset gives you for free.</p>
      </section>
      <section>
        <h2>3. Place the snare</h2>
        <p>Keep one snare hit per bar. In the Half-Time 808 template the snare lands late in each bar, and that single hit is the anchor listeners lock onto. Resist adding a second snare: if the pattern feels empty, the fix is usually more hi-hat movement, not more snare.</p>
      </section>
      <section>
        <h2>4. Build the kick and 808 together</h2>
        <p>Put the first kick on step one of bar one, then one or two more kicks in unexpected places. Switch to the 808 synth kit for a deeper kick and a grittier bass voice. On the 808 row, start by placing bass hits exactly where your kick hits land, then remove one bass hit and listen: when kick and bass land together the low end reads as one motion, and the gaps you leave are where the beat breathes. The <a href="/808-beat-maker/">808 beat maker guide</a> covers this pairing in more detail.</p>
      </section>
      <section>
        <h2>5. Add hi-hat movement</h2>
        <p>Fill the closed-hat row with steady notes, then create interest by subtraction and bursts: remove a few hits, then add two or three hits on neighbouring steps so they read as a quick roll. Keep swing at zero for trap; the energy comes from the pattern, not the timing. Try the <strong>Hat Roll Study</strong> template to hear a finished example at 148 BPM.</p>
      </section>
      <section>
        <h2>6. Take it to your DAW</h2>
        <p>When the two-bar loop feels right, export MIDI. In your DAW, assign your own kick, snare, and 808 samples to the imported tracks — this is also the moment to give the 808 actual pitches and glides, which a single-pitch sketch grid cannot do. Export WAV instead if you want to keep the browser-synthesized sound as a rough demo.</p>
      </section>
      <section class="guide-note">
        <h2>What this exercise teaches</h2>
        <p>This browser tool synthesizes its own simple sounds, holds two bars, and does not play melodies. That is deliberate: with those limits, the only thing left to work on is placement, which is the core skill of trap drum programming. Sounds, pitch, and arrangement come later in a DAW.</p>
      </section>`,
    metaNote: 'Method and sources: this walkthrough describes widely used trap conventions (tempo range, half-time snare, 808-kick pairing) as production common knowledge, and every button and template referenced was checked against the browser tool. It is a beginner exercise, not a genre history.',
    faq: [
      ['What BPM should a trap beat be?', 'Most trap beats sit between 130 and 150 BPM. The tempo presets include a Trap option at 140 BPM, a common starting point.'],
      ['Do I need 808 samples to practice?', 'No. You can practice kick-and-808 placement with the synthesized voices in this tool, export the pattern as MIDI, and trigger your own 808 samples in a DAW.'],
      ['Why does my trap beat sound empty?', 'Usually the hi-hat row. Keep the half-time snare sparse, and add movement with hat bursts and varied second-bar patterns instead of more snares.']
    ]
  },
  {
    slug: '808-patterns-for-beginners',
    title: '808 Patterns for Beginners — Placement First, Pitch Later',
    description: 'Three simple 808 rhythm placements to practice on a two-bar grid: follow the kick, call and response, and the held-back hit. A practical beginner exercise, no samples needed.',
    eyebrow: '808 GUIDE',
    h1Lead: '808 patterns for beginners:',
    h1Em: 'placement first, pitch later',
    intro: 'An 808 line is mostly a rhythm decision. Before worrying about which notes to play, practice where the notes land. Here are three simple placements you can drill on a two-bar grid — no samples, no DAW, just steps.',
    cta: { href: '/?style=trap#studio', label: 'Open the 808-ready grid' },
    updated: 'November 19, 2026', updatedIso: '2026-11-19',
    crumb: '808 patterns for beginners',
    body: `
      <section>
        <h2>Why placement comes first</h2>
        <p>Producers obsess over 808 pitch, glide, and distortion, but none of that saves a line that lands in the wrong places. The groove of an 808 pattern — where it hits, where it stops, how it answers the kick — is decided entirely by step placement. That is something you can practice with a single synthesized bass tone, which is exactly what the <a href="/808-beat-maker/">808 beat maker</a> gives you.</p>
      </section>
      <section>
        <h2>Pattern 1: follow the kick</h2>
        <p>Load the Half-Time 808 template. Look at the 808 row: every bass hit sits on a kick hit. This is the safest placement in beat making — kick and bass move as one object, so the low end never fights itself. Play it, then drag one bass hit off its kick and notice how the pattern immediately feels less solid. Drag it back.</p>
      </section>
      <section>
        <h2>Pattern 2: call and response</h2>
        <p>Keep the first hit of bar one on step one. Now make bar two answer it: same first hit, but move the second bass hit one or two steps earlier or later than it was in bar one. The two bars stop being identical, which keeps a loop interesting without adding any new notes. This A/B habit is the cheapest arrangement trick in music.</p>
      </section>
      <section>
        <h2>Pattern 3: the held-back hit</h2>
        <p>Place kicks on step one and around the middle of the bar, then put the 808 only on step one of each bar. The gap where you expect a bass note creates weight — silence makes the next hit hit harder. If the loop feels unstable, that is the point of the exercise: learn how much space the low end can carry.</p>
      </section>
      <section>
        <h2>Listen on real speakers when you can</h2>
        <p>Sub bass lives partly below what phone and laptop speakers can reproduce. This tool adds a small overtone to the 808 voice so the rhythm stays audible on small speakers, but the actual weight only shows up on headphones or monitors. Check both before you judge a pattern.</p>
      </section>
      <section>
        <h2>From placement to pitch</h2>
        <p>When your placements feel good, export the pattern as MIDI and drag it into any DAW. Assign an 808 instrument to the bass track, then start moving notes to follow your chord progression and adding slides. The rhythm you drilled in the browser transfers exactly; only the pitch decisions are new.</p>
      </section>
      <section class="guide-note">
        <h2>Honest limits of this exercise</h2>
        <p>The 808 row here is one synthesized bass tone with no pitch, glide, or sample control. That is what makes it a placement trainer: every improvement comes from rhythm decisions you make yourself, not from sound design.</p>
      </section>`,
    metaNote: 'Method and sources: the three placements are standard drum-programming exercises described in production common terms; the tool behaviour (808 overtone on small speakers, MIDI export by track) matches the shipped browser app.',
    faq: [
      ['Do 808 patterns need pitch changes?', 'In finished tracks, almost always — 808s usually follow the chord roots and add slides. Placement practice works without pitch, which is why this exercise uses a single tone.'],
      ['Why can’t I hear the 808 on my laptop?', 'Small speakers reproduce little sub-bass. The tool adds an overtone so the rhythm is still audible, but check patterns on headphones before judging the low end.'],
      ['Is the 808 sound in this tool a sample?', 'No. It is a synthesized tone generated in your browser. Export MIDI to trigger real 808 samples in a DAW.']
    ]
  },
  {
    slug: 'how-to-make-lofi-drums',
    title: 'How to Make Lo-fi Drums — A Gentle Introduction',
    description: 'Lo-fi drums feel relaxed because they leave room. Build a gentle two-bar loop with a sparse kick, a steady backbeat, swung hats and one small bar-two variation.',
    eyebrow: 'LO-FI TUTORIAL',
    h1Lead: 'How to make lo-fi drums:',
    h1Em: 'space, swing, and a soft touch',
    intro: 'Lo-fi drum loops feel relaxed not because of what is in them, but because of what is left out. This tutorial builds a gentle two-bar groove with a sparse kick, a steady snare, swung hats, and one small variation — the four moves that do most of the work.',
    cta: { href: '/?style=lofi#studio', label: 'Open the lo-fi preset' },
    updated: 'November 19, 2026', updatedIso: '2026-11-19',
    crumb: 'How to make lo-fi drums',
    body: `
      <section>
        <h2>1. Keep the tempo low</h2>
        <p>Lo-fi hip hop usually sits between 70 and 90 BPM. The <a href="/lofi-beat-maker/">lo-fi beat maker</a> ships three templates in that range: Rain Window at 76 BPM, Tape Loop at 84 BPM, and Soft Crate at 90 BPM. Load Tape Loop and play it — a slower pulse gives every hit more space, which is half the lo-fi feel.</p>
      </section>
      <section>
        <h2>2. Thin out the kick</h2>
        <p>Beginner loops almost always have too many kicks. Remove kicks until the pattern feels slightly empty, then stop. Two or three kicks per bar is plenty at this tempo. The gaps between kick hits are what make room for the bass and any chords you add later.</p>
      </section>
      <section>
        <h2>3. Keep the snare steady, play it soft</h2>
        <p>The snare stays on the backbeat — that is your anchor, and unlike the kick it should not move much. What changes is its weight: pull the snare track’s volume fader down until it sits behind the kick. Lo-fi drums are quiet drums; if the snare punches like a hip-hop record, the loop stops feeling laid-back.</p>
      </section>
      <section>
        <h2>4. Swing the hats</h2>
        <p>Raise the swing control to somewhere between 10 and 18 percent. Swing delays every second sixteenth note slightly, so the hat row stops sounding mechanical without you editing a single step. This one control is the closest thing lo-fi has to a magic button. A/B it: play the loop at zero swing, then at 15, and hear the shoulders drop.</p>
      </section>
      <section>
        <h2>5. Change one thing in bar two</h2>
        <p>A two-bar loop that repeats identically gets stale fast. Add or move a single hat or percussion hit in the second bar. Rain Window does this well — its second bar is one small step away from the first. One change is enough; more and the loop stops being a loop.</p>
      </section>
      <section>
        <h2>6. Where the texture really comes from</h2>
        <p>Vinyl crackle, tape hiss, and dusty sampled drums are sound-design decisions, not rhythm ones — and this browser tool deliberately does not add them. Its job is the skeleton underneath. Export the pattern as MIDI, open it in your DAW, and layer your own textured samples and noise on top; the rhythm you built here transfers directly.</p>
      </section>
      <section class="guide-note">
        <h2>What you practised</h2>
        <p>Restraint. Sparse kick, quiet snare, swung hats, one variation: four small choices that make a loop feel relaxed. The tool synthesizes its own clean sounds so you can hear those choices clearly, without mistaking them for sample or texture choices.</p>
      </section>`,
    metaNote: 'Method and sources: tempo range and swing behaviour are production common knowledge; template names, BPM values, and the volume-fader workflow were checked against the shipped browser tool.',
    faq: [
      ['What BPM is lo-fi hip hop?', 'Usually between 70 and 90 BPM. The lo-fi templates in this tool sit at 76, 84, and 90 BPM.'],
      ['Can this tool add vinyl crackle?', 'No. It is a rhythm sketchpad with clean synthesized sounds. Add crackle, tape hiss, and sampled textures in a DAW after exporting MIDI.'],
      ['How much swing should I use?', 'Start between 10 and 18 percent and adjust by ear. Enough that straight hats stop sounding mechanical, not so much that the timing drags.']
    ]
  },
  {
    slug: 'best-free-online-beat-makers',
    title: 'The Best Free Online Beat Makers — An Honest Roundup',
    description: 'Free browser tools for making beats, compared honestly: full browser DAWs, sample-based grid sequencers, and lightweight rhythm sketchpads. Find the right one for your workflow.',
    eyebrow: 'TOOL ROUNDUP',
    h1Lead: 'The best free online beat makers:',
    h1Em: 'an honest roundup',
    intro: 'You do not need to install a DAW to start making beats. These free browser tools cover different jobs — full productions, sample-based sketching, and quick rhythm ideas. We build one of them, and we say so where it appears.',
    cta: { href: '/#studio', label: 'Try the beat sketchpad' },
    updated: 'November 19, 2026', updatedIso: '2026-11-19',
    crumb: 'Best free online beat makers',
    body: `
      <section>
        <h2>Which tool for which job</h2>
        <ul>
          <li><strong>Full songs in the browser:</strong> BandLab or Soundtrap</li>
          <li><strong>Sketching drum patterns fast:</strong> a step-sequencer sketchpad like this site</li>
          <li><strong>Building around samples:</strong> a sample-capable grid or, soon, a desktop DAW</li>
          <li><strong>Learning rhythm itself:</strong> the simplest grid you can find — limits teach fastest</li>
        </ul>
      </section>
      <section>
        <h2>BandLab</h2>
        <p>BandLab is a full DAW that runs in the browser: audio and MIDI tracks, built-in instruments and loops, and collaboration. It is genuinely free, with a mature mobile app. The trade-off is weight — as a beginner you are learning a production environment and beat making at the same time, and it wants an account.</p>
      </section>
      <section>
        <h2>Soundtrap</h2>
        <p>Spotify’s browser studio, with a strong loop library and classroom features. The free tier is real but limited, and it is built around a subscription. Good if you want something closer to GarageBand in a tab; check the current plan limits before committing projects to it.</p>
      </section>
      <section>
        <h2>Splice’s beat maker</h2>
        <p>Splice offers a simple free grid sequencer tied to its sample library. If you already pay for Splice samples, sketching with the actual sounds is a real advantage. As a standalone free tool it is lighter on editing and export — it is a funnel into the sample subscription, which is fine if that is your workflow.</p>
      </section>
      <section>
        <h2>aibeatmaker.org (this site — disclosure)</h2>
        <p>We build this one, so take our word for what it is, not marketing: a free two-bar rhythm sketchpad. Eight synthesized tracks on a 32-step grid, per-track volume, mute and solo, swing, undo, share links, and MIDI or WAV export. No samples, no account, no full-song arrangement. Its strength is the first ten minutes of an idea — and MIDI export means the sketch survives the move into a serious tool.</p>
      </section>
      <section>
        <h2>How to choose without wasting time</h2>
        <p>Match the tool to the decision you are making. If you want to produce whole songs today, start in BandLab and accept the learning curve. If you want to understand drum programming, use the simplest grid available — our <a href="/online-drum-machine/">online drum machine</a> page explains why limits help. If sound quality of the drums is the point, nothing browser-based beats owning samples in a DAW, and tools like this one are for the rhythm underneath.</p>
      </section>
      <section class="guide-note">
        <h2>How we kept this honest</h2>
        <p>Every tool above is described from its public site and free tier as of November 2026; pricing and limits change often, so verify before you commit work. We listed our own tool last in the quick-picks and labelled it — a roundup that quietly crowns its maker is an ad, not a roundup.</p>
      </section>`,
    metaNote: 'Method and sources: tool descriptions are based on each product’s public website as of November 2026 and are summarized, not reviewed in depth. The aibeatmaker description matches the shipped app. Pricing and feature sets change; verify on the vendors’ sites.',
    faq: [
      ['Is a free online beat maker good enough to start?', 'Yes — for rhythm and arrangement ideas, browser tools are enough to build real skill. Move to a DAW when you need your own sounds and full songs.'],
      ['Do online beat makers replace a DAW?', 'Not for finished music. They are strong for sketching; a DAW still owns mixing, recording, and working with your own sample library.'],
      ['Which one works on a phone?', 'BandLab has a dedicated app; the sketchpad on this site is built for mobile browsers and needs no install.']
    ]
  },
  {
    slug: 'ai-beat-makers-what-they-can-do',
    title: 'AI Beat Makers — What They Can and Can’t Do',
    description: 'What “AI beat maker” actually means in 2026: full-song generators, AI assists in DAWs, and preset tools with AI branding. An honest map — and where this site fits in.',
    eyebrow: 'AI AND BEAT MAKING',
    h1Lead: 'AI beat makers:',
    h1Em: 'what they can and can’t do',
    intro: 'Search for an AI beat maker and you will find everything from type-a-text-get-a-song generators to simple drum grids with a chatbot name. Here is an honest map of what AI can and cannot do for beat making right now — and where this site fits in.',
    cta: { href: '/beat-generator/', label: 'See the template-based generator' },
    updated: 'November 19, 2026', updatedIso: '2026-11-19',
    crumb: 'AI beat makers explained',
    body: `
      <section>
        <h2>Three things “AI beat maker” can mean</h2>
        <p><strong>Full-song generators.</strong> Tools like Suno and Udio take a text prompt and return complete songs with vocals, in a style you describe. <strong>AI assists inside production software.</strong> Stem separation, pattern suggestions, and audio cleanup that help you work on material you control. <strong>Preset tools with AI branding.</strong> Step sequencers and template generators whose “AI” is mostly marketing. All three get called AI beat makers; only the first actually generates music end to end.</p>
      </section>
      <section>
        <h2>What AI genuinely does well</h2>
        <p>Speed to a demo. A prompt-based generator can hand a non-musician a finished-sounding track in minutes, which is great for sketches, birthday songs, and hearing a style idea out loud. Style imitation is strong, vocals included, and iteration is fast when you do not care about the details.</p>
      </section>
      <section>
        <h2>Where AI still struggles</h2>
        <p>Precise control. Getting a generator to change one drum hit or hold a specific groove usually means re-rolling and hoping — you steer with prompts, not with steps. Output rights are a live issue: licensing terms vary by tool and plan, and lawsuits over training data were still working through courts as of late 2026, so commercial use deserves a careful read of each tool’s terms. And because the model makes the decisions, you learn surprisingly little about rhythm by pressing generate.</p>
      </section>
      <section>
        <h2>Why this site is not an AI beat maker</h2>
        <p>Despite the domain name, the tool here runs no model. It is a template-based <a href="/beat-generator/">beat generator</a>: you pick a style and energy, it loads a local two-bar rhythm preset, and every subsequent decision — every step, accent, and fader move — is yours. Sounds are synthesized in your browser. We keep that honest because the hands-on grid is the product: placement, swing, and restraint are skills, and this is a cheap place to build them.</p>
      </section>
      <section>
        <h2>Using both is normal</h2>
        <p>Plenty of workflows mix them: generate a vibe with an AI tool to get unstuck, then rebuild the drums by hand because the pocket was wrong; or sketch rhythm here first and let a generator arrange around it. Treat AI output as a collaborator’s demo, not a master file — keep your own stems and MIDI wherever possible.</p>
      </section>
      <section class="guide-note">
        <h2>Before you use any AI music tool</h2>
        <p>Check three things on the tool’s own terms page: who owns the output, whether commercial use is allowed on your plan, and whether training-data lawsuits or content-matching affect your use case. Terms in this category change faster than any roundup can track.</p>
      </section>`,
    metaNote: 'Method and sources: category descriptions reflect the public positioning of Suno, Udio, and DAW AI features as of November 2026. Legal status of AI training data was unresolved at time of writing; verify current terms on each vendor’s site before relying on them. This site’s own capabilities (local presets, browser synthesis, no model) describe the shipped app.',
    faq: [
      ['Is there a free AI beat maker?', 'Several full-song generators have free tiers with limits, and terms change often. Check each tool’s current plan before relying on outputs.'],
      ['Is this site an AI beat maker?', 'No. It is a template-based browser sequencer. The domain reflects where the project started; the tool keeps every decision in your hands.'],
      ['Can I use AI-generated beats commercially?', 'It depends entirely on the tool and plan — some allow it, some restrict it, and training-data litigation is unresolved. Read the output-rights section of the terms.']
    ]
  },
  {
    slug: 'what-bpm-should-your-beat-be',
    title: 'What BPM Should Your Beat Be? A Tempo Guide by Style',
    description: 'A practical tempo guide for beat makers: common BPM ranges for hip-hop, trap, drill, lo-fi, house, reggaeton and afrobeat, and how to choose by ear instead of by habit.',
    eyebrow: 'TEMPO GUIDE',
    h1Lead: 'What BPM should your beat be?',
    h1Em: 'a guide by style',
    intro: 'Tempo is the first arrangement decision you make, and most styles only work inside a range. Here are the common ranges per genre, why they differ, and how to stop guessing — including the quick presets built into this tool.',
    cta: { href: '/#studio', label: 'Try a tempo on the grid' },
    updated: 'November 20, 2026', updatedIso: '2026-11-20',
    crumb: 'What BPM should your beat be',
    body: `
      <section>
        <h2>Why ranges, not exact numbers</h2>
        <p>Ask five producers what BPM trap is and you will get five answers around the same neighbourhood. Genres live in tempo ranges because the feel of a pattern depends on how fast its details repeat. A hi-hat roll at 130 BPM and the same roll at 150 BPM are different musical statements. Pick from the range, then adjust by ear.</p>
      </section>
      <section>
        <h2>The ranges by style</h2>
        <ul>
          <li><strong>Hip-hop (boom bap and modern):</strong> 80–95 BPM. Head-nod territory; the <a href="/hip-hop-beat-maker/">hip-hop preset</a> starts near 92.</li>
          <li><strong>Lo-fi:</strong> 70–90 BPM. Relaxed by design — see the <a href="/lofi-beat-maker/">lo-fi guide</a>.</li>
          <li><strong>Trap:</strong> 130–150 BPM with a half-time feel, so it reads slower than it counts. The <a href="/trap-beat-maker/">trap guide</a> uses 140.</li>
          <li><strong>Drill:</strong> 138–145 BPM, the <a href="/drill-beat-maker/">drill preset</a> sits at 142.</li>
          <li><strong>House:</strong> 120–128 BPM, four-on-the-floor; the <a href="/house-beat-maker/">house guide</a> explains why the kick locks to the tempo.</li>
          <li><strong>Reggaeton:</strong> 88–100 BPM — the dembow shell needs that window; the <a href="/reggaeton-beat-maker/">reggaeton guide</a> starts at 96.</li>
          <li><strong>Afrobeat-influenced:</strong> 95–110 BPM, covered in the <a href="/afrobeat-beat-maker/">afrobeat guide</a>.</li>
        </ul>
      </section>
      <section>
        <h2>Choose by ear, not by number</h2>
        <p>Set a tempo from the range, load a preset, and play the loop for thirty seconds. Then nudge the BPM five points either way and play it again. The wrong tempo makes a correct pattern feel tired or frantic; the right one makes the same pattern feel inevitable. That comparison costs a minute and beats any chart.</p>
      </section>
      <section>
        <h2>Half-time, the great illusion</h2>
        <p>Trap and drill count fast but feel slow because the snare fires once per bar instead of twice. A 140 BPM drill beat with a half-time snare feels closer to 70 BPM in the body. When a genre feels "slow but the hats are fast", you are hearing half-time — and importing a pattern across styles without changing this relationship is why imports often feel wrong.</p>
      </section>
      <section>
        <h2>Practical checks</h2>
        <p>If your 808 muddies the kick, slow down before you change sounds — sub bass needs time between hits. If your hats sound like a drum roll at your chosen tempo, either raise the tempo or thin the row. And if you plan to rap or sing over it, hum the idea at the tempo before you build the beat; vocals are the cheapest tempo test there is.</p>
      </section>
      <section class="guide-note">
        <h2>Where to try them</h2>
        <p>The beat maker on this site has tempo presets for every range above (plus an <a href="/808-beat-maker/">808-focused starting point</a> and a <a href="/keyboard-drum-machine/">keyboard drum machine</a> for jamming at any tempo). Type any value from 60 to 160, or use the slider, and swing is one control away.</p>
      </section>`,
    metaNote: 'Method and sources: the tempo ranges are widely used production conventions summarized in plain terms, not genre history; preset BPM values match the shipped browser tool.',
    faq: [
      ['What BPM should a beginner start at?', 'Around 90 BPM. It is slow enough to hear every step you place and fast enough to feel like a groove. Move outward from there.'],
      ['Can two genres share a BPM?', 'Yes — tempo alone does not define a style. The pattern, the swing, and the sound choices do. That is why the same BPM can host very different beats.'],
      ['Does swing change the effective tempo?', 'No. Swing shifts the timing of alternating steps for feel; the BPM and the underlying grid stay the same.']
    ]
  }
];

const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const safeJson = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const outDir = process.argv[2] ?? 'dist';

const postHtml = post => {
  const canonical = `https://aibeatmaker.org/blog/${post.slug}/`;
  const breadcrumbs = [
    { name: 'Home', item: 'https://aibeatmaker.org/' },
    { name: 'Blog', item: 'https://aibeatmaker.org/blog/' },
    { name: post.crumb, item: canonical }
  ];
  const structuredData = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: post.title, description: post.description, mainEntityOfPage: canonical, author: { '@type': 'Organization', name: 'Beatmaker Studio', url: 'https://aibeatmaker.org/' }, publisher: { '@type': 'Organization', name: 'Beatmaker Studio', url: 'https://aibeatmaker.org/' }, dateModified: post.updatedIso, inLanguage: 'en' },
    { '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.item })) }
  ] };
  const faq = post.faq.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#11120f">
  <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="description" content="${escapeHtml(post.description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Beatmaker">
  <meta property="og:title" content="${escapeHtml(post.title)}">
  <meta property="og:description" content="${escapeHtml(post.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ogImage}">
  <title>${escapeHtml(post.title)} | Beatmaker</title>
  <script type="application/ld+json">${safeJson(structuredData)}</script>
  <script defer data-domain="aibeatmaker.org" src="https://plausible.shipsolo.io/js/script.js"></script>
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/content.css">
</head>
<body>
  <header class="topbar"><a class="brand" href="/" aria-label="Beatmaker home"><span class="brand-mark">a</span><span>beat<span class="brand-light">maker</span></span></a><nav><a href="/#studio">Beat maker</a><a class="nav-active" href="/blog/">Blog</a></nav><div class="top-actions"><span class="beta-label"><i></i> FREE BROWSER TOOL</span></div></header>
  <main class="content-main" id="guide">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/blog/">Blog</a><span>›</span><span aria-current="page">${escapeHtml(post.crumb)}</span></nav>
    <header class="content-hero">
      <span class="eyebrow">${escapeHtml(post.eyebrow)}</span>
      <h1>${escapeHtml(post.h1Lead)} <em>${escapeHtml(post.h1Em)}</em></h1>
      <p>${escapeHtml(post.intro)}</p>
      <a class="generate-button content-cta" href="${post.cta.href}">${escapeHtml(post.cta.label)} <span aria-hidden="true">→</span></a>
    </header>
    <div class="content-body">
      ${post.body}
      <section class="guide-meta">
        <p><strong>Maintained by Beatmaker Studio</strong> · Updated ${post.updated}</p>
        <p>${escapeHtml(post.metaNote)}</p>
        <p>Related: <a href="/trap-beat-maker/">Trap beat maker</a> · <a href="/808-beat-maker/">808 beat maker</a> · <a href="/lofi-beat-maker/">Lo-fi beat maker</a> · <a href="/hip-hop-beat-maker/">Hip-hop beat maker</a> · <a href="/house-beat-maker/">House beat maker</a> · <a href="/afrobeat-beat-maker/">Afrobeat beat maker</a></p>
      </section>
      <section class="faq"><h2>Frequently asked questions</h2>${faq}</section>
    </div>
    <p class="back-link"><a href="/#studio">← Make a beat online</a></p>
  </main>
  <footer><span>© 2026 Beatmaker Studio</span>${footerNav}<span>Made for the first spark.</span></footer>
</body>
</html>`;
};

for (const post of posts) {
  const directory = join(outDir, 'blog', post.slug);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), postHtml(post));
}

// Blog index page.
const canonical = 'https://aibeatmaker.org/blog/';
const breadcrumbs = [{ name: 'Home', item: 'https://aibeatmaker.org/' }, { name: 'Blog', item: canonical }];
const structuredData = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebPage', name: 'Beatmaker Blog — Beat Making Guides and Tutorials', description: 'Guides and tutorials on making beats: trap and 808 walkthroughs, lo-fi drum patterns, tool comparisons, and what AI beat makers can actually do.', url: canonical, inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: 'Beatmaker Studio', url: 'https://aibeatmaker.org/' } },
  { '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.item })) }
] };
const listing = posts.map(post => `<article class="post-item"><span class="post-eyebrow">${escapeHtml(post.eyebrow)}</span><h2><a href="/blog/${post.slug}/">${escapeHtml(post.title)}</a></h2><p>${escapeHtml(post.description)}</p></article>`).join('\n');
const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#11120f">
  <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="description" content="Beat making guides and tutorials: trap and 808 walkthroughs, lo-fi drum patterns, honest free-tool roundups, and what AI beat makers can actually do.">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Beatmaker">
  <meta property="og:title" content="Beatmaker Blog — Beat Making Guides and Tutorials">
  <meta property="og:description" content="Beat making guides and tutorials: trap and 808 walkthroughs, lo-fi drum patterns, honest free-tool roundups, and what AI beat makers can actually do.">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ogImage}">
  <title>Beatmaker Blog — Beat Making Guides and Tutorials | Beatmaker</title>
  <script type="application/ld+json">${safeJson(structuredData)}</script>
  <script defer data-domain="aibeatmaker.org" src="https://plausible.shipsolo.io/js/script.js"></script>
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/content.css">
</head>
<body>
  <header class="topbar"><a class="brand" href="/" aria-label="Beatmaker home"><span class="brand-mark">a</span><span>beat<span class="brand-light">maker</span></span></a><nav><a href="/#studio">Beat maker</a><a class="nav-active" href="/blog/">Blog</a></nav><div class="top-actions"><span class="beta-label"><i></i> FREE BROWSER TOOL</span></div></header>
  <main class="content-main" id="guide">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><span aria-current="page">Blog</span></nav>
    <header class="content-hero">
      <span class="eyebrow">BEATMAKER BLOG</span>
      <h1>Beat making guides <em>& tutorials</em></h1>
      <p>Short, honest walkthroughs for making beats in a browser: rhythm placement, style skeletons, tool comparisons, and clear lines between AI tools and hands-on sequencing.</p>
      <a class="generate-button content-cta" href="/#studio">Open the beat maker <span aria-hidden="true">→</span></a>
    </header>
    <div class="content-body post-list">
      ${listing}
    </div>
    <p class="back-link"><a href="/#studio">← Make a beat online</a></p>
  </main>
  <footer><span>© 2026 Beatmaker Studio</span>${footerNav}<span>Made for the first spark.</span></footer>
</body>
</html>`;
await mkdir(join(outDir, 'blog'), { recursive: true });
await writeFile(join(outDir, 'blog', 'index.html'), indexHtml);
