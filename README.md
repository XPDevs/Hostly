WebForge Studio 3.2
===================

A manual visual website builder that runs entirely in the browser.
No account. No backend. No AI website builder. No hosting lock in.
Export a ZIP, one routed HTML file, or a plain project you can reopen.

The 3.2 release adds a full desktop guide, clean navigation URLs, a publishing
studio, responsive breakpoint rules and a clearer landing page. The editor is
still local-first: your projects stay in the browser until you export them.

Screenshots
-----------
These are captures of the running studio in a desktop browser, not mockups. The
websites shown are the built-in templates, opened as a normal local project.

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

Files in this package
  index.html            the landing page and studio: dashboard, editor, tablet
                        and mobile versions, site check, history and updates
  store.html            the standalone template store, 276 complete websites
  guide.html            the complete desktop guide, built as a documentation site
  css/guide.css         guide layout, sidebar, table of contents and print styles
  js/guide.js           guide search, active section tracking, pager and shortcuts
  js/studio-data.js     shared block registry (337 blocks), templates, theme tokens
                        and the renderer used by the studio, store and exports
  js/studio-content.js  extra blocks, templates and colour themes
  js/studio-templates.js  180 generated sector templates: 24 sectors by page format,
                        each with its own palette, copy and 1 to 4 pages
  js/studio-more.js     folders, tags, bulk actions, named versions, size report,
                        weight panel and publish checklist
  js/studio-tools.js    content packs, collections, code editor, motion timeline,
                        SVG and image studios, languages, form endpoints, layout
                        presets and the deployment assistant
  js/studio-plus.js     190 local Studio+ actions across 12 categories, with its
                        own searchable panel and command palette entries
  js/studio-import.js   project JSON importer and the HTML importer that turns
                        every element in a page into its own block
  js/studio-pro.js      publishing studio: blog posts, store settings, form
                        endpoints, site search, audits and a handoff report
  js/studio-responsive.js  desktop, tablet and mobile overrides with live preview
                        and exported media rules
  js/studio-update.js   version and service worker update detection
  updates.json          the latest published version, build and release notes
  sw.js                 offline cache, clean-path mapping and skip-waiting support
  404.html              clean URL fallback router and designed not-found page
  _redirects            clean URL rules for Netlify and Cloudflare Pages
  _headers              security and cache defaults for hosts that read it
  netlify.toml          Netlify build, redirect and header configuration
  vercel.json           Vercel clean URL and rewrite configuration
  manifest.webmanifest  installable app metadata
  assets/icon.svg       app icon
  assets/screenshots/   desktop captures: dashboard, library, editor, store, guide,
                        publishing and responsive views, plus the landing hero image
  tools/host.html       standalone preview helper for HTML snippets

Open index.html in a browser to begin. It works from a folder, a static host or
a USB stick. Keep the files together: the store needs js/studio-data.js,
js/studio-content.js and js/studio-templates.js, and the studio also loads
js/studio-more.js, js/studio-tools.js, js/studio-import.js, js/studio-plus.js,
js/studio-pro.js, js/studio-responsive.js and js/studio-update.js. Stylesheets
live in css/, scripts in js/ and the app icon in assets/.

Clean URLs
  App navigation uses /index, /store and /guide, not index.html, store.html or
  guide.html. The files keep their .html extensions on disk; visitors see clean
  paths. On a static host the included _redirects, netlify.toml or vercel.json
  serves the matching file. On a host without rewrite support, 404.html contains
  a small router that loads the requested page file, keeps the clean address and
  refuses unknown or path-traversal requests. A direct .html visit is rewritten
  to its clean address in the browser without a reload. Opening the folder with
  file:// keeps normal file links because a file URL has no server to rewrite.

  The same clean URL model is written into exported websites: when a site uses
  its fallback router, /about loads about.html, while the actual files remain
  readable and uploadable anywhere. The guide's Publishing chapter explains
  which hosts support rewrites and which need the fallback.

The guide
  guide.html is a full desktop documentation site with a chapter sidebar, an
  in-page table of contents, search, previous and next links and print styles.
  It starts with the first website, editing and pages, then covers responsive
  layout, content, forms, the store, publishing, clean URLs, accessibility,
  project files and troubleshooting. It is designed for a desktop screen; the
  studio itself still works on a phone.

The landing page
  index.html explains what the studio is, what it does not do, how ownership
  works and where projects are stored. The proof strip, status panel, tool
  cards, ownership comparison, sector links, release notes and FAQ all link to
  working destinations. Studio+ is one launcher, not a second product. The only
  plus glyph in the interface is the New website action.

What is in the library
  276 templates across 49 categories, 469 finished pages and 3,334 blocks in use.
  337 blocks in the registry, from headings and grids to dashboards, menus,
  booking forms, tables, charts, galleries, academic sections, product cards,
  site search, countdowns, carousels and imported HTML.
  Every template is data, not a screenshot: the store previews and the studio
  canvas both render it through the same block renderer.

Publishing studio
  Open Publishing from the top bar or the landing page. It has one home for:
    - a journal: write posts, keep drafts, rebuild the blog index and article
      pages, and download an RSS feed
    - a storefront: edit products in a table or CSV, set currency and checkout
      links, and insert product cards
    - form endpoints: point a form at your own service and add hidden fields
    - site search: insert a search block that indexes the pages you built
    - audit: check titles, descriptions, headings, alt text, links and page
      weight, then download the report as Markdown or JSON
    - handoff: a plain project summary for a client or a future maintainer
  Everything is local. Checkout is a handoff to the payment link you configure;
  the studio does not collect card details or run a payment server.

