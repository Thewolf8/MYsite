import { iconUrl } from '../apps.js';
import { statusBadge, renderPrivacyBadges } from './badges.js';

export function appCardHtml(app) {
  const searchBlob = [app.name, app.shortDescription, ...(app.tags || [])].join(' ').toLowerCase();
  return `
    <article class="card app-card"
      data-slug="${app.slug}"
      data-search="${escapeAttr(searchBlob)}"
      data-category="${escapeAttr(app.category || '')}"
      data-status="${escapeAttr(app.status || 'published')}">
      <div class="app-card__head">
        <div class="app-card__icon"><img src="${iconUrl(app)}" alt="" loading="lazy" width="56" height="56"></div>
        <div>
          <h3 class="app-card__title">${escapeHtml(app.name || '')}</h3>
          <span class="app-card__version mono">v${escapeHtml(app.version || '—')}</span>
        </div>
      </div>
      <p class="app-card__desc">${escapeHtml(app.shortDescription || '')}</p>
      <div class="app-card__badges">
        ${statusBadge(app.status)}
        ${renderPrivacyBadges(app.privacyBadges)}
      </div>
      <div class="app-card__footer">
        <a class="btn btn--primary btn--sm" href="application-details.html?app=${encodeURIComponent(app.slug)}" data-i18n="common.openDetails">Open details</a>
      </div>
    </article>
  `;
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, '&quot;');
}
