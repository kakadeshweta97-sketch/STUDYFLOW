# STUDYFLOW — Student Task & Productivity Management System

STUDYFLOW is a full-stack student task, assignment, calendar, and productivity tracking web application built with React, Express.js, JWT authentication, bcrypt password hashing, and MongoDB/Mongoose (with automatic local persistent SQLite fallback when `MONGODB_URI` is not configured).

## Features

- **Landing Page**: Overview of capabilities, workflow, student benefits, and validated contact form.
- **Authentication & Security**:
  - Registration with full name, email validation, password strength rules, duplicate email prevention, and bcrypt hashing (`12` rounds).
  - JWT authentication stored in `HttpOnly` cookies (`SameSite=None; Secure; Partitioned` on HTTPS, `SameSite=Lax` on local HTTP) plus CSRF origin verification.
  - Strict user-ownership isolation on every backend endpoint.
- **Student Dashboard**:
  - Live database metrics (Total, Pending, Completed, Overdue, Today's Tasks), completion percentage, weekly productivity chart, today's tasks, upcoming deadlines, and recent activity feed.
- **Task Management**:
  - Full CRUD (`Pending`, `In Progress`, `Completed`) with categories (`Assignment`, `Study`, `Examination`, `Project`, `Personal`, `Other`), priorities, notes, search, multi-filters, and sorting.
- **Assignment Management**:
  - Subject-wise assignments (`Not Started`, `In Progress`, `Submitted`), overdue highlighting, subject filtering, deadline sorting, and separate pending/submitted sections.
- **Calendar & Deadlines**:
  - Monthly and weekly calendar views displaying task due dates and assignment deadlines with interactive date selection.
- **Productivity & Analytics**:
  - Live Recharts visualizations for daily completion, completed vs. pending breakdown, weekly trends, and category distribution.
- **Profile & Settings**:
  - Update full name, toggle Light/Dark mode, configure in-app deadline reminders, and change password securely.

## Project Structure

```
STUDYFLOW/
├── backend/
│   ├── config/db.ts              # MongoDB/Mongoose + local persistent SQLite adapter
│   ├── controllers/              # Auth, Tasks, Assignments, Dashboard, Notifications, Users
│   ├── middleware/               # JWT auth middleware & error handler
│   ├── models/                   # Mongoose schemas (User, Task, Assignment, Notification, Activity)
│   ├── routes/                   # Express REST API routes
│   ├── services/store.ts         # Unified repository layer
│   ├── utils/                    # JWT helpers & input validators
│   └── app.ts                    # Express application factory
├── src/
│   ├── assets/images/            # Editorial workspace assets
│   ├── components/               # Reusable modals, brand mark, dialogs
│   ├── context/                  # AuthContext & ToastContext
│   ├── layouts/                  # Responsive DashboardLayout
│   ├── pages/                    # Landing, Login, Register, Dashboard, Tasks, Assignments, Calendar, Productivity, Profile
│   ├── services/api.ts           # Typed Fetch API client
│   ├── types/                    # Shared TypeScript interfaces
│   ├── utils/dates.ts            # Date formatting helpers
│   ├── App.tsx                   # React Router & route guards
│   ├── index.css                 # Tailwind CSS v4 styles
│   └── main.tsx
├── server.ts                     # Express + Vite server entry point (port 3000)
├── .env.example
└── package.json
```

## Local Setup & Running

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and optionally set `MONGODB_URI` to your MongoDB Atlas or local MongoDB connection string:
   ```env
   MONGODB_URI="mongodb://127.0.0.1:27017/studyflow"
   ```
   *(If `MONGODB_URI` is left empty, STUDYFLOW automatically initializes a persistent local database at `./data/studyflow.db` so the application runs immediately.)*

3. **Start the development server** (runs Express API + Vite frontend on port `3000`):
   ```bash
   npm run dev
   ```

4. **Build and run for production**:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```
