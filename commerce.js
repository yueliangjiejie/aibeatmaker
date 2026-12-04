// Aggregate upgrade intent only. A checkout click is never recorded as a purchase.
(() => {
  const track = (name, props) => {
    if (typeof window.plausible === 'function') window.plausible(name, { props });
  };
  const plan = document.querySelector('[data-pricing-plan]');
  const pricing = plan ? { plan: plan.dataset.pricingPlan, displayed_price_usd: plan.dataset.priceUsd } : {};
  if (plan) track('pricing_view', pricing);
  document.querySelectorAll('[data-upgrade-source]').forEach(link => {
    link.addEventListener('click', () => track('upgrade_click', { source: link.dataset.upgradeSource }));
  });
  document.querySelectorAll('[data-checkout-plan]').forEach(link => {
    link.addEventListener('click', () => track('checkout', { ...pricing, plan: link.dataset.checkoutPlan, source: 'pricing' }));
  });
})();
