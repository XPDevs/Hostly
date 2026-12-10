const { test, expect } = require('@playwright/test');

const READY = () => window.__wfReady === true;

test.describe('Style tab, per element', () => {
  test.beforeEach(async ({ page }) => {
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
    await page.goto('/studio.html?new');
    await page.waitForFunction(READY, null, { timeout: 30000 });
    await page.waitForFunction(() => typeof state !== 'undefined' && state.pages.length >= 1, null, { timeout: 30000 });
  });

  test('text colour reaches every text block', async ({ page }) => {
    test.setTimeout(180000);
    const failures = await page.evaluate(() => {
      const body = document.getElementById('styleBody');
      const out = [];
      for (const key of Object.keys(REG)) {
        state.pages[0].els = [];
        state.sel = null;
        state.multi = [];
        addEl(key);
        const el = state.els[0];
        if (!el) { out.push(key + ': no element'); continue; }
        select(el.id);
        const input = body.querySelector('input[data-k="col"][type="text"]');
        if (!input) { out.push(key + ': no text colour field'); continue; }
        input.value = '#ff0000';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        if (el.col !== '#ff0000' || !el.forceCol) { out.push(key + ': the field did not write'); continue; }
        const content = document.querySelector('.cel-content');
        const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (!node.textContent.trim()) continue;
          const parent = node.parentElement;
          if (!parent) continue;
          const style = getComputedStyle(parent);
          if (style.display === 'none' || style.visibility === 'hidden' || +style.opacity === 0) continue;
          const rect = parent.getBoundingClientRect();
          if (rect.width < 1 || rect.height < 1) continue;
          if (style.color !== 'rgb(255, 0, 0)') {
            out.push(key + ': ' + parent.tagName + '.' + parent.className + ' is ' + style.color);
            break;
          }
        }
      }
      return out;
    });
    expect(failures).toEqual([]);
  });

  test('the chosen colour is written to the export and paints every text part', async ({ page }) => {
    const result = await page.evaluate(async () => {
      state.pages[0].els = [];
      state.sel = null;
      state.multi = [];
      addEl('heroImage');
      select(state.els[0].id);
      const input = document.querySelector('#styleBody input[data-k="col"][type="text"]');
      input.value = '#ff0000';
      input.dispatchEvent(new Event('input', { bubbles: true }));

      const html = buildHtml();
      const frame = document.createElement('iframe');
      frame.style.cssText = 'position:fixed;left:-4000px;top:0;border:0;width:1440px;height:900px';
      document.body.appendChild(frame);
      const doc = frame.contentDocument;
      doc.open();
      doc.write(html);
      doc.close();
      await doc.fonts.ready;

      const wrong = [];
      const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.textContent.trim()) continue;
        const parent = node.parentElement;
        const style = doc.defaultView.getComputedStyle(parent);
        if (style.display === 'none' || style.visibility === 'hidden' || +style.opacity === 0) continue;
        const rect = parent.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) continue;
        if (style.color !== 'rgb(255, 0, 0)') wrong.push(parent.tagName + '.' + parent.className + ': ' + style.color);
      }
      frame.remove();
      return {
        hasClass: /class="wfx-col"/.test(html),
        hasRule: html.includes('.wfx-col *{color:inherit!important}'),
        hasColour: /style="[^"]*color:#ff0000/.test(html),
        wrong
      };
    });
    expect(result.hasClass).toBe(true);
    expect(result.hasRule).toBe(true);
    expect(result.hasColour).toBe(true);
    expect(result.wrong).toEqual([]);
  });

  test('a block keeps its own colours until the user picks one', async ({ page }) => {
    const result = await page.evaluate(() => {
      state.pages[0].els = [];
      state.sel = null;
      state.multi = [];
      addEl('statsBanner');
      const content = document.querySelector('.cel-content');
      const byText = (text) => [...content.querySelectorAll('*')].find((n) => n.childElementCount === 0 && n.textContent.trim() === text);
      const number = byText('18,400');
      const label = byText('Pages exported');
      return {
        number: number ? getComputedStyle(number).color : '',
        label: label ? getComputedStyle(label).color : '',
        forced: !!state.els[0].forceCol,
        exportMark: /class="wfx-col"/.test(buildHtml())
      };
    });
    expect(result.forced).toBe(false);
    expect(result.exportMark).toBe(false);
    expect(result.number).toBe('rgb(255, 255, 255)');
    expect(result.label).toBe('rgb(152, 163, 182)');
  });

  test('clearing the text colour returns the block colours', async ({ page }) => {
    const result = await page.evaluate(() => {
      state.pages[0].els = [];
      state.sel = null;
      state.multi = [];
      addEl('statsBanner');
      select(state.els[0].id);
      const input = document.querySelector('#styleBody input[data-k="col"][type="text"]');
      input.value = '#ff0000';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const red = !!document.querySelector('.cel-content.wf-col');
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const content = document.querySelector('.cel-content');
      const byText = (text) => [...content.querySelectorAll('*')].find((n) => n.childElementCount === 0 && n.textContent.trim() === text);
      const number = byText('18,400');
      return {
        red,
        forced: !!state.els[0].forceCol,
        marked: content.classList.contains('wf-col'),
        number: number ? getComputedStyle(number).color : ''
      };
    });
    expect(result.red).toBe(true);
    expect(result.forced).toBe(false);
    expect(result.marked).toBe(false);
    expect(result.number).toBe('rgb(255, 255, 255)');
  });
});
