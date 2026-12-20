Debugging Report

Bug 1
Problem: Requests to the root route (GET /) bypassed requestLogger and express.json().
Diagnosis: app.get("/", ...) was registered before app.use(requestLogger) and app.use(express.json()) in server.js, and Express executes middleware in top-to-bottom order.
Fix: Moved app.use(requestLogger) and app.use(express.json()) above app.get("/", ...).
Verification: Started the server, loaded http://localhost:3000/, and confirmed GET / logged in the terminal.
AI Used? No

Bug 2
Problem: GET /api/courses failed to return the list of course documents from MongoDB.
Diagnosis: Course.find() in server.js was missing await, so it returned an unresolved Mongoose Query object instead of the resolved array of documents.
Fix: Added await before Course.find().
Verification: Visited http://localhost:3000/api/courses and verified it returned a JSON array containing all three seeded courses.
AI Used? Yes
If yes, how did AI help? AI identified that Course.find() is asynchronous and required await before sending the result with res.json().

Bug 3
Problem: GET /api/courses/:id returned an array containing a course instead of a single course object.
Diagnosis: The route used Course.find({ _id: req.params.id }), which returns an array of matching documents rather than a single object.
Fix: Replaced Course.find({ _id: req.params.id }) with Course.findById(req.params.id).
Verification: Tested http://localhost:3000/api/courses/6b2861783b1e19e7d7d7a931 in the browser and confirmed it returned a single JSON object.
AI Used? Yes
If yes, how did AI help? AI pointed out the difference between Course.find() and Course.findById() and helped me refine my code comment explaining why the change fixes the issue.

Bug 4
Problem: GET /api/course/:title returned null even when requesting an existing course title.
Diagnosis: The route path defined :title, but the query referenced req.params.courseName, which evaluated to undefined.
Fix: Changed req.params.courseName to req.params.title in Course.findOne().
Verification: Loaded http://localhost:3000/api/course/HTML%20and%20CSS in the browser and confirmed it returned the matching course object.
AI Used? Yes
If yes, how did AI help? AI caught the parameter mismatch between :title in the route path and req.params.courseName in the handler.

Bug 5
Problem: POST /api/courses allowed courses with 7–9 units to pass validation instead of limiting units to 1–6.
Diagnosis: body("units").isInt({ min: 1, max: 9 }) had max set to 9 instead of 6.
Fix: Changed max: 9 to max: 6 in body("units").isInt({ min: 1, max: 6 }).
Verification: Updated the validation rule in server.js and confirmed that express-validator now enforces the 1–6 unit range before creating a course.
AI Used? No

AI Reflection
Using AI as a debugging assistant worked best when I shared a small code snippet and asked why a specific route failed instead of asking for a full-file rewrite. One useful AI suggestion was replacing Course.find({ _id: req.params.id }) with Course.findById(req.params.id) so the endpoint would return a single course object instead of an array. Before accepting that suggestion, I checked that the old line was removed so const course would not be declared twice, wrote a comment explaining why findById() solved the issue, and verified the output in the browser with a seeded course ID. This confirmed that evaluating AI output and testing each fix individually kept the codebase clean and reliable.