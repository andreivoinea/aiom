import { fileURLToPath } from 'node:url';
import { expect, type Locator, type Page, test } from '@playwright/test';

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

/** A node: its name says the skill, level/cap and state. */
const node = (page: Page, name: string) =>
  skillTree(page).getByRole('button', { name: new RegExp(`^${name}, `, 'u') });

test('the tree shows every skill as a node with its level and state', async ({
  page,
}) => {
  await importOwnerExport(page);
  const tree = skillTree(page);
  await expect(
    tree.getByRole('button', {
      name: /, \d+\/\d+, (not unlocked|in progress|maxed)/u,
    }),
  ).toHaveCount(70);
  await expect(node(page, 'Lucky Strikes')).toHaveAccessibleName(
    'Lucky Strikes, 1/1, maxed',
  );
  await expect(
    node(page, 'Friendship Ended With Tier 1 Items'),
  ).toHaveAccessibleName(
    'Friendship Ended With Tier 1 Items, 0/3, not unlocked',
  );
  // Every node and the panel show their game art.
  await expect(tree.locator('img[src^="/game/"]')).toHaveCount(71);
});

test('selecting a node shows its panel; − and + there change and keep its level', async ({
  page,
}) => {
  await importOwnerExport(page);
  const tree = skillTree(page);
  // The first skill is selected until another is.
  await expect(node(page, 'Lucky Strikes')).toHaveAttribute(
    'aria-current',
    'true',
  );
  await expect(
    tree.getByRole('group', { name: 'About Lucky Strikes' }),
  ).toContainText('Pickaxe Crit Chance +5%');

  const fishing = 'Fishing With Friends';
  await node(page, fishing).click();
  await expect(node(page, fishing)).toHaveAttribute('aria-current', 'true');
  await expect(node(page, 'Lucky Strikes')).not.toHaveAttribute('aria-current');
  const panel = tree.getByRole('group', { name: `About ${fishing}` });
  // Owner's export: 3 of 3, effects at level 3 (Fishing Drones +5 per level).
  await expect(panel).toContainText('Level 3/3');
  await expect(panel).toContainText('Fishing Drones +15');

  await panel.getByRole('button', { name: `Lower ${fishing}` }).click();
  await expect(panel.getByLabel(fishing, { exact: true })).toHaveValue('2');
  await expect(panel).toContainText('Fishing Drones +10');
  await expect(node(page, fishing)).toHaveAccessibleName(
    `${fishing}, 2/3, in progress, edited`,
  );

  await page.reload();
  await node(page, fishing).click();
  await expect(panel.getByLabel(fishing, { exact: true })).toHaveValue('2');
  await panel.getByRole('button', { name: `Raise ${fishing}` }).click();
  await expect(node(page, fishing)).toHaveAccessibleName(
    `${fishing}, 3/3, maxed`,
  );
});

test('a skill at level 0 shows what level 1 gives, and what it unlocks', async ({
  page,
}) => {
  await importOwnerExport(page);
  await node(page, 'Friendship Ended With Tier 1 Items').click();
  const panel = skillTree(page).getByRole('group', {
    name: 'About Friendship Ended With Tier 1 Items',
  });
  await expect(panel).toContainText('At level 1');
  await expect(panel).toContainText('Item Duration +15%');

  await node(page, 'Gem Bomb').click();
  await expect(
    skillTree(page).getByRole('group', { name: 'About Gem Bomb' }),
  ).toContainText('Unlock Gem Bomb');
});

test('at 390px the page does not scroll sideways and the tree fits its box', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await importOwnerExport(page);
  const lucky = node(page, 'Lucky Strikes');
  await expect(lucky).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  // Nodes stay at least 36px, and the tree needs no sideways scroll of its own here.
  const box = await lucky.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(36);
  expect(
    await lucky.evaluate((el) => {
      const scroller = el.closest('.overflow-auto');
      return scroller !== null && scroller.scrollWidth <= scroller.clientWidth;
    }),
  ).toBe(true);
});

test('the panel says what a skill needs, caps and online-only unlocks', async ({
  page,
}) => {
  await importOwnerExport(page);
  const panel = (name: string) =>
    skillTree(page).getByRole('group', { name: `About ${name}` });
  // Skill-Tree rev 32714.
  await node(page, 'Fronks').click();
  await expect(panel('Fronks')).toContainText(
    'Needs Obelisk Level 72 and Straight Outta Yanille',
  );
  await node(page, 'Pond Yield').click();
  await expect(panel('Pond Yield')).toContainText(
    'per Golden Frog Caught (up to 5k)',
  );
  await node(page, "Take It Back Now Y'all").click();
  await expect(panel("Take It Back Now Y'all")).toContainText(
    'Unlock Auto Prestige (online only)',
  );
});

