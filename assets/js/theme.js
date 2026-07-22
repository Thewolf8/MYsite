// LocalLab theme toggle. The very first paint's theme is set by a tiny
// inline script in <head> (see any page's <head>) so there's no flash of the
// wrong theme; this module only wires up the toggle button afterwards.

const STORAGE_KEY = 'locallab:theme';

export function getTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEY, theme);
}

export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

export function bindThemeToggle(button) {
  if (!button) return;
  button.addEventListener('click', toggleTheme);
}
