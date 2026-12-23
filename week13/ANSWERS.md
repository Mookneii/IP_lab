# Week 12 Practice Answers

### 1. Compare polling, Server-Sent Events and WebSockets for the live seat count. Which would you pick if you could not install socket.io, and why?

Polling repeatedly requests updates from the server at fixed intervals, which is simple but creates unnecessary HTTP requests. Server-Sent Events (SSE) allow the server to push updates to browsers over a persistent HTTP connection, while WebSockets support two-way communication. I would choose SSE because the server only needs to announce seat-count changes, and browsers do not need to send real-time messages back.

### 2. Data is still changed only with HTTP requests. The socket only announces changes. Give two reasons for this design.

First, HTTP requests make it easier to validate user permissions and handle booking errors using the existing API. Second, keeping database changes separate from WebSocket messages avoids inconsistent data and makes the application easier to maintain and test.

### 3. A forged token connects as anonymous. Which messages does it get, and which can it never get?

An anonymous client can receive public seat updates because the `seats` message is broadcast to all connected clients. It cannot receive private notifications because it has not joined an authenticated user's room.

### 4. The API runs on two servers behind a load balancer. Dara's booking is handled by server 1, and the organiser's socket is connected to server 2. What goes wrong, and what is the usual fix?

Server 1 broadcasts the booking update only to its own connected clients, so the organiser connected to server 2 does not receive the notification. The usual solution is to use a shared message adapter, such as the Socket.IO Redis adapter, so both servers can exchange messages.

### 5. The server restarts at 10:59 and the 11:00 reminder job never runs. What happens to the reminders? How would a job queue help?

The reminders scheduled for that time may be missed because the in-memory Cron job does not automatically remember missed executions. A persistent job queue can store scheduled jobs in a database or Redis and process pending jobs after the server restarts.