# Deployment Guide

This document explains how to deploy the Expense Tracker application using **Neon PostgreSQL**, **Render**, and **Vercel**.

## 1. Deployment Architecture

The application uses three services:

| Service | Platform | Purpose |
|---|---|---|
| Frontend | Vercel | Hosts the React application |
| Backend | Render | Hosts the Express.js REST API |
| Database | Neon | Hosts the PostgreSQL database |

### Live Application

- **Frontend:** https://expense-tracker-tau-roan-42.vercel.app
- **Backend API:** https://expense-tracker-api-yzww.onrender.com

## 2. Database Deployment (Neon)

The application uses [Neon](https://neon.com/) to host its PostgreSQL database.

### Setup

1. Create a Neon account.
2. Create a new PostgreSQL project.
3. Create or select the database for the application.
4. Copy the database connection string from the Neon dashboard.
5. Add the connection string to the backend environment variables as `DATABASE_URL`.

### Environment Variable

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string provided by Neon |

The backend uses the `pg` package and a connection pool to communicate with the database.

## 3. Backend Deployment (Render)

The Express.js backend is deployed on [Render](https://render.com/).

### Deployment Configuration

Create a new Web Service and connect your GitHub repository.

Use the following configuration:

| Setting | Value |
|---|---|
| Root Directory | `sql-backend/` |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |

### Environment Variables

Configure the following environment variables in the Render dashboard:

| Variable | Description |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `JWT_EXPIRES_IN` | JWT token expiration duration |
| `FRONTEND_URL` | Deployed Vercel frontend URL |
| `NODE_ENV` | `production` |

Render automatically provides the `PORT` environment variable. The Express server uses this port when running in production.

### Backend URL

After successful deployment, Render provides a public URL for the backend API:

https://expense-tracker-api-yzww.onrender.com

The root endpoint can be accessed at:

`GET /`

It returns a message confirming that the Expense Tracker API is running.

## 4. Frontend Deployment (Vercel)

The React frontend is deployed on [Vercel](https://vercel.com/).

### Deployment Configuration

Import your GitHub repository into Vercel and configure the following settings:

| Setting | Value |
|---|---|
| Root Directory | `frontend/` |
| Framework Preset | Vite |
| Install Command | `npm install` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### Environment Variables

Add the following environment variable in the Vercel project settings:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://expense-tracker-api-yzww.onrender.com` |

The frontend uses `VITE_API_URL` to determine the backend API base URL.

After adding or changing environment variables, redeploy the frontend for the changes to take effect.

### Frontend URL

The deployed application is available at:

https://expense-tracker-tau-roan-42.vercel.app

## 5. CORS Configuration

The backend uses the Express CORS middleware to control which origins can access the API.

The allowed origins include:

- `http://localhost:5173` for local frontend development.
- The deployed frontend URL configured through `FRONTEND_URL`.

Only requests from the configured origins are allowed by the CORS policy.

## 6. Deployment Workflow

The deployment workflow is:

1. Push the latest code changes to GitHub.
2. Render detects backend changes and deploys the backend.
3. Vercel detects frontend changes and builds and deploys the frontend.
4. The frontend communicates with the backend using `VITE_API_URL`.
5. The backend connects to the Neon PostgreSQL database using `DATABASE_URL`.

Both Render and Vercel can be configured to deploy automatically when changes are pushed to the connected GitHub branch.

## 7. Important Deployment Considerations

- Keep sensitive environment variables out of the Git repository.
- Never commit `.env` files containing database credentials or JWT secrets.
- Configure production environment variables through the respective hosting dashboards.
- Ensure `FRONTEND_URL` matches the deployed frontend origin so that CORS requests are accepted.
- Ensure `VITE_API_URL` points to the correct backend URL.
- Redeploy the frontend after modifying Vercel environment variables.
- Use a strong, private value for `JWT_SECRET`.
- Keep the Neon database connection string private.

## 8. Updating the Deployed Application

To deploy updates:

1. Make the required code changes locally.
2. Test the application and API endpoints.
3. Commit and push the changes to GitHub.
4. Check the deployment status in Render and Vercel.
5. Verify that the deployed frontend and backend are working correctly.

---

**Deployment Stack:** Neon PostgreSQL · Render · Vercel
