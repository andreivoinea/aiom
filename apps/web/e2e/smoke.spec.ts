import { expect, test } from '@playwright/test';

test('home page shows AIOM in the top bar', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('banner').getByText('AIOM', { exact: true }),
  ).toBeVisible();
});

test('the footer shows the engine version', async ({ page }) => {
  await page.goto('/');
  // ENGINE_VERSION comes from @aiom/engine; an empty or undefined import fails the pattern.
  await expect(
    page.getByRole('contentinfo').getByText(/^Engine v\d+\.\d+\.\d+$/),
  ).toBeVisible();
});
