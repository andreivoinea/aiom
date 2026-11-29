import { expect, test } from '@playwright/test';

test('the footer links to the privacy page', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Privacy' })
    .click();
  await expect(page).toHaveURL(/\/privacy$/);
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { level: 1, name: 'Privacy' }),
  ).toBeVisible();
  await expect(main.getByText('Last updated:')).toBeVisible();
});
