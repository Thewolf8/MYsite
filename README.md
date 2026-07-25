# LocalLab website

A static, multilingual, privacy-first website for the LocalLab Android app
catalog. Plain HTML5 + CSS3 + JavaScript (ES modules) — no build step, no
framework, no backend, no database. It's designed to be dropped straight
onto GitHub Pages, Netlify, Cloudflare Pages, or any static host.

The one thing worth knowing before you touch anything: **adding a new app
never requires editing HTML, CSS, or JavaScript.** See
["Adding a new application"](#adding-a-new-application) below.

---

## 1. Running it locally

Because the site loads translations and app data with `fetch()`, opening
`index.html` directly from disk (`file://`) won't work — browsers block
`fetch` on the `file://` protocol. Serve the folder over local HTTP instead,
with whatever you already have installed:

```bash
# Python (any recent version)
python3 -m http.server 8080

# Node (no install needed if you have npx)
npx serve .
```

Then open `http://localhost:8080`.

---

## 2. Project structure

```
/
├── index.html                 Home
├── applications.html          Applications (search + filters)
├── application-details.html   Reads ?app=<slug> and renders app.json data
├── in-development.html        Coming-soon apps
├── about.html                 Philosophy, story, values
├── privacy.html                The five privacy principles
├── contact.html                Contact channels (only configured ones show)
├── faq.html                    FAQ accordion
├── 404.html                    Custom not-found page
│
├── data/
│   └── organization.json      ⭐ Single source of truth: name, logo, email,
│                                  social links, copyright holder
│
├── locales/
│   ├── en.json                English strings (source of truth for keys)
│   ├── fr.json                French
│   └── ar.json                Arabic (site switches to RTL automatically)
│
├── apps/
│   ├── published/
│   │   ├── index.json         Generated — do not edit by hand
│   │   └── homemed-cabinet/
│   │       ├── app.json       All of this app's content lives here
│   │       ├── icon.svg
│   │       └── screenshots/
│   └── development/
│       ├── index.json         Generated — do not edit by hand
│       ├── aquaflow/…
│       ├── fridgetrack/…
│       └── homecare-cabinet/…
│
├── scripts/
│   └── generate-apps-index.js Regenerates the two index.json files above
│
├── assets/
│   ├── css/                   variables.css → base.css → components.css →
│   │                          pages.css → rtl.css (that's the load order
│   │                          used on every page)
│   ├── js/
│   │   ├── i18n.js            Translation engine
│   │   ├── theme.js           Light/dark toggle
│   │   ├── apps.js            Loads apps/* via the generated index.json files
│   │   ├── org.js             Loads data/organization.json
│   │   ├── icons.js           Every inline SVG icon used on the site
│   │   ├── main.js            Shared per-page bootstrap (navbar/footer/i18n)
│   │   ├── components/        Navbar, footer, cards, badges, gallery, FAQ
│   │   └── pages/              One small file per page that needs page-
│   │                           specific logic (home, applications, details,
│   │                           in-development, contact, faq)
│   └── img/                    Logo, favicons, placeholder icons
│
├── favicon.ico, site.webmanifest, robots.txt, sitemap.xml
```

Every HTML page follows the same shape: a `<header id="site-navbar">` and
`<footer id="site-footer">` that JavaScript fills in, a `<main>` with the
page's real content, and one `<script type="module">` at the bottom that
boots the page.

---

## 3. Adding a new application

1. Duplicate an existing folder as a starting point, e.g.:
   ```bash
   cp -r apps/published/homemed-cabinet apps/published/my-new-app
   ```
2. Edit `apps/published/my-new-app/app.json` (see the field reference
   below). Replace `icon.svg` and the files in `screenshots/`.
3. Regenerate the manifests:
   ```bash
   node scripts/generate-apps-index.js
   ```
4. Commit and deploy. That's it — no HTML, CSS, or JS file changes.

The same process works for `apps/development/<slug>/app.json` for
not-yet-released apps (simpler schema, see below).

### Why a "generate" step at all?

Static hosts (GitHub Pages included) don't expose an endpoint that lets
browser JavaScript ask "what folders exist here?" — there's no server to ask.
`generate-apps-index.js` solves that the standard way: it scans the two
`apps/*/` folders once at your machine and writes the list of slugs it found
into `apps/*/index.json`. The site's JavaScript then reads that manifest and
fetches each `app.json` in turn. The script has **zero npm dependencies** —
it only uses Node's built-in `fs`/`path` modules, so it runs with a plain
`node scripts/generate-apps-index.js`, no `npm install` required.

If you'd rather not run a command by hand, wire it into a pre-deploy step
(a GitHub Action, a git pre-commit hook, whatever fits your workflow) — the
script is idempotent and safe to re-run any time.

### `app.json` field reference (published apps)

| Field | Type | Notes |
|---|---|---|
| `name` | string | Display name |
| `shortDescription` | string | Shown on cards |
| `description` | string[] | One paragraph per array item |
| `version` | string | e.g. `"2.4.1"` |
| `status` | `"published"` \| `"beta"` | Controls the status badge |
| `category` | string | Must match a filter: `health`, `home` (add more filter labels in the locale files if you introduce a new category) |
| `tags` | string[] | Searchable keywords |
| `icon` | string | Filename inside the app's own folder |
| `screenshots` | string[] | Filenames inside `screenshots/`, in display order |
| `features` | string[] | Bullet list on the details page |
| `permissions` | `{name, reason}[]` | Every permission the app asks for, and why |
| `changelog` | `{version, date, notes[]}[]` | Newest first |
| `downloads` | `{label, url, platform}[]` | One button per entry |
| `developerNotes` | string | Free-form paragraph |
| `privacyNotes` | string | App-specific privacy detail, in addition to the sitewide Privacy page |
| `releaseDate` | string | `YYYY-MM-DD`, used to compute "Latest release" on the home page |
| `supportedLanguages` | string[] | e.g. `["en","fr","ar"]` |
| `featured` | boolean | Shows the app in the Home page's Featured section |
| `privacyBadges` | string[] | Any of `offline`, `noTracking`, `noAccount`, `openSource` |
| `translations` | object | Optional. Per-language overrides — see below |

### `app.json` field reference (in-development apps)

| Field | Type | Notes |
|---|---|---|
| `name`, `shortDescription`, `description`, `category`, `tags`, `icon` | — | Same as above |
| `expectedFeatures` | string[] | Shown as a checklist |
| `developmentProgress` | number (0–100) | Drives the progress bar |
| `expectedRelease` | string | Free-form, e.g. `"Q1 2027"` — omit if unknown |
| `translations` | object | Optional. Per-language overrides — see below |

### Translating an app's own content

The UI chrome (nav, buttons, labels, FAQ, static page copy) always translates,
because it lives in `locales/*.json`. An app's own content (its name,
description, features, changelog, etc.) lives in that app's `app.json` and is
only translated if you add a `translations` block for it:

