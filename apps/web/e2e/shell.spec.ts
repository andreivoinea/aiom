import { expect, type Locator, test } from '@playwright/test';

test('a module added in the explorer shows on the dashboard, opens, and stays enabled after a reload', async ({
  page,
}) => {
  const main = page.getByRole('main');
  const banner = page.getByRole('banner');
  const card = main.getByRole('article', { name: 'Star gain estimator' });

  await page.goto('/');
  await expect(
    main.getByRole('link', { name: 'Browse modules' }),
  ).toBeVisible();
  await expect(card).toHaveCount(0);
  await expect(
    main.getByRole('heading', { level: 1, name: 'Dashboard' }),
  ).toHaveCount(1);

  await banner.getByRole('link', { name: 'Modules' }).click();
  await main.getByRole('button', { name: 'Add Star gain estimator' }).click();
  await expect(
    main.getByRole('button', { name: 'Remove Star gain estimator' }),
  ).toBeVisible();

  await banner.getByRole('link', { name: 'AIOM' }).click();
  await expect(card).toBeVisible();
  await expect(card).toContainText('Import your stats export');

  await card.getByRole('link', { name: 'Open Star gain estimator' }).click();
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
  await main.getByRole('link', { name: 'Back to dashboard' }).click();
  await expect(card).toBeVisible();
});

test('the explorer search filters modules by title, ignoring case', async ({
  page,
}) => {
  await page.goto('/tools');
  const main = page.getByRole('main');
  const search = main.getByRole('searchbox', { name: 'Search modules' });

  await search.fill('LOOTBUG');
  await expect(main.getByRole('region', { name: 'Lootbugs' })).toBeVisible();
  await expect(
    main.getByRole('button', { name: 'Add Lootbug advisor' }),
  ).toBeVisible();
  await expect(main.getByRole('region', { name: 'Stargazing' })).toHaveCount(0);
  await expect(
    main.getByRole('button', { name: 'Add Star gain estimator' }),
  ).toHaveCount(0);

  await search.fill('no such module');
  await expect(main).toContainText('No modules match.');

  await search.fill('');
  await expect(main.getByRole('button', { name: /^Add / })).toHaveCount(2);
});

test('dashboard cards keep the enabled order and a fixed size; their body scrolls', async ({
  page,
}) => {
  await page.goto('/tools');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await main.getByRole('button', { name: 'Add Star gain estimator' }).click();
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();

  const cards = main.getByRole('article');
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0).getByRole('heading')).toHaveText('Lootbug advisor');
  await expect(cards.nth(1).getByRole('heading')).toHaveText(
    'Star gain estimator',
  );

  const card = cards.nth(0);
  const body = card.locator(':scope > div');
  // Content far taller than the card: the card must not grow, its body must scroll.
  await body.evaluate((element) => {
    const tall = document.createElement('div');
    tall.style.height = '3000px';
    element.append(tall);
  });
  for (const [width, cardWidth] of [
    [1440, 380],
    // Two 380px cards don't fit side by side at 700px: each takes the full width.
    [700, 700 - 2 * 16],
    [390, 390 - 2 * 16],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    const box = await card.boundingBox();
    expect(box?.width).toBeCloseTo(cardWidth, 1);
    expect(box?.height).toBeCloseTo(520, 1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }

  // A wheel over the card scrolls its body; at the body's end, the page scrolls on.
  const scrollTop = () => body.evaluate((element) => element.scrollTop);
  const pageScroll = () => page.evaluate(() => window.scrollY);
  const box = await body.boundingBox();
  if (!box) throw new Error('card body is not rendered');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 200);
  await expect.poll(scrollTop).toBeGreaterThan(0);
  expect(await pageScroll()).toBe(0);

  await body.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await page.mouse.wheel(0, 200);
  await expect.poll(pageScroll).toBeGreaterThan(0);
});

