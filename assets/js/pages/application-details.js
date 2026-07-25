import { initPage } from '../main.js';
import { getPublishedAppBySlug, getPublishedApps, iconUrl, screenshotUrls } from '../apps.js';
import { statusBadge, renderPrivacyBadges } from '../components/badges.js';
import { appCardHtml, escapeHtml } from '../components/app-card.js';
import { initGallery } from '../components/gallery.js';
import { t, translateSubtree } from '../i18n.js';

const root = document.getElementById('appDetailsRoot');
const notFoundRoot = document.getElementById('appNotFound');

function paramSlug() {
  return new URLSearchParams(window.location.search).get('app');
}

function renderApp(app) {
  document.title = `${app.name} — LocalLab`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', app.shortDescription || '');

  root.innerHTML = `
    <header class="app-header container">
      <div class="app-header__icon"><img src="${iconUrl(app)}" alt="" width="96" height="96"></div>
      <div>
        <h1>${escapeHtml(app.name || '')}</h1>
        <p class="lede">${escapeHtml(app.shortDescription || '')}</p>
        <div class="app-header__meta">
          <span class="badge badge--neutral mono">v${escapeHtml(app.version || '—')}</span>
          ${statusBadge(app.status)}
          ${renderPrivacyBadges(app.privacyBadges)}
        </div>
      </div>
      <div>
        ${
          (app.downloads || []).map((d) => `<a class="btn btn--primary" href="${d.url}">${escapeHtml(d.label || t('common.download'))}</a>`).join(' ') ||
          `<span class="badge badge--neutral">${t('common.notConfigured')}</span>`
        }
      </div>
    </header>

    <div class="container app-body">
      <div>
        ${
          (app.description || []).length
            ? `<section class="app-section">${(app.description || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}</section>`
            : ''
        }

        ${
          (app.features || []).length
            ? `<section class="app-section">
                <h2>${t('appDetails.featuresTitle')}</h2>
                <ul class="feature-list">
                  ${app.features.map((f) => `<li><span class="icon">&#10003;</span><span>${escapeHtml(f)}</span></li>`).join('')}
                </ul>
              </section>`
            : ''
        }

        ${
          screenshotUrls(app).length
            ? `<section class="app-section">
                <h2>${t('appDetails.screenshotsTitle')}</h2>
                <div class="gallery" id="appGallery"></div>
              </section>`
            : ''
        }

        ${
          (app.permissions || []).length
            ? `<section class="app-section">
                <h2>${t('appDetails.permissionsTitle')}</h2>
                <p class="lede">${t('appDetails.permissionsIntro')}</p>
                <ul class="permission-list">
                  ${app.permissions
                    .map((p) => `<li><span>&#128274;</span><span><strong>${escapeHtml(p.name)}</strong> — ${escapeHtml(p.reason)}</span></li>`)
                    .join('')}
                </ul>
              </section>`
            : ''
        }

        ${
          (app.changelog || []).length
            ? `<section class="app-section">
                <h2>${t('appDetails.changelogTitle')}</h2>
                <div class="changelog">
                  ${app.changelog
                    .map(
                      (entry) => `
                    <div class="changelog__entry">
                      <span class="changelog__version">v${escapeHtml(entry.version)}</span>
                      <span class="changelog__date">${escapeHtml(entry.date || '')}</span>
                      <ul>${(entry.notes || []).map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
                    </div>`
                    )
                    .join('')}
                </div>
              </section>`
            : ''
        }

        ${
          app.developerNotes
            ? `<section class="app-section">
                <h2>${t('appDetails.developerNotesTitle')}</h2>
                <p>${escapeHtml(app.developerNotes)}</p>
              </section>`
            : ''
        }
      </div>

      <aside class="app-body__aside">
        <div class="card info-card">
          <h4>${t('appDetails.category')}</h4>
          <p>${escapeHtml(app.category || '—')}</p>
          <h4>${t('appDetails.releaseDate')}</h4>
          <p class="mono">${escapeHtml(app.releaseDate || '—')}</p>
          <h4>${t('appDetails.supportedLanguages')}</h4>
          <p>${(app.supportedLanguages || []).join(', ') || '—'}</p>
          ${
            (app.tags || []).length
              ? `<h4>${t('appDetails.tags')}</h4><div class="app-card__badges">${app.tags
                  .map((tag) => `<span class="badge badge--neutral">${escapeHtml(tag)}</span>`)
                  .join('')}</div>`
              : ''
          }
        </div>
        ${
          app.privacyNotes
            ? `<div class="card info-card">
                <h4>${t('appDetails.privacyTitle')}</h4>
                <p>${escapeHtml(app.privacyNotes)}</p>
              </div>`
            : ''
        }
        <a class="btn btn--ghost btn--block" href="applications.html">&larr; ${t('common.backToApplications')}</a>
      </aside>
    </div>
  `;

  translateSubtree(root);

  const galleryMount = document.getElementById('appGallery');
  if (galleryMount) initGallery(galleryMount, screenshotUrls(app), app.name);
}

async function renderRelated(currentSlug) {
  const mount = document.getElementById('relatedApps');
  const section = document.getElementById('relatedSection');
  if (!mount) return;
  const apps = await getPublishedApps();
  const related = apps.filter((a) => a.slug !== currentSlug).slice(0, 3);
  if (section) section.hidden = related.length === 0;
  mount.innerHTML = related.map(appCardHtml).join('');
  translateSubtree(mount);
}

async function render() {
  const slug = paramSlug();
  const app = slug ? await getPublishedAppBySlug(slug) : null;
  if (!app) {
    root.hidden = true;
    notFoundRoot.hidden = false;
    translateSubtree(notFoundRoot);
    return;
  }
  root.hidden = false;
  notFoundRoot.hidden = true;
  renderApp(app);
  renderRelated(app.slug);
}

initPage('applications.html').then(render);
document.addEventListener('locallab:langchange', render);
