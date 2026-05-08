import { test, expect } from '@playwright/test';

const SAMPLE_HTML = `<!DOCTYPE html><html><head><title>Test</title></head><body>
<h1 data-wbe-text>Click to edit this headline</h1>
<p data-wbe-text>This is editable body text</p>
<div data-wbe-color="--color-accent" style="width:40px;height:40px;background:var(--color-accent,#3b82f6)">color</div>
<script id="wbe-edit">
(function() {
  var editMode = false;
  window.addEventListener('message', function(e) {
    if (!e.data || e.data.type !== 'WBE_TOGGLE_EDIT') return;
    editMode = !editMode;
    document.body.classList.toggle('wbe-edit-mode', editMode);
  });
  document.addEventListener('click', function(e) {
    if (!editMode) return;
    var el = e.target.closest('[data-wbe-text]');
    if (el) { el.contentEditable = 'true'; el.focus(); }
  });
})();
</script>
</body></html>`;

test.describe('Inline Edit Layer', () => {
  test.beforeEach(async ({ page }) => {
    // Pre-populate localStorage with sample HTML
    await page.goto('/');
    await page.evaluate((html) => {
      localStorage.setItem('wbe_html', html);
      localStorage.setItem('wbe_design_spec', JSON.stringify({ mode: 'standard', slots: null, cssRoot: ':root{}', fontPairing: {} }));
    }, SAMPLE_HTML);
    await page.goto('/editor');
    await page.waitForLoadState('networkidle');
  });

  test('edit mode toggle sends postMessage to iframe', async ({ page }) => {
    const editBtn = page.locator('button', { hasText: /Edit Content|Enter edit mode/i });
    await expect(editBtn).toBeVisible();

    // Intercept postMessages
    const messages: string[] = [];
    await page.exposeFunction('captureMessage', (type: string) => { messages.push(type); });
    await page.addInitScript(() => {
      window.addEventListener('message', (e) => {
        if (e.data?.type) (window as unknown as { captureMessage: (t: string) => void }).captureMessage(e.data.type);
      });
    });

    await editBtn.click();
    await page.waitForTimeout(500);
    expect(messages).toContain('WBE_TOGGLE_EDIT');
  });

  test('viewport toggle changes iframe width', async ({ page }) => {
    // Switch to mobile
    await page.click('button:has-text("Mobile")');
    const iframe = page.locator('iframe[title="Website Preview"]');
    const box = await iframe.boundingBox();
    expect(box?.width).toBeLessThanOrEqual(400);

    // Switch back to desktop
    await page.click('button:has-text("Desktop")');
    const boxDesktop = await iframe.boundingBox();
    expect(boxDesktop?.width).toBeGreaterThan(400);
  });
});
