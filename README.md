# IssueTrack – Smart Issue Management System

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) issue management platform built for the **Frigga Cloud Labs Technical Assessment**. Registered users can securely authenticate, report and track issues, monitor dashboard analytics, filter and search across records, manage priorities, and resolve issues with strict owner-based access control.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [System Architecture](#system-architecture)
5. [Folder Structure](#folder-structure)
6. [Prerequisites](#prerequisites)
7. [Installation & Setup](#installation--setup)
8. [Environment Variables](#environment-variables)
9. [Running Frontend & Backend](#running-frontend--backend)
10. [API Documentation](#api-documentation)
11. [Testing Instructions](#testing-instructions)
12. [Screenshots](#screenshots)
13. [Known Limitations & Future Improvements](#known-limitations--future-improvements)

---

## Project Overview

**IssueTrack** provides engineering teams and reviewers with a clean, responsive SaaS workspace backed by a genuine Node.js/Express REST API and MongoDB database via Mongoose. No mock data or hardcoded frontend arrays are used in place of backend storage—every metric, list, filter, and user operation executes directly against MongoDB.

### Core Design Highlights
- **Real Authentication & Security**: Password hashing via `bcryptjs` (salt rounds: 12), signed JWT access tokens (`jsonwebtoken`), Helmet security headers, strict CORS configuration, and safe regex escaping on search queries.
- **Owner-Based Authorization**: All authenticated users can view workspace issues and filter by *All Issues* or *My Issues*, while the backend enforces strict ownership checks (`HTTP 403`) so users can never edit, change the status of, or delete another user's issue.
- **Modern Responsive SaaS UI**: Built with modular CSS custom properties, fixed desktop sidebar navigation, collapsible mobile/tablet drawer, desktop data tables switching cleanly to mobile cards, inline status controls, toast notifications, loading spinners, empty states, and confirmation modals.

---

## Key Features

### Authentication & User Management
- User registration with inline and server-side validation (`409` on duplicate email)
- User login with JWT issuance and error handling (`401` on invalid credentials)
- Password hashing using `bcryptjs` (stored password is excluded from queries & JSON responses)
- Protected React routes and persistent session verification via `GET /api/auth/me`
- Automatic logout on expired/invalid JWT (`401` Axios interceptor)
- Explicit logout endpoint & button
- Profile management: update name, email, job title, view personal issue summary, and change password (verifies current password first)

### Dashboard Analytics
- MongoDB aggregation-powered KPI cards:
  - **Total Issues**
  - **Open Issues**
  - **In Progress Issues**
  - **Resolved Issues** (with live resolution rate %)
- **Priority Summary** bar breakdown (`High`, `Medium`, `Low`)
- **Category Distribution** clickable quick filters
- **Recent Issues** table with quick navigation
- Scope toggle between **All Issues** and **My Issues**

### Issue Management (Full CRUD)
- Create new issues with title, description, category, and priority (character counters + validation)
- View all issues with pagination (`10` per page) and desktop table / mobile card views
- View individual issue details including reporter card, created/updated timestamps, and resolved timestamp (`resolvedAt`)
- Edit existing issues (owner only)
- Quick inline status changes (`Open`, `In Progress`, `Resolved`) from the list or detail page (owner only)
- Delete issues with an accessible confirmation modal (owner only)

### Search, Filters & Sorting
- Debounced title search (regex-escaped on the server so special characters like `[prod]` work safely)
- Filter by **Status** (`Open`, `In Progress`, `Resolved`)
- Filter by **Priority** (`Low`, `Medium`, `High`)
- Filter by **Category** (`Bug`, `Feature`, `UI/UX`, `Performance`, `Security`, `Backend`, `Database`, `Documentation`, `Other`)
- Sort by newest, oldest, recently updated, or highest priority
- One-click **Reset** filters

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router v6, Vite 6, Axios, Lucide React |
| Styling | Modern modular CSS (CSS custom properties, Flexbox, CSS Grid) |
| Backend | Node.js, Express.js 4 |
| Database | MongoDB with Mongoose 8 |
| Authentication | JWT (`jsonwebtoken`) + `bcryptjs` |
| Validation & Security | `express-validator`, `helmet`, `cors`, `morgan`, `dotenv` |
| Testing | Node.js built-in test runner (`node:test`) + `mongodb-memory-server` (real `mongod` binary) |

---

## System Architecture

```text
┌─────────────────────────┐       HTTP / JSON + JWT Bearer       ┌───────────────────────────┐
│   React SPA (Vite)      │ ───────────────────────────────────► │   Express REST API        │
│   localhost:5173        │                                      │   localhost:5000          │
│                         │ ◄─────────────────────────────────── │                           │
│  • AuthContext / Toast  │       Consistent JSON Responses      │  • Helmet / CORS / Morgan │
│  • Axios Interceptors   │       (200/201/400/401/403/404/409)  │  • express-validator      │
│  • Protected Routes     │                                      │  • JWT authMiddleware     │
│  • Responsive SaaS UI   │                                      │  • Ownership checks       │
└─────────────────────────┘                                      │  • Centralized errors     │
                                                                 └─────────────┬─────────────┘
                                                                               │ Mongoose ODM
                                                                               ▼
                                                                 ┌───────────────────────────┐
                                                                 │   MongoDB Database        │
                                                                 │   • users collection      │
                                                                 │   • issues collection     │
                                                                 └───────────────────────────┘
```

---

## Folder Structure

```text
IssueTrack-MERN/
├── backend/
│   ├── config/
│   │   └── db.js                   # Mongoose connection & disconnect helpers
│   ├── controllers/
│   │   ├── authController.js       # Register, login, logout, current user
│   │   ├── issueController.js      # Stats aggregation, CRUD, search/filter/sort
│   │   └── userController.js       # Profile, password change, directory
│   ├── middleware/
│   │   ├── authMiddleware.js       # Bearer JWT verification
│   │   ├── errorMiddleware.js      # 404 & centralized error normalizer
│   │   └── validateMiddleware.js   # express-validator result handler
│   ├── models/
│   │   ├── Issue.js                # Issue schema, enums, indexes, resolvedAt hook
│   │   └── User.js                 # User schema, bcrypt pre-save hook, comparePassword
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── issueRoutes.js
│   │   └── userRoutes.js
│   ├── scripts/
│   │   ├── devMemoryServer.js      # Optional real ephemeral mongod for quick demos
│   │   └── seed.js                 # Optional CLI seed script (2 users, 8 issues)
│   ├── tests/
│   │   └── api.test.js             # 14 automated end-to-end API integration tests
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── generateToken.js
│   │   └── regex.js
│   ├── .env.example
│   ├── app.js                      # Configured Express application
│   ├── package.json
│   └── server.js                   # Entry point & graceful shutdown
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppLayout.jsx       # Sidebar + sticky topbar shell
│   │   │   ├── Badges.jsx          # Status, Priority & Category badges
│   │   │   ├── ConfirmModal.jsx    # Accessible delete confirmation dialog
│   │   │   ├── ErrorBanner.jsx
│   │   │   ├── IssueFilters.jsx    # Search, dropdowns, scope toggle, reset
│   │   │   ├── IssueForm.jsx       # Shared Create/Edit issue form
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StateViews.jsx      # LoadingSpinner & EmptyState
│   │   │   └── SummaryCard.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── pages/
│   │   │   ├── CreateIssuePage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── EditIssuePage.jsx
│   │   │   ├── IssueDetailPage.jsx
│   │   │   ├── IssuesPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js              # Axios instance & JWT/401 interceptors
│   │   │   ├── authService.js
│   │   │   ├── issueService.js
│   │   │   └── userService.js
│   │   ├── styles/
│   │   │   ├── auth.css
│   │   │   ├── components.css
│   │   │   ├── global.css
│   │   │   ├── layout.css
│   │   │   ├── pages.css
│   │   │   └── variables.css
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   └── format.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js              # Proxies /api -> http://localhost:5000
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with v23.11.1)
- **npm** v9+
- **MongoDB** — one of the following:
  - Local MongoDB Community Server running on `127.0.0.1:27017`
  - Docker container (`docker run -d -p 27017:27017 --name issuetrack-mongo mongo:7`)
  - MongoDB Atlas cloud cluster URI
  - *(Zero-setup option for evaluation)*: `npm run dev:memory` in `backend/` spawns a genuine temporary `mongod` binary via `mongodb-memory-server`.

---

## Installation & Setup

### 1. Clone or open the project
```bash
cd IssueTrack-MERN
```

### 2. Install backend dependencies & configure environment
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your `MONGODB_URI` and a strong `JWT_SECRET`.

### 3. Install frontend dependencies
```bash
cd ../frontend
npm install
```
*(Optional)* Copy `frontend/.env.example` to `frontend/.env` if deploying the frontend separately from the Vite dev server proxy.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port for the Express API server |
| `NODE_ENV` | No | `development` | Environment (`development`, `production`, `test`) |
| `MONGODB_URI` | Yes | — | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | Yes | — | Secret key used to sign and verify JWT tokens |
| `JWT_EXPIRES_IN` | No | `7d` | JWT expiration duration |
| `CLIENT_URL` | No | `http://localhost:5173` | Comma-separated allowed CORS origin(s) |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `/api` | Backend API base URL (uses Vite dev proxy by default) |

---

## Running Frontend & Backend

### Option A: Persistent MongoDB (Recommended)

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

*(Optional)* Seed sample users and issues into MongoDB:
```bash
cd backend
npm run seed
```
Seeded sample credentials:
- `ananya.sharma@issuetrack.io` / `Password@123`
- `rohan.verma@issuetrack.io` / `Password@123`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

### Option B: Quick Local Evaluation (Ephemeral In-Process `mongod`)

If MongoDB is not installed locally, start the backend with the bundled `mongodb-memory-server` helper (spawns a real `mongod` binary and optionally seeds sample data):

```bash
cd backend
node scripts/devMemoryServer.js --seed
```
Then start the frontend in a second terminal with `npm run dev`.

> Note: Data created in memory-DB mode is cleared when the backend process stops. Use Option A for persistent storage.

---

## API Documentation

Base URL: `http://localhost:5000/api`

Protected endpoints require header:
```http
Authorization: Bearer <jwt_token>
```

### Health Check
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Returns API health status |

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new user (`name`, `email`, `password`, optional `jobTitle`) → `201` |
| `POST` | `/auth/login` | Public | Authenticate user (`email`, `password`) and return JWT → `200` |
| `POST` | `/auth/logout` | Private | Stateless sign-out confirmation → `200` |
| `GET` | `/auth/me` | Private | Return authenticated user profile → `200` |

### User Management
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/users` | Private | List non-sensitive workspace directory (`name`, `jobTitle`) |
| `GET` | `/users/me` | Private | Current user profile + personal issue summary counts |
| `PUT` | `/users/me` | Private | Update own `name`, `email`, or `jobTitle` |
| `PUT` | `/users/me/password` | Private | Change own password (`currentPassword`, `newPassword`) |

### Issues & Dashboard
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/issues/stats` | Private | Dashboard summary (`total`, `open`, `inProgress`, `resolved`, `resolutionRate`, `prioritySummary`, `categorySummary`, `recentIssues`). Supports `?scope=all|mine`. |
| `GET` | `/issues` | Private | List issues with `?search=`, `?status=`, `?priority=`, `?category=`, `?scope=all|mine`, `?sortBy=newest|oldest|updated|priority`, `?page=`, `?limit=`. |
| `POST` | `/issues` | Private | Create a new issue (`title`, `description`, `category`, `priority`, optional `status`) → `201` |
| `GET` | `/issues/:id` | Private | Get issue details with reporter populated & `isOwner` flag → `200` |
| `PUT` | `/issues/:id` | Owner | Update issue fields → `200` (`403` if not owner) |
| `PATCH` | `/issues/:id/status` | Owner | Update issue status (`Open`, `In Progress`, `Resolved`) → `200` (`403` if not owner) |
| `DELETE` | `/issues/:id` | Owner | Delete issue → `200` (`403` if not owner) |

### Error Response Format
```json
{
  "success": false,
  "message": "You do not have permission to edit another user’s issue."
}
```
Validation errors (`400`) also include an `errors` array with `{ field, message }` items.

| Status Code | Meaning |
| --- | --- |
| `200` / `201` | Request succeeded / Resource created |
| `400` | Validation error, malformed ObjectId, or invalid JSON |
| `401` | Missing, invalid, or expired JWT / wrong credentials |
| `403` | Authenticated user attempted to modify/delete another user's issue |
| `404` | Issue, user, or route not found |
| `409` | Duplicate email conflict |
| `500` | Unexpected server error |

---

## Testing Instructions

### Automated Backend Integration Tests
Runs 14 tests against a real isolated `mongod` database covering health check, `401` auth enforcement, registration + bcrypt verification, duplicate email `409`, login, input validation `400`, issue CRUD, regex-safe title search, filters, `403` cross-user ownership checks, dashboard statistics, profile/password updates, deletion, and logout:

```bash
cd backend
npm test
```

### Frontend Production Build Check
```bash
cd frontend
npm run build
```

### Manual End-to-End Checklist
1. Register a new account at `/register` and confirm redirect to `/dashboard`.
2. Log out and sign back in at `/login` (verify wrong password displays inline error).
3. Create issues with different categories and priorities from `/issues/new`.
4. Confirm Dashboard KPI cards, priority bars, category counts, and Recent Issues update from MongoDB.
5. Search by title (including special characters), filter by Status/Priority/Category, and sort by Priority.
6. Update an issue's status inline and confirm `resolvedAt` appears on the Issue Detail page when marked `Resolved`.
7. Edit an issue at `/issues/:id/edit` and verify updates persist after page reload.
8. Register a second user and confirm they see a read-only lock banner on the first user's issue and cannot edit/delete it (API returns `403`).
9. Delete an owned issue via the confirmation modal and verify it is removed from both the list and dashboard stats.

---

## Screenshots

*(Add screenshots of the application after running locally)*

- **Login & Registration** — Clean split-panel authentication UI
- **Dashboard** — KPI summary cards, Priority Summary, Resolution Progress, Recent Issues
- **All Issues & Filters** — Searchable table with inline status dropdowns and responsive mobile cards
- **Issue Details & Edit** — Full description, reporter metadata, ownership guard, timestamps
- **Profile & Security** — Account details, personal issue summary, password change

---

## Known Limitations & Future Improvements

- **Stateless JWT Logout**: Logout clears the token client-side; adding a Redis-backed token revocation list or HTTP-only refresh token cookies is recommended for high-security production deployments.
- **No File Attachments or Comments Yet**: Issues currently focus on core structured tracking fields; threaded comments and screenshot attachments would be natural next additions.
- **Single Ownership Model**: Only the issue creator can modify or delete an issue. Adding an assignee field and role-based admin moderation would support larger enterprise workflows.
- **Real-time Collaboration**: Adding Socket.IO events would allow live dashboard updates across multiple open sessions without refreshing.
