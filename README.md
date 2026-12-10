# WebForge Studio 3.4

A manual visual website builder that runs entirely in your browser. Compose pages from real blocks, style every layer, and export plain HTML, CSS and JavaScript you can host anywhere.

**No account. No backend. No AI-generated copy. No hosting lock-in.**

Version 3.4 adds a full Studio settings dialog with light, dark and system themes, site theme and language controls, icons across the studio, centred dialogs that fit short windows and phones, and more reliable exports. Projects stay in this browser until you export them.

## Contents

- [At a glance](#at-a-glance)
- [Screenshots](#screenshots)
- [Quick start](#quick-start)
- [Project structure](#project-structure)
- [Building a site](#building-a-site)
- [Publishing and exporting](#publishing-and-exporting)
- [Clean URLs and hosting](#clean-urls-and-hosting)
- [Storage, privacy and limits](#storage-privacy-and-limits)
- [Updates and releases](#updates-and-releases)
- [Credits](#credits)

## At a glance

| Item | Detail |
| --- | --- |
| **Version** | 3.4.0 |
| **Type** | Static browser app, no backend |
| **Templates** | 276 complete sites across 49 categories |
| **Blocks** | 337 in the registry |
| **Library size** | 469 finished pages and 3,334 placed blocks |
| **Studio+ actions** | 190 across 12 categories |
| **Storage** | IndexedDB, with local storage fallback |
| **Account required** | No |
| **Export formats** | ZIP package, one routed HTML file, project JSON |

## Screenshots

These are captures of the running studio in a desktop browser, not mockups. The websites shown are the built-in templates, opened as a normal local project.

**Landing page and studio status**

![The WebForge Studio landing page with the hero, studio stats and status panel](assets/screenshots/dashboard.png)

**Your websites, saved in the browser**

![The local website library showing three saved websites with live thumbnails](assets/screenshots/library.png)

**The editor: canvas, layers and the style inspector**

![The editor with a template on the canvas, layers on the right and style controls on the left](assets/screenshots/editor.png)

**Template store**

![The template store with live previews, categories and filters](assets/screenshots/store.png)

**The guide**

![The guide with a chapter sidebar, in-page contents and search](assets/screenshots/guide.png)

**Publishing studio**

![The publishing studio with the journal, storefront, form, search and audit tools](assets/screenshots/publishing.png)

**Responsive rules on a tablet layout**

![The tablet layout with the responsive rules panel open](assets/screenshots/responsive.png)

## Quick start

1. Download or clone this folder.
2. Open `index.html` in a modern browser, or serve the folder with any static server and visit `/`.
3. Start from a blank canvas or choose one of the 276 templates.
4. Edit the page, preview it at desktop, tablet and mobile widths, then export the files.

It works from a folder, a static host or a USB stick. Keep the files together: the store needs `js/studio-data.js`, `js/studio-content.js` and `js/studio-templates.js`, while the studio also loads the remaining `js/studio-*.js` files. Stylesheets live in `css/`, scripts in `js/` and the app icon in `assets/`.

## Project structure

### Pages

| File | Purpose |
| --- | --- |
| `index.html` | Landing page and the complete studio: dashboard, editor, tablet and mobile versions, site check, history and updates |
| `store.html` | Standalone template store with 276 complete websites, live previews and filters |
| `guide.html` | Desktop-first documentation site with search, chapter sidebar, in-page contents and print styles |
| `sitemap.html` | HTML site map listing every public page, guide chapter and legal page |
| `privacy.html` | Privacy policy for the studio and this website |
| `terms.html` | Terms of service |
| `404.html` | Clean URL fallback router and designed not-found page |

### Styles and scripts

| File | What it does |
| --- | --- |
| `css/guide.css` | Guide layout, sidebar, contents, legal pages, site map and print styles |
| `css/site-footer.css` | Shared four-column footer used across the site |
| `js/guide.js` | Guide search, active section tracking, pager and keyboard shortcuts |
| `js/studio-data.js` | Shared block registry (337 blocks), templates, theme tokens and the renderer used by the studio, store and exports |
| `js/studio-content.js` | Extra blocks, templates and colour themes |
| `js/studio-templates.js` | 180 generated sector templates: 24 sectors by page format, each with its own palette, copy and 1 to 4 pages |
| `js/studio-more.js` | Folders, tags, bulk actions, named versions, size report, weight panel and publish checklist |
| `js/studio-tools.js` | Content packs, collections, code editor, motion timeline, SVG and image studios, languages, form endpoints, layout presets and the deployment assistant |
| `js/studio-plus.js` | 190 local Studio+ actions across 12 categories, with its own searchable panel and command palette entries |
| `js/studio-import.js` | Project JSON importer and the HTML importer that turns every element in a page into its own block |
| `js/studio-pro.js` | Publishing studio: blog posts, store settings, form endpoints, site search, audits and a handoff report |
| `js/studio-responsive.js` | Desktop, tablet and mobile overrides with live preview and exported media rules |
| `js/studio-update.js` | Version and service worker update detection |

### Hosting and configuration

| File | Purpose |
| --- | --- |
| `updates.json` | Latest published version, build and release notes |
| `sw.js` | Offline cache, clean-path mapping, legal pages and skip-waiting support |
| `_redirects` | Clean URL rules for Netlify and Cloudflare Pages |
| `_headers` | Security and cache defaults for hosts that read it |
| `netlify.toml` | Netlify build, redirect and header configuration |
| `sitemap.xml` | Sitemap of the six public pages, with clean addresses |
| `robots.txt` | Crawl rules and the sitemap address |
| `vercel.json` | Vercel clean URL and rewrite configuration |
| `manifest.webmanifest` | Installable app metadata |
| `404.html` | Resolves clean paths on hosts without rewrite support |

### Assets and helpers

| File | Purpose |
| --- | --- |
| `assets/favicon.svg` | Site favicon, logo mark and installable app icon: the dark rounded square with the white WebForge W |
| `assets/screenshots/` | Desktop captures of the dashboard, library, editor, store, guide, publishing and responsive views, plus the landing hero image |
| `tools/host.html` | Standalone preview helper for HTML snippets |

## Building a site

### Editor

- **Canvas** — a positioned editing surface for each page. Select, drag, resize and layer blocks directly on the page.
- **Blocks** — 337 reusable elements, from headings and grids to dashboards, menus, booking forms, tables, charts, galleries, academic sections, product cards, site search, countdowns and carousels.
- **Layers** — reorder, lock, hide and protect elements without hunting on the canvas.
- **Inspector** — edit layout, typography, spacing, colour, borders, effects and per-breakpoint overrides.
- **Pages, theme and assets** — manage page addresses, menus, the brand palette, design tokens and imported images in one place.
- **Command palette** — press `Ctrl K` (or `Cmd K`) to search every action instead of opening panels.
- **Studio settings** — one dialog for appearance, editor, site theme, language, export defaults and data. Choose light, dark or system, compact density, reduced motion, fonts, radius, width and the site language.

### Sizing a block

Resizing is more than an outer box. Drag a side handle on a text block and its font size changes with the width. Drag a complex block and its content scales with the box, so cards, grids and images stay proportional instead of being cropped.

The **Element sizing** section in the Inspector offers three modes:

| Mode | Behaviour |
| --- | --- |
| **Scale** | Shrink or grow the content with the box (default) |
| **Reflow** | Keep type at its size and reflow the layout inside the box |
| **Crop** | Fix the frame and crop the content |

Content scale can be set from 35% to 300% by hand. The same zoom is written into exported pages, so the published site matches the canvas at desktop width and keeps the content readable when it stacks on a phone.

### Templates and blocks

Every template is data, not a screenshot. The store previews and the studio canvas both render it through the same block renderer, so what you see is the actual editable website.

- **276 templates** across **49 categories**.
- **469 finished pages** and **3,334 blocks** in use.
- **337 blocks** in the registry.
- Templates are starting points: they become a new project and leave your existing websites alone.

### Responsive rules

Desktop stays the master layout. Select a block, switch to tablet or mobile, and change its font size, spacing, width, alignment or visibility. Rules are stored on the block and exported inside the page's media queries, so the live preview and the published site use the same values.

### Studio+ actions

Press `Alt P`, use the Studio+ button in the canvas bar, or search the command palette. The panel groups **190 actions** into Layout, Typography, Colour, Spacing, Pages, Content, SEO, Accessibility, Media, Export, Workflow and Site.

Examples include distribution, matching sizes, case transforms, palette contrast checks, page splitting and merging, sitemap and JSON-LD generation, alt text audits, named snapshots, version diffs, CSS and JS export, a table of contents, a 404 page and a content inventory. Every action edits the project in this browser; nothing is sent anywhere.

### Publishing studio

Open **Publishing** from the top bar or the landing page. It brings six workflows together:

- **Journal** — write posts, keep drafts, rebuild the blog index and article pages, and download an RSS feed.
- **Storefront** — edit products in a table or CSV, set currency and checkout links, and insert product cards.
- **Form endpoints** — point a form at your own service and add hidden fields.
- **Site search** — insert a search block that indexes the pages you built.
- **Audit** — check titles, descriptions, headings, alt text, links and page weight, then download the report as Markdown or JSON.
- **Handoff** — generate a plain project summary for a client or a future maintainer.

Everything is local. Checkout hands off to the payment link you configure; the studio does not collect card details or run a payment server.

### Importing work

#### Project files

Use *Import project* on the dashboard, the *Project file* button in the Page tab, drag a `.json` file onto the studio, or use the palette. The importer accepts:

- a project saved by this studio, including older builds;
- a project wrapped in `{ "project": ... }` or `{ "site": ... }`;
- an exported template or a list of `[type, props]` pairs;
- a single page with an `els` array, or an array of projects (first wins).

Every page and block is checked before it loads. Unknown block types become imported HTML instead of vanishing, pages keep their CSS and head tags, duplicate page addresses are made unique, and a short report says what was kept, changed or ignored. Import as a new website to leave the current one alone, or replace the current website and keep an undo point.

#### HTML websites

Use *Import an HTML site* on the dashboard, the More menu, or drag `.html` files in. Each file becomes a page. With **One block per element** on (the default), every heading, paragraph, image link, button, list, quote, code block, address, form, table, figure and section becomes its own element on the canvas, in the order it appears.

Nested layout wrappers are walked so their children become separate blocks rather than one opaque lump. Internal links between the files of one import are rewritten to the matching page. Page styles are collected into the page CSS field, scoped to the canvas while you edit, then exported as normal CSS. Scripts and trackers stay off unless you explicitly tick **Keep scripts**, and event handlers are stripped in that mode too.

### Finding your work again

- **Folders and tags** — group websites and filter the dashboard.
- **Bulk actions** — select several cards to export one ZIP, move them, tag them or delete them together.
- **Named versions** — keep a restorable copy of a website and compare what changed.
- **Storage report** — see how much room the library uses.
- **Release notes** — read what shipped in the current build from the dashboard.

### Forms and checkout

Form blocks validate names, email addresses and required fields before they send. Without an endpoint they show a clear local-only message. With an endpoint they submit in the normal browser way, so any form service that accepts a POST works. No form data is stored in the studio.

## Publishing and exporting

### Export formats

| Format | Best for |
| --- | --- |
| **ZIP package** | A complete multi-page static site with robots, sitemap and project backup |
| **Website file** | One self-contained routed HTML file |
| **Project JSON** | Reopening and editing the work later |

### Before you publish

The export dialog has a checks page and a size report. Turn on the **reduce** option to strip comments and extra whitespace from exported pages. The weight panel measures each page as it will download. The included host configuration files make clean URLs work on Netlify, Cloudflare Pages and Vercel; the guide's Publishing chapter has the exact steps.

### What the ZIP contains

- One HTML file per page, with its own styles inline.
- Tablet rules below 1024 pixels and mobile rules below 640 pixels.
- Per-page CSS and any imported head tags or scripts you chose to keep.
- `robots.txt`, `sitemap.xml` and a README with the site settings.
- Your editable project file, so the work can be reopened later.

## Clean URLs and hosting

App navigation uses clean addresses, not file extensions:

| Clean address | File on disk |
| --- | --- |
| `/index` | `index.html` |
| `/store` | `store.html` |
| `/guide` | `guide.html` |
| `/privacy` | `privacy.html` |
| `/terms` | `terms.html` |
| `/sitemap` | `sitemap.html` |

How it works:

1. On a static host, `_redirects`, `netlify.toml` or `vercel.json` serves the matching file.
2. On a host without rewrite support, `404.html` contains a small router that loads the requested page file, keeps the clean address and refuses unknown or path-traversal requests.
3. A direct `.html` visit is rewritten to the clean address in the browser without a reload.
4. Opening the folder with `file://` keeps normal file links, because a file URL has no server to rewrite.

The same model is written into exported websites: when a site uses its fallback router, `/about` loads `about.html`, while the files remain readable and uploadable anywhere.

## Storage, privacy and limits

| Question | Answer |
| --- | --- |
| **Where are projects saved?** | IndexedDB in this browser. The studio falls back to local storage if the database is blocked. |
| **Is anything uploaded?** | No. There is no WebForge application server, database or account. |
| **Do I need an account?** | No. |
| **Is there analytics or tracking?** | No analytics, advertising, session recording or tracking pixels. |
| **What leaves the browser?** | The Google Fonts stylesheet, links you follow, and content or form endpoints you add yourself. |
| **What happens to form data?** | It posts only to the endpoint you configure. The studio does not store it. |
| **What happens to checkout?** | It hands off to the payment link you provide. The studio does not process payments. |

Deleting a website from its card removes it from browser storage right away. Export a project file or ZIP regularly if the work matters.

See [Privacy Policy](privacy.html) and [Terms of Service](terms.html) for the full details.

### Honest limits

- This is a manual builder, not a hosted platform.
- There is no server-side rendering, built-in payment processing, user accounts or automatic image optimisation.
- Store checkout hands off to a payment link you provide.
- A page whose content is drawn by JavaScript at runtime cannot be imported as editable blocks until it is exported as rendered HTML.
- Clean URLs need a host that rewrites requests, or the included fallback router. A plain `file://` folder keeps `.html` links.
- Static hosting cannot provide real form inboxes, live inventory or real-time booking availability without a third-party service.

## Updates and releases

The running version is in `<meta name="wf-version">` in `index.html`. The latest published version is in `updates.json`.

On load, when the tab becomes visible after six hours, every six hours, when the connection returns, and from the **Check for updates** button, the studio fetches `updates.json` with no cache and compares the two versions. If a newer version exists it shows an **Update available** chip with a changelog, current and latest build, a diagnostics copy and a **Reload and update** button. A newly installed service worker is detected separately; applying it posts `SKIP_WAITING`, waits for `controllerchange` and reloads.

### Publishing a release

1. Change `<meta name="wf-version" content="3.4.0">` in `index.html`.
2. Change `version`, `build`, `released` and `notes` in `updates.json`.

Keep the files static; no server code is involved. Opening from `file://` reports local mode instead of trying to fetch.

## Credits

WebForge Studio is built by [XPDevs](https://xpdevs.github.io/) and is free to use. The app, guide, template store and exported sites all run without an account, a server or a build step.

- [XPDevs](https://xpdevs.github.io/)
- [GitHub](https://github.com/XPDevs)
- [Support](mailto:xpdevs.github.io.com@gmail.com)
- [Site map](sitemap.html)

The guide is the best place to start once the studio is open: it covers the first website, blocks, responsive rules, publishing, imports, accessibility and troubleshooting.
