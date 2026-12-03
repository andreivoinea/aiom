import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Locator, type Page, test } from '@playwright/test';

/**
 * The owner's v2.2.52 export, the engine's fixture: made on floor 69, Void Drone owned but not
 * equipped.
 */
const ownerExport = readFileSync(
  fileURLToPath(
    new URL(
      '../../../packages/engine/src/profile/fixtures/owner-v2.2.52.json',
      import.meta.url,
    ),
  ),
  'utf8',
);

/** Imports the owner's export on /me, with `changes` to its stats; an `undefined` one is removed. */
const importExport = async (page: Page, changes: Record<string, unknown>) => {
  const text = Object.entries(changes).reduce((json, [key, value]) => {
    const stat = `"${key}":\\s*(\\[[^\\]]*\\]|[^,\\n}]+)`;
    const changed =
      value === undefined
        ? json.replace(new RegExp(`${stat},`), '')
        : json.replace(new RegExp(stat), `"${key}": ${JSON.stringify(value)}`);
    expect(changed).not.toBe(json);
    return changed;
  }, ownerExport);
  await page.goto('/me');
  const importer = page
    .getByRole('main')
    .getByRole('region', { name: 'Import game export' });
  await importer.getByLabel('Or pick a file').setInputFiles({
    name: 'export.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  });
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toContainText('Imported the');
};

const openTool = async (page: Page) => {
  await page.goto('/tools/best-floor');
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { level: 1, name: 'Best floor to farm' }),
  ).toBeVisible();
};

/** The picker's button: its name starts with the kind it picks. */
const picker = (main: Locator) =>
  main.getByRole('button', { name: /^(Ore|Vein): / });

/** Picks `name` from the list of its kind, the one shown. */
const pick = async (main: Locator, name: string) => {
  await picker(main).click();
  await main.getByRole('option', { name: `${name} Floor` }).click();
  await expect(main.getByRole('listbox')).toHaveCount(0);
  await expect(picker(main)).toContainText(name);
};

const switchTo = async (main: Locator, kind: 'Ore' | 'Vein') => {
  await main.getByRole('radio', { name: kind }).check();
};

test('the best floor tool ranks floors for the chosen ore or vein', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  await openTool(page);
  await expect(main).toContainText('Import your stats export');

  // Carnivorian halves the rainbow floor multiplier on floor 65.
  await importExport(page, { current_floor: 65 });
  await openTool(page);
  await expect(main.getByRole('alert')).toContainText(
    'Floor 65, where you exported, changes your Rainbow Floor Multiplier.',
  );

  await importExport(page, {
    current_floor: 60,
    golden_floor_chance: 100,
    is_drone_void_equipped: true,
    is_drone_void_equipped_and_fueled: true,
    void_portal_chance: 40,
  });
  await openTool(page);
  const best = main.getByRole('status', { name: 'Best floor' });
  await expect(best).toHaveText('Floor 1 Chain Elixir Void');
  await expect(
    main.getByText('Bars: Bomb of Plenty 3.34x better than Transmuter Bomb'),
  ).toBeVisible();
  await pick(main, 'MVPD-1988');
  await expect(
    main.getByText('Bars: Transmuter Bomb 4.32x better than Bomb of Plenty'),
  ).toBeVisible();

  await switchTo(main, 'Vein');
  await pick(main, 'Atomic Vein');
  await expect(best).toHaveText('Floor 42 Veinseeker Elixir Void');
  const rows = main.getByRole('table', { name: 'Floors' }).getByRole('row');
  await expect(rows).toHaveCount(11);
  await expect(rows.nth(1)).toHaveText(
    /^42.*Radion-73 50%.*Cranium 50%.*Best$/,
  );

  // Each of its ores has its icon, and a vein has one where an ore has two.
  await expect(
    rows.nth(1).getByRole('cell').first().locator('img'),
  ).toHaveCount(2);
  await expect(picker(main).locator('img')).toHaveCount(1);

  // Veins give no bars.
  await expect(main.getByText('Bars:')).toHaveCount(0);

  // Both choices are saved.
  await openTool(page);
  await expect(picker(main)).toHaveAccessibleName(
    'Vein: Atomic Vein Floors 37 to 42',
  );
  await switchTo(main, 'Ore');
  await expect(picker(main)).toContainText('MVPD-1988');
  await openTool(page);
  await expect(picker(main)).toContainText('MVPD-1988');
  await switchTo(main, 'Vein');
  await expect(picker(main)).toContainText('Atomic Vein');

  // A newer version's saved doc, as another tab would leave it, shows the choices, locked.
  await page.evaluate(() => {
    const raw = localStorage.getItem('aiom.user') ?? '';
    localStorage.setItem(
      'aiom.user',
      raw.replace(/"doc":\{"schemaVersion":\d+,/u, '"doc":{"schemaVersion":2,'),
    );
  });
  await openTool(page);
  await expect(picker(main)).toContainText('Atomic Vein');
  await expect(picker(main)).toBeDisabled();
  await expect(main.getByRole('radio', { name: 'Ore' })).toBeDisabled();
  await expect(
    main.getByRole('switch', { name: 'Keep Elixir' }),
  ).toBeDisabled();
});

