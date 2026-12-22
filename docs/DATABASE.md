# Database Documentation

## Overview

The application uses PostgreSQL as its relational database.

The backend connects to PostgreSQL using the `pg` (node-postgres) library and a connection pool. SQL queries are executed directly without an ORM.

The database contains three main tables:

- `users`
- `categories`
- `transactions`

## Database Relationships

The logical relationships between the tables are:

- A user can have multiple transactions.
- Each transaction belongs to one user.
- Each transaction references one category.
- Categories are predefined and shared across all users.

```mermaid
erDiagram
    USERS ||--o{ TRANSACTIONS : creates
    CATEGORIES ||--o{ TRANSACTIONS : classifies

    USERS {
        uuid id
        string name
        string email
        string password
        timestamp created_at
    }

    CATEGORIES {
        int id
        string name
        string type
    }

    TRANSACTIONS {
        int id
        uuid user_id
        int category_id
        string title
        decimal amount
        timestamp created_at
    }
```

*Note: The diagram illustrates the logical structure. Confirm the actual column types and constraints against the database schema.*

## Tables

### 1. Users

Stores registered user account information.

| Column | Purpose |
|---|---|
| `id` | User identifier |
| `name` | User's name |
| `email` | User's email address |
| `password` | Hashed password |
| `created_at` | Account creation timestamp |

Passwords are hashed using bcrypt before being stored.

### 2. Categories

Stores predefined transaction categories.

| Column | Purpose |
|---|---|
| `id` | Category identifier |
| `name` | Category name |
| `type` | Transaction type (`income` or `expense`) |

Categories are global and shared across users. Users can retrieve the available categories, but the application does not expose category creation or modification endpoints.

### 3. Transactions

Stores income and expense records.

| Column | Purpose |
|---|---|
| `id` | Transaction identifier |
| `user_id` | User who owns the transaction |
| `category_id` | Referenced category |
| `title` | Transaction title |
| `amount` | Transaction amount |
| `created_at` | Transaction creation timestamp |

The category's `type` determines whether a transaction contributes to income or expense totals.

## Financial Calculations

### Overall Summary

The backend calculates:

```text
Balance = Total Income - Total Expenses
```

Income and expenses are calculated by joining `transactions` with `categories` and grouping amounts according to the category type.

`COALESCE` is used to return zero when there are no matching transactions.

### Monthly Summary

Monthly summaries use PostgreSQL's `DATE_TRUNC('month', created_at)` to group transactions by month.

Each monthly result contains:

- Month
- Total income
- Total expenses

Results are ordered by month in descending order.

## Database Transactions

Creating a transaction uses an explicit PostgreSQL transaction:

1. Acquire a database client from the connection pool.
2. Execute `BEGIN`.
3. Insert the transaction.
4. Calculate the updated financial summary.
5. Execute `COMMIT`.
6. Execute `ROLLBACK` if an error occurs before committing.
7. Release the database client.

This ensures the transaction creation and its associated summary calculation are handled within the same database transaction.

## Security and Data Isolation

- SQL queries use parameterized values to reduce SQL injection risks.
- Transaction queries are scoped to the authenticated user's ID.
- Passwords are stored as bcrypt hashes rather than plaintext.
- Authentication is enforced through JWT-protected routes.

## Database Connection

The backend uses a PostgreSQL connection pool configured through the `DATABASE_URL` environment variable.

```javascript
import { Pool } from "pg";

const con = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export default con;
```
