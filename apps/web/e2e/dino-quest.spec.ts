import { expect, test } from '@playwright/test';

const T0 = new Date('2026-12-27T08:00:00Z');
const HOUR = 3_600_000;

test('two readings on one build give its XP per day and the time to each rank', async ({
  page,
}) => {
  await page.clock.setFixedTime(T0);
  await page.goto('/tools');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Add Dino quest' }).click();
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  await main.getByRole('link', { name: 'Open Dino quest' }).click();

  await main.getByRole('radio', { name: 'Poly' }).check();
  const log = async (xp: string) => {
    await main.getByLabel('Rank', { exact: true }).fill('6');
    await main.getByLabel('Quest XP').fill(xp);
    await main.getByLabel('Build').fill('Luck Str');
    await main.getByRole('button', { name: 'Log reading' }).click();
  };
  await log('19900');
  // Owner in-game: rank 6 needs 30,205 with a polychrome Buns card.
  await expect(main).toContainText('19.9k / 30.2k XP');
  await expect(main).toContainText('Log a second reading');

  await page.clock.setFixedTime(new Date(T0.getTime() + 10 * HOUR));
  await log('20900');
  const table = main.getByRole('table', { name: 'Time to rank' });
  const build = table.getByRole('row').filter({ hasText: 'Luck Str' });
  // 1,000 XP in 10 h. Rank 10 is 337,670 XP away: 3,376.7 h.
  await expect(build).toContainText('2.4k');
  await expect(build.getByRole('cell').last()).toHaveText('140d 16h');

  await page.reload();
  await expect(build.getByRole('cell').last()).toHaveText('140d 16h');

  // A blank rank is refused, not read as rank 0.
  await main.getByLabel('Rank', { exact: true }).fill('');
  await expect(main.getByRole('alert')).toHaveText(
    'Rank is a whole number from 0 to 11.',
  );
  await expect(
    main.getByRole('button', { name: 'Log reading' }),
  ).toBeDisabled();

  await main.getByText('Readings (2)').click();
  await main
    .getByRole('button', { name: /^Delete reading/ })
    .first()
    .click();
  await expect(main).toContainText('Readings (1)');
  await expect(main).toContainText('Log a second reading');
});
