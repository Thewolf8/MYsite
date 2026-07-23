import { t, translateSubtree } from '../i18n.js';
import { getOrganization, brandNameHtml } from '../org.js';
import { ICON_GITHUB, ICON_LINKEDIN, ICON_X, ICON_TELEGRAM, ICON_EMAIL, ICON_WEBSITE } from '../icons.js';

const SOCIAL_ICONS = {
  github: ICON_GITHUB,
  linkedin: ICON_LINKEDIN,
  x: ICON_X,
  telegram: ICON_TELEGRAM,
};

export async function renderFooter(mount) {
  const org = await getOrganization();
  const social = org.social || {};
  const configuredSocials = Object.entries(social).filter(([, url]) => !!url);

  mount.innerHTML = `
    <div class="container">
      <div class="footer__grid">
        <div>
          <div class="footer__brand">
            ${org.logoMark ? `<img src="${org.logoMark}" alt="" width="24" height="24">` : ''}
            <span>${brandNameHtml(org.name || 'LocalLab')}</span>
          </div>
          <p data-i18n="footer.tagline">Software that stays on your device.</p>
          ${org.email ? `<p><a href="mailto:${org.email}">${org.email}</a></p>` : ''}
        </div>
        <div>
          <h4 data-i18n="footer.explore">Explore</h4>
          <ul>
            <li><a href="index.html" data-i18n="nav.home">Home</a></li>
            <li><a href="applications.html" data-i18n="nav.applications">Applications</a></li>
            <li><a href="in-development.html" data-i18n="nav.inDevelopment">In Development</a></li>
            <li><a href="faq.html" data-i18n="nav.faq">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h4 data-i18n="footer.company">Company</h4>
          <ul>
            <li><a href="about.html" data-i18n="nav.about">About</a></li>
            <li><a href="contact.html" data-i18n="nav.contact">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4 data-i18n="footer.legal">Legal</h4>
          <ul>
            <li><a href="privacy.html" data-i18n="footer.privacyPolicy">Privacy policy</a></li>
            ${social.github ? `<li><a href="${social.github}" data-i18n="footer.sourceCode" target="_blank" rel="noopener">Source code</a></li>` : ''}
          </ul>
        </div>
      </div>
      <div class="footer__bottom">
        <span data-copyright></span>
        <div class="footer__socials">
          ${configuredSocials
            .map(
              ([key, url]) =>
                `<a href="${url}" target="_blank" rel="noopener" aria-label="${key}">${SOCIAL_ICONS[key] || ICON_WEBSITE}</a>`
            )
            .join('')}
          ${org.website ? `<a href="${org.website}" target="_blank" rel="noopener" aria-label="website">${ICON_WEBSITE}</a>` : ''}
        </div>
      </div>
      <p style="font-size:var(--text-xs); opacity:.6; padding-bottom:var(--space-5)" data-i18n="footer.zeroRequests">This site makes zero third-party network requests.</p>
    </div>
  `;

  translateSubtree(mount);
  const copyrightEl = mount.querySelector('[data-copyright]');
  if (copyrightEl) {
    copyrightEl.textContent = t('footer.copyright', {
      year: new Date().getFullYear(),
      name: org.copyrightHolder || org.name || 'LocalLab',
    });
  }
}
