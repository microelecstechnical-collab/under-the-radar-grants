// Under-the-Radar Stipend & Micro-Grant Finder
// Plain JavaScript, no build step. Loads grants.json and renders filterable cards.

(function () {
  'use strict';

  const CATEGORIES = ['All', 'Niche Scholarship', 'Travel Grant', 'Project Micro-Grant'];
  const DAY_MS = 24 * 60 * 60 * 1000;

  const state = {
    grants: [],
    search: '',
    category: 'All',
    eligibility: 'All',
    showExpired: false,
  };

  const el = {
    search: document.getElementById('search'),
    eligibility: document.getElementById('eligibility'),
    pills: document.getElementById('category-pills'),
    showExpired: document.getElementById('show-expired'),
    grid: document.getElementById('grid'),
    empty: document.getElementById('empty-state'),
    error: document.getElementById('error-state'),
    reset: document.getElementById('reset-filters'),
    count: document.getElementById('result-count'),
    statActive: document.getElementById('stat-active'),
    statSoon: document.getElementById('stat-soon'),
    statTotal: document.getElementById('stat-total'),
  };

  // ---------- Helpers ----------

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Only allow http(s) links so a bad entry in grants.json can't inject a javascript: URL.
  function safeUrl(url) {
    try {
      const parsed = new URL(url, window.location.href);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '#';
    } catch {
      return '#';
    }
  }

  // Parse "YYYY-MM-DD" as a local calendar date (avoids timezone off-by-one errors).
  function parseDate(str) {
    const [y, m, d] = String(str).split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  // Whole days from today (local midnight) to the deadline. 0 = due today, negative = expired.
  function daysUntil(deadline) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((parseDate(deadline) - today) / DAY_MS);
  }

  function formatDate(deadline) {
    return parseDate(deadline).toLocaleDateString(undefined, {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  }

  function deadlinePill(days) {
    let cls, label;
    if (days < 0) {
      cls = 'bg-slate-100 text-slate-500 ring-slate-200';
      label = 'Closed';
    } else if (days <= 7) {
      cls = 'bg-red-50 text-red-700 ring-red-200';
      label = days === 0 ? 'Due today' : `${days} day${days === 1 ? '' : 's'} left`;
    } else if (days <= 21) {
      cls = 'bg-amber-50 text-amber-700 ring-amber-200';
      label = `${days} days left`;
    } else {
      cls = 'bg-teal-50 text-teal-700 ring-teal-200';
      label = `${days} days left`;
    }
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${cls}">
      <span class="h-1.5 w-1.5 rounded-full bg-current"></span>${label}
    </span>`;
  }

  // Card cover photos (files in /images). Pick a photo for a specific grant by its id;
  // any grant not listed here falls back to a photo for its category.
  const IMAGES_BY_ID = {
    g001: 'lab-glassware.jpg',
    g002: 'conference.jpg',
    g003: 'code-laptop.jpg',
    g004: 'sheet-music.jpg',
    g005: 'travel-map.jpg',
    g006: 'craft-supplies.jpg',
    g007: 'forest.jpg',
    g008: 'airplane-wing.jpg',
    g009: 'honey.jpg',
    g010: 'retro-games.jpg',
  };
  const IMAGES_BY_CATEGORY = {
    'Niche Scholarship': 'library.jpg',
    'Travel Grant': 'road-trip.jpg',
    'Project Micro-Grant': 'desk-setup.jpg',
  };

  function imageFor(g) {
    return 'images/' + (IMAGES_BY_ID[g.id] || IMAGES_BY_CATEGORY[g.category] || 'desk-setup.jpg');
  }

  const CATEGORY_STYLES = {
    'Niche Scholarship': 'bg-violet-50 text-violet-700',
    'Travel Grant': 'bg-sky-50 text-sky-700',
    'Project Micro-Grant': 'bg-emerald-50 text-emerald-700',
  };

  // ---------- Rendering ----------

  function renderPills() {
    el.pills.innerHTML = CATEGORIES.map((cat) => {
      const active = cat === state.category;
      const cls = active
        ? 'bg-ink text-white border-ink'
        : 'bg-white text-slate-600 border-line hover:border-slate-400';
      return `<button type="button" data-category="${escapeHtml(cat)}" aria-pressed="${active}"
        class="rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${cls}">${escapeHtml(cat)}</button>`;
    }).join('');
  }

  function renderCard(g) {
    const expired = g.daysLeft < 0;
    const catCls = CATEGORY_STYLES[g.category] || 'bg-slate-100 text-slate-700';
    return `
      <article class="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lg hover:-translate-y-0.5 ${expired ? 'opacity-70' : ''}">
        <div class="relative h-44 overflow-hidden bg-slate-100">
          <img src="${escapeHtml(imageFor(g))}" alt="" loading="lazy"
               class="h-full w-full object-cover transition duration-500 group-hover:scale-105 ${expired ? 'grayscale' : ''}" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
          <div class="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-2">
            <span class="rounded-md px-2 py-0.5 text-xs font-semibold shadow-sm ${catCls}">${escapeHtml(g.category)}</span>
            <span class="rounded-md bg-white/90 px-2 py-0.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur">${escapeHtml(g.eligibility)}</span>
          </div>
        </div>

        <div class="flex flex-1 flex-col p-5">
        <h2 class="font-heading font-bold text-lg leading-snug">${escapeHtml(g.title)}</h2>
        <p class="mt-1 text-sm text-slate-500">${escapeHtml(g.organization)}</p>

        <p class="mt-4 font-heading font-extrabold text-xl text-brand">${escapeHtml(g.amount)}</p>

        <div class="mt-3 flex items-center justify-between gap-2">
          ${deadlinePill(g.daysLeft)}
          <span class="text-xs text-slate-500">Deadline ${escapeHtml(formatDate(g.deadline))}</span>
        </div>

        <p class="mt-4 text-sm text-slate-600 leading-relaxed line-clamp-2">${escapeHtml(g.summary)}</p>

        <a href="${escapeHtml(safeUrl(g.apply_url))}" target="_blank" rel="noopener noreferrer"
           class="mt-auto pt-5 inline-flex">
          <span class="inline-flex w-full items-center justify-center rounded-lg ${expired ? 'bg-slate-200 text-slate-600' : 'bg-brand text-white hover:bg-brand-dark'} px-4 py-2.5 text-sm font-semibold transition">
            View &amp; Apply →
          </span>
        </a>
        </div>
      </article>`;
  }

  function getFiltered() {
    const q = state.search.trim().toLowerCase();
    return state.grants.filter((g) => {
      if (!state.showExpired && g.daysLeft < 0) return false;
      if (state.category !== 'All' && g.category !== state.category) return false;
      if (state.eligibility !== 'All' && g.eligibility !== state.eligibility) return false;
      if (q) {
        const haystack = `${g.title} ${g.organization} ${g.summary}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function renderStats() {
    const active = state.grants.filter((g) => g.daysLeft >= 0);
    el.statActive.textContent = active.length;
    el.statSoon.textContent = active.filter((g) => g.daysLeft <= 60).length;
    el.statTotal.textContent = state.grants.length;
    const heroNext = document.getElementById('hero-next');
    if (heroNext) {
      heroNext.textContent = active.length
        ? `${formatDate(active[0].deadline)} · ${active[0].daysLeft} days`
        : 'No open grants';
    }
  }

  function render() {
    renderPills();
    const results = getFiltered();

    el.grid.innerHTML = results.map(renderCard).join('');
    el.empty.classList.toggle('hidden', results.length > 0);
    el.grid.classList.toggle('hidden', results.length === 0);
    el.count.textContent = `Showing ${results.length} ${results.length === 1 ? 'opportunity' : 'opportunities'}`;
  }

  // ---------- Events ----------

  function resetFilters() {
    state.search = '';
    state.category = 'All';
    state.eligibility = 'All';
    state.showExpired = false;
    el.search.value = '';
    el.eligibility.value = 'All';
    el.showExpired.checked = false;
    render();
  }

  el.search.addEventListener('input', (e) => { state.search = e.target.value; render(); });
  el.eligibility.addEventListener('change', (e) => { state.eligibility = e.target.value; render(); });
  el.showExpired.addEventListener('change', (e) => { state.showExpired = e.target.checked; render(); });
  el.reset.addEventListener('click', resetFilters);
  el.pills.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;
    render();
  });

  // ---------- Init ----------

  async function init() {
    renderPills();
    try {
      const res = await fetch('grants.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      state.grants = data
        .map((g) => ({ ...g, daysLeft: daysUntil(g.deadline) }))
        // Active grants first (nearest deadline first), then expired grants (most recently closed first).
        .sort((a, b) => {
          const aExp = a.daysLeft < 0, bExp = b.daysLeft < 0;
          if (aExp !== bExp) return aExp ? 1 : -1;
          return aExp ? b.daysLeft - a.daysLeft : a.daysLeft - b.daysLeft;
        });

      renderStats();
      render();
    } catch (err) {
      console.error('Could not load grants.json:', err);
      el.error.innerHTML = `<p class="font-semibold">Couldn't load grants.json.</p>
        <p class="mt-1">If you opened index.html directly from your file system, run a local server instead (see README.md), e.g. <code class="font-mono">npx serve</code> or <code class="font-mono">python -m http.server</code>.</p>`;
      el.error.classList.remove('hidden');
      el.count.textContent = '';
    }
  }

  init();
})();
