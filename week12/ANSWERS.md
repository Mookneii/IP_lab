Week 12 — Answers
1. Why do findMany and count run in one transaction? What could go wrong if they did not?
   They run in one transaction so the event list and its total count are read together as one database operation. Without that, another user could add or delete an event between the two queries, so the page might show a list whose items do not match the reported total.
2. A client sends sort=passwordHash. What would happen without the @IsIn check?
   Without @IsIn, an unapproved sort field could pass validation and reach the database query's orderBy option. That could let clients sort by an internal or sensitive field such as passwordHash, even though that field should not be part of the public API.
3. Name three ways to tell a file's type: the file name, the Content-Type header, the first bytes. Which can the client fake, and which does our API trust?
   The file extension/name and the Content-Type header are both supplied by the client, so a client can fake them. The API checks the file's signature (the first bytes, also called its magic bytes) to determine the actual format, rather than trusting the name or header alone.
4. Why does the request logger not log request bodies or the Authorization header?
   Request bodies can contain passwords, personal information, or other private data, while the Authorization header can contain a bearer token that grants access to an account. Logging them could expose those secrets in log files, so the logger records request metadata instead.
5. The search box waits 300 ms before it asks the server, and the store ignores out-of-date answers. Describe the bug each one prevents.
   The 300 ms debounce prevents the search box from sending a new request for every keystroke when someone is typing quickly, reducing unnecessary requests. Ignoring out-of-date answers prevents a slower response to an older search from arriving later and replacing the results for the user's most recent search.