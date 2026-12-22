# Application Architecture

## Overview

Expense Tracker follows a client-server architecture with a React frontend, an Express.js backend, and a PostgreSQL database.

The frontend communicates with the backend through REST APIs. The backend handles authentication, request validation, business logic, and database operations.

The PostgreSQL backend uses raw SQL queries through the `pg` library without an ORM.

## Technology Overview

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, Vite | User interface and API communication |
| Backend | Node.js, Express.js | API routing and application logic |
| Authentication | JWT, bcrypt | User authentication and password hashing |
| Validation | Zod | Request data validation |
| Database | PostgreSQL | Persistent application data |
| Database Driver | `pg` | PostgreSQL connection pooling and SQL queries |

## Architecture Diagram

```mermaid
flowchart TD
    A[React Frontend] -->|HTTP Requests| B[Express Server]
    B --> C[CORS and JSON Middleware]
    C --> D[API Routes]

    D --> E[Authentication Middleware]
    E --> F[Request Validation Middleware]
    F --> G[Controllers]

    G --> H[PostgreSQL Connection Pool]
    H --> I[(PostgreSQL Database)]

    G --> J[JSON Response]
    G -->|Errors via next| K[Centralized Error Handler]
    K --> L[Error Response]
```

*Authentication and validation middleware are applied according to each route's requirements.*

## Backend Structure

The PostgreSQL backend is organized into the following directories:

| Directory | Responsibility |
|---|---|
| `config/` | Database connection configuration |
| `controllers/` | Request handling and business logic |
| `middleware/` | Authentication, validation, and error handling |
| `routes/` | API endpoint definitions |
| `utils/` | Reusable utilities and application error class |
| `validators/` | Zod validation schemas |

### Request Flow

A typical protected API request follows these steps:

1. The React frontend sends an HTTP request to the Express backend.
2. Express applies CORS and JSON parsing middleware.
3. The request reaches the appropriate API router.
4. Protected routes pass through authentication middleware.
5. Request validation middleware validates the incoming data where configured.
6. The controller executes the required business logic.
7. The controller communicates with PostgreSQL through the connection pool.
8. The backend sends a JSON response to the frontend.

If an error occurs, it is passed to the centralized error-handling middleware.

## Authentication Flow

The application uses JWT-based authentication.

### Registration

1. The user submits registration details.
2. The registration request is validated using Zod.
3. The backend checks whether the email address already exists.
4. The password is hashed using bcrypt.
5. The user is inserted into the PostgreSQL database.

### Login

1. The user submits their email and password.
2. The login request is validated.
3. The backend retrieves the user using their email address.
4. bcrypt compares the submitted password with the stored password hash.
5. A JWT is generated and returned after successful authentication.

### Protected Requests

1. The frontend sends the JWT in the `Authorization` header.
2. The authentication middleware protects the requested endpoint.
3. The authenticated user's information is made available to the controller.
4. The controller uses the authenticated user's ID when accessing user-specific data.

## Database Access

The backend uses a PostgreSQL connection pool configured in `config/db.js`.

The `pg` library executes parameterized SQL queries directly against the database.

Database access is handled inside controllers, where queries retrieve, insert, update, and delete application data.

No ORM is used.

## Error Handling

The backend uses centralized error handling.

- Controllers pass errors to Express using `next(error)`.
- `AppError` provides a reusable application error structure.
- The error-handling middleware processes errors and sends responses.

This keeps error handling separate from the main controller logic.

## Data Isolation

Transactions are associated with their respective users through the `user_id` column.

Protected transaction queries use the authenticated user's ID to restrict access to their own records.

Categories are predefined and shared across all users.

## Deployment Architecture

The application is deployed using separate services:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL

The frontend communicates with the deployed backend through its configured API URL. The backend connects to the PostgreSQL database using the `DATABASE_URL` environment variable.
