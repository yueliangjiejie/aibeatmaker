// Site-wide search: injects a search button into the topbar on every page and
// opens a client-side search dialog over dist/search-index.json (built by
// build-search-index.mjs). Queries stay on the user's device — no third party.
(function () {
  'use strict';

  const INDEX_URL = '/search-index.json';
  let pages = null;
  let dialog, input, results;

  function injectButton() {
    const actions = document.querySelector('.topbar .top-actions');
    if (!actions || document.querySelector('#site-search')) return;
    const button = document.createElement('button');
    button.id = 'site-search';
    button.className = 'search-button';
    button.type = 'button';
    button.setAttribute('aria-label', 'Search the site');
    button.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.2-4.2"/></svg><span class="search-label">Search</span>';
    button.addEventListener('click', () => openSearch(''));
    actions.prepend(button);
  }

  function buildDialog() {
    dialog = document.createElement('dialog');
    dialog.id = 'search-dialog';
    dialog.setAttribute('aria-label', 'Site search');
    dialog.innerHTML =
      '<form method="dialog" class="search-form"><button type="button" class="dialog-close" aria-label="Close search">×</button>' +
      '<span class="eyebrow">SEARCH</span>' +
      '<input id="search-input" type="search" placeholder="Search guides, licenses, pricing…" autocomplete="off" aria-label="Search the site">' +
      '<div id="search-results" role="list" aria-label="Search results"></div></form>';
    document.body.append(dialog);
    input = dialog.querySelector('#search-input');
    results = dialog.querySelector('#search-results');
    input.addEventListener('input', () => render(input.value.trim()));
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    input.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Enter') return;
      const rows = [...results.querySelectorAll('a')];
      if (!rows.length) return;
      const index = rows.findIndex(row => row.classList.contains('selected'));
      if (event.key === 'Enter') { (rows[Math.max(index, 0)]).click(); return; }
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? Math.min(index + 1, rows.length - 1) : Math.max(index - 1, 0);
      rows.forEach((row, i) => row.classList.toggle('selected', i === next));
      rows[next].scrollIntoView({ block: 'nearest' });
    });
  }

  async function loadIndex() {
    if (pages) return;
    const response = await fetch(INDEX_URL, { cache: 'reload' });
    pages = (await response.json()).pages;
  }

  function score(page, words) {
    let total = 0;
    for (const word of words) {
      let hit = 0;
      if (page.t.toLowerCase().includes(word)) hit = 3;
      else if (page.h.some(h => h.toLowerCase().includes(word))) hit = 2;
      else if (page.d.toLowerCase().includes(word) || page.x.toLowerCase().includes(word)) hit = 1;
      if (!hit) return -1;
      total += hit;
    }
    return total + (page.t.toLowerCase().startsWith(words[0]) ? 1 : 0);
  }

  function render(query) {
    if (!query) {
      results.innerHTML = `<p class="search-empty">Type to search all ${pages ? pages.length : ''} pages — guides, licenses, pricing, patterns.</p>`;
      return;
    }
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const ranked = pages
      .map(page => ({ page, s: score(page, words) }))
      .filter(item => item.s >= 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 8);
    if (!ranked.length) {
      results.innerHTML = `<p class="search-empty">No matches for “${query.replace(/</g, '&lt;')}”. Try a shorter word.</p>`;
      return;
    }
    results.innerHTML = ranked.map(({ page }) => {
      const snippet = (page.d || page.h[1] || '').slice(0, 130);
      return `<a role="listitem" href="${page.u}"><span class="search-kind">${page.k}</span><span class="search-title">${page.t}</span><span class="search-desc">${snippet}</span></a>`;
    }).join('');
  }

  async function openSearch(prefill) {
    if (typeof prefill !== 'string') prefill = '';
    await loadIndex();
    if (!dialog) buildDialog();
    render(prefill || '');
    if (prefill) input.value = prefill;
    if (!dialog.open) dialog.showModal();
    input.focus();
  }

  function ready() {
    injectButton();
    const hash = location.hash.match(/^#search(?:=(.*))?/);
    if (hash) openSearch(hash[1] ? decodeURIComponent(hash[1]) : '');
    document.addEventListener('keydown', event => {
      if (event.key !== '/' || event.defaultPrevented) return;
      const target = event.target;
      const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable;
      if (typing) return;
      event.preventDefault();
      openSearch('');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
