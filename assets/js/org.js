// Single source of truth for org identity. Edit /data/organization.json to
// change the name, logo, email, or social links everywhere on the site.

let cached = null;

export async function getOrganization() {
  if (cached) return cached;
  const res = await fetch('data/organization.json', { cache: 'no-cache' });
  cached = res.ok
    ? await res.json()
    : { name: 'LocalLab', logo: '', email: '', website: '', copyrightHolder: 'LocalLab', social: {} };
  return cached;
}

/**
 * Renders the org name as a two-tone wordmark matching the logo artwork
 * ("Local" in the page's normal text color, "Lab" in the signature blue).
 * Only applies the split when the name actually starts with "Local" — any
 * other org name (e.g. after a rename) falls back to plain text instead of
 * guessing where to split it.
 */
export function brandNameHtml(name) {
  if (typeof name === 'string' && name.startsWith('Local')) {
    const rest = name.slice(5);
    return `<span class="brand-name__base">Local</span><span class="brand-name__accent">${rest}</span>`;
  }
  return name;
}
