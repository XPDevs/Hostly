/* Export sample templates and check every page for horizontal overflow.
   This covers the pages the studio builds, not just the studio itself. */
const { chromium } = require('@playwright/test');

const BASE = process.env.BASE || 'http://127.0.0.1:3100';
const STEP = Number(process.env.STEP || 6);
const START = Number(process.env.START || 0);
const END = Number(process.env.END || 100000);
const WIDTHS = (process.env.WIDTHS || '320,390,640,768,1024,1280,1440').split(',').map(Number);
const HEIGHT = 900;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + '/studio.html?new', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__wfReady === true, null, { timeout: 30000 });
  await page.waitForFunction(() => typeof TPL !== 'undefined' && TPL.length > 0, null, { timeout: 30000 });

  const picks = await page.evaluate(({ step, start, end }) => {
    const out = [];
    for (let i = start; i < Math.min(TPL.length, end); i += step) out.push({ i, name: TPL[i].name });
    const extra = TPL.findIndex((t) => t.name === 'College project');
    if (extra >= start && extra < end && !out.some((x) => x.i === extra)) out.push({ i: extra, name: TPL[extra].name });
    return out;
  }, { step: STEP, start: START, end: END });

  const results = await page.evaluate(async ({ list, widths, height }) => {
    const frame = document.createElement('iframe');
    frame.style.cssText = `position:fixed;left:-${Math.max(...widths) + 50}px;top:0;border:0;height:${height}px`;
    document.body.appendChild(frame);
    const out = [];
    for (const pick of list) {
      const t = TPL[pick.i];
      /* Single-page templates only replace the current page, so give every
         template a clean one-page start to avoid pages from the last one. */
      const startPages = (Array.isArray(t.pages) && t.pages.length) ? t.pages : [{ name: 'Home', slug: 'home', els: t.els || [] }];
      applyTemplate(Object.assign({}, t, { pages: startPages }));
      const html = buildHtml();
      const doc = frame.contentDocument;
      frame.style.width = Math.max(...widths) + 'px';
      doc.open();
      doc.write(html);
      doc.close();
      await new Promise((resolve) => setTimeout(resolve, 120));
      const pages = [...doc.querySelectorAll('.wf-page')];
      for (let p = 0; p < pages.length; p++) {
        pages.forEach((section, n) => section.classList.toggle('on', n === p));
        for (const width of widths) {
          frame.style.width = width + 'px';
          await new Promise((resolve) => setTimeout(resolve, 40));
          const vw = doc.documentElement.clientWidth;
          const sw = doc.documentElement.scrollWidth;
          const over = sw - vw;
          if (over > 1) {
            const bad = [...doc.querySelectorAll('body *')].filter((el) => {
              const s = doc.defaultView.getComputedStyle(el);
              const r = el.getBoundingClientRect();
              return s.display !== 'none' && r.width > 1 && r.right > vw + 1;
            }).slice(0, 4).map((el) => ({
              tag: el.tagName.toLowerCase(),
              cls: String(el.className).slice(0, 40),
              right: Math.round(el.getBoundingClientRect().right),
              text: (el.textContent || '').trim().slice(0, 30)
            }));
            out.push({ name: pick.name, page: pages[p].dataset.slug || p, width, vw, sw, bad });
          }
        }
      }
    }
    frame.remove();
    return out;
  }, { list: picks, widths: WIDTHS, height: HEIGHT });

  await browser.close();
  if (results.length) {
    for (const r of results) {
      console.log(`FAIL ${r.name} / ${r.page} @${r.width}px scroll=${r.sw}/${r.vw}`);
      for (const b of r.bad) console.log(`   +${b.right - r.vw}px <${b.tag}.${b.cls}> "${b.text}"`);
    }
    console.log(`\n${results.length} template page/width pairs overflow`);
    process.exit(1);
  }
  console.log(`Checked ${picks.length} templates at ${WIDTHS.join(', ')}px: no horizontal overflow`);
})().catch((error) => { console.error(error); process.exit(1); });
