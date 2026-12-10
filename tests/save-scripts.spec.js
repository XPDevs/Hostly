const { test, expect } = require('@playwright/test');

const READY = () => window.__wfReady === true;
const STUDIO = () => typeof state !== 'undefined' && state.pages.length >= 1;

test.describe('Save and scripts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/studio.html?new');
    await page.waitForFunction(READY, null, { timeout: 30000 });
    await page.waitForFunction(STUDIO, null, { timeout: 30000 });
  });

  test('Ctrl S saves the website and shows a short note', async ({ page }) => {
    let downloads = 0;
    page.on('download', () => downloads++);
    await page.evaluate(() => { state.name = 'Saved by shortcut'; save(); });
    await page.waitForTimeout(800);

    await page.keyboard.press('Control+s');
    await expect(page.locator('#saveTip')).toHaveClass(/show/);
    await expect(page.locator('#saveTip')).toContainText(/autosave/i);
    await expect(page.locator('#saveState')).toHaveText('Saved locally');
    expect(downloads).toBe(0);

    const name = await page.evaluate(() => JSON.parse(localStorage.getItem(STORE)).name);
    expect(name).toBe('Saved by shortcut');
  });

  test('the save icon saves and the note hides itself', async ({ page }) => {
    await page.locator('#saveBtn').click();
    await expect(page.locator('#saveTip')).toHaveClass(/show/);
    await expect(page.locator('#saveState')).toHaveText('Saved locally');
    await page.waitForTimeout(3500);
    await expect(page.locator('#saveTip')).not.toHaveClass(/show/);
  });

  test('the top bar opens the code editor and adds a ready function', async ({ page }) => {
    await page.evaluate(() => { addEl('h2', { text: 'Year' }); });
    await page.locator('#tbMoreBtn').click();
    await page.locator('#tbMore [data-tbact="code"]').click();
    await expect(page.locator('#wfCode')).toHaveClass(/open/);

    await page.locator('#wfCode [data-code="script"]').click();
    await expect(page.locator('#codeJsRow')).toBeVisible();
    await page.locator('#codeTarget').selectOption({ index: 1 });
    await page.locator('#codeFn').selectOption('year');

    const code = await page.locator('#codeArea').inputValue();
    expect(code).toContain('new Date().getFullYear()');
    expect(code).toContain('data-wf-id');
    await expect.poll(() => page.evaluate(() => state.meta.script)).toContain('new Date().getFullYear()');
  });

  test('a .js file can be uploaded into the script', async ({ page }) => {
    await page.evaluate(() => WFTools.code());
    await page.locator('#wfCode [data-code="script"]').click();
    await page.setInputFiles('#codeFile', {
      name: 'demo.js',
      mimeType: 'text/javascript',
      buffer: Buffer.from('window.demoReady = true;')
    });

    await expect.poll(() => page.evaluate(() => state.meta.script)).toContain('window.demoReady = true;');
    await expect(page.locator('#codeArea')).toHaveValue(/window\.demoReady = true;/);
  });

  test('the body script is written into the export', async ({ page }) => {
    await page.evaluate(() => { state.meta.script = 'window.exported = true;'; });
    const html = await page.evaluate(() => buildHtml());
    expect(html).toContain('<script>window.exported = true;</script>');
  });

  test('the top bar keeps the save icon on screen', async ({ page }) => {
    for (const width of [1024, 1180, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const fit = await page.evaluate(() => {
        const save = document.getElementById('saveBtn').getBoundingClientRect();
        return { right: save.right, width: save.width, screen: window.innerWidth };
      });
      expect(fit.width, width + 'px').toBeGreaterThan(20);
      expect(fit.right, width + 'px').toBeLessThanOrEqual(fit.screen);
    }
  });
});
