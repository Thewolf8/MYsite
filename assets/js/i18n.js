// LocalLab i18n
// Adding a language later: drop /locales/<code>.json next to the others and
// add one line to SUPPORTED_LOCALES below. Nothing else in the site needs to
// change — every dynamic string is looked up through t(), and every static
// string in the HTML carries a data-i18n key.

export const SUPPORTED_LOCALES = {
  en: { label: 'English', dir: 'ltr' },
  fr: { label: 'Français', dir: 'ltr' },
  ar: { label: 'العربية', dir: 'rtl' },
};

const STORAGE_KEY = 'locallab:lang';
const DEFAULT_LANG = 'en';

let dict = {};
let currentLang = DEFAULT_LANG;

function getByPath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
}

/** Translate a dotted key, e.g. t('nav.home'). Falls back to the key itself
 *  (visibly obvious in the UI) if the key is missing, so typos are easy to spot. */
export function t(key, vars = {}) {
  const value = getByPath(dict, key);
  if (value === undefined) return key;
  if (typeof value !== 'string') return value;
  return value.replace(/\{(\w+)\}/g, (_, name) => (vars[name] !== undefined ? String(vars[name]) : `{${name}}`));
}

export function getLang() {
  return currentLang;
}

function detectInitialLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && SUPPORTED_LOCALES[saved]) return saved;
  const nav = (navigator.language || DEFAULT_LANG).slice(0, 2).toLowerCase();
  return SUPPORTED_LOCALES[nav] ? nav : DEFAULT_LANG;
}

async function loadDict(lang) {
  const res = await fetch(`locales/${lang}.json`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load locale "${lang}"`);
  return res.json();
}

function applyDomTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'));
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
  });
  root.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria-label')));
  });
  root.querySelectorAll('[data-i18n-content]').forEach((el) => {
    el.setAttribute('content', t(el.getAttribute('data-i18n-content')));
  });
}

export async function setLang(lang, { silent = false } = {}) {
  if (!SUPPORTED_LOCALES[lang]) lang = DEFAULT_LANG;
  dict = await loadDict(lang);
  currentLang = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', SUPPORTED_LOCALES[lang].dir);
  applyDomTranslations();
  if (!silent) {
    document.dispatchEvent(new CustomEvent('locallab:langchange', { detail: { lang } }));
  }
}

/** Call once, as early as possible, before rendering any dynamic content. */
export async function initI18n() {
  await setLang(detectInitialLang(), { silent: true });
}

/** Re-run translation of a specific subtree (useful after injecting new
 *  markup, e.g. a freshly rendered navbar or a re-rendered card grid). */
export function translateSubtree(el) {
  applyDomTranslations(el);
}
