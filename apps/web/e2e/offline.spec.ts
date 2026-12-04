import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'allow' });

test('once the service worker is installed, the app opens offline on any route', async ({
  page,
  context,
}) => {
  await page.goto('/');
  // Resolves when the worker is active, which it becomes only after it precached the app.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

  await context.setOffline(true);
  const response = await page.goto('/tools');
  expect(response?.fromServiceWorker()).toBe(true);
  await expect(
    page.getByRole('main').getByRole('heading', { level: 1, name: 'Modules' }),
  ).toBeVisible();
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'AIOM' }),
  ).toBeVisible();
});
