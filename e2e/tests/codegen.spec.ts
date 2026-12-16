import { test, expect } from '@playwright/test';

test('A1: searching for "party" shows only the Welcome Party', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('searchbox', { name: 'Search' }).fill('party');

  await expect(page.getByRole('article')).toHaveCount(1);

  await page.getByRole('link', { name: 'Welcome Party' }).click();

  await expect(
    page.getByRole('heading', { name: 'Welcome Party' })
  ).toBeVisible();

  console.log(
    'WELCOME PARTY PAGE TEXT:',
    await page.locator('body').innerText()
  );
});