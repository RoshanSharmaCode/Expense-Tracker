# Database Documentation

## Overview

The application uses PostgreSQL as its relational database.

The backend connects to PostgreSQL using the `pg` (node-postgres) library and a connection pool. SQL queries are executed directly without an ORM.

The database contains three tables:

- `users`
- `categories`
- `transactions`

## Database Relationships

```mermaid
erDiagram
    USERS ||--o{ TRANSACTIONS : creates
    CATEGORIES ||--o{ TRANSACTIONS : classifies

    USERS {
        uuid id PK
        varchar name
        varchar email UK
        varchar password
        timestamp created_at
    }

    CATEGORIES {
        integer id PK
        varchar name
        varchar type
    }

    TRANSACTIONS {
        integer id PK
        uuid user_id FK
        integer category_id FK
        varchar title
        numeric amount
        timestamp created_at
    }
```

- One user can have multiple transactions.
- Each transaction belongs to one user.
- Each transaction references one category.
- Categories are predefined and shared across all users.

## Tables

### 1. Users

Stores registered user account information.

| Column | Data Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key, generated using `gen_random_uuid()` |
| `name` | VARCHAR(100) | NOT NULL |
| `email` | VARCHAR(255) | NOT NULL, UNIQUE |
| `password` | VARCHAR(255) | NOT NULL |
| `created_at` | TIMESTAMP | Defaults to `CURRENT_TIMESTAMP` |

**Indexes and constraints:**
- `users_pkey`: Primary key on `id`.
- `users_email_key`: Unique constraint on `email`.

Passwords are hashed using bcrypt before being stored.

### 2. Categories

Stores predefined transaction categories.

| Column | Data Type | Constraints |
|---|---|---|
| `id` | INTEGER | Primary key, auto-incrementing |
| `name` | VARCHAR(100) | NOT NULL |
| `type` | VARCHAR(20) | NOT NULL, defaults to `expense` |

**Constraints:**
- `categories_pkey`: Primary key on `id`.
- `categories_type_check`: Allows only `income` or `expense`.

Categories are global and shared across users. The application exposes an endpoint to retrieve categories but does not expose category creation or modification endpoints.

### 3. Transactions

Stores income and expense records.

| Column | Data Type | Constraints |
|---|---|---|
| `id` | INTEGER | Primary key, auto-incrementing |
| `user_id` | UUID | NOT NULL, foreign key referencing `users(id)` |
| `category_id` | INTEGER | NOT NULL, foreign key referencing `categories(id)` |
| `title` | VARCHAR(255) | NOT NULL |
| `amount` | NUMERIC(10,2) | NOT NULL, must be greater than zero |
| `created_at` | TIMESTAMP | NOT NULL, defaults to `CURRENT_TIMESTAMP` |

**Indexes and constraints:**
- `transactions_pkey`: Primary key on `id`.
- `idx_transactions_category_id`: Index on `category_id`.
- `idx_transactions_user_id`: Index on `user_id`.
- `transactions_amount_check`: Ensures `amount > 0`.
- `transactions_user_id_fkey`: Foreign key referencing `users(id)`.
- `transactions_category_id_fkey`: Foreign key referencing `categories(id)`.

## Financial Calculations

### Overall Summary

The backend calculates the user's financial summary using:

```text
Balance = Total Income - Total Expenses
```

Income and expenses are calculated by joining `transactions` with `categories` and grouping amounts according to the category type.

`COALESCE` ensures that missing totals are returned as zero.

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

This keeps transaction creation and its associated summary calculation within the same database transaction.

## Security and Data Isolation

- SQL queries use parameterized values to reduce SQL injection risks.
- Transaction queries are scoped to the authenticated user's ID.
- Foreign keys maintain references between users, categories, and transactions.
- Database constraints enforce valid amounts and category types.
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
