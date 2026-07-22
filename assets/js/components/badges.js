import { t } from '../i18n.js';
import { ICON_SHIELD } from '../icons.js';

export function statusBadge(status) {
  if (status === 'beta') {
    return `<span class="badge badge--status-development">${t('common.beta')}</span>`;
  }
  return `<span class="badge badge--status-published">${t('common.published')}</span>`;
}

export function privacyBadge(key) {
  return `<span class="badge badge--privacy">${ICON_SHIELD}${t(`privacyBadges.${key}`)}</span>`;
}

export function renderPrivacyBadges(keys) {
  return (keys || []).map(privacyBadge).join('');
}
