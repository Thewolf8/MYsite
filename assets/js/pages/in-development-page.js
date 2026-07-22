import { initPage } from '../main.js';
import { getDevelopmentApps } from '../apps.js';
import { devCardHtml } from '../components/dev-card.js';
import { t, translateSubtree } from '../i18n.js';

const grid = document.getElementById('devGrid');

async function render() {
  try {
    const apps = await getDevelopmentApps();
    grid.innerHTML = apps.length ? apps.map(devCardHtml).join('') : `<p class="empty-state">${t('inDevelopment.noApps')}</p>`;
    translateSubtree(grid);
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<p class="empty-state">${t('inDevelopment.noApps')}</p>`;
  }
}

initPage('in-development.html').then(render);
document.addEventListener('locallab:langchange', render);
