import { expect, test } from '@playwright/test';

test('the footer links to the credits page, which thanks a non-empty list', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Credits' })
    .click();
  await expect(page).toHaveURL(/\/credits$/);
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { level: 1, name: 'Credits' }),
  ).toBeVisible();
  await expect(
    main.getByRole('link', { name: 'Idle Obelisk Miner Wiki' }),
  ).toHaveAttribute('href', 'https://shminer.miraheze.org');
  await expect(
    main.getByRole('link', { name: 'CC BY-NC-SA 4.0' }),
  ).toHaveAttribute(
    'href',
    'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  );
  // An empty list leaves two spaces after the colon.
  await expect(main).toContainText(
    /Special thanks to the Discord community: \S.* and everyone else over from the official Discord\./,
  );
  await expect(
    main.getByRole('link', { name: 'the official Discord' }),
  ).toHaveAttribute('href', 'https://discord.com/invite/t6Y6QRa');
});
