import { expect, test } from '@playwright/test';

test('home page shows AIOM in the top bar', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('banner').getByText('AIOM', { exact: true }),
  ).toBeVisible();
});

test('home route shows its heading and the engine version', async ({
  page,
}) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', {
      level: 1,
      name: 'Idle Obelisk Miner companion',
    }),
  ).toBeVisible();
  // ENGINE_VERSION comes from @aiom/engine; an empty or undefined import fails the pattern.
  await expect(main.getByText(/^Engine v\d+\.\d+\.\d+$/)).toBeVisible();
});
