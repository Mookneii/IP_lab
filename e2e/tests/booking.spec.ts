import { test, expect } from "../fixtures";
import { STATE } from "../test-env";

test.use({ storageState: STATE.student });

test("D1: a student books seats and sees them in My bookings", async ({
  page,
  createEvent,
}) => {
  const event = await createEvent({ capacity: 5 });

  await page.goto(`/events/${event.id}`);
  await page.getByLabel("Seats").fill("2");
  await page.getByRole("button", { name: "Book" }).click();

  await expect(page).toHaveURL(/\/my-bookings$/);

  const booking = page.getByRole("listitem").filter({ hasText: event.title });

  await expect(booking).toBeVisible();
  await expect(booking).toContainText("2 seats");
});

test("D2: cancelling a booking asks first, then gives the seats back", async ({
  page,
  createEvent,
  organiserApi,
}) => {
  const event = await createEvent({ capacity: 5 });

  await page.goto(`/events/${event.id}`);
  await page.getByLabel("Seats").fill("3");
  await page.getByRole("button", { name: "Book" }).click();

  await expect(page).toHaveURL(/\/my-bookings$/);

  const booking = page.getByRole("listitem").filter({ hasText: event.title });

  await expect(booking).toBeVisible();

  // Check and accept the confirmation dialog.
  page.once("dialog", async (dialog) => {
    expect(dialog.message().toLowerCase()).toContain("cancel");
    await dialog.accept();
  });

  await booking.getByRole("button", { name: "Cancel" }).click();

  await expect(booking).toBeHidden();

  // Check that the API reports zero booked seats.
  const response = await organiserApi.get(`/events/${event.id}`);
  const updatedEvent = await response.json();

  expect(updatedEvent.booked).toBe(0);
});

test("D3: asking for more seats than are left shows an error and books nothing", async ({
  page,
  createEvent,
}) => {
  const event = await createEvent({ capacity: 3 });

  const bookingRequests: string[] = [];

  page.on("request", (request) => {
    if (
      request.method() === "POST" &&
      request.url().includes(`/events/${event.id}/bookings`)
    ) {
      bookingRequests.push(request.url());
    }
  });

  await page.goto(`/events/${event.id}`);

  const originalUrl = page.url();

  await page.getByLabel("Seats").fill("4");
  await page.getByRole("button", { name: "Book" }).click();

  await expect(page.getByText("You can book at most 3 seats.")).toBeVisible();

  await expect(page).toHaveURL(originalUrl);

  expect(bookingRequests).toHaveLength(0);
});

test("D4: booking the same event twice is refused", async ({
  page,
  createEvent,
}) => {
  const event = await createEvent({ capacity: 5 });

  await page.goto(`/events/${event.id}`);

  // First booking
  await page.getByLabel("Seats").fill("1");
  await page.getByRole("button", { name: "Book" }).click();

  await expect(page).toHaveURL(/\/my-bookings$/);

  // Return to the same event and try again.
  await page.goto(`/events/${event.id}`);
  await page.getByLabel("Seats").fill("1");
  await page.getByRole("button", { name: "Book" }).click();

  await expect(page.getByRole("alert")).toContainText(
    "You already booked this event",
  );
});
