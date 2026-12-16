
import { test, expect } from '@playwright/test';
import { STATE } from '../test-env';

test('D5: an organiser creates an event and a student books it', async ({ browser }) => {
  // Create separate browser contexts for the two users.
  const organiserContext = await browser.newContext({
    storageState: STATE.organiser
  });

  const studentContext = await browser.newContext({
    storageState: STATE.student
  });

  try {
    const organiser = await organiserContext.newPage();
    const student = await studentContext.newPage();

    // 1. Organiser creates an event with 2 seats.
    await organiser.goto('/events/new');

    const eventTitle = `Playwright Test ${Date.now()}`;

    const futureDate =
      `${new Date().getFullYear() + 1}-03-15T18:00`;

    await organiser.getByLabel('Title').fill(eventTitle);
    await organiser.getByLabel('Starts at').fill(futureDate);
    await organiser.getByLabel('Location').fill('Lab 3');
    await organiser.getByLabel('Capacity').fill('2');

    await organiser.getByRole('button', {
      name: 'Create event'
    }).click();

    await expect(organiser).toHaveURL(/\/events\/\d+$/);

    const eventUrl = organiser.url();

    // 2. Student finds the event and books both seats.
    await student.goto('/');

    await student.getByRole('link', {
      name: eventTitle
    }).click();

    await expect(
      student.getByRole('heading', { level: 1 })
    ).toHaveText(eventTitle);

    await student.getByLabel('Seats').fill('2');

    await student.getByRole('button', {
      name: 'Book'
    }).click();

    await expect(student).toHaveURL(/\/my-bookings$/);

    // 3. Organiser reloads the event page and sees it is full.
    await organiser.goto(eventUrl);
    await organiser.reload();

    await expect(
      organiser.getByText('This event is full.')
    ).toBeVisible();
  } finally {
    // Always close both contexts.
    await organiserContext.close();
    await studentContext.close();
  }
});
