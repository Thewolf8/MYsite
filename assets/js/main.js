import { initI18n } from './i18n.js';
import { renderNavbar } from './components/navbar.js';
import { renderFooter } from './components/footer.js';

function initRevealOnScroll() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  els.forEach((el) => io.observe(el));
}

/**
 * Runs on every page. `activeHref` marks the current nav link (e.g.
 * "about.html") so the navbar can set aria-current="page" on it.
 */
export async function initPage(activeHref) {
  await initI18n();

  const navMount = document.getElementById('site-navbar');
  const footerMount = document.getElementById('site-footer');
  if (navMount) await renderNavbar(navMount, activeHref);
  if (footerMount) await renderFooter(footerMount);

  initRevealOnScroll();
  document.addEventListener('locallab:langchange', initRevealOnScroll);
}
