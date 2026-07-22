import { initPage } from '../main.js';
import { getPublishedApps, getDevelopmentApps } from '../apps.js';
import { appCardHtml } from '../components/app-card.js';
import { devCardHtml } from '../components/dev-card.js';
import { t, translateSubtree } from '../i18n.js';

const grid = document.getElementById('appsGrid');
const searchInput = document.getElementById('appSearch');
const statusFilters = document.getElementById('statusFilters');
const categoryFilters = document.getElementById('categoryFilters');

let allPublished = [];
let allDevelopment = [];
let state = { query: '', status: 'all', category: 'all' };

const STATUS_OPTIONS = [
  { value: 'all', key: 'applications.filters.all' },
  { value: 'published', key: 'applications.filters.published' },
  { value: 'development', key: 'applications.filters.development' },
];
const CATEGORY_OPTIONS = [
  { value: 'all', key: 'applications.filters.all' },
  { value: 'utilities', key: 'applications.filters.utilities' },
  { value: 'productivity', key: 'applications.filters.productivity' },
  { value: 'education', key: 'applications.filters.education' },
  { value: 'tools', key: 'applications.filters.tools' },
];

function renderPills(mount, options, groupName) {
  mount.innerHTML = options
    .map(
      (opt) =>
        `<button type="button" class="filter-pill" data-group="${groupName}" data-value="${opt.value}" aria-pressed="${state[groupName] === opt.value}">${t(opt.key)}</button>`
    )
    .join('');
  mount.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state[groupName] = btn.dataset.value;
      mount.querySelectorAll('.filter-pill').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderGrid();
    });
  });
}

function matches(app, isDev) {
  const status = isDev ? 'development' : app.status || 'published';
  if (state.status !== 'all' && state.status !== status) return false;
  if (state.category !== 'all' && app.category !== state.category) return false;
  if (state.query) {
    const haystack = [app.name, app.shortDescription, ...(app.tags || [])].join(' ').toLowerCase();
    if (!haystack.includes(state.query)) return false;
  }
  return true;
}

function renderGrid() {
  const items = [
    ...allPublished.filter((a) => matches(a, false)).map((a) => appCardHtml(a)),
    ...allDevelopment.filter((a) => matches(a, true)).map((a) => devCardHtml(a)),
  ];
  grid.innerHTML = items.length ? items.join('') : `<p class="empty-state">${t('common.noResults')}</p>`;
  translateSubtree(grid);
}

async function render() {
  try {
    [allPublished, allDevelopment] = await Promise.all([getPublishedApps(), getDevelopmentApps()]);
  } catch (err) {
    console.error(err);
  }
  renderPills(statusFilters, STATUS_OPTIONS, 'status');
  renderPills(categoryFilters, CATEGORY_OPTIONS, 'category');
  renderGrid();
}

if (searchInput) {
  searchInput.addEventListener('input', () => {
    state.query = searchInput.value.trim().toLowerCase();
    renderGrid();
  });
}

initPage('applications.html').then(render);
document.addEventListener('locallab:langchange', render);
