WebForge Studio 3.1
===================

A manual visual website builder that runs entirely in the browser.
No account. No backend. No AI website builder. No hosting lock in.
Export a ZIP, one routed HTML file, or a plain project you can reopen.

Files in this package
  index.html          the studio: website dashboard, editor, tablet and mobile
                      versions, site check, history, imports, exports and updates
  store.html          the standalone template store, 276 complete websites
  studio-data.js      the shared block registry (336 blocks), base templates,
                      theme tokens and the renderer used by the studio and exports
  studio-content.js   extra blocks, templates and colour themes
  studio-templates.js 180 generated sector templates: 24 sectors by page format,
                      each with its own palette, copy and 1 to 4 pages
  studio-more.js      folders, tags, bulk actions, named versions, size report,
                      weight panel and publish checklist
  studio-tools.js     collections, code editor, motion timeline, SVG and image
                      studios, languages, form endpoints, layout presets and the
                      deployment assistant
  studio-plus.js      190 local Studio+ actions across 12 categories, with its
                      own searchable panel and command palette entries
  studio-import.js    the project JSON importer and the HTML importer that turns
                      every element in a page into its own block
  studio-update.js    version and service worker update detection
  updates.json        the latest published version, build and release notes
  sw.js               offline cache and skip-waiting support
  host.html           404 and small helper pages

Open index.html in a browser to begin. It works from a folder, a static host or
a USB stick. Keep the files together: the store needs studio-data.js,
studio-content.js and studio-templates.js, and the studio also loads
studio-more.js, studio-tools.js, studio-import.js, studio-plus.js and
studio-update.js.

What is in the library
  276 templates across 49 categories, 469 finished pages and 3,334 blocks in use.
  336 blocks in the registry, from headings and grids to dashboards, menus,
  booking forms, tables, charts, galleries, academic sections and imported HTML.
  Every template is data, not a screenshot: the store previews and the studio
  canvas both render it through the same block renderer.

Studio+
  Press Alt P, use the Studio+ button in the canvas bar, or search the command
  palette (Ctrl K). The panel groups 190 actions by Layout, Typography, Colour,
  Spacing, Pages, Content, SEO, Accessibility, Media, Export, Workflow and Site.
  Examples include distribution, matching sizes, case transforms, palette
  contrast checks, page splitting and merging, sitemap and JSON-LD generation,
  alt text audits, named snapshots, version diffs, CSS and JS export, a
  table of contents, a 404 page and a content inventory. Each action edits the
  project in this browser; nothing is sent anywhere.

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
    1. change <meta name="wf-version" content="3.1.0"> in index.html
    2. change version, build, released and notes in updates.json
  Keep the files static; no server code is involved. Opening from file://
  reports local mode instead of trying to fetch.

Before you publish
  The export dialog has a checks page and a size report. Turn on the reduce
  option to strip comments and extra whitespace from exported pages. The
  weight panel measures each page as it will download.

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
  are visual until you connect them to your own endpoint. Export gives you the
  files, so you stay in control.

Honest limits
  This is a manual builder, not a hosted platform. There is no server side
  rendering, no ecommerce checkout, no user accounts and no automatic image
  optimisation. A page whose content is drawn by JavaScript at runtime cannot
  be imported as editable blocks until it is exported as rendered HTML.
