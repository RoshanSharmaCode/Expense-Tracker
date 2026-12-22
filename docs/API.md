# API Documentation

Base URL:

```text
http://localhost:3000/api/v1
```

Production URL:

```text
https://expense-tracker-api-yzww.onrender.com/api/v1
```

All request and response bodies use JSON unless otherwise specified.

## Authentication

Protected endpoints require a JWT access token in the `Authorization` header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 1. User Routes

Base path: `/users`

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/register` | No | Register a new user |
| POST | `/login` | No | Authenticate a user |
| GET | `/me` | Yes | Fetch the current user's details |
| POST | `/profile` | Yes | Update the user's profile |
| POST | `/password` | Yes | Update the user's password |

## 2. Category Routes

Base path: `/category`

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/` | No | Fetch all predefined categories |

Categories are predefined and shared across users. There is no category creation endpoint.

## 3. Transaction Routes

Base path: `/transactions`

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/create` | Yes | Create a transaction |
| GET | `/` | Yes | Fetch all transactions for the authenticated user |
| GET | `/summary` | Yes | Fetch transaction summary |
| GET | `/monthly-summary` | Yes | Fetch monthly transaction summary |
| GET | `/:id` | Yes | Fetch a single transaction |
| PATCH | `/update/:id` | Yes | Update a transaction |
| DELETE | `/delete/:id` | Yes | Delete a transaction |

## Request Validation

Request validation is implemented using Zod.

- User registration, login, profile updates, and password updates have dedicated validation schemas.
- Transaction creation and updates use the transaction validation schema.
- Transaction IDs are validated through a dedicated parameter schema.
- Invalid requests are handled by the validation middleware before reaching the corresponding controller.

## Error Handling

The backend uses centralized error-handling middleware.

Errors are passed through the application's error-handling flow, allowing consistent handling of application and unexpected errors.

## Notes

- Protected routes require a valid JWT.
- Transactions are associated with the authenticated user.
- Categories are predefined and shared across users.
- Transaction creation uses a database transaction to maintain consistency.