test('the best floor tool keeps the choice of targets while an ore is refused', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  await importExport(page, { current_floor: 65 });
  await openTool(page);
  await expect(main.getByRole('alert')).toBeVisible();

  // Screen readers announce changes to a live region that stays in the page, not a new one.
  const best = main.getByRole('status', { name: 'Best floor' });
  await expect(best).toHaveText('');
  await best.evaluate((element) => {
    element.setAttribute('data-probe', 'kept');
  });

  // Veins don't read the stat floor 65 changes.
  await switchTo(main, 'Vein');
  await pick(main, 'Space Vein');
  await expect(best).toHaveText('Floor 30 Veinseeker Elixir Void');
  await expect(main.getByRole('alert')).toHaveCount(0);
  await switchTo(main, 'Ore');
  await expect(main.getByRole('alert')).toBeVisible();
  await expect(best).toHaveText('');
  await expect(best).toHaveAttribute('data-probe', 'kept');
});

test('the best floor tool refuses a value it cannot use, at its field', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  await importExport(page, {
    current_floor: 60,
    golden_floor_chance: 100,
    golden_floor_multi: undefined,
  });
  await openTool(page);

  const field = main.getByLabel('Golden Floor Multiplier');
  await field.fill('0');
  await field.press('Enter');
  await expect(field).toHaveAccessibleDescription('Must be above 0.');
  await field.fill('5');
  await field.press('Enter');
  await expect(main.getByRole('status', { name: 'Best floor' })).toHaveText(
    'Floor 1 Chain Elixir Void',
  );
});

test('the best floor tool shows bombs that round to 1x as equal', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  // For Omeletite, Bomb of Plenty then gives 1.003 times the Transmuter's bars.
  await importExport(page, {
    current_floor: 60,
    golden_floor_chance: 100,
    bomb_transmuter_multi: 47.4,
  });
  await openTool(page);
  await pick(main, 'Omeletite');
  await expect(
    main.getByText('Bars: Bomb of Plenty ≈ Transmuter Bomb'),
  ).toBeVisible();
});

test('the best floor tool compares the best drones with the next best sets', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  await importExport(page, { current_floor: 60, golden_floor_chance: 100 });
  await openTool(page);
  const best = main.getByRole('status', { name: 'Best floor' });
  const others = main
    .getByRole('table', { name: 'Other drones' })
    .getByRole('row');
  const firstFloor = main
    .getByRole('table', { name: 'Floors' })
    .getByRole('row')
    .nth(1);
  const keepElixir = main.getByRole('switch', { name: 'Keep Elixir' });

  // The engine's tests work these numbers out (`farm-settings.test.ts`).
  await pick(main, 'Cranium');
  await expect(best).toHaveText('Floor 42 Chain Elixir 1 slot free');
  await expect(others.nth(1)).toHaveText(/^Chain Elixir Void\s*-4%$/);
  await expect(firstFloor.getByRole('img')).toHaveCount(2);
  for (const name of ['Chain Drone', 'Elixir Drone'])
    await expect(firstFloor.getByRole('img', { name })).toBeVisible();

  await importExport(page, {
    current_floor: 60,
    golden_floor_chance: 100,
    drone_count: 1,
  });
  await openTool(page);
  await expect(best).toHaveText('Floor 42 Chain');
  await keepElixir.check();
  await expect(best).toHaveText('Floor 42 Elixir');
  await expect(main.getByRole('table', { name: 'Other drones' })).toHaveCount(
    0,
  );
  await openTool(page);
  await expect(keepElixir).toBeChecked();

  // Without a slot the switch has nothing to do, but the choice stays for when there is one.
  for (const slots of [0, 1]) {
    await importExport(page, {
      current_floor: 60,
      golden_floor_chance: 100,
      drone_count: slots,
    });
    await openTool(page);
    await expect(best).toHaveText(slots === 0 ? 'Floor 42' : 'Floor 42 Elixir');
    await expect(keepElixir).toHaveCount(slots);
  }
  await expect(keepElixir).toBeChecked();

  await importExport(page, {
    current_floor: 60,
    golden_floor_chance: 100,
    drones_suit_owned_array: Array.from({ length: 11 }, () => 0),
    is_drone_elixir_equipped: false,
  });
  await openTool(page);
  await expect(best).toHaveText('Floor 42 No drones 3 slots free');
  await expect(keepElixir).toHaveCount(0);
});

