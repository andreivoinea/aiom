import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'allow' });

test('once the service worker is installed, the app and a module never opened online work offline', async ({
  page,
  context,
}) => {
  // A first visit: the worker installs, precaches the app and takes this page.
  await page.goto('/tools');
  await page.evaluate(async () => {
    const { serviceWorker } = navigator;
    if (serviceWorker.controller) return;
    await new Promise((resolve) => {
      serviceWorker.addEventListener('controllerchange', resolve, {
        once: true,
      });
    });
  });
  // A module's code loads only when its card first shows; adding it here does not show it.
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Add Star gain estimator' }).click();
  const card = main.getByRole('article', { name: 'Star gain estimator' });

  await context.setOffline(true);
  // Same page, no reload: the module's code comes from the worker.
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  await expect(card).toContainText('Import your stats export');

  // A new page load, with a query that looks like a file name: still the app.
  const response = await page.goto('/?from=/a.txt');
  expect(response?.fromServiceWorker()).toBe(true);
  await expect(card).toContainText('Import your stats export');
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