test('a dashboard card moves earlier and later, keeps focus, and the order persists', async ({
  page,
}) => {
  // As in Safari: without moveBefore, Solid reorders with insertBefore, which drops focus.
  await page.addInitScript(() => {
    Reflect.deleteProperty(Element.prototype, 'moveBefore');
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tools');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await main.getByRole('button', { name: 'Add Star gain estimator' }).click();
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();

  const titles = main.getByRole('article').getByRole('heading');
  const earlier = main.getByRole('button', {
    name: 'Move Lootbug advisor earlier',
  });
  const later = main.getByRole('button', {
    name: 'Move Lootbug advisor later',
  });
  // One path of each Lucide arrow, as Icon.tsx draws it.
  const arrows = {
    up: 'm5 12 7-7 7 7',
    down: 'm19 12-7 7-7-7',
    left: 'm12 19-7-7 7-7',
    right: 'm12 5 7 7-7 7',
  };
  const icon = (button: typeof later, axis: 'up' | 'down' | 'left' | 'right') =>
    button.locator(`svg:visible path[d="${arrows[axis]}"]`);

  // Side by side: left/right arrows, and the first card can't move earlier.
  await expect(titles).toHaveText(['Lootbug advisor', 'Star gain estimator']);
  await expect(icon(earlier, 'left')).toHaveCount(1);
  await expect(icon(later, 'right')).toHaveCount(1);
  await expect(icon(later, 'down')).toHaveCount(0);
  await expect(earlier).toBeDisabled();

  await later.focus();
  await page.keyboard.press('Enter');
  await expect(titles).toHaveText(['Star gain estimator', 'Lootbug advisor']);
  await expect(later).toBeFocused();
  await expect(later).toBeDisabled();
  // Only the icon fades: the focus ring on the button keeps its full contrast.
  await expect(later).toHaveCSS('opacity', '1');
  await expect(later.locator('svg:visible')).toHaveCSS('opacity', '0.3');
  // A press at the end changes nothing.
  await page.keyboard.press('Enter');
  await expect(titles).toHaveText(['Star gain estimator', 'Lootbug advisor']);

  await page.reload();
  await expect(titles).toHaveText(['Star gain estimator', 'Lootbug advisor']);

  // Stacked in one column: up/down arrows.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(icon(earlier, 'up')).toHaveCount(1);
  await expect(icon(later, 'down')).toHaveCount(1);
  await expect(icon(earlier, 'left')).toHaveCount(0);
  await earlier.click();
  await expect(titles).toHaveText(['Lootbug advisor', 'Star gain estimator']);
  await expect(earlier).toBeFocused();
});

for (const native of [true, false]) {
  test(`a keyboard move scrolls the moved card's button into view (moveBefore: ${String(native)})`, async ({
    page,
  }) => {
    if (!native) {
      await page.addInitScript(() => {
        Reflect.deleteProperty(Element.prototype, 'moveBefore');
      });
    }
    await page.setViewportSize({ width: 390, height: 600 });
    await page.goto('/tools');
    expect(await page.evaluate(() => 'moveBefore' in Element.prototype)).toBe(
      native,
    );
    const main = page.getByRole('main');
    const banner = page.getByRole('banner');
    await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
    await main.getByRole('button', { name: 'Add Star gain estimator' }).click();
    await banner.getByRole('link', { name: 'AIOM' }).click();

    const titles = main.getByRole('article').getByRole('heading');
    const bar = await banner.boundingBox();
    if (!bar) throw new Error('top bar is not rendered');
    // The focus ring is 2px wide and 2px off the control: all of it clears the bar and the fold.
    // Checked once the cards' entrances and the focus ring's animation have settled.
    const ringInView = async (button: Locator) => {
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document
                .getAnimations()
                .filter((animation) => animation.playState === 'running')
                .length,
          ),
        )
        .toBe(0);
      const box = await button.boundingBox();
      return (
        box !== null &&
        box.y - 4 >= bar.y + bar.height &&
        box.y + box.height + 4 <= 600
      );
    };

    // The first card's header is in view; one place later it starts below the fold.
    const later = main.getByRole('button', {
      name: 'Move Lootbug advisor later',
    });
    await later.focus();
    await page.keyboard.press('Space');
    await expect(titles).toHaveText(['Star gain estimator', 'Lootbug advisor']);
    await expect(later).toBeFocused();
    expect(await ringInView(later)).toBe(true);

    // Scrolled to the end, the first card's header is above the viewport: move back up to it.
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    const earlier = main.getByRole('button', {
      name: 'Move Lootbug advisor earlier',
    });
    await earlier.focus();
    await page.keyboard.press('Space');
    await expect(titles).toHaveText(['Lootbug advisor', 'Star gain estimator']);
    await expect(earlier).toBeFocused();
    expect(await ringInView(earlier)).toBe(true);
  });
}

test('a moved card does not replay its entrance', async ({ page }) => {
  // Without moveBefore, Solid reinserts the moved card, which would restart its CSS animation.
  await page.addInitScript(() => {
    Reflect.deleteProperty(Element.prototype, 'moveBefore');
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tools');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await main.getByRole('button', { name: 'Add Star gain estimator' }).click();
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  const titles = main.getByRole('article').getByRole('heading');
  await expect(titles).toHaveText(['Lootbug advisor', 'Star gain estimator']);
  // Finished entrances keep their end state (`both` fill), so only running ones count.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((animation) => animation.playState === 'running').length,
      ),
    )
    .toBe(0);

  await main
    .getByRole('button', { name: 'Move Lootbug advisor later' })
    .click();
  await expect(titles).toHaveText(['Star gain estimator', 'Lootbug advisor']);
  // Read once, right after the move: a replay starts hidden and would be running now. Either card
  // may be the one Solid reinserts.
  expect(
    await main.getByRole('listitem').evaluateAll((cards) =>
      cards.map((card) => ({
        animations: card
          .getAnimations()
          .filter((animation) => animation.playState === 'running').length,
        opacity: getComputedStyle(card).opacity,
      })),
    ),
  ).toEqual([
    { animations: 0, opacity: '1' },
    { animations: 0, opacity: '1' },
  ]);
});

