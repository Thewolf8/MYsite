import { t } from '../i18n.js';
import { ICON_PLUS } from '../icons.js';

export function renderFaq(container) {
  const items = t('faq.items');
  if (!Array.isArray(items)) return;
  container.innerHTML = items
    .map(
      (item, i) => `
      <div class="faq-item" data-open="false">
        <h3>
          <button type="button" class="faq-item__q" aria-expanded="false" aria-controls="faqAnswer${i}" id="faqQuestion${i}">
            <span>${item.q}</span>
            <span class="faq-item__icon" aria-hidden="true">${ICON_PLUS}</span>
          </button>
        </h3>
        <div class="faq-item__a" id="faqAnswer${i}" role="region" aria-labelledby="faqQuestion${i}">
          <p class="faq-item__a-inner">${item.a}</p>
        </div>
      </div>`
    )
    .join('');

  container.querySelectorAll('.faq-item__q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.getAttribute('data-open') === 'true';
      item.setAttribute('data-open', String(!isOpen));
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });
}
