import { test, expect } from '@playwright/test';

test.describe('Deploy Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('wbe_html', '<!DOCTYPE html><html><head><title>Test</title></head><body>Test site</body></html>');
      localStorage.setItem('wbe_design_spec', JSON.stringify({ mode: 'standard' }));
    });
    await page.goto('/editor');
    await page.waitForLoadState('networkidle');
  });

  test('deploy button is disabled without Vercel connection', async ({ page }) => {
    const deployBtn = page.locator('button', { hasText: /Deploy to Vercel/i });
    await expect(deployBtn).toBeDisabled();
  });

  test('successful deploy shows URL', async ({ page }) => {
    // Simulate connected state
    await page.goto('/editor?connected=true');

    await page.route('/api/deploy', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          deploymentUrl: 'https://test-site-abc.vercel.app',
          inspectorUrl: 'https://vercel.com/inspect',
        }),
      });
    });

    const deployBtn = page.locator('button', { hasText: /Deploy to Vercel/i });
    await deployBtn.click();

    await expect(page.locator('text=test-site-abc.vercel.app')).toBeVisible({ timeout: 10000 });
  });

  test('deploy 401 shows reconnect message', async ({ page }) => {
    await page.goto('/editor?connected=true');

    await page.route('/api/deploy', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Token expired' }),
      });
    });

    const deployBtn = page.locator('button', { hasText: /Deploy to Vercel/i });
    await deployBtn.click();
    await expect(page.locator('text=/expired|reconnect/i')).toBeVisible({ timeout: 5000 });
  });
});
