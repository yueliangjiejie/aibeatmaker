// Scoped conversion bridge: the demos do not unlock a kit or change free exports.
export function proOffer(source) {
  if (!['online_drum_machine', '808_slide_tutorial'].includes(source)) return '';
  const title = source === 'online_drum_machine' ? 'Want more drum sounds?' : 'Want more sounds for your next beat?';
  return `<aside class="guide-pro-offer" data-guide-source="${source}" aria-label="Optional Beatmaker Pro">
    <h2>${title}</h2><p>Keep making and exporting basic WAV and studio MIDI for free. The optional full-studio Pro upgrade adds six sound kits, 24-bit WAV and more local saves.</p>
    <p>Hear the same two-bar rhythm with the free drum machine and the Pro Sample Pack Vol.1.</p>
    <div class="guide-pro-demos"><label>Free drum machine<audio controls preload="none" src="/assets/pro-preview-free.mp3" data-preview="free" aria-label="Free drum machine example"></audio></label><label>Pro Sample Pack Vol.1<audio controls preload="none" src="/assets/pro-preview-sample.mp3" data-preview="pro" aria-label="Pro Sample Pack example"></audio></label></div>
    <p><strong>$19 once</strong> · Eligible first 100 new users: $9.50 with code WSL7DAP6 at checkout. No subscription.</p>
    <a class="guide-pro-link" href="/pricing/?from=${source}">Compare Free &amp; Pro →</a> · <a class="guide-pro-link-secondary" data-guide-continue="studio" href="/?from=${source}#studio">Open free studio</a>
  </aside>`;
}
