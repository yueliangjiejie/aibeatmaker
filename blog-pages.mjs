import { pictureGuide, rhythmPicture } from './picture-guide.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Blog post content. The generator emits static HTML so every post shares the
// same head block: canonical, Open Graph (with og:image), Plausible, Article +
// BreadcrumbList JSON-LD, and the site footer navigation.

const ogImage = 'https://aibeatmaker.org/og.png';
const footerNav = '<nav class="footer-nav" aria-label="Site"><a href="/about/">About</a><a href="/blog/">Blog</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/pricing/">Pricing</a><a href="/contact/">Contact</a><a href="mailto:support@aibeatmaker.org">support@aibeatmaker.org</a></nav>';

const posts = [
  {
    slug: 'drum-machine-for-beginners',
    title: 'Drum Machine for Beginners — Play Your First Backbeat',
    description: 'Learn what the pads and numbered steps do. Play a kick and snare by hand, program the same rhythm and check it against a steady count.',
    eyebrow: 'FIRST DRUM LESSON', h1Lead: 'Drum machine for beginners', h1Em: 'your first backbeat',
    intro: 'Say “boots, cats, boots, cats” in a steady rhythm. Tap Kick on boots and Snare on cats. Now make the machine repeat what you just played.',
    cta: { href: '/online-drum-machine/', label: 'Play the drum pads' },
    updated: 'December 18, 2026', updatedIso: '2026-12-18', crumb: 'First drum lesson',
    body: `
      <section><h2>1. Hear each sound on its own</h2><p>With playback stopped, tap each row name. Kick gives you a low thump, Snare a short crack and Hat a bright tick. Tap the names in time with your count. These live taps leave the numbered buttons unchanged.</p></section>
      <section><h2>2. Make four hits repeat</h2><p>Set the tempo to 80 BPM. Starting from the default pattern, turn off kick 7 and all lit hats. Check that only kicks 1 and 9 and snares 5 and 13 are lit. Press Play loop. You should hear four alternating sounds over three seconds.</p></section>
      <section><h2>3. Put a tick between the words</h2><p>Turn on hats 3, 7, 11 and 15. Say “and” on each hat. If the tick lands on a word instead, check that you started on 3. Download WAV to keep the programmed bar.</p></section>
      <section><h2>Try it with a class</h2><p>Have one group clap the snare while another counts all four beats. Switch off the snare row’s two hits for one pass. Can the claps keep their place? Continue with the <a href="/blog/beat-making-lesson-plan-for-teachers/">teacher lesson plan</a> or try <a href="/blog/16-step-drum-patterns/">three written patterns</a>.</p></section>`,
    metaNote: 'This exercise uses the three-pad drum machine. Step numbers start at 1.',
    faq: [['Why did my taps disappear?', 'Pads play once. Activate the numbered buttons to repeat a sound.'], ['How do I slow the exercise down?', 'Move Tempo to 60 BPM. Each of the four beats now lasts one second.']]
  },
  {
    slug: 'drum-machine-midi-export',
    title: 'How to Export Drum Beats as MIDI — From Browser to DAW',
    description: 'Export a two-bar drum pattern as MIDI, keep the tempo and swing timing, and check the kick, snare and bass in your DAW.',
    eyebrow: 'STUDIO WORKFLOW', h1Lead: 'Export drum beats as MIDI', h1Em: 'from browser to DAW',
    intro: 'Use MIDI when you want to change the drum sounds or move individual notes later. Save a WAV alongside it if you also want a reference of the original mix.',
    cta: { href: '/#studio', label: 'Open the eight-track beat maker' },
    updated: 'December 18, 2026', updatedIso: '2026-12-18', crumb: 'Drums to MIDI',
    body: `
      <section><h2>Choose the right grid</h2><p>The <a href="/online-drum-machine/">three-pad drum machine</a> downloads a one-bar WAV. Its hits do not transfer automatically. To recreate that bar in the full studio, copy the lit steps into the first 16 positions, then repeat them 16 steps later. Match the BPM and set swing to zero.</p></section>
      <section><h2>Check the part you want to keep</h2><p>Press Play and listen through both bars. Turn off Solo and unmute any tracks you need. To hear the difference between bars, add a hat on step 32 only. Select <strong>MIDI file</strong> to download the pattern.</p></section>
      <section><h2>Import and assign sounds</h2><p>Import the .mid file into a blank project. Use the file tempo if prompted. Assign a drum kit to the percussion parts on channel 10 and a bass instrument to the 808 on channel 1. Check that your final hat appears at the end of bar two.</p></section>
      <section><h2>When the imported loop sounds different</h2><p>If a snare triggers the wrong sound, check the receiving kit’s note mapping. If the groove feels too straight, undo automatic quantization. The file already includes <a href="/blog/what-is-swing-in-music/">swing timing</a> in the note positions. Adding swing again can delay them twice.</p></section>`,
    metaNote: 'The studio writes a tempo track and one note track per instrument. Your DAW controls track grouping and playback sounds.',
    faq: [['Does MIDI contain the browser kit?', 'No. Assign sounds after import or use WAV to keep the browser audio.'], ['Why is a MIDI track empty?', 'Muted tracks and tracks excluded by Solo export without note events. Check the mix and export again.']]
  },
{
  "slug": "how-to-slide-808-in-fl-studio",
  "title": "How to Slide an 808 in FL Studio — Piano Roll Slide Notes",
  "description": "Make a rising 808 in FL Studio with a sustained note and a shorter slide note. Learn what to check when the bend stays silent.",
  "eyebrow": "808 WORKSHOP",
  "h1Lead": "How to slide an 808 in FL Studio",
  "h1Em": "Piano Roll Slide Notes",
  "intro": "Make a rising 808 in FL Studio with a sustained note and a shorter slide note. Learn what to check when the bend stays silent.",
  "cta": {
    "href": "/808-slide-maker/",
    "label": "Try the slide maker"
  },
  "updated": "December 17, 2026",
  "updatedIso": "2026-12-17",
  "crumb": "How to slide an 808 in FL Studio",
  "body": "<section><h2>1. Start with a held note</h2><p>Load an 808 sample in the native FL Sampler. In Piano roll, draw a C for two beats. Play it alone. If it fades before beat two, use a longer sample or check its volume envelope first.</p></section><section><h2>2. Draw the destination</h2><p>Switch on Slide in Piano roll. Draw a G above the C starting on beat two, half a beat long. Use the same note color. Switch Slide off before drawing normal notes again. The sounding C should rise to G while the two notes overlap.</p></section><section><h2>3. Control the arrival</h2><p>At 120 BPM half a beat takes 250 ms. Shorten the slide to a quarter beat for a 125 ms lift. Compare with the same interval in the browser. The browser begins bending after 400 ms, so compare the bend duration rather than the attack.</p></section><section><h2>If nothing bends</h2><p>A slide note needs a sounding note beneath it. For third-party VSTs use the instrument’s own glide or pitch automation. See the <a href=\"https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/pianoroll.htm\">Image-Line Piano roll manual</a> and the <a href=\"/blog/808-glide-vs-portamento/\">portamento guide</a>.</p></section>",
  "metaNote": "Pitch names in the browser use C4 for middle C. Some DAWs label octaves differently.",
  "faq": [
    [
      "Does a slide note trigger a sample?",
      "It changes a playing note. Draw a regular note first."
    ],
    [
      "Can I import the browser sound?",
      "Drag the downloaded WAV into the Playlist. Its slide is already recorded."
    ]
  ]
},
{
  "slug": "808-glide-vs-portamento",
  "title": "808 Glide vs Portamento — Timing and Legato",
  "description": "Compare a fixed-time bass slide with a rate-based glide, then try overlapping two notes to hear what legato changes.",
  "eyebrow": "808 WORKSHOP",
  "h1Lead": "808 glide vs portamento",
  "h1Em": "Timing and Legato",
  "intro": "Compare a fixed-time bass slide with a rate-based glide, then try overlapping two notes to hear what legato changes.",
  "cta": {
    "href": "/808-slide-maker/",
    "label": "Try the slide maker"
  },
  "updated": "December 17, 2026",
  "updatedIso": "2026-12-17",
  "crumb": "808 glide vs portamento",
  "body": "<section><h2>What the knob controls</h2><p>Glide and portamento often label the same pitch transition. A more useful question is whether the knob sets time or speed. Try C2 to D2 and C2 to C3 with the same setting.</p></section><section><h2>Listen for the landing</h2><p>The browser instrument uses fixed time. At 200 ms both intervals arrive 200 ms after the bend begins. A constant-rate synth takes longer to cover the octave because it crosses more semitones.</p></section><section><h2>Test the trigger</h2><p>In a mono synth, play two notes with a gap. Repeat with the first note held slightly past the second attack. If only the overlap bends, the synth is using a legato trigger. If both bend, look for an always-on glide mode.</p></section><section><h2>Place it in a phrase</h2><p>Try a <a href=\"/blog/808-slide-patterns/\">descending octave</a> before a rest. Shorten the glide until you can hear the low destination settle before the next kick.</p></section>",
  "metaNote": "Pitch names in the browser use C4 for middle C. Some DAWs label octaves differently.",
  "faq": [
    [
      "Does legato set glide time?",
      "It can decide when glide engages. Duration is usually a separate parameter."
    ],
    [
      "Does the browser require overlapping MIDI notes?",
      "No. Choose two pitches and a duration directly."
    ]
  ]
},
{
  "slug": "808-slide-patterns",
  "title": "808 Slide Patterns — Three Two-Note Exercises",
  "description": "Try a quick fifth, a falling octave and a semitone pickup. Each recipe gives you two pitches, a glide time and a listening cue.",
  "eyebrow": "808 WORKSHOP",
  "h1Lead": "808 slide patterns",
  "h1Em": "Three Two-Note Exercises",
  "intro": "Try a quick fifth, a falling octave and a semitone pickup. Each recipe gives you two pitches, a glide time and a listening cue.",
  "cta": {
    "href": "/808-slide-maker/",
    "label": "Try the slide maker"
  },
  "updated": "December 17, 2026",
  "updatedIso": "2026-12-17",
  "crumb": "808 slide patterns",
  "body": "<section><h2>Quick fifth · C2 to G2 · 60 ms</h2><p>Place the bend just ahead of a snare. The upper pitch should settle before the snare hits. If the attack gets lost, try leaving the preceding kick out.</p></section><section><h2>Octave fall · C3 to C2 · 300 ms</h2><p>Let the upper note ring in an empty beat. Listen for the low C after the fall. Leave a rest after it so the next bass attack has space.</p></section><section><h2>Semitone pickup · B1 to C2 · 125 ms</h2><p>At 120 BPM this bend lasts one sixteenth. Line up the end of the bend with beat one. Start the WAV 525 ms before the downbeat to include the 400 ms hold.</p></section><section><h2>Build a backing bar</h2><p>Download a loop from the <a href=\"/online-drum-sequencer/\">drum sequencer</a>. Layer the WAVs in your DAW. For editable slides use the <a href=\"/blog/808-slide-tutorial/\">MIDI workflow</a>.</p></section>",
  "metaNote": "Pitch names in the browser use C4 for middle C. Some DAWs label octaves differently.",
  "faq": [
    [
      "Can I change key?",
      "Move both notes by the same number of semitones to preserve the interval."
    ],
    [
      "Why is B1 quiet on a phone?",
      "Small speakers may reproduce little low bass. Compare an octave higher."
    ]
  ]
},
{
  "slug": "drum-machine-vs-sequencer",
  "title": "Drum Machine vs Sequencer — Pads or a Grid?",
  "description": "Play a sound by hand, then repeat it on a grid. See how drum voices and step timing work together when you make a loop.",
  "eyebrow": "DRUM PROGRAMMING",
  "h1Lead": "Drum machine vs sequencer",
  "h1Em": "Pads or a Grid?",
  "intro": "Play a sound by hand, then repeat it on a grid. See how drum voices and step timing work together when you make a loop.",
  "cta": {
    "href": "/online-drum-sequencer/",
    "label": "Open the sequencer"
  },
  "updated": "December 17, 2026",
  "updatedIso": "2026-12-17",
  "crumb": "Drum machine vs sequencer",
  "body": "<section><h2>Play the sound</h2><p>Open the <a href=\"/online-drum-machine/\">drum machine</a> and tap Kick twice. The instrument produces the tone. Your fingers decide exactly when it starts. The taps are not recorded.</p></section><section><h2>Program the timing</h2><p>In the sequencer, leave kicks on 1 and 9 only. Press Play. Raise tempo from 90 to 120 BPM. The two attacks now arrive closer together while the kick itself stays the same.</p></section><section><h2>Choose a workflow</h2><p>For a live count-in, use the pads. For a repeating practice backing, enter <a href=\"/blog/16-step-drum-patterns/\">a written pattern</a>. Many drum machines combine both functions, including the pads and grid on this site.</p></section>",
  "metaNote": "Examples use one-based step numbers in 4/4.",
  "faq": [
    [
      "Does a sequencer need its own sounds?",
      "No. It can also trigger another instrument over MIDI. This browser grid has built-in voices."
    ],
    [
      "Which control changes the exported beat?",
      "The numbered steps and tempo determine the WAV. Pad taps are for auditioning."
    ]
  ]
},
{
  "slug": "16-step-drum-patterns",
  "title": "16-Step Drum Patterns — Three Beats to Program",
  "description": "Copy these kick, snare and hat numbers into a one-bar sequencer. Compare house, a syncopated backbeat and half-time at the same tempo.",
  "eyebrow": "DRUM PROGRAMMING",
  "h1Lead": "16-step drum patterns",
  "h1Em": "Three Beats to Program",
  "intro": "Copy these kick, snare and hat numbers into a one-bar sequencer. Compare house, a syncopated backbeat and half-time at the same tempo.",
  "cta": {
    "href": "/online-drum-sequencer/",
    "label": "Open the sequencer"
  },
  "updated": "December 17, 2026",
  "updatedIso": "2026-12-17",
  "crumb": "16-step drum patterns",
  "body": "<section><h2>Read the grid</h2><p>Count from 1 to 16. Keep only the listed hits on each row. Start at 100 BPM for all three examples so you can hear the effect of placement.</p></section><section><h2>Four on the floor</h2><p>Kick 1, 5, 9, 13. Snare 5, 13. Hat 3, 7, 11, 15. Listen for the hat halfway between consecutive kicks. Then try <a href=\"/blog/four-on-the-floor-beat/\">the house exercise</a>.</p></section><section><h2>A kick before beat three</h2><p>Kick 1, 7, 9. Snare 5, 13. Hat 1, 3, 5, 7, 9, 11, 13, 15. Remove kick 7 for one pass, then restore it. That extra hit pulls you toward beat three.</p></section><section><h2>Half-time</h2><p>Kick 1, 7, 12. Snare 9. Hat 1, 3, 5, 7, 9, 11, 13, 15, 16. The final pair pushes back into step 1. Download each bar separately to compare.</p></section>",
  "metaNote": "Examples use one-based step numbers in 4/4.",
  "faq": [
    [
      "Where is beat three?",
      "Step 9. Each quarter note takes four grid cells."
    ],
    [
      "How long is one step?",
      "Divide 15 seconds by BPM. At 100 BPM each step lasts 150 ms."
    ]
  ]
},
  {
    slug: 'beat-making-for-grandparents',
    title: 'Beat Making for Grandparents — A Free Activity to Share with the Kids',
    description: 'Grandparents can make beats with the grandkids in the browser: load a template, play drum sounds with number keys, save and share the results — free, no account, no install.',
    eyebrow: 'GRANDPARENTS & KIDS',
    h1Lead: 'Beat making for grandparents:',
    h1Em: 'an activity to share with the kids',
    intro: 'The hardest part of grandparenting at a distance is finding an activity that works for both generations. Beat making is that rare overlap: no instruments, no theory, no setup — just a free browser page where a grandparent\'s patience meets a grandkid\'s button-mashing, and a groove comes out.',
    cta: { href: '/#studio', label: 'Open the beat maker' },
    updated: 'December 6, 2026', updatedIso: '2026-12-06',
    crumb: 'Beat making for grandparents',
    body: `
      <section>
        <h2>The short answer for grandparents and grandkids</h2>
        <p>Making beats together needs no musical training on either side: one person picks a starting rhythm, the other taps the colored squares to change it, and the loop plays back instantly so every edit is heard, not explained. Ten minutes is a full session. The sounds come from the browser itself — nothing to install, no account, no ads aimed at the kids — so the whole activity fits in one visit, on one laptop, even over a video call. The rest of this guide turns that into a step-by-step tradition you can repeat every visit.</p>
      </section>
      <section>
        <h2>Why this works across generations</h2>
        <p>Most hobbies pick a side: too slow for the kids, too fast for the grandparents. A drum grid sits in the middle. Press Play and a real groove plays immediately — the grandkid gets instant gratification, and the grandparent gets something structured to join. Many grandparents grew up with rhythm everywhere in popular music; they often have better instincts than they expect. Nobody needs to read music, and nothing needs to be installed: the tool runs in the browser you are already using.</p>
      </section>
      <section>
        <h2>The ten-minute first session</h2>
        <p>Open the <a href="/#studio">beat maker</a> and load <strong>Four on the Floor</strong> (124 BPM) for an instant groove, or <strong>Rain Window</strong> (76 BPM) if the grandkids are younger and you want something gentler. Press Play and listen once all the way through. Then split the roles: the grandkid takes the number keys 1–8 (each key plays a different drum sound, like a video game), and the grandparent moves steps on the 32-square grid. After a few minutes, swap. The swap is where the magic happens — each side finally appreciates what the other was doing.</p>
      </section>
      <section>
        <h2>Grandparent-specific tips</h2>
        <p>Everything starts from a template button, so there is no blank-canvas problem. If a control confuses you, the <strong>? How to edit</strong> button next to Play opens a one-screen map of every control. <strong>Save a copy</strong> after each session writes the beat into the browser on that device — ask for it by name if a grandkid did it and you cannot find the button. And if the beat falls apart, there is an undo for every change; there is no way to break it permanently.</p>
      </section>
      <section>
        <h2>Make it a tradition</h2>
        <p>The beats you make together can travel: <strong>Copy share link</strong> packs the whole pattern into a URL you can paste into the family group chat — the grandkids' parents hear the collaboration even from another city. Some families make a beat for every birthday; others do a "beat of the week". The free tier covers all of it, and the beats you make are yours to keep and use however the family likes. If the family eventually wants extra sound kits or more than the 30 saved beats the free tier keeps per browser, the optional Pro upgrade is there on the <a href="/pricing/">pricing page</a> ($19 once, half price for new users) — a purchase an adult would make deliberately, never something the site pushes at the kids.</p>
      </section>
      <section>
        <h2>What the grandkids will teach you</h2>
        <p>Let them lead sometimes. They will find the sounds menu, the accent trick, and the swing slider faster than any manual could explain — and explaining their discovery to you is half their fun. What you bring is the questions a musician asks: where should the drum land, what makes this one different, when does it repeat. Between the two of you, that is a complete music lesson disguised as play.</p>
      </section>
      <section class="guide-note">
        <h2>What this guide assumes</h2>
        <p>One shared device with a modern browser, ten minutes, and zero budget. Everything described — templates, keyboard pads, the help dialog, saving, and share links — is part of the free tier and was verified against the shipped tool. The <a href="/blog/beat-making-for-parents/">parents guide</a> covers the parent-and-kid version of the same session.</p>
      </section>`,
    metaNote: 'Method and sources: every capability cited (template names and BPMs, number-key pads 1–8, the help dialog, Save a copy, Copy share link, free-tier scope, and the absence of accounts or installs) was verified against the shipped browser tool. Intergenerational-learning framing is general observation, not research claims.',
    faq: [
      ['Is the tool too complicated for grandparents?', 'No. Starting is two clicks — a template button, then Play. There is nothing to install and no account to create, and every change is undoable, so nothing a grandkid taps can break it. A one-screen map of every control lives behind the "? How to edit" button.'],
      ['What ages are the grandkids this works for?', 'About six and up. Younger kids love the number-key pads (keys 1–8 each play a drum sound); older kids can edit the grid, add accents, and learn swing. Reading is not required for the pads.'],
      ['Does it cost anything to use with grandkids?', 'The free tier covers everything in this guide: all fifteen templates, saving, sharing, and export. The optional Pro upgrade ($19 one-time) is a purchase an adult would make deliberately — nothing pushes it at the kids.'],
      ['Can we use the beats we make in family videos?', 'Yes. Beats you make are yours to use — in family videos, birthday slideshows, anything personal or even commercial. There are no samples to clear; the sounds are synthesized in your browser.']
    ]
  },
  {
    slug: 'beat-making-tips-for-new-dads',
    title: 'Beat Making Tips for New Dads — Sessions That Survive Sleep Deprivation',
    description: 'Practical beat making tips for new dads: 15-minute nap-time sessions, one-hand keyboard pads, headphone mixing, and saving progress before you fall asleep.',
    eyebrow: 'FOR NEW DADS',
    h1Lead: 'Beat making tips for new dads:',
    h1Em: 'short sessions that stick',
    intro: 'New dads do not have evenings anymore — they have naps, contact-sleep shifts, and twenty unpredicted minutes. Beat making actually fits that: a free browser studio means zero setup time, and a two-bar loop is a project small enough to survive on fragmented sleep. These tips assume a laptop, headphones, and maybe one free hand.',
    cta: { href: '/#studio', label: 'Open the beat maker' },
    updated: 'December 6, 2026', updatedIso: '2026-12-06',
    crumb: 'Beat making tips for new dads',
    body: `
      <section>
        <h2>The short answer: tips that survive fragmented sleep</h2>
        <p>Beat making works for exhausted parents for one reason: it is pattern editing, not composition. The tips that matter most, in order — run on templates instead of inspiration, learn the one-hand keyboard pads before the grid, mix on headphones so a 2 AM session never wakes anyone, save a copy at the end of every session no matter how short, and cap each session at three deliberate edits. Everything else — theory, gear, full songs — can wait until sleep returns. Each tip below expands one of these, with the exact buttons that make it a thirty-second habit.</p>
      </section>
      <section>
        <h2>Tip 1 · Run on templates, not inspiration</h2>
        <p>Sleep-deprived brains cannot cold-start creativity, and they should not have to. Load a ready-made template — <strong>Pocket Drifter</strong> (88 BPM) is relaxed enough to work at 2 AM — and press Play. The starter loop is your reference point; your only job today is to change three steps. Templates turn "I should make music" into "I pressed one button and something is already playing".</p>
      </section>
      <section>
        <h2>Tip 2 · Learn the one-hand pads first</h2>
        <p>Number keys 1 to 8 play the eight drum sounds — the whole kit on your left hand. You can sketch a groove with keys alone while the grid waits for the day you have two hands and a plan. The pads respect each track's volume, so lowering a row tames it in your headphone mix too.</p>
      </section>
      <section>
        <h2>Tip 3 · Headphones are the volume knob</h2>
        <p>The studio is silent to everyone else when you wear headphones — the sounds are synthesized on your device and never play through speakers unless you let them. Late-night sessions are a volume-fader decision, not a neighbor negotiation. Pull the master levels down before the baby monitor picks up your 808.</p>
      </section>
      <section>
        <h2>Tip 4 · Save a copy every single session</h2>
        <p>Sleep deprivation erases progress; <strong>Save a copy</strong> does not. One click writes the beat into this browser on this device — no account, no upload. Make it the last action of every session, the same way you put the burp cloth back in the same place. Future you cannot rebuild the groove you liked at 3 AM, but the save list can. The free tier keeps 30 of those saves per browser; when the list starts to feel small, the <a href="/pricing/">Pro upgrade</a> removes that cap — still one purchase, still no account.</p>
      </section>
      <section>
        <h2>Tip 5 · Change three steps, then stop</h2>
        <p>The trap with any hobby in the newborn months is chasing long sessions that never happen. Cap it instead: per session, move three steps and listen. Three deliberate edits a day compounds into a real groove language within a week — and a 15-minute session that ends on time is one you actually get to have again tomorrow.</p>
      </section>
      <section>
        <h2>Tip 6 · Share the link, not the file</h2>
        <p><strong>Copy share link</strong> packs your whole beat — pattern, tempo, swing — into a URL. Send it to your partner, a friend, the group chat. Whoever opens it hears exactly what you made and can edit their own copy. It is the fastest way to turn a private 2 AM loop into something you get feedback on.</p>
      </section>
      <section>
        <h2>What to skip in the early months</h2>
        <p>Music theory, gear upgrades, and full-song arrangements all ask for time and attention you do not have. The free studio deliberately does not teach theory or generate melodies — it trains rhythm, which is the part you can practice in fragments. When the sessions get longer, the <a href="/how-to-make-a-beat/">three-step guide</a> and a DAW take you further.</p>
      </section>
      <section class="guide-note">
        <h2>What this guide assumes</h2>
        <p>One laptop or tablet, headphones, and unpredictable fragments of time. Everything described — templates, keyboard pads, saving, share links, headphone-friendly synthesis — is part of the free tier, no account and no install. The <a href="/blog/beat-making-for-parents/">family co-play guide</a> covers making beats together with your kid when they are old enough to join.</p>
      </section>`,
    metaNote: 'Method and sources: every capability cited (templates with BPM values, number-key pads, per-track volume, browser-local saves, share links, headphone synthesis, no-account operation) was verified against the shipped browser tool. Sleep and parenting advice is deliberately out of scope.',
    faq: [
      ['Is beat making realistic with a newborn in the house?', 'Yes — if sessions are sized honestly. Fifteen minutes, template-first, three edits per session. The browser studio has zero setup time, which is the whole advantage over gear or a DAW in the newborn months.'],
      ['Can I do it one-handed on a laptop?', 'Mostly. Number keys 1–8 play all eight drum sounds with one hand on the keyboard row. Grid editing wants both hands, so save that for the nap shift.'],
      ['Will it wake the baby?', 'Not through headphones. The sounds are synthesized on your device and only play where you route them; pulling track faders down keeps the 2 AM 808 in your ears.'],
      ['How is this different from the beat making guide for parents?', 'That guide is about making beats together with your kid. This one is tips for solo dad sessions on fragmented sleep — shorter, template-driven, with a save-everything habit at its core.']
    ]
  },
  {
    slug: 'beat-making-for-parents',
    title: 'Beat Making Tips for Parents, Families & Grandparents — Free Guide',
    description: 'How parents, grandparents, and families can start beat making with kids: a free browser studio with no sign-up, number-key drum pads, fifteen templates, and a first beat in ten minutes — classroom-friendly too.',
    eyebrow: 'FAMILY GUIDE',
    h1Lead: 'Beat making for parents:',
    h1Em: 'a free family guide — kids & grandparents included',
    intro: 'Rhythm is the most playable door into music, and beat making is how a lot of families walk through it. This guide shows how a parent and a kid can make a first beat together in about ten minutes — on the family laptop or tablet, with a free tool that needs no account, no install, and nothing to buy by accident.',
    cta: { href: '/#studio', label: 'Open the beat maker' },
    updated: 'December 6, 2026', updatedIso: '2026-12-06',
    crumb: 'Beat making for parents',
    body: `
      <section>
        <h2>The short answer for parents</h2>
        <p>Yes — parents can absolutely start making beats, and the realistic way is short, template-first sessions: pick a ready-made two-bar pattern instead of a blank page, let your kid change three things in it (a kick move, a louder snare, a faster tempo), and keep every session under fifteen minutes. No instrument, music theory, or software install is required — a browser beat maker on the family laptop covers the whole routine. This guide walks the shared parent-and-kid version step by step; if you want the one-minute summary, it is: choose a style together, tap squares to reshape the loop, save a copy so today's beat survives until tomorrow.</p>
      </section>
      <section>
        <h2>Why beat making works for kids (and their parents)</h2>
        <p>Learning an instrument asks for patience before it pays back fun. A drum grid is the opposite: press Play and a real groove starts immediately, and every click changes something you can hear. That instant feedback loop is why beat making holds younger attention spans — and why parents get pulled in too. No music theory is needed to start; the theory shows up later, quietly, once the ears are already trained.</p>
      </section>
      <section>
        <h2>Your first session, in ten minutes</h2>
        <p>Open the <a href="/#studio">beat maker</a> on the family laptop or tablet. Load the <strong>Four on the Floor</strong> template (124 BPM) or the relaxed <strong>Pocket Drifter</strong> (88 BPM) and press Play. Then split the roles: give the kid the keyboard — number keys 1 to 8 each play a different drum sound, like video-game pads — while the parent moves hits on the 32-step grid. After a few minutes, swap roles. The kid editing the grid and the parent jamming the pads is usually the moment it clicks for everyone.</p>
      </section>
      <section>
        <h2>Why this studio is safe for family devices</h2>
        <p>The tool runs entirely in the browser: no account, no email collected, no chat with strangers, and no ads inside the tool. Saved beats stay in your own browser storage on your device. The sounds are synthesized locally, so nothing downloads. The optional Pro upgrade ($19 one-time — new users get 50% off with code WSL7DAP6 at checkout) is a purchase a parent would make deliberately on the <a href="/pricing/">pricing page</a> — nothing in the free studio nudges a kid toward it. The <a href="/privacy/">privacy policy</a> explains exactly what is and is not collected.</p>
      </section>
      <section>
        <h2>What kids actually learn</h2>
        <p>Quietly, a session teaches counting, repetition, and variation: why a snare on the backbeat anchors a groove, why the second bar should answer the first instead of copying it, and what swing does to a straight rhythm. Older kids can follow the pattern guides — <a href="/blog/four-on-the-floor-beat/">four on the floor</a>, <a href="/blog/dembow-rhythm-explained/">dembow</a>, <a href="/blog/hi-hat-rolls-tutorial/">hi-hat rolls</a> — and hear each concept on the grid. What it will not teach: melody, chords, or song arrangement. That honesty is deliberate; the studio is a rhythm trainer, and a good one.</p>
      </section>
      <section>
        <h2>When they outgrow the two bars</h2>
        <p>Two bars is a skill builder, not a ceiling. Export the pattern as MIDI — one track per instrument — and open it in GarageBand, BandLab, or any DAW on the same computer. The rhythm skills transfer exactly; only the sounds and arrangements are new. A beat made together at home can also travel: the share link carries the full pattern, so it can be reopened and continued anywhere. For the full beginner path, the <a href="/how-to-make-a-beat/">three-step how to make a beat guide</a> picks up where this session ends.</p>
      </section>
      <section>
        <h2>Grandparents, classrooms, and expecting parents</h2>
        <p>The same ten-minute session works for the whole extended family. <strong>Grandparents</strong>: no account, no install, and the template buttons do the starting — the <a href="/blog/beat-making-for-grandparents/">grandparents guide</a> walks the grandparent-grandkid version step by step. <strong>Elementary classrooms</strong>: the tool runs from one browser tab on a projector, students take turns on the number keys, and the absence of accounts or chat keeps it classroom-safe. For the full classroom walkthrough, the <a href="/how-to-beat-making-for-elementary-students/">how to beat making for elementary students</a> guide maps the same session onto five progressive exercises. <strong>Expecting parents</strong>: load the Laid-back preset (72 BPM), build a slow two-bar loop, and you have a homemade lullaby ritual — it will not be sleep science, but it will be yours. <strong>Solo dad on fragmented sleep?</strong> The <a href="/blog/beat-making-tips-for-new-dads/">new dads tips guide</a> sizes the sessions for that reality.</p>
      </section>
      <section class="guide-note">
        <h2>What this guide assumes</h2>
        <p>One shared family device with a modern browser, ten minutes, and zero budget. Everything described — templates, keyboard pads, saving, sharing, and export — is part of the free tier and was checked against the shipped tool. No claims about screen-time limits or parenting strategy are made here; that part is yours.</p>
      </section>`,
    metaNote: 'Method and sources: every capability cited (number-key pads 1–8, fifteen templates, template BPMs, browser-only operation, local saves, share links, MIDI/WAV export, and the absence of accounts or ads) was verified against the shipped browser tool and its privacy policy. The educational framing is general observation, not research claims.',
    faq: [
      ['Is the beat maker safe for kids to use alone?', 'Yes — no account, no chat, no ads inside the tool, and nothing to buy accidentally. Saved beats stay on the device. The optional Pro upgrade is a purchase a parent would make deliberately.'],
      ['What age is this for?', 'Roughly six and up: the grid is visual and reading is not required. Younger kids love the number-key pads; teens can go deep on pattern editing, accents, and swing.'],
      ['Do we need to install or buy anything?', 'No. It runs in any modern browser on the family laptop or tablet. The free tier includes all fifteen templates and both export formats.'],
      ['How do parents get started with beat making if they have no music background?', 'The same way the kids do: load a template, listen, and change one step at a time. No theory is needed to start — the guides on this site introduce concepts only when the ears are ready for them.'],
      ['Can grandparents do this with their grandkids?', 'Yes — the same ten-minute session works, and the grandparents guide on this site walks it step by step. Grandparents bring the patience and the rhythm; the grandkids bring the button-mashing.'],
      ['Is it suitable for elementary school students?', 'Yes — the grid is visual, no reading is required, and the absence of accounts, chat, or ads makes it classroom-safe. A teacher can run the whole lesson from one browser tab on a projector.'],
      ['We are expecting — can we make something for the baby?', 'A sweet ritual: load the Laid-back preset (72 BPM) and build a slow two-bar loop together. It is not sleep science, but a homemade lullaby you made before the birth is yours forever.'],
      ['Is it realistic with a newborn in the house?', 'Yes — if sessions are sized honestly: fifteen minutes, template-first, three edits per session. The new dads tips guide on this site is the solo-fragmented-session version of this routine — zero setup time is the whole advantage over gear or a DAW.']
    ]
  },
  {
    slug: 'beat-making-lesson-plan-for-teachers',
    title: 'Beat Making Lesson Plan for Teachers — One 45-Minute Class, No Sign-Up',
    description: 'A 45-minute elementary music lesson plan: steady-beat warm-up, two-bar drum patterns on a free browser grid, pair work, and MIDI export — no accounts, no installs, no ads.',
    eyebrow: 'LESSON PLAN · ELEMENTARY MUSIC',
    h1Lead: 'A beat making lesson plan for teachers:',
    h1Em: 'one class period, zero setup',
    intro: 'This is a complete beat-making lesson you can run tomorrow morning: one projector or a few shared devices, one free browser tool, and no accounts for you or your students — nothing to install, nothing IT has to approve. It fills one 45-minute period and lands on the most durable skill in elementary music: feeling a steady beat and hearing what happens when you change it.',
    cta: { href: '/#studio', label: 'Open the classroom studio' },
    updated: 'December 8, 2026', updatedIso: '2026-12-08',
    crumb: 'Beat making lesson plan for teachers',
    body: `
      <section>
        <h2>What you need (and what you do not)</h2>
        <p>One teacher laptop with a projector runs the whole lesson; a few shared devices make the middle section richer but are optional. The tool is a browser drum-grid studio: it plays a real two-bar groove the moment you press Play, students edit it by tapping squares, and it is free with no sign-up — no accounts to create for minors, no ads around the tool, no chat. Sounds are synthesized locally in the browser, so nothing downloads and school filters have nothing to block. Every feature this lesson uses is the free tier.</p>
      </section>
      <section>
        <h2>Before the bell — five minutes of prep</h2>
        <p>Open the <a href="/#studio">studio</a> on the projector machine and load a template: <strong>Four on the Floor</strong> (124 BPM) for grades 3–5, or <strong>Rain Window</strong> (76 BPM) for younger classes — slower grooves make the steady beat easier to feel. Press Play once to set the room volume, and open the <strong>? How to edit</strong> button once so you know where it lives. That is the entire preparation.</p>
      </section>
      <section>
        <h2>Minutes 0–10 · Warm-up: find the beat</h2>
        <p>Press Play and have the class clap or pat the steady beat together — not the rhythm, just the even pulse. While the loop runs, point at the grid columns lighting up in time, and count 1-2-3-4 out loud with the class. Then play an ear game: "which sound is the lowest? Which one snaps?" By the end of the warm-up the class should be able to name kick and snare by ear and keep the pulse with their bodies — that is the curriculum anchor everything else hangs on.</p>
      </section>
      <section>
        <h2>Minutes 10–25 · Guided pattern edit</h2>
        <p>Show the grid as a map: 32 squares, two bars, bright square means the sound plays, dark square means silence. Then make one edit at a time and listen after each — move a kick, add a snare, make one hit louder (Shift-click). Let the class direct you: "where should the drum land?" is the question of the section. Undo fixes anything, which is the sentence to say out loud — it licenses brave choices. This mirrors the one-edit-at-a-time habit from the <a href="/how-to-make-a-beat/">three-step beat method</a>, scaled to a whole room.</p>
      </section>
      <section>
        <h2>Minutes 25–40 · Pair work on shared devices</h2>
        <p>In pairs — at shared devices if you have them, or taking turns at the projector — one student picks a template and the other makes exactly three changes, then swap. The number keys 1 to 8 play the eight drum sounds, so two kids can share one keyboard as performance pads while they argue happily about the grid. Each pair prepares one sentence about a choice they made: "we moved the snare later so it sounded lazier." The sentence matters more than the beat; it is the analysis standard in disguise.</p>
      </section>
      <section>
        <h2>Minutes 40–45 · Share and keep</h2>
        <p>Each pair plays its two bars and says its sentence; the class answers with what changed. Then keep the work: <strong>Save a copy</strong> leaves the beat in that browser for next week, <strong>Copy share link</strong> packs it into a URL you can post to the class page, and <strong>MIDI export</strong> gives you a .mid file per pair — an archive of the period that also opens in any DAW when an older student wants to go further.</p>
      </section>
      <section>
        <h2>Adapting by grade</h2>
        <p><strong>K–2:</strong> stay on templates and the number-key pads, 76–90 BPM, no grid reading required — call it "the tapping game" and let the steady-beat warm-up run longer. <strong>Grades 3–5:</strong> full grid editing, accents, one controlled swing experiment ("listen what happens when the beat tilts"), and the tempo field doubles as live math — BPM is literally beats per minute. <strong>Middle school:</strong> rotate small groups through the genre pattern guides — <a href="/blog/four-on-the-floor-beat/">four on the floor</a>, <a href="/blog/boom-bap-drum-pattern/">boom bap</a>, <a href="/blog/dembow-rhythm-explained/">dembow</a> — as listening-and-editing stations.</p>
      </section>
      <section class="guide-note">
        <h2>What this lesson assumes</h2>
        <p>One browser, one projector or a handful of shared devices, and 45 minutes. Everything described — fifteen templates with their BPMs, number-key pads, the 32-step grid, accents, undo, saving, share links, MIDI/WAV export, and the absence of accounts, ads or chat — was checked against the shipped tool; the <a href="/privacy/">privacy policy</a> states exactly what is and is not collected. The optional Pro upgrade is an adult purchase a teacher would make deliberately — nothing in the classroom flow depends on it. Curriculum framing here is general practice, not a claim of standards alignment; map it to your own district's language. The <a href="/blog/beat-making-for-parents/">family co-play guide</a> is the take-home version of this lesson.</p>
      </section>`,
    metaNote: 'Method and sources: every capability cited (fifteen templates and their BPM values, number-key pads 1–8, the 32-step two-bar grid, accents, undo, browser-local saves, share links, MIDI/WAV export, no accounts or ads or chat, local synthesis) was verified against the shipped browser tool and its privacy policy. The pedagogy structure (steady-beat warm-up, guided edit, pair work, share) is general music-education practice; no specific curriculum-standards claims are made.',
    faq: [
      ['Do I need a device for every student?', 'No. One teacher laptop and a projector run the entire lesson as a class-directed activity; shared devices in pairs only enrich the middle section.'],
      ['Is it really free with no student data collected?', 'Yes — the tool has no accounts, so there is nothing to sign up and no student information to collect; saved beats stay in the browser of the device that made them. The privacy policy spells out the details.'],
      ['What if the school network blocks audio sites?', 'The tool is a single small site with no third-party media — sounds are synthesized locally in the browser. If the page loads, the sound works.'],
      ['Does this fit my music standards?', 'It targets the steady-beat and pattern-variation skills elementary music curricula share, plus responding and describing in the share-out. We make no claim of alignment to any specific standards document — map it locally.']
    ]
  },
  {
    slug: 'how-to-make-beats-online',
    title: 'How to Make Beats Online — First-Beat Walkthrough in 5 Steps',
    description: 'Make your first beat online with this 5-step walkthrough: pick a style, set BPM and swing, edit the 32-step grid, then export MIDI or WAV — free, no sign-up.',
    eyebrow: 'BEGINNER TUTORIAL',
    h1Lead: 'How to make beats online:',
    h1Em: 'a first-beat walkthrough',
    intro: 'You can create a drum beat in a browser without installing a DAW or signing up. This walkthrough uses a free online beat maker to build a short, editable rhythm sketch.',
    cta: { href: '/#studio', label: 'Open the beat maker' },
    updated: 'November 22, 2026', updatedIso: '2026-11-22',
    crumb: 'How to make beats online',
    body: `
      <section>
        <h2>The quick answer: how to make a beat for free</h2>
        <p>Every step in this guide runs in a free online beat maker, so the short version is this: open the <a href="/#studio">browser studio</a>, pick a style, set a tempo (92 BPM is a safe start), generate a two-bar pattern, click or drag steps until the groove feels right, and export MIDI or WAV. No account, no download, no trial — the browser tab is the studio. What free does not buy you: full songs, melodies, or your own samples. Export the pattern to a DAW when the sketch outgrows two bars.</p>
        <p>Two beginner guides live on this site, by design. This one is the full walkthrough: every control explained once, in order, for a first session of roughly ten minutes. <a href="/how-to-make-a-beat/">How to make a beat</a> is the short method — the same journey compressed into three moves: pick a style, edit the grid, take the file with you. Read this page the first time; keep the three-step one for every session after.</p>
      </section>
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
        <p>Once your first export is done, shrink the routine: revisit the <a href="/how-to-make-a-beat/">three-step method</a> instead of this page — it is the condensed version of everything above, suited to short repeat sessions, while this walkthrough stays the reference for what each control does.</p>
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
          <li><strong>Playing with beats as a kid, family or class:</strong> Chrome Music Lab or Incredibox for pure play; a step-sequencer sketchpad like this site when the goal is rhythm skill</li>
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
        <h2>The no-account lights: Chrome Music Lab and Incredibox</h2>
        <p>When the user is a child or a classroom, the tools that come up again and again are the ones with nothing to sign. <strong>Chrome Music Lab</strong> (musiclab.chromeexperiments.com) is Google’s set of free music experiments — the Rhythm and Song Maker activities are instant, playful and run on school Chromebooks with no account. <strong>Incredibox</strong> is the drag-sounds-onto-characters game: kids compose by outfitting a cartoon a cappella group, and the basic web version plays immediately. Both trade depth for zero friction — wonderful first touches, and neither is where drum-programming skill gets built. That is the gap the next group fills.</p>
      </section>
      <section>
        <h2>Grid sketchpads: BeepBox, drumbit, Musicca, Onemotion</h2>
        <p><strong>BeepBox</strong> (beepbox.co) is the cult classic: a melody-and-drums sketch tool where the whole song lives in the URL, so sharing a beat means pasting a link — no account, no upload. <strong>drumbit.app</strong> is a clean simple drum machine with a handful of kits and pattern editing. <strong>Musicca</strong> pairs a drum machine with popular-beat presets, aimed at learners. <strong>Onemotion</strong> runs a fuller free drum machine that its site says exports MIDI and audio. Each is one tab and zero setup; they differ mostly in how much of a full studio they pretend to be.</p>
      </section>
      <section>
        <h2>More one-tab drum machines worth knowing</h2>
        <p><strong>VirtualDrumming</strong> wraps an interactive kit in a page of preset beats and pattern saving. <strong>ButtonBass</strong> is a drum-pad-plus-sequencer that predates the modern web-audio wave and still loads fast. <strong>DinoLoop</strong> is a sample-based web drum machine with tempo control and export. <strong>Make-a-Beat.com</strong> opens straight into a playable session — its site highlights layering, arranging and collaborating without an account. We have not lab-tested these four; they are the tools that keep appearing in independent roundups, listed so you know the lane exists.</p>
      </section>
      <section>
        <h2>aibeatmaker.org (this site — disclosure)</h2>
        <p>We build this one, so take our word for what it is, not marketing: a free two-bar rhythm sketchpad. Eight synthesized tracks on a 32-step grid, per-track volume, mute and solo, swing, undo, share links, and MIDI or WAV export. The free tier is synthesized sound only; the optional Pro upgrade adds in-house rendered sample one-shots (no third-party recordings) on top. No account, no full-song arrangement. Its strength is the first ten minutes of an idea — and MIDI export means the sketch survives the move into a serious tool.</p>
      </section>
      <section>
        <h2>How to choose without wasting time</h2>
        <p>Match the tool to the decision you are making. If you want to produce whole songs today, start in BandLab and accept the learning curve. If you want to understand drum programming, use the simplest grid available — our <a href="/online-drum-machine/">online drum machine</a> page explains why limits help. If sound quality of the drums is the point, nothing browser-based beats owning samples in a DAW, and tools like this one are for the rhythm underneath.</p>
      </section>
      <section>
        <h2>The 3-second answer: which free beatmaker for which job</h2>
        <p>Skimming instead of reading? Every tool below is a beat maker online free to start — here is the one line each earns:</p>
        <ul>
          <li><strong>BandLab</strong> — the fullest browser DAW; the pick for complete songs, at the cost of a learning curve and an account.</li>
          <li><strong>Soundtrap</strong> — GarageBand-in-a-tab with classroom features; real free tier, subscription-shaped future.</li>
          <li><strong>Splice's beat maker</strong> — a simple grid wired into its sample library; best if you already pay for Splice samples.</li>
          <li><strong>Chrome Music Lab and Incredibox</strong> — zero-friction play for kids and classrooms; wonderful first touches, not skill builders.</li>
          <li><strong>BeepBox, drumbit, Musicca, Onemotion</strong> — one-tab grids for quick sketches; they differ in how much studio they pretend to be.</li>
          <li><strong>aibeatmaker.org (this site)</strong> — a no-account rhythm sketchpad tuned for building drum-programming skill; open the <a href="/#studio">free beatmaker</a> and you are playing in ten seconds.</li>
        </ul>
      </section>
      <section>
        <h2>Try it now: a 16-step beat you can rebuild in this site's sketchpad</h2>
        <p>Words are cheap; here is a groove you can verify. This whole pattern fits one 16-step bar and rebuilds in under a minute — beatmaker free, no account, nothing to install:</p>
        <p>Open the <a href="/#studio">beat sketchpad</a>, pick a rhythm card from the template library (Hip-hop works well), and set the tempo to 88 BPM with swing at zero. Then tap these squares: <strong>kick</strong> on steps 0, 7 and 10; <strong>snare</strong> on steps 4 and 12; <strong>closed hat</strong> on every even step (0, 2, 4, 6, 8, 10, 12, 14); <strong>808 bass</strong> on steps 0 and 10. Press Play: the kick at step 7 pushes against the snare backbeat, and that push is the boom-bap feel. Change one step and listen again — that single edit is the entire skill. When it sounds right, <strong>Save a copy</strong> keeps the beat in this browser, or Download WAV renders the audio as a file.</p>
        <p>The handoff in one line: pick a rhythm card, press Play, tap squares to make sound, then save or download the audio — the same four moves every visit.</p>
      </section>
      <section>
        <h2>Testing our own tool, by the same criteria</h2>
        <p>Fair is fair — the yardstick used above, applied to ourselves. <strong>What it is:</strong> a two-bar, 32-step rhythm sketchpad with eight synthesized tracks, per-track volume, mute and solo, accents, swing, and undo. <strong>Free and account-free:</strong> the full grid, all fifteen templates, and MIDI/WAV export cost nothing and need no sign-up. <strong>Editing depth:</strong> deep on rhythm placement — steps, accents, swing — and deliberately zero on melody, chords, and sample loading. <strong>Export:</strong> MIDI with one track per instrument for your DAW, plus browser-synthesized WAV. <strong>The trade-off:</strong> no full-song arrangement, and the drums are clean synthesis rather than sampled recordings. In the lanes above it sits with BeepBox and Musicca in the one-tab grid group, tuned specifically for learning drum programming instead of finishing tracks — which is why we recommend it for the first ten minutes of an idea and a DAW for everything after.</p>
      </section>
      <section class="guide-note">
        <h2>How we kept this honest</h2>
        <p>Tools are described from their public sites as of December 2026, summarized rather than lab-tested — the "more one-tab drum machines" four are included on the strength of independent roundups, not hands-on review, and say so where it matters. Pricing and limits change often, so verify before you commit work. We listed our own tool last in its group and labelled it — a roundup that quietly crowns its maker is an ad, not a roundup.</p>
      </section>`,
    metaNote: 'Method and sources: tool descriptions are based on each product’s public website as of December 2026 and are summarized, not reviewed in depth; the four quick-mention tools are included from their appearance in independent roundups and are marked as untested in the text. The aibeatmaker description matches the shipped app. Pricing and feature sets change; verify on the vendors’ sites.',
    faq: [
      ['Is a free online beat maker good enough to start?', 'Yes — for rhythm and arrangement ideas, browser tools are enough to build real skill. Move to a DAW when you need your own sounds and full songs.'],
      ['Do online beat makers replace a DAW?', 'Not for finished music. They are strong for sketching; a DAW still owns mixing, recording, and working with your own sample library.'],
      ['Which one works on a phone?', 'BandLab has a dedicated app; the sketchpad on this site is built for mobile browsers and needs no install.'],
      ['What is the best free online beat maker?', 'It depends on the job, which is why this roundup does not crown one winner: BandLab for full songs, a one-tab grid like BeepBox or the sketchpad on this site for drum-programming practice, and Chrome Music Lab or Incredibox for young kids. Match the tool to the decision you are making and you cannot waste time.'],
      ['Is there a beatmaker free with no sign-up?', 'Yes — several. The sketchpad on this site runs with no account and no install, and Chrome Music Lab, Incredibox, and BeepBox also play immediately without signing up. Saved beats in this site’s tool stay in your own browser on your own device.']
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
  },
  {
    slug: 'hi-hat-rolls-tutorial',
    title: 'Hi-Hat Rolls: How to Write Them (+ Free Editable Template)',
    description: 'Hi-hat rolls explained: roll speeds, triplet feels, where they sit in a trap pattern, plus a free template you can edit in the browser beat maker.',
    eyebrow: 'TRAP DRUM PATTERNS',
    h1Lead: 'How to make hi-hat rolls:',
    h1Em: 'fill the space without the mud',
    intro: 'Hi-hat rolls are the busiest lane in a trap pattern, and the easiest place to overdo it. A roll is not sixteenth notes played everywhere — it is a short burst of consecutive hat hits placed where the pattern has been sitting still. This tutorial shows where the roll goes, which hat to use, and how to edit it on a two-bar grid.',
    cta: { href: '/trap-beat-maker/', label: 'Open the trap beat maker' },
    updated: 'November 20, 2026', updatedIso: '2026-11-20',
    crumb: 'Hi-hat rolls tutorial',
    body: `
      <section>
        <h2>1. What a hi-hat roll is</h2>
        <p>A hi-hat roll is a run of consecutive hat hits on neighbouring steps — usually four to eight sixteenth notes — played inside a pattern that is otherwise sparse. In the studio’s Trap preset the hats run fairly straight, and the roll is the contrast: a quick fill of motion that makes the next bar feel like a release.</p>
      </section>
      <section>
        <h2>2. Put the roll in the second bar</h2>
        <p>The classic placement is the last beat of bar two: four closed-hat hits on steps 26, 27, 28, 29, or a longer run ending on step 31, the last step before the loop. The <strong>Hat Roll Study</strong> template works the same way — open the template library and look at where it adds extra closed-hat steps in bar two: that cluster is the roll, and everything around it stays sparse so it reads.</p>
      </section>
      <section>
        <h2>3. Closed hats carry the roll, open hats answer it</h2>
        <p>Use closed hats for the roll itself. They are short, so the fast notes stay legible. Open hats are too long for sixteenth-note runs — one open hat fills the space of four closed ones. Keep open hats for single accents at the end of a phrase, like the space around step 30 or 31, so the loop breathes.</p>
      </section>
      <section>
        <h2>4. Edit the roll on the grid, not by ear alone</h2>
        <p>Click or drag to add the closed-hat hits one by one, then drag to remove any that feel crowded. On phones, use the arrow buttons to reach the second bar, then tap Sounds to show the voice controls. Select the closed-hat sound in the track row to preview it first — each voice has its own length and brightness — and use Shift-click on a hit to accent the last note of the run, which gives the roll a shape instead of a flat wall of hats.</p>
      </section>
      <section>
        <h2>5. Keep the rest of the pattern honest</h2>
        <p>A roll only works if bar one stays laid back. If the whole loop is busy, the fill has nothing to cut through. After adding the roll, mute the hat row for a moment and make sure the kick and snare still carry the groove on their own.</p>
      </section>`,
    metaNote: 'Method and sources: the hat-placement claims come from the tool’s shipped Trap presets and the Hat Roll Study template; general production practice is described as common knowledge. Every template name and step reference was checked against the browser app.',
    faq: [
      ['How many hits should a hi-hat roll have?', 'Four to eight closed-hat hits is the practical range on this grid. Four reads as a fill, six to eight reads as a roll. More than that and the run stops being an event and becomes a wall of hats.'],
      ['Should hi-hat rolls have swing?', 'Usually no. Trap rolls are played straight so the fast notes stay even. If the rest of your pattern swings heavily, a slight swing on the roll can blend it in — the studio swing control applies to the whole loop, so trust your ears.'],
      ['Why does my roll sound muddy in the browser?', 'The browser preview synthesizes one sound per hat voice and repeats it. If too many closed-hat hits land on adjacent steps, shorten the run or drop the fader on the closed-hat track until the kick and snare read cleanly through it.']
    ]
  },
  {
    slug: 'what-is-swing-in-music',
    title: 'What Is Swing in Music? Swing Explained for Beat Makers',
    description: 'Swing turns straight 16ths into a long-short lilt. Learn what swing does to a drum pattern, how much to use, and how to hear it on a step grid.',
    eyebrow: 'BEAT MAKER CONCEPTS',
    h1Lead: 'What is swing in music:',
    h1Em: 'a push and pull you can hear, not measure',
    intro: 'Swing is the oldest timing trick in drumming: play two alternating notes slightly uneven and the whole pattern starts to breathe. On a drum machine it is usually a single slider. This page explains what the slider is actually doing, how much to use, and how to hear it on a grid without music theory.',
    cta: { href: '/#studio', label: 'Open the beat maker' },
    updated: 'November 20, 2026', updatedIso: '2026-11-20',
    crumb: 'What is swing in music',
    body: `
      <section>
        <h2>1. Straight versus swung sixteenths</h2>
        <p>In straight timing, six notes... the two sixteenth notes inside a beat take equal time: one, two, three, four as evenly as the grid allows. Swing stretches the first of each pair and squeezes the second, so the same four notes become a lilt — da-GUM, da-GUM — closer to a triplet feel. Nothing changes except the timing of alternating steps.</p>
      </section>
      <section>
        <h2>2. What the swing slider does on the grid</h2>
        <p>The Swing control in the studio ranges from 0 to 50 percent. At zero every second sixteenth note lands exactly on its step. Drag toward 50 and every second step is delayed by up to half a step — the whole pattern leans back at once. You do not edit individual steps; the slider performs the swing on top of whatever pattern is loaded.</p>
      </section>
      <section>
        <h2>3. How much swing is musical</h2>
        <p>A useful starting ladder: 5 to 10 percent is a subtle humanizing nudge that most tempo presets can carry; 12 to 18 percent is classic hip-hop and lo-fi territory — the Dusty Backbeat template runs 18 percent; past 25 percent the loop starts to sound drunk on purpose. House and drill normally sit at or near zero, because their drive comes from straight, even repetition.</p>
      </section>
      <section>
        <h2>4. The fastest way to hear it</h2>
        <p>Load a backbeat template at zero swing, press Play, then raise the slider slowly while the loop runs. The kick and snare do not move; only the hats and any ghost notes lean. The reverse test is just as useful: take a swung template you like, drag swing to zero, and hear how mechanical it sounds. That difference in two seconds is the entire concept of swing.</p>
      </section>
      <section>
        <h2>5. Swing is feel, not math</h2>
        <p>There is no universally correct value — genre, tempo, and the drummer’s head all move the number. Use the ladder above to get close, then let your ears decide. If you cannot stop nodding, the swing is right.</p>
      </section>`,
    metaNote: 'Method and sources: the swing control’s behaviour (0–50 percent, delaying alternating steps) was verified against the shipped browser tool; the percentage ladder reflects common production practice. Template references were checked against the library.',
    faq: [
      ['Is swing the same as a shuffle?', 'They are cousins. A shuffle is a fixed triplet-based rhythm, usually applied to an entire groove or a solo. Swing is more general: any uneven long-short treatment of alternating notes, in any genre, at any amount.'],
      ['Does swing only affect the drums?', 'No. Swing re-times any notes placed on the grid — hats, claps, percussion, and bass. On the studio grid it applies to the whole pattern at once, which is exactly why it changes the feel without changing the notes.']
    ]
  },
  {
    slug: 'half-time-drums-explained',
    title: 'Half Time Drums Explained — What Half-Time Means for Your Beat',
    description: 'Half time drums put the snare on beat three while the rest of the beat keeps its tempo. See what half-time means, how it sounds in trap and drill, and how to build it on a grid.',
    eyebrow: 'BEAT MAKER CONCEPTS',
    h1Lead: 'Half time drums:',
    h1Em: 'the snare that lands on three',
    intro: 'Half-time is the single most useful rhythm concept in modern beat making, and it is one move: the snare that normally fires on beats two and four moves to beat three. That is the whole trick. This page shows what that one move does to the feel, where it lives in trap and drill, and how to build it step by step on a grid.',
    cta: { href: '/trap-beat-maker/', label: 'Open the trap beat maker' },
    updated: 'December 6, 2026', updatedIso: '2026-12-06',
    crumb: 'Half-time drums explained',
    body: `
      <section>
        <h2>1. The one-move rule</h2>
        <p>On a normal backbeat, the snare lands on beats two and four — steps 4 and 12 of a 16-step bar. Half-time simply removes the beat-two hit, so the snare plays only on step 12, beat three. Everything else can stay the same, and yet the bar instantly feels twice as relaxed.</p>
      </section>
      <section>
        <h2>2. Why it feels half as fast</h2>
        <p>Your body tracks the snare. When the snare stops marking beats one, two, three, four and instead marks one and three, the pattern’s pulse drops to half speed without the BPM changing at all. That is why a 140 BPM trap beat feels like a 70 BPM groove to move to — the tempo counter says one thing and the snare says another.</p>
      </section>
      <section>
        <h2>3. Where half-time lives in trap and drill</h2>
        <p>Half-time is the default feel of trap and drill: one snare hit per bar, late, with the kick and 808 carrying the bar’s tension and the hi-hats doing all the fast work. Open the Half-Time 808 template in the studio — it runs 140 BPM with that single late snare per bar, and the space around it is the entire point: the snare has nothing around it, so when it lands, it lands.</p>
      </section>
      <section>
        <h2>4. Building it on a grid, step by step</h2>
        <p>Start from the drill or trap preset and look at the snare row. Click the step-4 hits to remove them so only step 12 remains. Shift-click the remaining hit to accent it. Then play the loop: if the bar now feels like it is leaning back, the half-time move worked. Add a ghost snare on the next step if you want a pickup into the loop point at step 32.</p>
      </section>
      <section>
        <h2>5. The common mistake</h2>
        <p>Half-time does not mean half the drums. A half-time beat with no hats and no kick movement is not half-time — it is empty. Keep the hats running straight and let only the snare move. That contrast between busy hats and a distant snare is the sound everyone recognizes.</p>
      </section>`,
    metaNote: 'Method and sources: the placement logic (steps 4 and 12 in a straight bar, step 12 for half-time) reflects the tool’s own pattern presets; the perceptual explanation is standard production common knowledge. Template BPM and placements were checked against the app.',
    faq: [
      ['Is half-time the same as half tempo?', 'No. Half tempo means the whole beat slows to half speed with everything halved — kick, snare, hats. Half-time keeps the tempo and the kicks but moves only the snare to beat three. Same relaxed feel, completely different construction.'],
      ['Do "half time drums" and "halftime drums" mean the same thing?', 'Yes — half time, halftime, and half-time all describe the same idea: the snare moves to beat three while the tempo and the rest of the kit stay where they were. The spelling varies by writer, not by meaning. This page uses both spellings for exactly that reason.'],
      ['What is half time in drumming?', 'It is one move: the snare fires on beat three instead of on beats two and four, while the tempo, kick, and hats stay exactly where they were. A 140 BPM trap beat with a half-time snare still counts at 140 — it just feels half as fast, because your ear tracks the snare, not the click.'],
      ['Does drill always use a half-time snare?', 'Almost always. Drill’s sliding 808 bass and off-kilter feel lean on one snare per bar. Some drill tracks add a ghost or a second-bar variation, but the late single snare is the foundation to learn first.']
    ]
  },
  {
    slug: 'dembow-rhythm-explained',
    title: 'Dembow Rhythm Explained — The Reggaeton Beat Pattern',
    description: 'Dembow is the two-bar loop under reggaeton. Break down its kick, snare, and percussion placement, then edit the pattern in a browser sequencer.',
    eyebrow: 'LATIN RHYTHM PATTERNS',
    h1Lead: 'Dembow rhythm explained:',
    h1Em: 'the loop behind reggaeton',
    intro: 'Almost every reggaeton beat you have heard in the last two decades is built on the same two-bar skeleton: a steady kick, a syncopated snare, and a percussion part that never quite sits still. That skeleton is dembow. This page names the parts on a step grid, then shows how to edit it until it is yours.',
    cta: { href: '/reggaeton-beat-maker/', label: 'Open the reggaeton beat maker' },
    updated: 'November 20, 2026', updatedIso: '2026-11-20',
    crumb: 'Dembow rhythm explained',
    body: `
      <section>
        <h2>1. What dembow is</h2>
        <p>Dembow is a rhythm, not a song structure: a repeating loop built from three lanes — kick, snare, and percussion. The kick plants the four-on-the-floor pulse, the snare answers in syncopation, and the percussion talks back between them. Countless songs have used this exact shell with different sounds and it still reads as reggaeton.</p>
      </section>
      <section>
        <h2>2. The pattern in steps</h2>
        <p>The studio’s Reggaeton preset is a clean reference. On the 32-step grid, the kick hits on steps 0, 4, 8, and 12 — the four beats. The snare plays on steps 3, 6, 11, and 14: early, syncopated, and deliberately off the kick’s pulse. The percussion row fills the gaps on steps 5 and 13. Nothing overlaps by accident; every part owns its pocket.</p>
      </section>
      <section>
        <h2>3. Why it moves</h2>
        <p>The snare placement is the whole secret. A straight backbeat on 4 and 12 feels settled; snare hits on 3, 6, 11, and 14 push against the kick instead of leaning on it, and the percussion on 5 and 13 lands in the cracks between them. Your ear hears conflict and bounce at the same time — that tension is the genre’s signature.</p>
      </section>
      <section>
        <h2>4. Editing it on the grid</h2>
        <p>Load the Reggaeton preset and mute the percussion row first. Listen to the kick and snare alone — that is the dembow skeleton. Then unmute and drag the percussion fader down until it sits under the snare instead of fighting it. Move one snare hit by a single step and play again; the loop instantly reads less like dembow, which teaches you exactly how load-bearing those syncopated steps are.</p>
      </section>
      <section>
        <h2>5. Make it yours without breaking it</h2>
        <p>Variations that keep the dembow feel: move the second-bar percussion to hit on step 17, trail an open hat after the last snare hit on step 14, or thin the kick to steps 0 and 8 for a more laid-back loop. What you should not touch early is the snare pocket — that is the identity.</p>
      </section>`,
    metaNote: 'Method and sources: the step placements cited are the shipped Reggaeton preset’s values, verified in the browser tool; the description of the loop’s role in the genre is production common knowledge. No claims about the genre’s history or culture are made here.',
    faq: [
      ['Is dembow the same thing as reggaeton?', 'No. Reggaeton is the genre; dembow is the rhythm its early tracks were built on. Today reggaeton producers use many rhythms, but the dembow shell is the reference point most people mean when they say a beat sounds like reggaeton.'],
      ['What tempo is dembow usually at?', 'The shell reads best between 88 and 100 BPM in 4/4. The studio’s Reggaeton starting point runs 96 BPM. Slower and the syncopation drags; much faster and the kick starts to blur into the percussion.']
    ]
  },
  {
    slug: 'make-a-beat-bounce',
    title: 'How to Make a Beat Bounce — 5 Pattern Moves',
    description: 'Bounce comes from placement, not plugins. Five concrete pattern moves — kick-snare spacing, offbeat hats, syncopation, rest, and accents — to wake up a loop.',
    eyebrow: 'PATTERN CRAFT',
    h1Lead: 'How to make a beat bounce:',
    h1Em: 'placement over plugins',
    intro: 'When a beat does not bounce, the instinct is to add sounds. The fix is almost never sounds — it is placement. Five moves, all editable on a two-bar grid, will wake up almost any pattern: space the kick and snare, move the hats, syncopate, rest, and accent like a drummer.',
    cta: { href: '/hip-hop-beat-maker/', label: 'Open the hip-hop beat maker' },
    updated: 'November 20, 2026', updatedIso: '2026-11-20',
    crumb: 'Make a beat bounce',
    body: `
      <section>
        <h2>1. Give every kick and snare its own air</h2>
        <p>The first cause of a flat loop is collision: a kick and a snare on the same step fight for the same millisecond and both lose. Scan the grid and nudge anything that shares a step — move the kick a step earlier or later until each hit has its own slot. Bounce starts as spacing.</p>
      </section>
      <section>
        <h2>2. Move the hats onto the offbeats</h2>
        <p>Hats on the exact kicks are doubling, not groove. Shift the hat row toward the cracks — steps 2, 6, 10, 14 — and the loop suddenly swings even with the swing control at zero. The closed-hat row is the cheapest bounce upgrade there is: move it, listen, keep what feels alive.</p>
      </section>
      <section>
        <h2>3. Push one kick early</h2>
        <p>A perfectly on-the-beat kick is stable; a kick a step early is alive. Pick one spot per two bars — try step 6 for the snare-heavy feel, or step 14 to ease into the loop point — and drag the kick hit one step forward. One syncopated kick per loop reads as groove; five reads as a mistake, so start with one.</p>
      </section>
      <section>
        <h2>4. Program the rest on purpose</h2>
        <p>Bounce is contrast between busy and empty. After a busy second bar, leave the whole hat row empty for the first beat of bar one. The silence makes the next hit land harder. Program the rest like you program the hits — it is a decision, not an absence.</p>
      </section>
      <section>
        <h2>5. Accent like a drummer</h2>
        <p>Drummers play every hit at a slightly different volume, and the accents are what make a groove feel played instead of pasted. On the grid, Shift-click your key hits — the main kick, the backbeat snare, the first hat of a run — to mark them accented. The loop keeps the same notes but suddenly has dynamics, and dynamics are bounce.</p>
      </section>`,
    metaNote: 'Method and sources: every move described was checked against the studio’s editing controls — drag to paint steps, Shift-click for accents, per-track faders for dynamics. The placements are common production practice, not claims about any specific track.',
    faq: [
      ['Can bounce be added after the pattern is saved?', 'Yes — and it usually is. Bounce comes from moving and spacing existing hits, which is exactly what undo and the grid are for. Load the saved beat, move two or three hits, and compare with Play.'],
      ['Does bounce need faster hats?', 'Not necessarily. Often the fix is fewer hat hits in better cracks, or one early kick, not more notes. If adding notes is your first instinct, subtract two and listen again before adding anything.']
    ]
  },
  {
    slug: 'boom-bap-drum-pattern',
    title: 'Boom Bap Drum Pattern — Kicks, Snare, and Swing',
    description: 'The boom bap pattern: sparse swung kicks, a straight backbeat, and choked hats. Adjust the classic head-nod groove on a two-bar hip-hop grid.',
    eyebrow: 'HIP-HOP PATTERNS',
    h1Lead: 'The boom bap drum pattern:',
    h1Em: 'swung, sparse, and backbeat-proud',
    intro: 'Boom bap is the sound of hip-hop’s golden era: a kick that steps slightly out of line, a snare that lands exactly on two and four, and hats with just enough swing to sound human. It is one of the easiest classic grooves to build on a step grid, and this page maps it step by step.',
    cta: { href: '/hip-hop-beat-maker/', label: 'Open the hip-hop beat maker' },
    updated: 'November 20, 2026', updatedIso: '2026-11-20',
    crumb: 'Boom bap drum pattern',
    body: `
      <section>
        <h2>1. The backbeat is sacred</h2>
        <p>The defining rule of boom bap is the snare: it plays the backbeat, on beats two and four, every bar, with attitude but without decoration. On the 32-step grid those are steps 4 and 12. Many later styles hide or thin the snare; boom bap does the opposite — the snare is the loudest thing in the room.</p>
      </section>
      <section>
        <h2>2. Sparse, slightly-late kicks</h2>
        <p>Where 808-influenced music crowds the kick, boom bap keeps it sparse: two or three per two bars, often on or near the downbeats, frequently with one kicked slightly late for charm. The studio’s Hip-hop preset uses kicks on steps 0, 7, and 10 — listen for how step 7 pushes against the grid instead of sitting on it. That push is boom bap’s swing cousin.</p>
      </section>
      <section>
        <h2>3. Swing the hats, keep them choked</h2>
        <p>Hats in boom bap are short, lightly swung, and not too busy. The Dusty Backbeat template runs 18 percent swing — the entire pattern leans at once without touching a single step. The Pocket Drifter template at 10 percent is closer to a modern head-nod. Pick a template, A/B its swing against zero, and keep the one where time feels elastic rather than lazy.</p>
      </section>
      <section>
        <h2>4. The two templates worth studying</h2>
        <p>Load Dusty Backbeat at 82 BPM and count where the kick sits against the snare — it is a masterclass in space. Then load Pocket Drifter at 88 BPM and notice what changed: longer hat runs, kicks at the same steps but different spaces. Recreate the feel by moving no more than three hits. If you can, program a boom bap loop from a blank grid in under ten minutes, then compare.</p>
      </section>
      <section>
        <h2>5. What boom bap is not</h2>
        <p>No half-time snare, no triplet hat rolls, no wall of open hats. Boom bap’s power is restraint: one loud snare, a swung hat row, and kicks with personality. If your loop starts feeling busy, the groove is gone even if the notes are right.</p>
      </section>`,
    metaNote: 'Method and sources: the kick steps, backbeat rule, and template swing values come from the studio’s shipped Hip-hop patterns and templates; historical characterizations are production common knowledge, not genre scholarship.',
    faq: [
      ['Is boom bap the same as hip-hop?', 'Hip-hop is the culture and the genre; boom bap is the drum sound associated with its late-80s to mid-90s New York era. Every boom bap beat is hip-hop, but modern hip-hop drums usually leave the boom bap template behind.'],
      ['What tempo is boom bap usually in?', 'The pocket is roughly 80 to 96 BPM. The templates sit at 82 and 88 for a reason — at that speed the swung hats have room to breathe. Above 100 BPM the same pattern starts to read as modern trap.']
    ]
  },
  {
    slug: 'afrobeat-percussion-patterns',
    title: 'Afrobeat Percussion Patterns — Syncopation That Carries',
    description: 'The afrobeat groove lives in the percussion track. Learn how syncopated percussion and moving accents build the feel, then edit one on a grid.',
    eyebrow: 'AFROBEAT PATTERNS',
    h1Lead: 'Afrobeat percussion patterns:',
    h1Em: 'syncopation carries the whole song',
    intro: 'In afrobeat, the percussion track is not decoration — it is the engine. The kick lays the foundation and the guitar or keys carry the melody, but the syncopated percussion is what makes your head move. This page shows how that pattern is built and how to edit it on a 32-step grid.',
    cta: { href: '/afrobeat-beat-maker/', label: 'Open the afrobeat beat maker' },
    updated: 'November 20, 2026', updatedIso: '2026-11-20',
    crumb: 'Afrobeat percussion patterns',
    body: `
      <section>
        <h2>1. The percussion lane is the identity</h2>
        <p>Strip an afrobeat track down and the percussion is often the most active row in the pattern: a shaker or conga-like voice playing short, accented hits in places the kick never goes. The studio’s Afrobeat preset gives the percussion track steps 3, 7, 11, and 15 — every backbeat’s upbeat — while the kick visits 0, 5, 8, and 11.</p>
      </section>
      <section>
        <h2>2. Syncopation is placement, not speed</h2>
        <p>Syncopation sounds complex but is simple to design: put a hit where the groove expects silence. Steps 3, 7, 11, and 15 sit between the kicks on 0, 5, 8, and 11, so the percussion is never asking for the same space twice. The gaps between kick and percussion are what make the loop breathe.</p>
      </section>
      <section>
        <h2>3. Two templates that demonstrate it</h2>
        <p>Cross Rhythm at 102 BPM leads with the percussion: listen to how the shaker row sets up every call from the kick. Open Pocket at 108 BPM is the lighter, percussion-led version — the kick drops to a steadier pulse while the percussion carries the second bar’s change. Mute the percussion track on each and hear how much of the groove disappears.</p>
      </section>
      <section>
        <h2>4. Edit accents like a percussionist</h2>
        <p>Real percussion parts breathe: not every hit is the same volume. On the grid, Shift-click the percussion hits to mark accents — the first hit of a run and the hit right before a kick entry are the two highest-value places to start. Drag the row one step at a time and listen; moving a single accent from step 11 to step 12 turns a straight feel into a swung one.</p>
      </section>
      <section>
        <h2>5. Keep it playable</h2>
        <p>The best afrobeat loops feel busy but are entirely playable: every percussion hit is a hit a human hand could play. If a row needs more than one cluster of four consecutive steps to feel interesting, thin it. The groove survives subtraction far better than addition.</p>
      </section>`,
    metaNote: 'Method and sources: step placements come from the studio’s shipped Afrobeat preset and its Cross Rhythm and Open Pocket templates, verified in the browser tool. Descriptions of syncopation practice reflect common percussion knowledge.',
    faq: [
      ['What is the difference between the perc and ride tracks?', 'They are two percussion voices with different characters: perc is a short, dry shaker-like sound; ride is a longer, pinging metallic hit. In afrobeat styles the perc track usually does the syncopated work while ride adds colour.'],
      ['How much percussion is too much?', 'When the kick gets hard to hear, it is too much. Mute the percussion for a bar and confirm the kick and snare still carry the groove on their own — in afrobeat, as everywhere, the foundation must stand without the ornaments.']
    ]
  },
  {
    slug: 'four-on-the-floor-beat',
    title: 'What Is Four on the Floor? The House Beat Explained',
    description: 'Four on the floor is a kick on every beat. Learn the pattern, where claps and offbeat hats sit in house, and how it anchors the groove.',
    eyebrow: 'HOUSE PATTERNS',
    h1Lead: 'What is four on the floor:',
    h1Em: 'a kick on every beat, never anywhere else',
    intro: 'Four on the floor is the most disciplined rhythm in popular music: a kick drum on beats one, two, three, and four, with everything else orbiting it. It powers house, it powered disco before it, and it is the first pattern every producer should be able to build without thinking. This page maps it on a grid.',
    cta: { href: '/house-beat-maker/', label: 'Open the house beat maker' },
    updated: 'November 20, 2026', updatedIso: '2026-11-20',
    crumb: 'Four on the floor beat',
    body: `
      <section>
        <h2>What is four on the floor? The definition in one line</h2>
        <p><strong>Four-on-the-floor definition:</strong> a kick drum on every beat — beats 1, 2, 3, and 4 — and the kick never plays anywhere else in the bar. That is the entire four on the floor meaning: steadiness as a pattern, not a sound choice.</p>
        <blockquote><p><strong>Four on the floor = a kick on 1, 2, 3, and 4.</strong> On a 16-step grid that is steps 0, 4, 8, and 12 — and nothing else in the kick lane.</p></blockquote>
      </section>
      <section>
        <h2>Four-on-the-floor on the 16-step grid: beats at 0, 4, 8, 12</h2>
        <p>The four-on-the-floor meaning is easiest to verify by counting a grid. Each 16-step bar divides into four beats of four steps, so the "floor" the kick walks on is every fourth step:</p>
        <div class="rhythm-picture-scroll" tabindex="0" role="region" aria-label="Four-on-the-floor grid positions table; swipe the table sideways on a small screen">
        <table>
          <thead><tr><th>Grid step</th><th>Beat</th><th>Kick plays?</th><th>Role in the bar</th></tr></thead>
          <tbody>
            <tr><td>0</td><td>1</td><td>Yes</td><td>Downbeat — starts the bar</td></tr>
            <tr><td>4</td><td>2</td><td>Yes</td><td>Second beat — the kick returns</td></tr>
            <tr><td>8</td><td>3</td><td>Yes</td><td>Midpoint — the kick returns</td></tr>
            <tr><td>12</td><td>4</td><td>Yes</td><td>Last beat — loops back to step 0</td></tr>
          </tbody>
        </table>
        </div>
        <p>Hear it rather than trust a table: open the <a href="/#beat-templates">beat grid's Four on the Floor House preset</a> (124 BPM) on this site, press Play, and count along — the kick fires exactly on steps 0, 4, 8, and 12 of every bar. Tap any one of those four squares off and back on while it loops, and you will hear the definition break in real time.</p>
      </section>
      <section>
        <h2>Other names for the same pattern: 4-on-the-floor and 四踩</h2>
        <p>The pattern travels under several spellings: <strong>4-on-the-floor</strong> (also written four on the floor or 4/4 kick), and in Chinese-speaking production communities <strong>四踩</strong> — literally "four stomps", one on every beat. None of the names differ musically: if the kick hits every beat and only every beat, it is four on the floor.</p>
      </section>
      <section>
        <h2>1. The rule</h2>
        <p>A kick on every beat — steps 0, 4, 8, and 12 of each 16-step bar — with the swing control parked at zero. The discipline is the point: the kick never syncopates, never plays a fill, never steps out of line. Its steadiness is what lets everything else move.</p>
      </section>
      <section>
        <h2>2. What happens around it</h2>
        <p>Once the kick is locked, the other lanes earn their space. Hats typically move to the offbeats — steps 2, 6, 10, 14 — so they sit in the kick’s gaps instead of doubling it. Claps land on beats two and four, answering the kick like a second voice. The studio’s House preset follows exactly this map: kicks on every beat, claps on 4 and 12, hats on the offbeats 2, 6, 10, and 14, with the bass on steps 0 and 8.</p>
      </section>
      <section>
        <h2>3. Why it feels so steady</h2>
        <p>Steven Pinker called the attraction of a regular beat "boredom on a treadmill" — but in house the tread is the pleasure. Because the kick carries no information besides I-am-here, your body locks on within a bar, and then any tiny variation — a hat dropout, a clap layer, a bass note on the expected offbeat — reads clearly because the grid is so clean.</p>
      </section>
      <section>
        <h2>4. Build it on the grid</h2>
        <p>Start from the House preset at 124 BPM. Confirm the four kicks land on 0, 4, 8, 12, then look at the hats: move any hat that shares a step with a kick onto the offbeat. Add the clap on 4 and 12 with a click. Play it, then drag the hats one step forward and one step back in turn — both versions will teach you more about groove than an hour of knob twiddling.</p>
      </section>
      <section>
        <h2>5. Where four-on-the-floor is not</h2>
        <p>The same kick pattern becomes something else in other genres: in reggaeton the kicks are joined by syncopated snares; in trap the kick goes sparse and the snare goes half-time; in hip-hop the kick syncopates and the whole grid relaxes with swing. Hearing the same four steps mean four different things is the moment rhythm starts to click.</p>
      </section>`,
    metaNote: 'Method and sources: the house preset’s step placements (kicks, claps, offbeat hats, bass) are from the shipped browser tool. Descriptions of the genre’s feel are production common knowledge; no claims about specific records are made.',
    faq: [
      ['Does four on the floor mean the kick always sounds the same?', 'The pattern is fixed, the sound is not. Producers layer and EQ different kicks, and vary the tail or velocity around the loop, but the placement — every beat, straight — is what makes it four on the floor.'],
      ['Can four on the floor have swing?', 'Rarely in house itself. A swung four-on-the-floor is close to broken beat or hip-hop territory. If you want house’s hypnosis, keep swing at zero and let the offbeat hats do the moving.']
    ]
  },
  {
    slug: '808-slide-tutorial',
    title: 'How to Slide an 808 — 808 Slide Basics, Glide Times, and MIDI',
    description: 'Learn how to slide an 808 with a playable two-note example. Compare glide times, download the bend as WAV or add slides in your DAW after MIDI export.',
    eyebrow: '808 BASS TECHNIQUE',
    h1Lead: 'How to slide an 808:',
    h1Em: 'hear a two-note glide',
    intro: 'Choose C2 as the starting note and G2 as the destination. Set glide to 120 ms and play. Try 40 ms next, then 400 ms. Listen for the point where the bend starts to sound like a separate musical gesture.',
    cta: { href: '/808-slide-maker/', label: 'Play an 808 slide' },
    updated: 'December 17, 2026', updatedIso: '2026-12-17',
    crumb: '808 slide tutorial',
    body: `
      <section>
        <h2>1. What a slide actually is</h2>
        <p>A slide — also called a glide or portamento — is the pitch of a bass note bending continuously from one pitch to the next instead of jumping instantly. A hard cut from C to F# reads as two notes; a slide reads as one gesture that visits both. It is an articulation, not a new note.</p>
        <p>Two common methods work in many DAWs. Most monophonic bass instruments have a glide or portamento setting: overlap two notes and the pitch of the first bends into the second. FL Studio instead has a dedicated slide note — draw it, and the previous note's tail slides into the target pitch. What makes a slide musical is the same in both: the arrival note keeps its own length, and the travel stays short enough that the ear hears one gesture, not a siren that outstays its welcome.</p>
      </section>
      <section>
        <h2>2. Choose audio or editable notes</h2>
        <p>The <a href="/808-slide-maker/">slide maker</a> renders the bend into a WAV. For an editable bass line, program the rhythm in the <a href="/808-beat-maker/">full studio</a> and add pitch changes after MIDI export. Try the <a href="/blog/how-to-slide-808-in-fl-studio/">FL Studio walkthrough</a> or compare <a href="/blog/808-slide-patterns/">three pitch patterns</a>.</p>
      </section>
      <section>
        <h2>3. Place the 808 where the slide starts</h2>
        <p>Load the Half-Time 808 template. Notice the bass row sits low and sparse — the space around each hit is what makes a slide read, because the ear has time to hear the glide begin and end. Drag the 808 fader down until the low end feels tight, and keep every bass hit aligned with a kick hit; slides work best when the rhythm underneath is rock solid.</p>
      </section>
      <section>
        <h2>4. Export MIDI and add the slide in your DAW</h2>
        <p>Click Export MIDI and open the file in any DAW. Assign an 808 instrument to the bass track — most samplers and synth basses have a glide or portamento control. Set the glide time short (30 to 80 ms) for trap-style sneers and longer (150 ms or more) for R&B-style siren sweeps. Move the notes to follow your chord roots, as the 808-patterns guide suggests, and nudge note starts a few milliseconds late for a lazier feel.</p>
      </section>
      <section>
        <h2>5. Slide taste</h2>
        <p>Three habits separate tasteful slides from soup: slide into the note that matters, not every note; keep the glide shorter than the space between notes; and let the kick land exactly on the beat while the bass slides around it. The rhythm you placed in the browser is the chassis — the slide is just the upholstery.</p>
      </section>`,
    metaNote: 'The slide examples use the dedicated browser instrument. DAW controls depend on the instrument you load.',
    faq: [
      ['Can I make an 808 slide in the browser?', 'Yes. The slide maker exports a pitched WAV. The main studio grid exports a fixed bass note and does not encode the bend in MIDI.'],
      ['What glide time should I start with?', 'For trap, start around 50 ms and adjust by ear. For R&B and slower feels, 120 to 200 ms reads better. Whatever you choose, if you can still hear the two notes as separate events, the slide is too short; if it sounds like a siren at a funeral, it is too long.']
    ]
  },
  {
    slug: 'snare-rolls-tutorial',
    title: 'Snare Roll Tutorial — Trap Rolls and Ghost Notes',
    description: 'A snare roll turns one hit into a build. Learn to place consecutive hits before the backbeat, add ghost notes, and roll into the loop point.',
    eyebrow: 'TRAP DRUM PATTERNS',
    h1Lead: 'Snare roll tutorial:',
    h1Em: 'consecutive hits, one bar apart',
    intro: 'The snare roll is the fill that tells you a bar is about to turn: a run of consecutive snare hits that replaces the backbeat for a moment and builds into the next section. It is easier to program than it sounds, and ghost notes are what separate a convincing one from a flurry of noise. This tutorial walks through both.',
    cta: { href: '/drill-beat-maker/', label: 'Open the drill beat maker' },
    updated: 'November 20, 2026', updatedIso: '2026-11-20',
    crumb: 'Snare rolls tutorial',
    body: `
      <section>
        <h2>1. What a snare roll replaces</h2>
        <p>In a backbeat pattern the snare lands on steps 4 and 12. A roll borrows those slots and the steps around them, replacing the two hits with a run: four to eight consecutive snare hits climbing toward the next downbeat. Because the run occupies the same grid space as the backbeat, the pattern never loses its anchor — the roll is the snare, briefly played as a staircase instead of a bell.</p>
      </section>
      <section>
        <h2>2. The classic placements</h2>
        <p>Three moves cover most rolls: put four hits on steps 12, 13, 14, 15 to roll into the loop point at step 32; place a run across the bar line — steps 26, 27, 28, 29, 30, 31 — to build into the next two bars; or drop a short roll at steps 8 to 11 of a single bar as a mid-phrase lift. In the studio, the Trap energy settings add extra hat movement in the second bar; the snare row follows the same logic one row down.</p>
      </section>
      <section>
        <h2>3. Ghost notes under the roll</h2>
        <p>A roll with every hit at full volume is noise; a roll with ghost notes is music. Ghost notes are quiet snare hits around the accents. In the studio, select the snare track and drop its fader on the hits that should sit back — steps 12 and 14 at full volume, 13 and 15 down around 40 percent. The accents punch through, the in-betweens blur into the roll, and the whole run gains a human swing.</p>
      </section>
      <section>
        <h2>4. Roll into the loop, not out of it</h2>
        <p>The most common placement mistake is ending the roll on the loop point itself. The roll should land on step 32 with the accent and let the loop restart — the hit at the restart is the destination, not the last note of the climb. Program it, press Play, and listen for the moment the run turns into the downbeat: if there is a gap, the roll ended early.</p>
      </section>
      <section>
        <h2>5. Restraint check</h2>
        <p>One roll per loop is a statement; two is a habit; every bar is a stutter. Use the roll on the second bar of a two-bar phrase or only before a notable change. If you want proof of how much a single well-placed roll can lift a loop, run the Hat Roll Study template, move its second-bar hat cluster onto the snare row one step at a time, and compare the weight of the two versions.</p>
      </section>`,
    metaNote: 'Method and sources: roll placements, fader-based ghost-note workflow, and the Trap energy behaviour were checked against the shipped browser tool. The phrasing advice reflects common trap and drill production practice.',
    faq: [
      ['What is a ghost note?', 'A quiet snare hit played between the accented hits. Ghost notes are what make a roll or a groove feel performed: they fill the space at lower volume so the accents read as accents.'],
      ['Should snare rolls swing?', 'Usually straight in trap and drill — the energy comes from speed, not timing. If your pattern already swings hard, leave the roll straight so the fast notes stay even against the swung hats behind them.'],
      ['How is a snare roll different from a hat roll?', 'Only the voice and the role. A hat roll is continuous motion in a busy lane; a snare roll replaces the pattern’s anchor and therefore carries more drama. Same grid technique, different weight.']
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
    { '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.item })) },
    ...(post.faq?.length ? [{ '@type': 'FAQPage', mainEntity: post.faq.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) }] : [])
  ] };
  const faq = post.faq.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#11120f">
  <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">
  <link rel="alternate icon" href="/favicon.ico">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="description" content="${escapeHtml(post.description)}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" type="application/rss+xml" title="Beatmaker Blog" href="/feed.xml">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Beatmaker">
  <meta property="og:title" content="${escapeHtml(post.title)}">
  <meta property="og:description" content="${escapeHtml(post.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="aibeatmaker.org — free online beat maker">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ogImage}">
  <title>${escapeHtml(post.title)} | Beatmaker</title>
  <script type="application/ld+json">${safeJson(structuredData)}</script>
  <script type="text/javascript">(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zl4gzdtang");</script>
  <script defer data-domain="aibeatmaker.org" src="https://plausible.shipsolo.io/js/script.js"></script>
  <link rel="preconnect" href="https://www.clarity.ms">
  <link rel="preconnect" href="https://plausible.shipsolo.io" crossorigin>
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/dm-sans-latin-var.woff2?v=">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/space-grotesk-latin-var.woff2?v=">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/content.css">
  <script src="/search.js" defer></script>
</head>
<body>
  <header class="topbar"><a class="brand" href="/" aria-label="Beatmaker home"><span class="brand-mark">a</span><span>beat<span class="brand-light">maker</span></span></a><nav><a href="/#studio">Beat maker</a><a class="nav-active" href="/blog/">Blog</a></nav><div class="top-actions"><span class="beta-label"><i></i> FREE BROWSER TOOL</span></div></header>
  <main class="content-main" id="guide">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/blog/">Blog</a><span>›</span><span aria-current="page">${escapeHtml(post.crumb)}</span></nav>
    <header class="content-hero">
      <span class="eyebrow">${escapeHtml(post.eyebrow)}</span>
      <h1>${escapeHtml(post.h1Lead)} <em>${escapeHtml(post.h1Em)}</em></h1>
      <a class="generate-button content-cta" href="${post.cta.href}">${escapeHtml(post.cta.label)} <span aria-hidden="true">→</span></a>
      ${pictureGuide()}
      <p>${escapeHtml(post.intro)}</p>
    </header>
    <div class="content-body">
      ${rhythmPicture(post.slug)}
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
  <link rel="alternate icon" href="/favicon.ico">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="description" content="Beat making guides and tutorials: trap and 808 walkthroughs, lo-fi drum patterns, honest free-tool roundups, and what AI beat makers can actually do.">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" type="application/rss+xml" title="Beatmaker Blog" href="/feed.xml">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Beatmaker">
  <meta property="og:title" content="Beatmaker Blog — Beat Making Guides and Tutorials">
  <meta property="og:description" content="Beat making guides and tutorials: trap and 808 walkthroughs, lo-fi drum patterns, honest free-tool roundups, and what AI beat makers can actually do.">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="aibeatmaker.org — free online beat maker">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ogImage}">
  <title>Beatmaker Blog — Beat Making Guides and Tutorials | Beatmaker</title>
  <script type="application/ld+json">${safeJson(structuredData)}</script>
  <script type="text/javascript">(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zl4gzdtang");</script>
  <script defer data-domain="aibeatmaker.org" src="https://plausible.shipsolo.io/js/script.js"></script>
  <link rel="preconnect" href="https://www.clarity.ms">
  <link rel="preconnect" href="https://plausible.shipsolo.io" crossorigin>
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/dm-sans-latin-var.woff2?v=">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/space-grotesk-latin-var.woff2?v=">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/content.css">
  <script src="/search.js" defer></script>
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

// RSS feed for the blog index.
const escXml = escapeHtml;
const feedTitle = 'Beatmaker Blog';
const feedDescription = 'Beat making guides and tutorials: trap and 808 walkthroughs, lo-fi drum patterns, honest free-tool roundups, and what AI beat makers can actually do.';
const latestBuild = posts.reduce((max, post) => post.updatedIso > max ? post.updatedIso : max, '');
const rssItems = posts.map(post => `
    <item>
      <title>${escXml(post.title)}</title>
      <link>https://aibeatmaker.org/blog/${post.slug}/</link>
      <guid isPermaLink="true">https://aibeatmaker.org/blog/${post.slug}/</guid>
      <pubDate>${new Date(`${post.updatedIso}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${escXml(post.description)}</description>
    </item>`).join('');
const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escXml(feedTitle)}</title>
    <link>https://aibeatmaker.org/blog/</link>
    <description>${escXml(feedDescription)}</description>
    <language>en</language>
    <lastBuildDate>${new Date(`${latestBuild}T12:00:00Z`).toUTCString()}</lastBuildDate>
    <atom:link href="https://aibeatmaker.org/feed.xml" rel="self" type="application/rss+xml" />${rssItems}
  </channel>
</rss>
`;
await writeFile(join(outDir, 'feed.xml'), feedXml);
