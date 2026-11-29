import { expect, test } from '@playwright/test';

test('every page credits the wiki and its license in the footer', async ({
  page,
}) => {
  for (const path of ['/', '/me']) {
    await page.goto(path);
    const footer = page.getByRole('contentinfo');
    await expect(
      footer.getByRole('link', { name: 'Idle Obelisk Miner Wiki' }),
    ).toHaveAttribute('href', 'https://shminer.miraheze.org');
    await expect(
      footer.getByRole('link', { name: 'CC BY-NC-SA 4.0' }),
    ).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    );
    await expect(footer).toContainText('extracted and restructured');
    await expect(footer).toContainText('Discord community');
  }
});
