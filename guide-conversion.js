'use strict';
// The only source property is one of two fixed public page labels. No IDs, audio,
// names, titles or content are collected. Synthetic/opt-out browsers stay quiet.
(() => {
  const offer = document.querySelector('[data-guide-source]');
  if (!offer || !['online_drum_machine', '808_slide_tutorial'].includes(offer.dataset.guideSource)) return;
  const from = offer.dataset.guideSource;
  const seen = new Set();
  function emit(name, extra = {}, once = true) {
    if (navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || typeof window.plausible !== 'function') return;
    if (once && seen.has(name)) return;
    if (once) seen.add(name);
    window.plausible(name, { props: { from, ...extra } });
  }
  // Called only by successful interactions in instruments.js. A restart due to
  // changing the slider is not another visitor action.
  window.beatGuideEvent = (name, props = {}, once = true) => emit(name, props, once);
  if ('IntersectionObserver' in window) {
    // Observe the actual link, not the full card (which may exceed a small viewport).
    const link = offer.querySelector('.guide-pro-link');
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)) {
        emit('Pro Offer Viewed'); observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(link);
  }
  offer.querySelector('.guide-pro-link').addEventListener('click', event => {
    if (!event.isTrusted) return;
    emit('Pro Offer Viewed'); // a clicked visible offer was seen even without IO
    emit('Pro Pricing Click');
  });
  offer.querySelectorAll('audio[data-preview]').forEach(audio => audio.addEventListener('playing', event => {
    if (!event.isTrusted) return;
    emit('Pro Kit Preview', { kit: audio.dataset.preview }, false);
  }));
  document.querySelectorAll('[data-guide-continue]').forEach(link => link.addEventListener('click', event => {
    if (event.isTrusted) emit('Guide Continue Click', { to: link.dataset.guideContinue }, false);
  }));
})();