test('by keyboard the tree is one Tab stop: arrows move, Enter selects, Tab goes to the panel', async ({
  page,
}) => {
  await importOwnerExport(page);
  const tree = skillTree(page);
  // Start just before the tree: its heading.
  await tree.getByRole('heading', { name: 'Skill tree' }).click();
  await page.keyboard.press('Tab');
  await expect(node(page, 'Lucky Strikes')).toBeFocused();
  await expect(tree.locator('button[tabindex="0"]')).toHaveCount(1);
  // Skill-Tree: Bigger Blasts and Swing Harder sit below Lucky Strikes; Arsenal Advancement is
  // the nearest node right of Swing Harder (a row down), nearer than Ingot Intuition on its row.
  await page.keyboard.press('ArrowDown');
  await expect(node(page, 'Bigger Blasts')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(node(page, 'Swing Harder')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  const arsenal = node(page, 'Arsenal Advancement');
  await expect(arsenal).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(arsenal).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('Tab');
  await expect(
    tree
      .getByRole('group', { name: 'About Arsenal Advancement' })
      .getByRole('button', { name: 'Lower Arsenal Advancement' }),
  ).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(arsenal).toBeFocused();
  await page.keyboard.press('End');
  await expect(node(page, 'Fronks')).toBeFocused();
});

test('on a phone the panel of a node tapped low in the tree is in view, and the page still scrolls from the tree', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await importOwnerExport(page);
  const fronks = node(page, 'Fronks');
  const scroller = skillTree(page).locator('.overflow-auto');
  await scroller.scrollIntoViewIfNeeded();
  await scroller.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await fronks.click();
  await expect(
    skillTree(page).getByRole('group', { name: 'About Fronks' }),
  ).toBeInViewport({ ratio: 1 });
  // A swipe on the tree at its end scrolls the page: no scroll trap.
  expect(
    await scroller.evaluate((el) => getComputedStyle(el).overscrollBehaviorY),
  ).toBe('auto');
});

test('at 280px nodes stay 36px and the tree scrolls sideways in its box, not the page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 280, height: 640 });
  await importOwnerExport(page);
  const lucky = node(page, 'Lucky Strikes');
  await expect(lucky).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await lucky.boundingBox())?.width).toBe(36);
  expect(
    await skillTree(page)
      .locator('.overflow-auto')
      .evaluate((el) => el.scrollWidth > el.clientWidth),
  ).toBe(true);
});

test('on a phone the panel never hides the node that arrow keys focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await importOwnerExport(page);
  const tree = skillTree(page);
  const panel = tree.getByRole('group', { name: 'About Lucky Strikes' });
  await tree.getByRole('heading', { name: 'Skill tree' }).click();
  await page.keyboard.press('Tab');
  const fronks = node(page, 'Fronks');
  // Down from Lucky Strikes reaches Fronks, the last row, in under 40 presses.
  for (let press = 0; press < 40; press += 1) {
    await page.keyboard.press('ArrowDown');
    const focused = await tree.locator('button:focus').boundingBox();
    const shown = await panel.boundingBox();
    expect(focused && shown && focused.y + focused.height).toBeLessThanOrEqual(
      shown?.y ?? 0,
    );
    if (await fronks.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(fronks).toBeFocused();
});

test('on a phone held sideways the panel follows the tree instead of covering it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await importOwnerExport(page);
  const tree = skillTree(page);
  await tree
    .getByRole('heading', { name: 'Skill tree' })
    .scrollIntoViewIfNeeded();
  const scroller = await tree.locator('.overflow-auto').boundingBox();
  const panel = await tree
    .getByRole('group', { name: 'About Lucky Strikes' })
    .boundingBox();
  expect(panel?.y).toBeGreaterThanOrEqual(
    (scroller?.y ?? Infinity) + (scroller?.height ?? 0),
  );
});

test('on a phone the panel never hides a node that Enter selects, though the panel grows', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await importOwnerExport(page);
  const tree = skillTree(page);
  /**
   * The selected node is fully in view: its bottom at or above the panel's top, its top below the
   * top bar and inside the tree's scroll box.
   */
  const clearOfPanel = async (button: Locator, name: string) => {
    await expect(button).toHaveAttribute('aria-current', 'true');
    const panel = tree.getByRole('group', { name: `About ${name}` });
    await expect(async () => {
      const shown = await button.boundingBox();
      const pinned = await panel.boundingBox();
      const bar = await page.getByRole('banner').boundingBox();
      const scroller = await tree.locator('.overflow-auto').boundingBox();
      expect(shown && pinned && shown.y + shown.height).toBeLessThanOrEqual(
        pinned?.y ?? 0,
      );
      expect(shown?.y).toBeGreaterThanOrEqual(
        (bar?.y ?? 0) + (bar?.height ?? 0),
      );
      expect(shown?.y).toBeGreaterThanOrEqual(scroller?.y ?? 0);
    }).toPass({ timeout: 1000 });
  };
  // Block Bonker's panel is taller than Bigger Blasts': Enter on it once left it fully hidden.
  await tree.getByRole('heading', { name: 'Skill tree' }).click();
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await clearOfPanel(node(page, 'Bigger Blasts'), 'Bigger Blasts');
  for (const key of [
    'ArrowLeft',
    'ArrowLeft',
    'ArrowDown',
    'ArrowDown',
    'ArrowDown',
    'ArrowDown',
  ]) {
    await page.keyboard.press(key);
  }
  await expect(node(page, 'Block Bonker')).toBeFocused();
  await page.keyboard.press('Enter');
  await clearOfPanel(node(page, 'Block Bonker'), 'Block Bonker');
  // Then every node in tree order, the tallest panel among them, each from the last one's panel.
  const labels = await tree
    .getByRole('button', { name: /, \d+\/\d+, /u })
    .evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? ''));
  for (const label of labels) {
    const button = tree.getByRole('button', { name: label, exact: true });
    await button.focus();
    await page.keyboard.press('Enter');
    await clearOfPanel(button, label.split(', ')[0] ?? '');
  }
});
