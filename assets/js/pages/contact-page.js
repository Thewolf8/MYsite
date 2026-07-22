import { initPage } from '../main.js';
import { getOrganization } from '../org.js';
import { t, translateSubtree } from '../i18n.js';
import { ICON_EMAIL, ICON_GITHUB, ICON_LINKEDIN, ICON_X, ICON_TELEGRAM, ICON_WEBSITE } from '../icons.js';

const grid = document.getElementById('contactGrid');

function card(icon, labelKey, value, href) {
  return `
    <div class="card contact-card">
      <div class="icon-wrap">${icon}</div>
      <h3>${t(labelKey)}</h3>
      <a href="${href}" target="_blank" rel="noopener">${value}</a>
    </div>
  `;
}

async function render() {
  const org = await getOrganization();
  const social = org.social || {};
  const cards = [];

  if (org.email) cards.push(card(ICON_EMAIL, 'contact.email', org.email, `mailto:${org.email}`));
  if (social.github) cards.push(card(ICON_GITHUB, 'contact.github', 'GitHub', social.github));
  if (social.linkedin) cards.push(card(ICON_LINKEDIN, 'contact.linkedin', 'LinkedIn', social.linkedin));
  if (social.x) cards.push(card(ICON_X, 'contact.x', 'X', social.x));
  if (social.telegram) cards.push(card(ICON_TELEGRAM, 'contact.telegram', 'Telegram', social.telegram));
  if (org.website) cards.push(card(ICON_WEBSITE, 'contact.website', org.website.replace(/^https?:\/\//, ''), org.website));

  grid.innerHTML = cards.length ? cards.join('') : `<p class="empty-state">${t('contact.noChannels')}</p>`;
  translateSubtree(grid);
}

initPage('contact.html').then(render);
document.addEventListener('locallab:langchange', render);
