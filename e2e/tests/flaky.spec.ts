import { test, expect } from "../fixtures";
import { STATE } from "../test-env";

// Part F: these 4 tests fail. The app is fine: each test is wrong.
// Find why (read the error, open the trace), fix the TEST, and write one line
// above it saying what was wrong. Do not change the app.

test.describe("as organiser", () => {
  test.use({ storageState: STATE.organiser });

  test("F1: booking opens My bookings", async ({ page, createEvent }) => {
    const event = await createEvent({ capacity: 5 });
    await page.goto(`/events/${event.id}`);
    await page.getByLabel("Seats").fill("1");
    await page.getByRole("button", { name: "Book" }).click();
    // The URL check was immediate and did not wait for navigation.
    await expect(page).toHaveURL(/\/my-bookings$/);
  });

  test("F3: cancelling a booking", async ({
    page,
    createEvent,
    organiserApi,
  }) => {
    const event = await createEvent({ capacity: 5 });
    await organiserApi.post(`/events/${event.id}/bookings`, {
      data: { seats: 1 },
    });

    await page.goto("/my-bookings");
    const row = page.getByRole("listitem").filter({ hasText: event.title });
    // The confirmation dialog was automatically dismissed, so the booking remained.
    page.once("dialog", async (dialog) => {
      await dialog.accept();
    });

    await row.getByRole("button", { name: "Cancel" }).click();

    await expect(row).toBeHidden();
  });

  test("F4: creating an event", async ({ page }) => {
    await page.goto("/events/new");
    await page.getByLabel("Title").fill(`Hack Day ${Date.now()}`);
    // The original event date was in the past, so the form rejected creation.
    const futureDate = `${new Date().getFullYear() + 1}-03-15T18:00`;

    await page.getByLabel("Starts at").fill(futureDate);
    await page.getByLabel("Location").fill("Lab 3");
    await page.getByRole("button", { name: "Create event" }).click();
    await expect(page).toHaveURL(/\/events\/\d+$/);
  });
});

test("F2: opening the Git Workshop", async ({ page }) => {
  await page.goto("/");
  // The text locator matched several elements instead of the event link.
  await page
    .getByRole("link", {
      name: "Git Workshop",
    })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Git Workshop",
  );
});
