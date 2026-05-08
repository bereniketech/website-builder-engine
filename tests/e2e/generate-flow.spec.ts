import { test, expect } from '@playwright/test';

test.describe('Generation Flow', () => {
  test('complete form → generate → editor loads', async ({ page }) => {
    await page.goto('/');

    // Fill business name
    await page.fill('input[placeholder*="Business Name"], input[placeholder*="Joe"]', 'Test Gym');

    // Fill description
    await page.fill('textarea[placeholder*="Describe"]', 'A modern gym with expert trainers');

    // Add vibe word
    const vibeInput = page.locator('input[placeholder*="luxury"]');
    await vibeInput.fill('minimal');
    await vibeInput.press('Enter');

    // Verify tag appears
    await expect(page.locator('text=minimal')).toBeVisible();

    // Submit button should be enabled
    const submitBtn = page.locator('button[type="submit"]');
    await expect(submitBtn).toBeEnabled();

    // Mock the generate API to avoid hitting real Anthropic API
    await page.route('/api/generate', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          html: '<!DOCTYPE html><html><head><title>Test Gym</title></head><body><nav>Nav</nav><section class="hero"><h1 data-wbe-text>Test Gym</h1></section></body></html>',
          designSpec: { mode: 'standard', slots: null, cssRoot: ':root {}', fontPairing: { heading: 'Inter', body: 'Inter', googleFontsUrl: '' } },
          generationId: 'gen_test123',
        }),
      });
    });

    await submitBtn.click();

    // Should navigate to editor
    await expect(page).toHaveURL('/editor', { timeout: 10000 });

    // Editor should show the preview iframe
    const iframe = page.frameLocator('iframe[title="Website Preview"]');
    await expect(iframe.locator('h1')).toContainText('Test Gym');
  });

  test('empty form → submit button disabled', async ({ page }) => {
    await page.goto('/');
    const submitBtn = page.locator('button[type="submit"]');
    await expect(submitBtn).toBeDisabled();
  });

  test('API error → shows error message', async ({ page }) => {
    await page.goto('/');
    await page.fill('textarea[placeholder*="Describe"]', 'test business');

    await page.route('/api/generate', async route => {
      await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'AI service error' }) });
    });

    await page.locator('button[type="submit"]').click();
    await expect(page.locator('text=AI service error')).toBeVisible({ timeout: 5000 });
  });
});
