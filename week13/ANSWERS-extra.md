# Week 12 extra answers

1. **202 Accepted** means the server accepted the request for processing, but the print job has not necessarily finished; the response can point to the job’s status resource. If the request waited for printing, the browser and server would hold the request open for the whole print operation, making the user wait and risking a timeout or dropped connection even though printing might continue.

2. If the page fetched the list before opening the stream, a job added or changed in the gap could be missing or stale, since the stream only sends changes that happen after it is open. The store compares `version` so a delayed older list or event cannot overwrite a newer job state already received.

3. SSE fits because the browser only needs a one-way feed of job updates from the server, while normal HTTP requests already let it submit or cancel jobs. WebSockets would make sense for a feature needing continuous two-way communication, such as a live operator console sending printer controls and receiving status over the same connection.

4. Exponential backoff gives a failing mail server time to recover and avoids flooding it with immediate retries. If 200 jobs all retry at once, they can overload the recovering server; increasing delays spreads the attempts over time and reduces that thundering herd.

5. The three waiting jobs are held only in the in-memory store, so an API restart loses them (along with their progress and statuses). A durable queue such as BullMQ with Redis stores jobs outside the API process, allowing them to survive restarts and be picked up by a worker afterward, with queue features such as retry handling.
