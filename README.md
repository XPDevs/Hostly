WebForge Studio
================

A manual visual website builder that runs entirely in the browser.
No account. No backend. No hosting. Export a ZIP or a single HTML file.

Files in this package
  index.html       the studio, including the website dashboard, editor,
                   tablet and mobile versions, site check, history and export
  store.html       the standalone template store, 72 complete websites
  studio-data.js   the shared block registry, template library, theme tokens
                   and the renderer used by the editor, the store and exports
  studio-more.js   folders, tags and bulk actions, named versions, the export
                   size report, the weight panel and the publish checklist
  studio-tools.js  collections, the code editor, site import, motion, the SVG
                   and image studios, languages, form endpoints, layout presets
                   and the deployment assistant

Open index.html in a browser to begin. It works from a folder, from a static
host, or from a USB stick. The store needs studio-data.js next to it, and the
studio also loads studio-more.js, so keep the files together.

Finding your work again
  Group websites into folders, add your own tags and click a card to select it.
  With several cards selected, the bar above the grid exports them as one ZIP,
  moves them into a folder, tags them or deletes them together. Named versions
  keep a restorable copy of a website, and the comparison lists what changed.

Studio tools
  The Studio tools button on the canvas bar opens ten local tools. Content
  collections hold structured items that a collection list block renders on any
  page. The code editor writes site and page CSS, head tags and a body script.
  Import brings an existing HTML file in as pages. The motion timeline sets a
  delay, duration and easing for each block. The SVG and image studios build
  artwork and save it to the asset library. Languages keep a translation per
  block and export a folder per language. Form endpoints make a form post to
  your own service. Layout presets reflow a page, and the deployment assistant
  adds the small config files a static host expects.

On a small screen
  The studio follows the window instead of assuming one wide layout. Below
  1080 pixels the inspector and the insert panel become drawers over the
  canvas, with a dimmed backdrop, a close button and Escape to dismiss. The
  top bar keeps the project name, page switch, undo, export and a More menu,
  and the canvas bar moves its secondary tools into the canvas menu. The
  canvas refits itself, dialogs fill the screen, tables scroll sideways, and
  every panel button closes the drawer after a block is placed.

Before you publish
  The export dialog has a checks page and a size report. Turn on the reduce
  option to strip comments and extra whitespace from exported pages. The
  weight panel measures each page as it will download.

Where projects are saved
  Projects, style presets and the last opened website live in IndexedDB, the
  browser database, so long sites are not limited by the small local storage
  quota. The studio falls back to local storage automatically when a browser
  blocks the database, and the dashboard tells you which one is in use.
  Deleting a website from its card removes it from the database right away.

What the export contains
  One HTML file per page with its own styles inline
  Tablet rules below 1024 pixels and mobile rules below 640 pixels
  robots.txt, sitemap.xml, a README with the site settings
  Your editable project file, so the work can be reopened later

Privacy
  Nothing is uploaded, there is no analytics script and there are no third
  party requests beyond the public Google Fonts stylesheet and any image URLs
  you add yourself.