test('the best floor picker works from the keyboard and loads its icons only when opened', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  await importExport(page, { current_floor: 60, golden_floor_chance: 100 });

  const bars = new Set<string>();
  page.on('request', (request) => {
    if (request.url().endsWith('_Bar.png')) bars.add(request.url());
  });
  await page.goto('/');
  const button = picker(main);
  const list = main.getByRole('listbox', { name: 'Ore' });
  const option = (name: string) => main.getByRole('option', { name });
  await expect(button).toHaveAccessibleName('Ore: Tin Floors 1 to 2');
  await expect(button.getByText('Floors 1-2')).toBeVisible();
  await expect(button.locator('img')).toHaveCount(2);
  await expect(main.getByRole('table', { name: 'Floors' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect([...bars].map((url) => url.split('/').at(-1))).toEqual([
    'Tin_Bar.png',
  ]);
  // Hidden ones too.
  await expect(page.locator('[role="option"]')).toHaveCount(0);

  // The owner has 3 worlds: 66 ores, each with its bar.
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(main.getByRole('option')).toHaveCount(66);
  await expect(list.locator('img')).toHaveCount(2 * 66);
  await expect(option('Tin Floors 1 to 2')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(option('Tin Floors 1 to 2')).toBeFocused();
  await page.keyboard.press('End');
  await expect(main.getByRole('option').last()).toBeFocused();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await expect(option('Copper Floors 1 to 4')).toBeFocused();

  // Escape keeps the choice; both ways out give focus back.
  await page.keyboard.press('Escape');
  await expect(list).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(button).toContainText('Tin');
  await page.keyboard.press('Enter');
  await expect(option('Tin Floors 1 to 2')).toBeFocused();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(list).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(button).toHaveAccessibleName('Ore: Ransomite Floors 99 to 102');

  await expect(page.locator('[role="option"]')).toHaveCount(0);

  // It opens with focus already in it, so the next key can't go to the page.
  const focused = await button.evaluate((element: HTMLElement) => {
    element.click();
    return document.activeElement?.getAttribute('aria-selected');
  });
  expect(focused).toBe('true');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(button).toHaveAccessibleName('Ore: Palmite Floors 97 to 100');

  // Typing goes to the next name that starts so: a letter again to the one after, more letters on.
  await page.keyboard.press('Enter');
  await page.keyboard.type('c');
  await expect(option('Copper')).toBeFocused();
  await page.keyboard.type('c');
  await expect(option('Citrine')).toBeFocused();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Enter');
  await page.keyboard.type('VR-D');
  await expect(option('VR-Demonite')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toContainText('Palmite');

  // It opens at the choice, scrolls inside itself and stays on the screen. Reloaded first: a list
  // opened again keeps where it was scrolled to.
  await page.reload();
  await button.focus();
  await page.keyboard.press('Enter');
  const chosen = main.getByRole('option', { selected: true });
  await expect(chosen).toBeFocused();
  await expect(chosen).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  const box = await list.boundingBox();
  if (!box) throw new Error('the list is not rendered');
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(box.y + box.height).toBeLessThanOrEqual(600);
  expect(await list.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );

  // Opening scrolled the list itself, which is no reason to close. A new window size is.
  expect(await list.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  await page.setViewportSize({ width: 390, height: 560 });
  await expect(list).toHaveCount(0);
  await expect(button).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(chosen).toBeFocused();

  // Tab leaves the list for the control after the button, as from a select.
  await page.keyboard.press('Tab');
  await expect(list).toHaveCount(0);
  await expect(main.getByRole('switch', { name: 'Keep Elixir' })).toBeFocused();

  // A scroll from before it opened is reported after, and doesn't count.
  await button.evaluate(async (element: HTMLElement) => {
    window.scrollBy(0, 10);
    element.click();
    // Scroll events come with the next frame.
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });
  await expect(chosen).toBeFocused();

  // Scrolling the card does: the list would leave its button.
  await button.hover();
  await page.mouse.wheel(0, 30);
  await expect(list).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('the best floor tool offers only ores while no vein is researched', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  await importExport(page, { current_floor: 60 });
  await openTool(page);
  await switchTo(main, 'Vein');
  await expect(picker(main)).toHaveText(/^Vein:/);

  await importExport(page, { current_floor: 60, vein_researched_array: 0 });
  await openTool(page);
  await expect(picker(main)).toHaveText(/^Ore:/);
  await expect(main.getByRole('radio')).toHaveCount(0);
  await expect(main.getByRole('status', { name: 'Best floor' })).toContainText(
    'Floor',
  );
  await pick(main, 'Copper');

  // Both choices are kept for when a vein is researched.
  await importExport(page, { current_floor: 60 });
  await openTool(page);
  await expect(picker(main)).toHaveText(/^Vein:/);
  await switchTo(main, 'Ore');
  await expect(picker(main)).toContainText('Copper');
});
