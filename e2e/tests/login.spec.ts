
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { STATE, users } from '../test-env';

test.describe('logged out', () => {
  test('C1: an empty form shows errors and sends nothing', async ({ page }) => {
    const requests: string[] = [];

    page.on('request', request => {
      requests.push(request.url());
    });

    const login = new LoginPage(page);
    await login.goto();
    await login.submit.click();

    await expect(
      page.getByText('Enter a valid email address.')
    ).toBeVisible();

    await expect(
      page.getByText('Enter your password.')
    ).toBeVisible();

    expect(requests.some(url => url.includes('/auth/'))).toBe(false);
  });

  test('C2: a wrong password shows the API error', async ({ page }) => {
    const login = new LoginPage(page);

    await login.goto();
    await login.logIn(users.student.email, 'wrong-password');

    await expect(login.error).toHaveText('Invalid email or password');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('C3: a new student creates an account and is logged in', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('button', {
      name: 'No account yet? Create one'
    }).click();

    const name = 'Lina Student';
    const email = `lina.${Date.now()}@example.edu`;

    await page.getByLabel('Name').fill(name);
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('lina-password-123');

    await page.getByRole('button', {
      name: 'Create account'
    }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText(name, { exact: true })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Log out' })
    ).toBeVisible();
  });
});

test.describe('logged in as a student', () => {
  test.use({ storageState: STATE.student });

  test('C4: a student who opens /events/new is sent back with a notice', async ({ page }) => {
    await page.goto('/events/new');

    await expect(page).toHaveURL('/?denied=1');

    await expect(
      page.getByRole('alert')
    ).toContainText('Only organisers can create events.');

    await expect(
      page.getByRole('link', { name: 'New event' })
    ).toHaveCount(0);
  });

  test('C6: logging out hides the private pages', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Log out' }).click();

    await expect(
      page.getByRole('link', { name: 'Log in' })
    ).toBeVisible();

    await expect(
      page.getByRole('link', { name: 'My bookings' })
    ).toHaveCount(0);

    await page.goto('/my-bookings');

    await expect(page).toHaveURL(/\/login\?redirect=\/my-bookings$/);
  });
});
