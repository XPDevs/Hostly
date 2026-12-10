/* Check that a text colour set in the style tab is written to the export
   and that the export paints every piece of text in that colour. */
const { chromium } = require('playwright');

const KEYS = ['h2', 'statsBanner', 'heroImage', 'datasetTable', 'newsletterSignup', 'glossary', 'buttonGroup', 'teamSection'];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  await page.goto('http://127.0.0.1:3100/studio.html?new');
  await page.waitForFunction(() => window.__wfReady === true, null, { timeout: 30000 });
  await page.waitForFunction(() => typeof state !== 'undefined' && state.pages.length >= 1, null, { timeout: 30000 });

  const out = await page.evaluate(async (keys) => {
    const body = document.getElementById('styleBody');
    const bad = [];
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;left:-4000px;top:0;border:0;width:1440px;height:1000px';
    document.body.appendChild(frame);
    for (const key of keys) {
      state.pages[0].els = [];
      state.sel = null;
      state.multi = [];
      addEl(key);
      const el = state.els[0];
      select(el.id);
      const input = body.querySelector('input[data-k="col"][type="text"]');
      input.value = '#ff0000';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const html = buildHtml();
      const hasClass = /class="wfx-col"/.test(html);
      const hasRule = html.includes('.wfx-col *{color:inherit!important}');
      const hasColour = /style="[^"]*color:#ff0000/.test(html);
      const doc = frame.contentDocument;
      doc.open();
      doc.write(html);
      doc.close();
      await doc.fonts.ready;
      let nodes = 0, red = 0;
      const sample = [];
      const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (!n.textContent.trim()) continue;
        const p = n.parentElement;
        if (!p) continue;
        const s = doc.defaultView.getComputedStyle(p);
        if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) continue;
        const r = p.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        nodes++;
        if (s.color === 'rgb(255, 0, 0)') red++;
        else if (sample.length < 4) sample.push(p.tagName + '.' + p.className + ':' + s.color);
      }
      if (!hasClass || !hasRule || !hasColour || (nodes > 0 && red < nodes)) {
        bad.push({ key, hasClass, hasRule, hasColour, nodes, red, sample });
      }
    }
    frame.remove();
    return bad;
  }, KEYS);

  console.log('EXPORT BAD', out.length);
  out.forEach((r) => console.log(JSON.stringify(r)));
  await browser.close();
})();
