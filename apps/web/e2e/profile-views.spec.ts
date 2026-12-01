import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';

/** The owner's v2.2.52 export, the engine's fixture. */
const ownerExport = fileURLToPath(
  new URL(
    '../../../packages/engine/src/profile/fixtures/owner-v2.2.52.json',
    import.meta.url,
  ),
);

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
};

const skillTree = (page: Page) =>
  page.getByRole('main').getByRole('region', { name: 'Skill tree' });

// Friendship Ended With Tier 1 Items: 0 of 3 in the owner's export.
const skill = 'Friendship Ended With Tier 1 Items';

test('a raised skill is kept as an edit after a reload; reset restores the export level', async ({
  page,
}) => {
  await importOwnerExport(page);
  const tree = skillTree(page);
  const level = tree.getByLabel(skill, { exact: true });
  await expect(level).toHaveValue('0');
  await expect(
    tree.getByRole('button', { name: `Lower ${skill}` }),
  ).toBeDisabled();
  await tree.getByRole('button', { name: `Raise ${skill}` }).click();
  await expect(level).toHaveValue('1');

  await page.reload();
  await expect(level).toHaveValue('1');
  await expect(
    tree.getByRole('button', { name: `Reset ${skill}` }),
  ).toBeVisible();
  await expect(
    tree.getByRole('button', { name: 'Reset all Skill tree edits' }),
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
    tree.getByRole('button', { name: 'Reset all Skill tree edits' }),
  ).toHaveCount(0);
});
