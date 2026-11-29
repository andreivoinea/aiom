import { expect, test } from '@playwright/test';

test('an enabled tool shows on home and in the nav, opens, and stays enabled after a reload', async ({
  page,
}) => {
  const main = page.getByRole('main');
  const nav = page.getByRole('navigation', { name: 'Tools' });

  await page.goto('/');
  await expect(
    main.getByRole('link', { name: 'Browse the tools' }),
  ).toBeVisible();
  await expect(
    nav.getByRole('link', { name: 'Star gain estimator' }),
  ).toHaveCount(0);

  await nav.getByRole('link', { name: 'All tools' }).click();
  await main
    .getByRole('button', { name: 'Enable Star gain estimator' })
    .click();
  await expect(
    main.getByRole('button', { name: 'Disable Star gain estimator' }),
  ).toBeVisible();

  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  await expect(
    main.getByRole('link', { name: /Star gain estimator/ }),
  ).toBeVisible();

  await nav.getByRole('link', { name: 'Star gain estimator' }).click();
  await expect(page).toHaveURL(/\/tools\/star-gain$/);
  await expect(
    main.getByRole('heading', { level: 1, name: 'Star gain estimator' }),
  ).toBeVisible();
  await expect(
    main.getByText('Import your stats export', { exact: false }),
  ).toBeVisible();

  await page.reload();
  await expect(
    main.getByRole('heading', { level: 1, name: 'Star gain estimator' }),
  ).toBeVisible();
  await expect(
    nav.getByRole('link', { name: 'Star gain estimator' }),
  ).toBeVisible();
});

test('a tool that is not enabled is not available', async ({ page }) => {
  await page.goto('/tools/star-gain');
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { level: 1, name: 'Tool not available' }),
  ).toBeVisible();
});

test('the user button in the top bar opens the user page', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('banner')
    .getByRole('link', { name: 'User page' })
    .click();
  await expect(page).toHaveURL(/\/me$/);
  const main = page.getByRole('main');
  for (const name of ['Account', 'Import game export', 'Manual stats']) {
    await expect(main.getByRole('region', { name })).toBeVisible();
  }
});
