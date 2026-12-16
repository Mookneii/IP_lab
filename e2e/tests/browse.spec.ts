
import { test, expect } from '@playwright/test';

// Part B: logged out

test('B1: the category filter shows only sport events', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('combobox', { name: 'Category' }).selectOption('sport');

  const cards = page.getByRole('article');

  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('Football Friday');

  await expect(
    page.getByRole('link', { name: 'Git Workshop' })
  ).toBeHidden();
});

test('B2: a search with no match says so', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('searchbox', { name: 'Search' })
    .fill('NoSuchEvent12345');

  await expect(
    page.getByText('No events match your search.')
  ).toBeVisible();

  await expect(page.getByRole('article')).toHaveCount(0);
});

test('B3: a full event cannot be booked', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('link', { name: 'Football Friday' }).click();

  await expect(
    page.getByRole('heading', { level: 1 })
  ).toHaveText('Football Friday');

  await expect(
    page.getByText('This event is full.')
  ).toBeVisible();

  await expect(
    page.getByRole('link', { name: 'Log in to book' })
  ).toHaveCount(0);
});

test('B4: unknown pages and unknown events show a message', async ({ page }) => {
  // Part 1: unknown page
  await page.goto('/this/page/does/not/exist');

  await expect(
    page.getByRole('heading', { name: 'Page not found' })
  ).toBeVisible();

  await page.getByRole('link', { name: 'Back to events' }).click();

  await expect(page).toHaveURL('/');

  // Part 2: unknown event
  await page.goto('/events/99999');

  await expect(
    page.getByRole('alert')
  ).toContainText('Event 99999 not found');
});
