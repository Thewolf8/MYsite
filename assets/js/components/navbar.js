import { SUPPORTED_LOCALES, getLang, setLang, translateSubtree } from '../i18n.js';
import { getOrganization, brandNameHtml } from '../org.js';
import { ICON_SUN, ICON_MOON, ICON_MENU } from '../icons.js';
import { bindThemeToggle } from '../theme.js';

const NAV_ITEMS = [
  { href: 'index.html', key: 'nav.home', label: 'Home' },
  { href: 'applications.html', key: 'nav.applications', label: 'Applications' },
  { href: 'in-development.html', key: 'nav.inDevelopment', label: 'In Development' },
  { href: 'about.html', key: 'nav.about', label: 'About' },
  { href: 'privacy.html', key: 'nav.privacy', label: 'Privacy' },
  { href: 'contact.html', key: 'nav.contact', label: 'Contact' },
  { href: 'faq.html', key: 'nav.faq', label: 'FAQ' },
];

export async function renderNavbar(mount, activeHref) {
  const org = await getOrganization();
  const langOptions = Object.entries(SUPPORTED_LOCALES)
    .map(([code, meta]) => `<option value="${code}">${meta.label}</option>`)
    .join('');

  mount.innerHTML = `
    <div class="container navbar__inner">
      <a class="navbar__brand" href="index.html">
        ${org.logoMark ? `<img src="${org.logoMark}" alt="" width="28" height="28">` : ''}
        <span>${brandNameHtml(org.name || 'LocalLab')}</span>
      </a>
      <button class="navbar__toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="navLinks" data-i18n-aria-label="common.menu" aria-label="Menu">
        ${ICON_MENU}
      </button>
      <ul class="navbar__links" id="navLinks">
        ${NAV_ITEMS.map(
          (item) => `<li><a href="${item.href}" data-i18n="${item.key}" ${item.href === activeHref ? 'aria-current="page"' : ''}>${item.label}</a></li>`
        ).join('')}
      </ul>
      <div class="navbar__actions">
        <select class="lang-select" id="langSelect" data-i18n-aria-label="common.language" aria-label="Language">
          ${langOptions}
        </select>
        <button class="theme-toggle" id="themeToggle" type="button" data-i18n-aria-label="common.toggleTheme" aria-label="Toggle dark mode">
          <span class="icon-sun">${ICON_SUN}</span>
          <span class="icon-moon">${ICON_MOON}</span>
        </button>
      </div>
    </div>
  `;

  translateSubtree(mount);

  const toggle = mount.querySelector('#navToggle');
  const links = mount.querySelector('#navLinks');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  links.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );

  const langSelect = mount.querySelector('#langSelect');
  langSelect.value = getLang();
  langSelect.addEventListener('change', () => setLang(langSelect.value));
  document.addEventListener('locallab:langchange', (e) => {
    langSelect.value = e.detail.lang;
  });

  bindThemeToggle(mount.querySelector('#themeToggle'));
}
