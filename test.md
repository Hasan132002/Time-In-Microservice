Act as a senior backend engineer and system designer.

I need you to design and implement a production-quality Time-Off Microservice using JavaScript (Node.js).

========================
CORE REQUIREMENTS
========================

Build a RESTful API for managing employee time-off (leave requests). The system should support:

1. Create a time-off request
2. Approve or reject a request
3. Cancel a request
4. View all requests for a user
5. View leave balance
6. Prevent overlapping or invalid requests
7. Enforce business rules (e.g., insufficient balance, invalid dates)

========================
TECHNICAL EXPECTATIONS
========================

- Use Node.js with Express (or Fastify)
- Use a database (MongoDB preferred, but flexible)
- Follow clean architecture principles (separation of concerns)
- Use proper folder structure:

  src/
    controllers/
    services/
    models/
    routes/
    middlewares/
    utils/

- Implement input validation (Joi or Zod)
- Add proper error handling (centralized error middleware)
- Use async/await and clean coding practices

========================
API DESIGN
========================

Design RESTful endpoints like:

POST   /time-off/request
PATCH  /time-off/:id/approve
PATCH  /time-off/:id/reject
DELETE /time-off/:id/cancel
GET    /time-off/user/:userId
GET    /time-off/balance/:userId

========================
BUSINESS LOGIC
========================

- Each user has a leave balance (e.g., 20 days)
- When a request is approved, deduct balance
- Prevent:
  - Requests exceeding balance
  - Overlapping date ranges
  - Past date requests (optional improvement)
- Status should be: pending, approved, rejected, cancelled

========================
SECURITY & QUALITY
========================

- Add basic authentication (JWT optional but preferred)
- Sanitize inputs
- Use environment variables
- Write clean, readable, maintainable code

========================
TESTING
========================

- Add basic unit tests (Jest preferred)
- Test key flows (create, approve, validation failures)

========================
README REQUIREMENTS
========================

Also generate a complete README.md including:
- Project overview
- Setup instructions
- Environment variables
- How to run the project
- API documentation (endpoints + examples)
- Design decisions and assumptions

========================
OUTPUT FORMAT
========================

- Provide full working code (multiple files with clear structure)
- Do NOT skip any important parts
- Code must be runnable
- Keep it clean and professional (like production-level)

========================
IMPORTANT
========================

Do NOT give a basic or beginner solution.
Think like a senior engineer.
Focus on scalability, readability, and maintainability.
donot write comments with code