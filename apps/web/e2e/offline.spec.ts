import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'allow' });

test('once the service worker is installed, the app and a module never opened online work offline', async ({
  page,
  context,
}) => {
  await page.goto('/tools');
  // Resolves when the worker is active, which it becomes only after it precached the app.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // A module's code loads only when its card first shows; adding it here does not show it.
  await page
    .getByRole('main')
    .getByRole('button', { name: 'Add Star gain estimator' })
    .click();

  await context.setOffline(true);
  // A query that looks like a file name is still an app route.
  const response = await page.goto('/?from=/a.txt');
  expect(response?.fromServiceWorker()).toBe(true);
  await expect(
    page
      .getByRole('main')
      .getByRole('article', { name: 'Star gain estimator' }),
  ).toContainText('Import your stats export');
});

test('with the service worker active, a link to a file opens the file, not the app', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.goto('/game/NOTICE.txt?from=/tools');
  await expect(page.locator('body')).toContainText('Game art notice');
});
