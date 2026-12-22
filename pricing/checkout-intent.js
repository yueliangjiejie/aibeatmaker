// The hosted checkout opens in another tab. Only its webhook confirms a purchase.
document.getElementById('pro-checkout').addEventListener('click', () => {
  if (navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  if (typeof window.plausible === 'function') window.plausible('Pro Checkout Click', { props: { from: 'pricing' } });
});
