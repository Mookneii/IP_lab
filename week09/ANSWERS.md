# Week 09 answers

1. Prisma's `contains` builds a parameterized query: the database receives the SQL statement separately from the search text, so characters in the search remain data rather than SQL syntax. The hand-written query interpolated the search directly into the SQL string, so the database parsed attacker-controlled characters as part of the statement.

2. `whitelist: true` keeps properties that have validation decorators on the DTO; `role` had `IsOptional` and `IsIn`, so it was considered an allowed field. Removing `role` from `RegisterDto` means it has no validation metadata, and `forbidNonWhitelisted: true` now rejects a request that includes it.

3. Browsers do not automatically attach an `Authorization` bearer token to cross-site form requests, so an attacker’s page cannot make the victim’s browser authenticate that request with the token. If the token were stored in a cookie, browsers would attach it automatically; use `Secure`, `HttpOnly`, and an appropriate `SameSite` policy, plus CSRF tokens or origin checks where needed.

4. CORS tells browsers which web origins may read a response, so the evil page receives a response it cannot access through browser JavaScript. CORS does not stop the request from reaching the API, and it does not block command-line clients or replace authentication, authorization, and CSRF protections.

5. If Nginx is the only trusted proxy and Express sees every request as `127.0.0.1`, the rate limiter may count all users as one client and make them share a limit. Configure Express to trust only the known proxy hop (for example, `app.set('trust proxy', 1)`) and have Nginx set the forwarded client IP header correctly, so the limiter can use each client’s address safely.
