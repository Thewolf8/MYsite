import { initPage } from '../main.js';
import { getPublishedApps, iconUrl } from '../apps.js';
import { appCardHtml } from '../components/app-card.js';
import { renderPrivacyBadges } from '../components/badges.js';
import { t, translateSubtree } from '../i18n.js';

const featuredMount = document.getElementById('featuredApps');
const latestMount = document.getElementById('latestApp');
const latestSection = document.getElementById('latestSection');

function pickFeatured(apps) {
  const flagged = apps.filter((a) => a.featured);
  return (flagged.length ? flagged : apps).slice(0, 3);
}

function pickLatest(apps) {
  return [...apps].sort((a, b) => new Date(b.releaseDate || 0) - new Date(a.releaseDate || 0))[0];
}

function renderLatest(app) {
  if (!app) {
    latestMount.innerHTML = '';
    return;
  }
  latestMount.innerHTML = `
    <div class="card spotlight">
      <div class="spotlight__icon"><img src="${iconUrl(app)}" alt="" width="88" height="88" loading="lazy"></div>
      <div>
        <h3 style="margin-bottom:4px">${app.name}</h3>
        <span class="mono" style="color:var(--color-text-muted)">v${app.version || '—'}</span>
        <p class="app-card__desc" style="margin-top:8px">${app.shortDescription || ''}</p>
        <div class="app-card__badges">${renderPrivacyBadges(app.privacyBadges)}</div>
      </div>
      <a class="btn btn--ghost" href="application-details.html?app=${encodeURIComponent(app.slug)}" data-i18n="common.openDetails">Open details</a>
    </div>
  `;
  translateSubtree(latestMount);
}

async function render() {
  try {
    const apps = await getPublishedApps();
    if (featuredMount) featuredMount.innerHTML = pickFeatured(apps).map(appCardHtml).join('');
    if (featuredMount) translateSubtree(featuredMount);
    if (latestSection) latestSection.hidden = apps.length <= 1;
    if (apps.length > 1) renderLatest(pickLatest(apps));
  } catch (err) {
    console.error(err);
    if (featuredMount) featuredMount.innerHTML = `<p class="empty-state">${t('common.noResults')}</p>`;
  }
}

initPage('index.html').then(render);
document.addEventListener('locallab:langchange', render);
