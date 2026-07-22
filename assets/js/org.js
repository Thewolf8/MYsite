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
