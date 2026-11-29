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
  await expect(nav.getByRole('link', { name: 'Sample tool' })).toHaveCount(0);

  await nav.getByRole('link', { name: 'All tools' }).click();
  await main.getByRole('button', { name: 'Enable Sample tool' }).click();
  await expect(
    main.getByRole('button', { name: 'Disable Sample tool' }),
  ).toBeVisible();

  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  await expect(main.getByRole('link', { name: /Sample tool/ })).toBeVisible();

  await nav.getByRole('link', { name: 'Sample tool' }).click();
  await expect(page).toHaveURL(/\/tools\/sample$/);
  await expect(
    main.getByRole('heading', { level: 1, name: 'Sample tool' }),
  ).toBeVisible();
  await expect(
    main.getByText('This placeholder tool loaded on demand.', { exact: false }),
  ).toBeVisible();

  await page.reload();
  await expect(
    main.getByRole('heading', { level: 1, name: 'Sample tool' }),
  ).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Sample tool' })).toBeVisible();
});

test('a tool that is not enabled is not available', async ({ page }) => {
  await page.goto('/tools/sample');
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
