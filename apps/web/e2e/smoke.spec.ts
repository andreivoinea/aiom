import { expect, test } from '@playwright/test';

test('home page shows AIOM in the top bar', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('banner').getByText('AIOM', { exact: true }),
  ).toBeVisible();
});