```json
{
  "name": "HomeMed Cabinet",
  "shortDescription": "Track every medication in your home — doses, quantities, and expiry dates — all offline.",
  "...": "... every other base field ...",
  "translations": {
    "fr": {
      "shortDescription": "Suivez tous les médicaments de votre foyer..."
    },
    "ar": {
      "shortDescription": "تتبّع كل أدوية منزلك..."
    }
  }
}
```

Note: the examples above leave `name` untranslated on purpose — a real
product name (like an app's name on a store listing) usually stays the same
across languages. Add a translated `name` too if you'd rather localize it;
the fallback behavior works the same either way.

Rules:
- **Every field is optional and independent.** Translate as much or as
  little as you want per language — anything you don't include in a
  language's block simply falls back to the base (English) field, so
  nothing ever renders blank.
- **Nested fields (`description`, `features`, `permissions`, `changelog`,
  `downloads`) replace the whole array**, not item-by-item. If you translate
  `changelog`, include the full array with the same `version`/`date` values
  as the base — only the `notes` text actually needs to change.
- **Icons and screenshots are not translated** — they're the same image
  files for every language. If a screenshot contains on-screen text you want
  localized, that's a per-app design decision outside this system (e.g. ship
  language-specific screenshot files and swap the `screenshots` array inside
  a translation block).
- The sample apps included in this project (`homemed-cabinet`, `aquaflow`,
  `fridgetrack`, `homecare-cabinet`) ship with full French and Arabic
  translations already, as a working example to copy from.

---

## 4. Changing organization details

Everything organization-wide lives in **`data/organization.json`** — edit
this one file and the navbar, footer, contact page, and SEO tags all update:

```json
{
  "name": "LocalLab",
  "logo": "assets/img/logo-full.png",
  "logoMark": "assets/img/logo-mark.png",
  "email": "hello@example.com",
  "website": "https://example.com",
  "copyrightHolder": "LocalLab",
  "social": {
    "github": "",
    "linkedin": "",
    "x": "",
    "telegram": ""
  }
}
```

- **Logo**: `assets/img/logo-mark.png` (the house-and-dot mark, used in the
  navbar/footer) and `assets/img/logo-full.png` (the full lockup with the
  wordmark, used for social-share previews) are the real LocalLab logo
  artwork. To swap in new artwork later, replace those two files (or point
  `logo`/`logoMark` at new filenames) — the mark should keep its own dark
  background baked in, since it's shown at a fixed small size next to text
  rather than tinted by CSS.
- **The "LocalLab" wordmark**: the navbar and footer render the org name as
  two colors — "Local" in the page's normal text color, the rest in the
  signature blue — matching the logo's own lettering. This only kicks in
  when `name` starts with `"Local"`; renaming the org to anything else falls
  back to plain single-color text automatically (see `brandNameHtml()` in
  `assets/js/org.js`).
- **Email**: change `email`. Leave it as an empty string to hide the email
  entry entirely on the contact page and footer.