Responsive rules
  The responsive panel keeps desktop as the master layout. Select a block, switch
  to tablet or mobile, and change its font size, spacing, width, alignment or
  visibility. Rules are stored on the block and exported inside the page's media
  queries, so the live preview and the published site use the same values.

Working with forms
  Form blocks validate names, email addresses and required fields before they
  send. Without an endpoint they show a clear local-only message. With an
  endpoint they submit in the normal browser way, so any form service that
  accepts a POST works. No form data is stored in the studio.

Studio+
  Press Alt P, use the Studio+ button in the canvas bar, or search the command
  palette (Ctrl K). The panel groups 190 actions by Layout, Typography, Colour,
  Spacing, Pages, Content, SEO, Accessibility, Media, Export, Workflow and Site.
  Examples include distribution, matching sizes, case transforms, palette
  contrast checks, page splitting and merging, sitemap and JSON-LD generation,
  alt text audits, named snapshots, version diffs, CSS and JS export, a table of
  contents, a 404 page and a content inventory. Each action edits the project in
  this browser; nothing is sent anywhere.

Importing a project file
  Use Import project on the dashboard, the Project file button in the Page tab,
  drag a .json file onto the studio, or the palette. The importer accepts:
    - a project saved by this studio, including older builds
    - a project wrapped in { "project": ... } or { "site": ... }
    - an exported template or a list of [type, props] pairs
    - a single page with an els array, or an array of projects (first wins)
  Every page and block is checked before it loads. Unknown block types become
  imported HTML instead of vanishing, pages keep their CSS and head tags,
  duplicate page addresses are made unique, and a short report says what was
  kept, changed or ignored. Import as a new website to leave the current one
  alone, or replace the current website and keep an undo point.

Importing an HTML website
  Use Import an HTML site on the dashboard, the More menu, or drag .html files
  in. Each file becomes a page. With One block per element on (the default),
  every heading, paragraph, image link, button, list, quote, code block, address,
  form, table, figure and section becomes its own element on the canvas, in the
  order it appears. Nested layout wrappers are walked so their children are
  separate blocks rather than one opaque lump. Internal links between the files
  of one import are rewritten to the matching page. Page styles are collected
  into the page CSS field and scoped to the canvas while you edit, then exported
  as normal CSS. Scripts and trackers stay off unless you explicitly tick Keep
  scripts, and event handlers are stripped in that mode too.

Sizing a block
  Resizing is not just an outer box. Drag a side handle on a text block and its
  font size changes with the width. Drag a complex block and its content scales
  down or up with the box, so cards, grids and images stay proportional instead
  of being cropped. The Inspector section Element sizing offers three modes:
    Scale the content with the box   (default)
    Reflow the content inside        (responsive layout, no scaling)
    Crop the content                 (fixed frame)
  Content scale can be set from 35% to 300% by hand. The same zoom is written
  into exported pages, so the exported site matches the canvas at desktop width
  and keeps the content readable when the page stacks on a phone.

Finding your work again
  Group websites into folders, add your own tags and click a card to select it.
  With several cards selected, the bar above the grid exports them as one ZIP,
  moves them into a folder, tags them or deletes them together. Named versions
  keep a restorable copy of a website, and the comparison lists what changed.
  The dashboard also shows storage use, template counts, a sector browser, a
  quick tool belt and the current build's release notes.

Updates
  The running version is in <meta name="wf-version"> in index.html. The latest
  published version is in updates.json. On load, when the tab becomes visible
  after six hours, every six hours, when the connection returns, and from the
  Check for updates button, the studio fetches updates.json with no cache and
  compares the two versions. If a newer version exists it shows an Update
  available chip with a changelog, current and latest build, a diagnostics
  copy and a Reload and update button. A newly installed service worker is
  detected separately; applying it posts SKIP_WAITING, waits for
  controllerchange and reloads.
  To publish a release, update the version in both places:
    1. change <meta name="wf-version" content="3.2.0"> in index.html
    2. change version, build, released and notes in updates.json
  Keep the files static; no server code is involved. Opening from file://
  reports local mode instead of trying to fetch.

Before you publish
  The export dialog has a checks page and a size report. Turn on the reduce
  option to strip comments and extra whitespace from exported pages. The
  weight panel measures each page as it will download. The included host
  configuration files make clean URLs work on Netlify, Cloudflare Pages and
  Vercel; check the guide's Publishing chapter for the exact steps.

Where projects are saved
  Projects, style presets and the last opened website live in IndexedDB, the
  browser database, so long sites are not limited by the small local storage
  quota. The studio falls back to local storage when a browser blocks the
  database, and the dashboard says which one is in use. Deleting a website
  from its card removes it from the database right away. Nothing is uploaded
  and there is no account to sign into.

What the export contains
  One HTML file per page with its own styles inline
  Tablet rules below 1024 pixels and mobile rules below 640 pixels
  Per-page CSS and any imported head tags or scripts you chose to keep
  robots.txt, sitemap.xml and a README with the site settings
  Your editable project file, so the work can be reopened later

Privacy and scope
  No AI generation, no AI chat, no prompt, no account, no analytics and no
  third party requests beyond the public Google Fonts stylesheet and any image
  URLs you add yourself. There is no hosted form handling or database; forms
  post only to the endpoint you configure. Export gives you the files, so you
  stay in control.

Honest limits
  This is a manual builder, not a hosted platform. There is no server side
  rendering, no built-in payment processing, no user accounts and no automatic
  image optimisation. Store checkout hands off to a payment link you provide.
  A page whose content is drawn by JavaScript at runtime cannot be imported as
  editable blocks until it is exported as rendered HTML. Clean URLs need a host
  that rewrites requests, or the included fallback router; a plain file://
  folder keeps .html links.
