import { t } from '../i18n.js';
import { iconUrl } from '../apps.js';
import { ICON_CHECK } from '../icons.js';
import { escapeHtml } from './app-card.js';

export function devCardHtml(app) {
  const progress = Math.max(0, Math.min(100, Number(app.developmentProgress) || 0));
  const features = app.expectedFeatures || [];

  return `
    <article class="card dev-card" data-category="${escapeHtml(app.category || '')}">
      <div class="dev-card__head">
        <div class="app-card__icon"><img src="${iconUrl(app)}" alt="" loading="lazy" width="56" height="56"></div>
        <span class="badge badge--status-development">${t('common.comingSoon')}</span>
      </div>
      <div>
        <h3 class="app-card__title">${escapeHtml(app.name || '')}</h3>
        <p class="app-card__desc">${escapeHtml(app.shortDescription || '')}</p>
      </div>
      ${
        features.length
          ? `<ul class="feature-list">${features
              .map((f) => `<li><span class="icon">${ICON_CHECK}</span><span>${escapeHtml(f)}</span></li>`)
              .join('')}</ul>`
          : ''
      }
      <div>
        <div class="progress"><div class="progress__fill" style="width:${progress}%"></div></div>
        <div class="progress-label">
          <span>${t('inDevelopment.progressLabel')}</span>
          <span class="mono">${progress}%</span>
        </div>
      </div>
      ${
        app.expectedRelease
          ? `<p class="app-card__desc"><strong>${t('inDevelopment.expectedRelease')}:</strong> <span class="mono">${escapeHtml(app.expectedRelease)}</span></p>`
          : ''
      }
    </article>
  `;
}
