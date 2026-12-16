# Week 10 Practice — Playwright Answers

**Project:** Campus Events  
**Topic:** End-to-end testing with Playwright

## Part A — Playwright tools

### A1. Codegen

Playwright Codegen records browser actions and generates Playwright code. I used it to search for `party` and open the **Welcome Party** event. I then cleaned up the generated steps and added assertions.

The test should verify that:

1. Searching for `party` displays only one event card.
2. The event page heading is **Welcome Party**.
3. The event's location is visible.

Codegen records actions, but it does not automatically add meaningful assertions. The generated code should therefore be reviewed and simplified.

## Part B — Locators and assertions

### B1. Category filter

I selected the **Sport** category and checked that exactly one event card was displayed. The **Football Friday** event was visible and **Git Workshop** was hidden.

### B2. Search with no results

I searched for text that does not match any event. I checked that the message **No events match your search.** appeared and that there were zero event cards.

### B3. Full event

I opened **Football Friday** and checked that its heading and the message **This event is full.** were visible. I also checked that the **Log in to book** link was not displayed.

### B4. Unknown routes and events

I visited an invalid page and checked for the **Page not found** heading. I used **Back to events** and checked that the URL returned to `/`. I also visited `/events/99999` and checked that an alert reported that event 99999 was not found.

## Part C — Login and saved authentication state

### C1. Empty login form

I recorded the requests sent by the page, submitted the empty login form, and checked the email and password validation messages. No request to an `/auth/` endpoint should be sent because the form is invalid.

### C2. Incorrect password

I used the `LoginPage` page object to submit a valid account email with an incorrect password. I checked that the alert displayed **Invalid email or password** and that the browser remained on `/login`.

### C3. Create a student account

I switched the login page to **Create an account** and registered a student using a unique email address. A unique email allows the test to run repeatedly without conflicting with an account created by an earlier run. I checked that the user returned to the home page, the new name appeared in the header, and the **Log out** button was visible.

### C4. Student access restriction

I opened `/events/new` while logged in as a student. I checked that the app redirected to `/?denied=1`, displayed **Only organisers can create events.**, and did not show the **New event** link.

### C5. Student authentication setup

The authentication setup logs in as the student and saves the browser's authentication state to `STATE.student`. Other tests can reuse this state instead of logging in again before every test.

### C6. Logout

I clicked **Log out** and checked that the **Log in** link appeared and the **My bookings** link disappeared. I then opened `/my-bookings` and checked that the app redirected to `/login?redirect=/my-bookings`.

## Part D — Booking, fixtures, and two users

### D1. Book seats

I created a new event with a capacity of five seats, opened its detail page, and booked two seats. I checked that the app navigated to **My bookings** and displayed the event with **2 seats**.

### D2. Cancel a booking

I booked three seats through the UI and opened **My bookings**. Before clicking **Cancel**, I handled the browser's confirmation dialog and accepted it. I checked that the booking row disappeared and used the organiser API fixture to verify that the event's booked-seat count returned to zero.

### D3. Request more seats than available

I created an event with a capacity of three and attempted to book four seats. I checked that the message **You can book at most 3 seats.** appeared, that the page stayed at the same URL, and that no booking POST request was sent.

### D4. Prevent duplicate bookings

I booked the event once, returned to its detail page, and attempted to book it again. I checked that the app displayed **You already booked this event**.

### D5. Organiser and student interaction

I used separate browser contexts with the organiser's and student's saved authentication states. The organiser created an event, and the student booked all available seats. I then checked from the organiser's browser that the event was full. Separate contexts allow the test to represent two different logged-in users.

## Part E — Network testing

### E1. Loading state

I intercepted the events API request and delayed it for 1.5 seconds before continuing it. I checked that **Loading...** appeared while the request was pending, that **Git Workshop** appeared after the response, and that the loading status disappeared.

### E2. Simulated booking conflict

I intercepted the booking POST request and returned a simulated HTTP 409 response with the message **Only 1 seat(s) left**. I checked that the error appeared in an alert and that the **Book** button became enabled again.

