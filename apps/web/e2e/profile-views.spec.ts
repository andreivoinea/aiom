import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';

/** The owner's v2.2.52 export, the engine's fixture. */
const ownerExport = fileURLToPath(
  new URL(
    '../../../packages/engine/src/profile/fixtures/owner-v2.2.52.json',
    import.meta.url,
  ),
);

/** Opens `menu`'s tile from the stats grid on /me. */
const openMenu = (page: Page, menu: string) =>
  page
    .getByRole('main')
    .getByRole('region', { name: 'Stats' })
    .getByRole('link', { name: new RegExp(`^${menu}\\b`, 'u') })
    .click();

const importOwnerExport = async (page: Page) => {
  await page.goto('/me');
  const importer = page
    .getByRole('main')
    .getByRole('region', { name: 'Import game export' });
  await importer.getByLabel('Or pick a file').setInputFiles(ownerExport);
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.52 export.',
  );
  await openMenu(page, 'Skill tree');
};

const skillTree = (page: Page) =>
  page.getByRole('main').getByRole('region', { name: 'Skill tree' });

// Friendship Ended With Tier 1 Items: 0 of 3 in the owner's export.
const skill = 'Friendship Ended With Tier 1 Items';

/** Shows `name`'s level controls: the tree's panel shows the selected skill's. */
const select = (page: Page, name: string) =>
  skillTree(page)
    .getByRole('button', { name: new RegExp(`^${name}, `, 'u') })
    .click();

test('a raised skill is kept as an edit after a reload; reset restores the export level', async ({
  page,
}) => {
  await importOwnerExport(page);
  const tree = skillTree(page);
  const level = tree.getByLabel(skill, { exact: true });
  await select(page, skill);
  await expect(level).toHaveValue('0');
  await expect(
    tree.getByRole('button', { name: `Lower ${skill}` }),
  ).toBeDisabled();
  await tree.getByRole('button', { name: `Raise ${skill}` }).click();
  await expect(level).toHaveValue('1');

  await page.reload();
  await select(page, skill);
  await expect(level).toHaveValue('1');
  await expect(
    tree.getByRole('button', { name: `Reset ${skill}` }),
  ).toBeVisible();
  await expect(
    tree.getByRole('button', { name: 'Reset 1 Skill tree edit' }),
  ).toHaveText('1');

  await level.fill('3');
  await level.press('Enter');
  await expect(level).toHaveValue('3');
  await expect(
    tree.getByRole('button', { name: `Raise ${skill}` }),
  ).toBeDisabled();
  await level.fill('4');
  await level.press('Enter');
  await expect(level).toHaveValue('3');
  await expect(tree.getByRole('alert')).toBeVisible();

  await tree.getByRole('button', { name: `Reset ${skill}` }).click();
  await expect(level).toHaveValue('0');
  await expect(
    tree.getByRole('button', { name: `Reset ${skill}` }),
  ).toHaveCount(0);
  await expect(
    tree.getByRole('button', { name: /^Reset \d+ Skill tree edit/u }),
  ).toHaveCount(0);
});

test('a refused level shows its reason next to the field until the next change', async ({
  page,
}) => {
  await importOwnerExport(page);
  const tree = skillTree(page);
  const level = tree.getByLabel(skill, { exact: true });
  await select(page, skill);
  for (const typed of ['', 'abc', '1.5']) {
    await level.fill(typed);
    await level.press('Enter');
    await expect(level).toHaveValue('0');
    await expect(level).toHaveAccessibleDescription(
      'Enter a whole number from 0 to 3.',
    );
  }
  await level.fill('4');
  await level.press('Enter');
  await expect(level).toHaveAccessibleDescription(/between 0 and 3, got 4/u);
  await expect(tree.getByRole('alert')).toHaveCount(1);

  // Another entry's change clears it.
  await select(page, 'Lucky Strikes');
  await tree.getByRole('button', { name: 'Lower Lucky Strikes' }).click();
  await expect(tree.getByRole('alert')).toHaveCount(0);
  await expect(tree.getByText('Export: 1')).toBeVisible();
  await expect(
    tree.getByRole('button', { name: 'Reset Lucky Strikes to 1' }),
  ).toBeVisible();
  await select(page, skill);
  await expect(level).toHaveAccessibleDescription('');
});

test('a typed level taken back before leaving the field shows the next change', async ({
  page,
}) => {
  await importOwnerExport(page);
  const tree = skillTree(page);
  const level = tree.getByLabel(skill, { exact: true });
  await select(page, skill);
  // Back to the level it started from: the browser sends no change on leaving.
  await level.fill('2');
  await level.fill('0');
  await level.press('Tab');
  await tree.getByRole('button', { name: `Raise ${skill}` }).click();
  await expect(level).toHaveValue('1');

  await level.fill('2');
  await level.press('Enter');
  await expect(level).toHaveValue('2');
  await expect(tree.getByRole('alert')).toHaveCount(0);
});

test('reset-all activated without a press of its own acts on what it shows then', async ({
  page,
}) => {
  await importOwnerExport(page);
  const tree = skillTree(page);
  await select(page, skill);
  await tree.getByRole('button', { name: `Raise ${skill}` }).click();
  // A press that never becomes a click.
  await tree
    .getByRole('button', { name: 'Reset 1 Skill tree edit' })
    .click({ button: 'right' });
  await select(page, 'Lucky Strikes');
  await tree.getByRole('button', { name: 'Lower Lucky Strikes' }).click();
  // E.g. a screen reader's activation: a click with no press.
  await tree
    .getByRole('button', { name: 'Reset 2 Skill tree edits' })
    .evaluate((button) => {
      if (button instanceof HTMLElement) button.click();
    });
  await expect(tree.getByRole('alert')).toHaveCount(0);
  await expect(
    tree.getByRole('button', { name: /^Reset \d+ Skill tree edit/u }),
  ).toHaveCount(0);
  await select(page, skill);
  await expect(tree.getByLabel(skill, { exact: true })).toHaveValue('0');
});
