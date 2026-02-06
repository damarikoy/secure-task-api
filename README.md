Secure Task Management API
Overview
This project implements a Secure Task Management API using Node.js, Express, and MongoDB.
It allows users to register, authenticate, and manage private tasks with strict access control and security measures.
The API is containerized with Docker and tested using Postman.

Features
User registration, login, logout, and profile retrieval

Secure password storage with bcrypt

JWT-based authentication and role-based authorization (user and admin)

CRUD operations for tasks: create, read, update, delete

Input validation and error handling

Security controls: rate limiting, Helmet middleware, generic error messages

Technology Stack
Node.js  + Express

MongoDB (native operations: find, insertOne, updateOne, deleteOne)

JWT for authentication

bcrypt for password hashing

Docker and docker-compose

Postman for testing

Project Structure
Код
src/
  app.js
  db.js
  routes/
    auth.js
    tasks.js
  controllers/
    authController.js
    taskController.js
  middleware/
    authMiddleware.js
    errorHandler.js
Dockerfile
docker-compose.yml
.env
Environment Variables
Create a .env file in the project root:

MONGO_URI=mongodb://mongo:27017/sta4
PORT=3000
JWT_SECRET=yourStrongSecretKeyHere
Running with Docker
Build and start containers:

docker-compose up --build
Check running containers:

docker ps
You should see:

sta4-api (Node.js server on port 3000)

sta4-mongo (MongoDB on port 27017)

Open in browser:
http://localhost:3000
Response: Secure Task API is running

API Endpoints
Authentication
POST /auth/register — Register new user

POST /auth/login — Login and receive JWT

POST /auth/logout — Logout (invalidate token)

GET /auth/me — Get current user

Tasks
POST /tasks — Create a task (requires authentication)

GET /tasks — Get all tasks of logged-in user

GET /tasks/:id — Get task by ID

PATCH /tasks/:id — Update task status (owner or admin only)

DELETE /tasks/:id — Delete task (owner or admin only)

Security Measures
Passwords hashed with bcrypt

JWT tokens with expiration

Rate limiting on authentication routes

Helmet middleware for secure HTTP headers

Validation for required fields (title, description)

Generic error messages to prevent account enumeration

Testing
Postman collection included: secure_task_api.postman_collection.json

Demonstrates:

Authentication flow

Authorization checks (owners vs non-owners)

Validation failures

Error handling with correct status codes

Deliverables
Source code repository

README documentation

Postman collection export

Dockerfile and docker-compose.yml

Security Summary
The API implements several security measures to protect user data and ensure safe access. Passwords are hashed with bcrypt before storage, preventing plaintext exposure. Authentication is handled with JWT tokens that include expiration to reduce misuse. Rate limiting is applied to authentication endpoints to mitigate brute-force attacks. Input validation ensures required fields are present and sanitized, while Helmet middleware secures HTTP headers. Error messages are generic to avoid leaking sensitive information, and role-based authorization enforces strict access control between regular users and administrators.