# Expense Tracker

A full-stack expense tracking application built with React, Node.js, Express, and PostgreSQL. It allows users to manage their income and expenses and view financial summaries through a dashboard.

## Live Demo

- **Frontend:** [https://expense-tracker-tau-roan-42.vercel.app](https://expense-tracker-tau-roan-42.vercel.app)
- **Backend API:** [https://expense-tracker-api-yzww.onrender.com](https://expense-tracker-api-yzww.onrender.com)

## Tech Stack

### Frontend

- React
- Vite
- JavaScript
- CSS

### Backend

- Node.js
- Express.js
- PostgreSQL
- `pg` (node-postgres)
- JSON Web Tokens (JWT)
- bcrypt
- Zod

### Database

- PostgreSQL
- Neon

### Deployment

- Vercel — Frontend
- Render — Backend
- Neon — Database hosting

## Features

- User registration and login.
- Authentication using JWT.
- Password hashing with bcrypt.
- Add and manage income transactions.
- Add and manage expense transactions.
- Categorize transactions using predefined categories.
- View financial summaries on the dashboard.
- View monthly financial summaries.
- Input validation using Zod.
- Centralized error handling on the backend.

## Project Structure

```text
Expense Tracker/
│
├── frontend/                 # React frontend
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       └── utils/
│
├── sql-backend/              # PostgreSQL backend (primary)
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   └── validators/
│
├── backend/                  # Legacy MongoDB backend
│
└── README.md
```

## Architecture

The application follows a client-server architecture.

- The React frontend communicates with the Express backend through REST APIs.
- The backend handles authentication, request validation, business logic, and database operations.
- PostgreSQL stores user, category, and transaction data.
- The frontend and backend are deployed independently.

## API Overview

The backend exposes versioned REST API endpoints under `/api/v1`.

| Route Prefix | Description |
|---|---|
| `/api/v1/users` | User authentication and account operations |
| `/api/v1/category` | Predefined transaction categories |
| `/api/v1/transactions` | Transaction management and financial summaries |

The API also exposes a root endpoint (`GET /`) to check whether the server is running.

See [API Documentation](docs/API.md) for detailed endpoint information.

## Database

The PostgreSQL database currently uses the following main tables:

| Table | Purpose |
|---|---|
| `users` | Stores user account information |
| `categories` | Stores predefined transaction categories shared across users |
| `transactions` | Stores income and expense records |

The backend uses raw SQL queries through the `pg` library instead of an ORM.

## Local Development

### Prerequisites

- Node.js
- npm
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/RoshanSharmaCode/Expense-Tracker.git
cd Expense-Tracker
```

### 2. Set up the backend

```bash
cd sql-backend
npm install
```

Create a `.env` file inside `sql-backend/`:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
node server.js
```

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside `frontend/`:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at the local Vite development URL.

## Legacy Backend

The `backend/` directory contains the original MongoDB-based backend implementation.

The current live application uses the PostgreSQL backend located in `sql-backend/`. The original backend is retained in the repository as a legacy implementation.

## Future Improvements

- Add automated backend tests.
- Improve reporting and financial analytics.
- Expand transaction filtering and search capabilities.
- Improve application performance and user experience.
