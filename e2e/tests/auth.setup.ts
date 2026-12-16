
import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { STATE, users } from '../test-env';

// Save organiser login state
setup('log in as organiser', async ({ page }) => {
  const login = new LoginPage(page);

  await login.goto();
  await login.logIn(users.organiser.email, users.organiser.password);

  await expect(
    page.getByRole('button', { name: 'Log out' })
  ).toBeVisible();

  await page.context().storageState({
    path: STATE.organiser
  });
});

// C5: Save student login state
setup('log in as student', async ({ page }) => {
  const login = new LoginPage(page);

  await login.goto();
  await login.logIn(users.student.email, users.student.password);

  await expect(
    page.getByText('Dara', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByRole('button', { name: 'Log out' })
  ).toBeVisible();

  await page.context().storageState({
    path: STATE.student
  });
});