test('a press on a move button at the end neither moves nor scrolls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto('/tools');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await main.getByRole('button', { name: 'Add Star gain estimator' }).click();
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  const titles = main.getByRole('article').getByRole('heading');
  const later = main.getByRole('button', {
    name: 'Move Lootbug advisor later',
  });
  await later.focus();
  await page.keyboard.press('Enter');
  await expect(titles).toHaveText(['Star gain estimator', 'Lootbug advisor']);
  await expect(later).toBeDisabled();

  // Scrolled back to the top with focus still on the button, which is now below the fold.
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(titles).toHaveText(['Star gain estimator', 'Lootbug advisor']);
  await expect(later).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('a module that is not enabled is not available', async ({ page }) => {
  await page.goto('/tools/star-gain');
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { level: 1, name: 'Module not available' }),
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

test('a module whose code fails to load says so and does not freeze the app', async ({
  page,
  context,
}) => {
  await page.goto('/tools');
  const main = page.getByRole('main');
  const banner = page.getByRole('banner');
  await main.getByRole('button', { name: 'Add Star gain estimator' }).click();

  // Its chunk is fetched only when the card first shows: offline, that fetch fails.
  await context.setOffline(true);
  await banner.getByRole('link', { name: 'AIOM' }).click();
  await expect(
    main.getByRole('article', { name: 'Star gain estimator' }),
  ).toContainText("This module didn't load.");

  await banner.getByRole('link', { name: 'Modules' }).click();
  await expect(
    main.getByRole('heading', { level: 1, name: 'Modules' }),
  ).toBeVisible();
});

test('the top bar links are the primary navigation', async ({ page }) => {
  await page.goto('/');
  const nav = page
    .getByRole('banner')
    .getByRole('navigation', { name: 'Primary' });
  for (const name of ['AIOM', 'Modules', 'User page']) {
    await expect(nav.getByRole('link', { name })).toBeVisible();
  }
});

test('a control keyboard focus moves to is not hidden under the sticky top bar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/tools');
  const main = page.getByRole('main');
  const banner = page.getByRole('banner');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await main.getByRole('button', { name: 'Add Star gain estimator' }).click();
  await banner.getByRole('link', { name: 'AIOM' }).click();
  // The card header's first control: an end card's move button stays focusable.
  const first = main.getByRole('button', {
    name: 'Move Lootbug advisor earlier',
  });
  await expect(first).toBeVisible();

  // Scrolled so the first card's header sits under the top bar, yet still inside the viewport.
  await page.evaluate(() => {
    window.scrollTo(0, 85);
  });
  await banner.getByRole('link', { name: 'User page' }).focus();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();

  const bar = await banner.boundingBox();
  if (!bar) throw new Error('top bar is not rendered');
  // The focus ring is 2px wide and 2px off the control: it must clear the bar too.
  await expect
    .poll(async () => ((await first.boundingBox())?.y ?? 0) - 4)
    .toBeGreaterThanOrEqual(bar.y + bar.height);
});

test('at 320px a dashboard card keeps its whole title inside its header', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await main.getByRole('button', { name: 'Add Star gain estimator' }).click();
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();

  const cards = main.getByRole('article');
  await expect(cards).toHaveCount(2);
  for (const card of await cards.all()) {
    const title = card.getByRole('heading');
    expect(
      await title.evaluate(
        (element) =>
          element.scrollWidth <= element.clientWidth &&
          element.scrollHeight <= element.clientHeight,
      ),
    ).toBe(true);
    const header = await card.locator('header').boundingBox();
    const box = await title.boundingBox();
    if (!header || !box) throw new Error('card header is not rendered');
    expect(box.y).toBeGreaterThanOrEqual(header.y);
    expect(box.y + box.height).toBeLessThanOrEqual(header.y + header.height);
  }
});

test('at 320px an explorer row keeps its whole title and puts its actions under the description', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  const row = main.getByRole('listitem').filter({
    has: page.getByRole('button', { name: 'Remove Lootbug advisor' }),
  });

  const title = row.getByRole('heading', { level: 3, name: 'Lootbug advisor' });
  expect(
    await title.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    ),
  ).toBe(true);
  const description = await row.locator('p').boundingBox();
  if (!description) throw new Error('description is not rendered');
  for (const control of [
    row.getByRole('link', { name: 'Open Lootbug advisor' }),
    row.getByRole('button', { name: 'Remove Lootbug advisor' }),
  ]) {
    const box = await control.boundingBox();
    expect(box?.y).toBeGreaterThanOrEqual(description.y + description.height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test('the explorer search announces how many modules match', async ({
  page,
}) => {
  await page.goto('/tools');
  const main = page.getByRole('main');
  const status = main.getByRole('status');
  const search = main.getByRole('searchbox', { name: 'Search modules' });
  // Screen readers announce changes to a live region that stays in the page, not a new one.
  await status.evaluate((element) => {
    element.setAttribute('data-probe', 'kept');
  });

  await search.fill('LOOTBUG');
  await expect(status).toHaveText('1 module matches.');
  await search.fill('no such module');
  await expect(status).toHaveText('No modules match.');
  await search.fill('');
  await expect(status).toHaveText('2 modules match.');
  await expect(status).toHaveAttribute('data-probe', 'kept');
});
