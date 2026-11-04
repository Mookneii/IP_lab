# Week 6 – Answers

## Explain It

### 1. DELETE /events/2 returns 204 and the second call returns 404. Is DELETE still idempotent?

Yes, DELETE is still idempotent. Idempotent means that performing the same request multiple times has the same final effect as performing it once. The first request deletes the event and returns 204, while the second request returns 404 because the event no longer exists. In both cases, the event remains deleted, so the final state is the same.

### 2. The Vue app on port 5173 calls the API on port 3000. Which program blocks the response when CORS is not configured, and why can curl read it anyway?

The browser blocks the Vue app from accessing the API response because of its Same-Origin Policy and CORS security rules. Port 5173 and port 3000 are different origins, so the API must allow the frontend origin through CORS configuration. However, curl can read the response because it is a command-line HTTP client and does not enforce browser CORS security restrictions.

### 3. EventsController never writes new EventsService(). Who creates the service, when, and how many are created?

NestJS creates the EventsService through its Dependency Injection (DI) system. When the application starts, NestJS reads the providers registered in EventsModule and creates the service instance. Normally, one instance is created per application context because the default provider scope is singleton, and NestJS injects that same instance wherever it is needed.

### 4. A client sends { "title": "Pitch Night", ..., "booked": 50 }. Which line of code refuses it, and what would happen to booked without it?

The `forbidNonWhitelisted: true` option in the ValidationPipe inside `src/setup.ts` refuses the request because `booked` is not an allowed property in CreateEventDto. The `whitelist: true` option identifies properties that are not decorated in the DTO, while `forbidNonWhitelisted: true` makes the API return a 400 Bad Request instead of silently removing them. Without this protection, a malicious client could try to set `booked` directly, potentially changing the booking count.

### 5. Why is the “not enough seats” rule in BookingsService and not in BookingsController or only in the Vue form?

The booking rule belongs in BookingsService because it contains the application's business logic and controls the available seats on the server. The controller should only receive requests and call the service, while the Vue form provides user-friendly validation. Server-side validation is necessary because clients can bypass frontend checks or send requests directly using tools like Postman or curl. Keeping the rule in the service ensures that every client follows the same booking rules.