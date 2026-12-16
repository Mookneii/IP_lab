
import { test, expect } from '../fixtures';
import { API_URL, STATE, WEB_URL } from '../test-env';

test('E1: a slow API shows "Loading..." first', async ({ page }) => {
  // Delay the events API response by 1.5 seconds.
  await page.route(`${API_URL}/events`, async route => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    await route.continue();
  });

  await page.goto('/');

  // Loading status should appear while the API is waiting.
  await expect(
    page.getByRole('status')
  ).toHaveText('Loading...');

  // After the API responds, the events should appear.
  await expect(
    page.getByRole('link', { name: 'Git Workshop' })
  ).toBeVisible();

  // Loading status should disappear.
  await expect(
    page.getByRole('status')
  ).toHaveCount(0);
});

test.describe('as a student', () => {
  test.use({ storageState: STATE.student });

  test('E2: the API error of a booking is shown on the page', async ({ page, createEvent }) => {
    const event = await createEvent({ capacity: 5 });

    // Mock the booking API response with HTTP 409.
    await page.route(
      `${API_URL}/events/${event.id}/bookings`,
      async route => {
        await route.fulfill({
          status: 409,
          contentType: 'application/json',
          body: JSON.stringify({
            statusCode: 409,
            message: 'Only 1 seat(s) left',
            error: 'Conflict'
          })
        });
      }
    );

    await page.goto(`/events/${event.id}`);

    await page.getByLabel('Seats').fill('2');

    await page.getByRole('button', { name: 'Book' }).click();

    // The frontend should display the API error.
    await expect(
      page.getByRole('alert')
    ).toContainText('Only 1 seat(s) left');

    // The Book button should become usable again.
    await expect(
      page.getByRole('button', { name: 'Book' })
    ).toBeEnabled();
  });
});

test.describe('with an expired token', () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [
        {
          origin: WEB_URL,
          localStorage: [
            {
              name: 'campus-events-token',
              value: 'expired.token.value'
            }
          ]
        }
      ]
    }
  });

  test('E3: the app logs you out instead of breaking', async ({ page }) => {
    // Start waiting before navigating because the request happens on page load.
    const meResponsePromise = page.waitForResponse(response =>
      response.url().includes('/auth/me') &&
      response.request().method() === 'GET'
    );

    await page.goto('/');

    const meResponse = await meResponsePromise;

    // The expired token should be rejected.
    expect(meResponse.status()).toBe(401);

    // The app should show the logged-out header.
    await expect(
      page.getByRole('link', { name: 'Log in' })
    ).toBeVisible();

    // The public event list should still work.
    await expect(
      page.getByRole('link', { name: 'Git Workshop' })
    ).toBeVisible();

    // The expired token should be removed.
    const token = await page.evaluate(() =>
      localStorage.getItem('campus-events-token')
    );

    expect(token).toBeNull();
  });
});
