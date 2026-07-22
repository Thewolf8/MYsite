import { t } from '../i18n.js';
import { ICON_CLOSE, ICON_CHEVRON } from '../icons.js';

/**
 * Renders a thumbnail grid into `container` and wires up a shared lightbox.
 * @param {HTMLElement} container
 * @param {string[]} images - image URLs
 * @param {string} altBase - alt text base, e.g. the app name
 */
export function initGallery(container, images, altBase) {
  if (!images.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = images
    .map(
      (src, i) => `
      <button type="button" class="gallery__item" data-index="${i}">
        <img src="${src}" alt="${altBase} — screenshot ${i + 1}" loading="lazy">
      </button>`
    )
    .join('');

  let lightbox = document.getElementById('lightbox');
  if (!lightbox) {
    lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.innerHTML = `
      <button type="button" class="lightbox__close" data-action="close" aria-label="${t('common.close')}">${ICON_CLOSE}</button>
      <button type="button" class="lightbox__nav lightbox__nav--prev" data-action="prev" aria-label="${t('common.previous')}">${ICON_CHEVRON}</button>
      <img src="" alt="" id="lightboxImage">
      <button type="button" class="lightbox__nav lightbox__nav--next" data-action="next" aria-label="${t('common.next')}">${ICON_CHEVRON}</button>
    `;
    document.body.appendChild(lightbox);
  }

  const imgEl = lightbox.querySelector('#lightboxImage');
  const nextBtn = lightbox.querySelector('[data-action="next"]');
  nextBtn.style.transform = 'translateY(-50%) scaleX(-1)';

  let current = 0;
  let lastFocused = null;

  function show(index) {
    current = (index + images.length) % images.length;
    imgEl.src = images[current];
    imgEl.alt = `${altBase} — screenshot ${current + 1}`;
  }

  function open(index) {
    lastFocused = document.activeElement;
    show(index);
    lightbox.classList.add('is-open');
    lightbox.querySelector('.lightbox__close').focus();
    document.addEventListener('keydown', onKeydown);
  }

  function close() {
    lightbox.classList.remove('is-open');
    document.removeEventListener('keydown', onKeydown);
    if (lastFocused) lastFocused.focus();
  }

  function onKeydown(e) {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  }

  lightbox.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'close' || e.target === lightbox) close();
    if (action === 'prev') show(current - 1);
    if (action === 'next') show(current + 1);
  });

  container.querySelectorAll('.gallery__item').forEach((btn) => {
    btn.addEventListener('click', () => open(Number(btn.dataset.index)));
  });
}
