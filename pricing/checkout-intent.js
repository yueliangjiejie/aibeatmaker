// The hosted checkout opens in another tab. Only its webhook confirms a purchase.
(() => {
  const button = document.getElementById('pro-checkout');
  const raw = new URLSearchParams(location.search).get('from');
  const entry = ['online_drum_machine', '808_slide_tutorial'].includes(raw) ? raw : null;
  const seen = new Set();
  function count(name) {
    if (navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || typeof window.plausible !== 'function' || seen.has(name)) return;
    seen.add(name);
    window.plausible(name, { props: { from: 'pricing', ...(entry ? { entry } : {}) } });
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)) {
        count('Pro Pricing Offer Viewed'); observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(button);
  }
  button.addEventListener('click', event => {
    if (!event.isTrusted) return;
    count('Pro Pricing Offer Viewed');
    count('Pro Checkout Click');
  });
})();
