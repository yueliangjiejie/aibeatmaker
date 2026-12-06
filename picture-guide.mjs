// Build-time pictures shared by the homepage and written guides.
const steps = [
  ['pick', 'Pick a beat', 'Choose a rhythm card.', 'Three rhythm cards; a tick marks the selected card.', '/#beat-templates'],
  ['play', 'Press play', 'Press pause to stop.', 'A large play triangle leads to a pause button and sound waves.', '/#beat-editor'],
  ['tap', 'Tap a square', 'Light it up. Hear it change.', 'A finger taps a dark square; it lights up and makes a sound.', '/#beat-editor'],
  ['keep', 'Keep your beat', 'Save here or download audio.', 'A beat saved on this device and an audio file downloaded to it.', '/#beat-editor']
];

export function pictureGuide({ linked = true } = {}) {
  return `<section class="picture-guide" aria-label="Picture guide to making a beat"><div class="picture-guide-steps">${steps.map(([image, title, detail, alt, href], i) => `<${linked ? 'a' : 'div'} class="picture-step"${linked ? ` href="${href}"` : ''}><img src="/assets/guides/${image}.svg" width="320" height="180" loading="lazy" alt="${alt}"><span class="picture-caption"><b>${i + 1}</b><span><strong>${title}</strong><small>${detail}</small></span></span></${linked ? 'a' : 'div'}>`).join('')}</div></section>`;
}

export function rhythmPicture(topic = '') {
  if (/swing|bpm/.test(topic)) {
    const swing = /swing/.test(topic);
    const rows = swing
      ? [[90,160,230,300,370,440,510,580,650], [90,185,230,325,370,465,510,605,650]]
      : [[90,230,370,510,650], [90,160,230,300,370,440,510,580,650]];
    const labels = swing ? ['Straight', 'Swing'] : ['Slower', 'Faster'];
    const detail = swing ? 'The second dot in each pair moves later. Follow the gap, not the words.' : 'More dots in the same space = a faster beat. Move the tempo slider to try it.';
    return `<figure class="rhythm-picture"><div class="rhythm-picture-scroll" tabindex="0" role="region" aria-label="Timing picture"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 240" role="img" aria-label="${swing ? 'Equal gaps between straight notes compared with alternating long and short gaps for swing.' : 'A slower pulse with fewer hits compared with a faster pulse with more hits in the same time.'}"><rect width="720" height="240" rx="14" fill="#191c20"/>${rows.map((dots,row)=>`<text x="28" y="${38+row*112}" fill="#e9eee4" font-family="sans-serif" font-size="24">${labels[row]}</text><path d="M70 ${76+row*112}h610" stroke="#69737e" stroke-width="3"/>${dots.map(x=>`<circle cx="${x}" cy="${76+row*112}" r="12" fill="${row ? '#b6e45a' : '#70b7df'}"/>`).join('')}`).join('')}</svg></div><figcaption>${detail}</figcaption></figure>`;
  }
  const patterns = /house|four-on/.test(topic) ? [[0,4,8,12],[4,12],[2,6,10,14]]
    : /reggaeton|dembow/.test(topic) ? [[0,4,8,12],[3,6,11,14],[2,6,10,14]]
    : /trap|drill|808|half-time|half_time/.test(topic) ? [[0,6,10],[8],[0,2,4,6,8,10,12,13,14,15]]
    : /afro/.test(topic) ? [[0,5,8,11],[4,12],[0,2,4,6,8,10,12,14]]
    : /snare-roll/.test(topic) ? [[0,8],[4,12,13,14,15],[0,2,4,6,8,10,12,14]]
    : /hi-hat/.test(topic) ? [[0,8],[4,12],[0,2,4,6,8,10,12,13,14,15]]
    : [[0,7,10],[4,12],[0,2,4,6,8,10,12,14]];
  const colors = ['#b6e45a','#f08066','#70b7df'];
  const instruments = ['<circle cx="36" cy="88" r="17"/><circle cx="36" cy="88" r="7"/>', '<ellipse cx="36" cy="142" rx="19" ry="7"/><path d="M17 142v15c0 10 38 10 38 0v-15"/>', '<path d="M16 195h40m-40 8h40m-20 0v17m-10 0h20"/>'];
  return `<figure class="rhythm-picture"><div class="rhythm-picture-scroll" tabindex="0" role="region" aria-label="Example one-bar rhythm; swipe sideways on a small screen"><svg viewBox="0 0 720 240" role="img" aria-label="Example rhythm with kick, snare and hi-hat rows. Bright squares play; outlined squares rest." xmlns="http://www.w3.org/2000/svg"><rect width="720" height="240" rx="14" fill="#191c20"/>${[1,2,3,4].map((n,i)=>`<text x="${80+i*156}" y="38" fill="#e9eee4" font-family="sans-serif" font-size="22">${n}</text>`).join('')}${patterns.map((hits,row)=>`<g fill="none" stroke="${colors[row]}" stroke-width="3" stroke-linejoin="round">${instruments[row]}</g>${Array.from({length:16},(_,i)=>`<rect x="${70+i*39}" y="${66+row*54}" width="31" height="38" rx="5" fill="${hits.includes(i)?colors[row]:'#24282e'}" stroke="${hits.includes(i)?colors[row]:'#69737e'}"/>`).join('')}`).join('')}</svg></div><figcaption><strong>Try this rhythm.</strong> Bright square = sound. Dark square = rest. Each row is a different instrument.</figcaption></figure>`;
}