- **Social links**: fill in any of `github` / `linkedin` / `x` / `telegram`.
  **Leave a field as an empty string to hide that platform** — the contact
  page and footer only render channels that have a value, per the "only show
  what's configured" rule.
- **Favicons / app icons**: `assets/img/favicon-32.png`,
  `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, and the root
  `favicon.ico` were all generated from the logo mark. If you change the
  mark, regenerate them at the same sizes (any image tool that can resize a
  PNG works — no vector source is required).

## 5. Changing translations

Every UI string lives in `locales/en.json`, `locales/fr.json`, and
`locales/ar.json` — the three files share identical keys. Edit the string
under its key in whichever file(s) you want to change; there is nothing to
touch in HTML or JS.

### Adding a fourth language

1. Copy `locales/en.json` to `locales/<code>.json` and translate every
   value (keep every key exactly as-is).
2. Add one line to `SUPPORTED_LOCALES` in `assets/js/i18n.js`:
   ```js
   export const SUPPORTED_LOCALES = {
     en: { label: 'English', dir: 'ltr' },
     fr: { label: 'Français', dir: 'ltr' },
     ar: { label: 'العربية', dir: 'rtl' },
     de: { label: 'Deutsch', dir: 'ltr' }, // new
   };
   ```
   Set `dir: 'rtl'` for right-to-left languages — the whole layout mirrors
   automatically because the CSS uses logical properties
   (`margin-inline`, `inset-inline-start`, `text-align: start`, etc.)
   rather than hardcoded `left`/`right`.

Static page copy (headings, paragraphs) carries a `data-i18n="some.key"`
attribute directly in the HTML, with the English text inline as a fallback
so the page still reads correctly even before JavaScript finishes loading a
translation. Dynamic content (cards, FAQ accordion, filter labels) is
rendered by JavaScript and looked up through the `t('some.key')` helper in
`assets/js/i18n.js`.

## 6. Design notes

- **Palette matches the logo.** `assets/css/variables.css` defines the
  whole color system as near-black (`--color-ink-900/700`) plus one
  signature blue (`--color-blue-600`, sampled from the logo mark) — the same
  blue is reused for links, buttons, privacy badges, checkmarks, and the
  containment-ring motif, so there's one accent color site-wide, not a mix.
  Dark mode's background goes true near-black, which is the theme that looks
  closest to the logo artwork itself.
- **No third-party requests.** There's no Google Fonts link, no analytics
  snippet, no CDN dependency anywhere in the page source — everything is
  either inline or same-origin. Fonts use each platform's own system font
  stack, which also means Arabic renders in whatever high-quality Arabic
  font the visitor's device already has installed.
- **RTL is structural, not bolted on.** `assets/css/rtl.css` is intentionally
  short — almost everything flips automatically because `components.css`
  and `pages.css` use logical CSS properties throughout.
- **The "containment ring" motif** (the pulsing rings around the home page
  device graphic and app icons) intentionally contracts inward rather than
  radiating outward, standing for data that stays on the device instead of
  broadcasting to a server. It's defined once in `assets/css/base.css`
  (`.containment`, `@keyframes contain-pulse`) and respects
  `prefers-reduced-motion`.

## 7. Deploying to GitHub Pages

1. Push this folder to a GitHub repository.
2. Repo Settings → Pages → Source: deploy from a branch → pick `main` (or
   whichever branch) and the `/ (root)` folder.
3. Wait for the Pages build to finish; your site will be live at
   `https://<user>.github.io/<repo>/`.
4. Update `robots.txt`, `sitemap.xml`, and every `<link rel="canonical">` /
   `og:url` meta tag's `https://example.com/...` placeholder to your real
   URL (a quick project-wide find-and-replace of `example.com` handles all
   of it in one pass).
5. If you're using a project page (`/repo/` subpath) rather than a custom
   domain or user/organization page, no code changes are needed — every
   internal link and asset path in this project is relative, so it works
   from any subpath automatically.

For any other static host (Netlify, Cloudflare Pages, S3 + CloudFront,
etc.), the deployment is simply "upload this folder" — there is no build
command to configure.

## 8. Performance & SEO checklist already in place

- Lazy-loaded images (`loading="lazy"`) on every card, screenshot, and
  gallery thumbnail.
- `prefers-reduced-motion` respected everywhere animation is used.
- Semantic landmarks (`<header>`, `<main>`, `<footer>`), visible focus rings, and `aria-*` attributes on interactive widgets
  (navbar toggle, language selector, filters, FAQ accordion, lightbox).
- Per-page `<title>`, meta description, Open Graph and Twitter Card tags;
  Organization structured data (JSON-LD) on the home page.
- `robots.txt`, `sitemap.xml`, and a `site.webmanifest` for installability.

What's intentionally left as a placeholder for you to finish: real
screenshots and icons (the ones shipped here are labeled SVG placeholders),
the `example.com` URLs throughout the SEO tags, and the download links in
each `app.json` (`downloads[].url`, currently `"#"`).