This test verifies how the frontend responds to a conflict response. Because the response is mocked, it does not prove that the real backend or database correctly enforces the seat limit.

### E3. Expired authentication token

I supplied an expired token through a manually defined Playwright `storageState`. I waited for the GET `/auth/me` response and checked that it returned HTTP 401. I also checked that the **Log in** link and event list remained visible and that the expired token was removed from local storage.

## Part F — Fixing flaky tests

### F1. Booking opens My bookings

**Problem:** `page.url()` reads the current URL immediately. Navigation may not have finished when the assertion runs.

**Fix:** Use Playwright's retrying URL assertion:

```ts
await expect(page).toHaveURL(/\/my-bookings$/);
```

### F2. Opening Git Workshop

**Problem:** `getByText('Workshop')` matched multiple elements, including the category option and event category labels. This caused a strict-mode violation.

**Fix:** Use a specific locator for the event link:

```ts
await page.getByRole('link', { name: 'Git Workshop' }).click();
```

### F3. Cancelling a booking

**Problem:** The app uses the browser's native `confirm()` dialog. The test must handle the dialog before clicking the Cancel button.

**Fix:** Accept the dialog and then wait for the booking row to disappear:

```ts
page.once('dialog', async dialog => {
  await dialog.accept();
});

await row.getByRole('button', { name: 'Cancel' }).click();
await expect(row).toBeHidden();
```

### F4. Creating an event

**Problem:** The test used a date in the past, so the event form did not submit successfully.

**Fix:** Use a future date, for example:

```ts
const futureDate = `${new Date().getFullYear() + 1}-03-15T18:00`;
await page.getByLabel('Starts at').fill(futureDate);
```

## Important Playwright concepts

### 1. Why use API setup with UI testing?

Using the API to prepare test data is faster and more reliable than creating every record through the UI. The test can then use the browser to verify the real user journey. For example, a fixture can create an event through the API, while the test books that event through the website.

### 2. Why can a mocked API test miss a bug?

A mocked API test checks how the frontend behaves when it receives a particular response. It does not necessarily test the real API URL, backend validation, database operations, or integration between services. A real end-to-end test can detect problems that a mocked response cannot.

### 3. What is the difference between `page.url()` and `toHaveURL()`?

`page.url()` returns the URL immediately. `expect(page).toHaveURL(...)` automatically retries until the expected URL appears or the assertion times out. The retrying assertion is usually more reliable after navigation.

### 4. Why can tests pass individually but fail when run together?

Tests may share data, depend on execution order, modify the same records, or compete for resources when running in parallel. Authentication state and incomplete cleanup can also cause interference. Tests should use isolated data and independent setup wherever possible.

### 5. What does the E2 mocked 409 test prove?

It proves that the frontend displays the expected error and restores the booking button when it receives an HTTP 409 response. It does not prove that the real backend correctly checks seat availability or stores bookings.

## Test execution record

Commands used during the lab:

```bash
npm run test:ui
npm run codegen
npx playwright show-report
npx playwright test browse
npx playwright test login
npx playwright test booking organiser
npx playwright test network
npx playwright test flaky
npx playwright test flaky --repeat-each=3 --workers=4
npx playwright test
```

The individual tests for Parts B–F passed during their targeted runs. The four Part F tests also passed three repeated runs (12 repeated test executions passed).

In the latest full-suite output available while preparing this document, 24 tests passed and A1 failed because the test's location locator did not match text on the event detail page. The exact location text still needs to be confirmed from the rendered page before finalising that assertion. Do not report the full suite as completely passing until A1 passes too.

## Part G — Applying end-to-end testing to my own project

For my own project, I can use Playwright to test important user journeys through the real browser and backend. I should prioritise the main features, such as signing in, creating or viewing a record, submitting a form, and checking that saved data appears correctly.

I can use API or fixture setup to create isolated test data, perform the important user actions through the UI, and verify the result. I should also test validation and permission restrictions, use unique test data, clean up records where appropriate, and run the suite more than once to identify flaky tests.
