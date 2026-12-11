# Answers

1. A fake `PrismaService` cannot reveal that a Prisma query is invalid for the real schema, or that the database constraint/migration is missing or incorrect. Integration tests against a real test database catch those issues; API end-to-end tests also catch wiring problems across the HTTP, service, and database layers.

2. The e2e tests use a separate database so test writes cannot damage development or real data. Resetting it before each test gives every test the same known starting state, and running one file at a time prevents tests from changing that shared database concurrently and interfering with each other.

3. Two requests can both run the lookup before either creates a booking, so each sees “no booking” and both proceed; this is a race condition. The database’s unique constraint on `(userId, eventId)` is checked atomically when each insert happens, so only one insert can succeed and the other is rejected.

4. No: 100% coverage means the tests executed every measured line or branch, not that they checked every possible behavior. For example, tests might execute the over-capacity booking branch but fail to notice that its error reports a negative number of seats left when existing bookings already exceed capacity.

5. Checking the API request and the rendered page tests the behavior users and other systems rely on, without tying the test to internal variable names or implementation details. The component can then be refactored while the tests still verify that it sends the right booking data and shows the right result.
