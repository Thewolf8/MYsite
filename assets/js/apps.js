// LocalLab application data layer.
//
// Adding a new published app requires ZERO changes to this file, or any
// other HTML/JS/CSS file:
//   1. Create apps/published/<your-app-slug>/
//   2. Add app.json, icon, and a screenshots/ folder
//   3. Run: node scripts/generate-apps-index.js
//      (this rewrites apps/published/index.json and
//      apps/development/index.json by scanning the folders — it has no
//      npm dependencies, just Node's built-in fs module)
//   4. Commit and deploy
//
// Why a generated index.json instead of scanning folders live in the
// browser? Plain static hosting (GitHub Pages, Netlify, S3, etc.) has no
// directory-listing endpoint, so a manifest is the only host-agnostic way
// to discover folders at runtime. Read scripts/generate-apps-index.js for
// details.

const cache = { published: null, development: null };

async function fetchJson(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.json();
}

async function loadCollection(kind) {
  if (cache[kind]) return cache[kind];
  let index;
  try {
    index = await fetchJson(`apps/${kind}/index.json`);
  } catch (err) {
    console.error(err);
    cache[kind] = [];
    return [];
  }
  const slugs = Array.isArray(index.apps) ? index.apps : [];
  const apps = (
    await Promise.all(
      slugs.map(async (slug) => {
        try {
          const data = await fetchJson(`apps/${kind}/${slug}/app.json`);
          return { slug, dir: `apps/${kind}/${slug}`, ...data };
        } catch (err) {
          console.error(`Skipping ${kind}/${slug}:`, err);
          return null;
        }
      })
    )
  ).filter(Boolean);
  cache[kind] = apps;
  return apps;
}

export function getPublishedApps() {
  return loadCollection('published');
}

export function getDevelopmentApps() {
  return loadCollection('development');
}

export async function getPublishedAppBySlug(slug) {
  const apps = await getPublishedApps();
  return apps.find((app) => app.slug === slug) || null;
}

export function iconUrl(app) {
  return app.icon ? `${app.dir}/${app.icon}` : 'assets/img/app-icon-placeholder.svg';
}

export function screenshotUrls(app) {
  return (app.screenshots || []).map((s) => `${app.dir}/${s}`);
}
