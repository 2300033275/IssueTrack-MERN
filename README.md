# IssueTrack – Smart Issue Management System

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) issue management platform developed for the **Frigga Cloud Labs Technical Assessment**.

IssueTrack enables registered users to securely authenticate, report and track issues, monitor dashboard analytics, manage priorities, search and filter records, and resolve issues with owner-based access control.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [System Architecture](#system-architecture)
5. [Folder Structure](#folder-structure)
6. [Prerequisites](#prerequisites)
7. [Installation and Setup](#installation-and-setup)
8. [Environment Variables](#environment-variables)
9. [Running Frontend and Backend](#running-frontend-and-backend)
10. [API Documentation](#api-documentation)
11. [Testing Instructions](#testing-instructions)
12. [Screenshots](#screenshots)
13. [Code0 Usage Experience](#code0-usage-experience)
14. [Known Limitations and Future Improvements](#known-limitations-and-future-improvements)
15. [Author](#author)

---

## Project Overview

**IssueTrack** is a full-stack issue management application designed to help users report, track, manage, and resolve issues through a responsive web interface.

The application uses a Node.js and Express REST API, MongoDB for data storage, and Mongoose for database operations.

### Core Design Highlights

- **Authentication and Security:** Password hashing using bcryptjs, JWT-based authentication, Helmet security headers, CORS configuration, and input validation.
- **Owner-Based Authorization:** The backend verifies issue ownership before allowing users to edit, update, or delete their issues.
- **Responsive User Interface:** Dashboard, sidebar navigation, responsive issue tables, loading states, toast notifications, and confirmation dialogs.
- **Database Integration:** User accounts and issue records are stored in MongoDB.

---

## Key Features

### 1. Authentication and User Management

- User registration with input validation.
- Login using email and password.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Protected React routes.
- Persistent login session verification.
- Logout functionality.
- Profile management.
- Change password functionality.

### 2. Dashboard Analytics

- Total issues count.
- Open issues count.
- In-progress issues count.
- Resolved issues count.
- Resolution rate.
- Priority summary.
- Category distribution.
- Recent issues.
- All Issues and My Issues views.

### 3. Issue Management – CRUD Operations

- Create new issues.
- View all issues.
- View individual issue details.
- Edit existing issues.
- Update issue status.
- Delete issues with confirmation.
- Set issue priority.
- Select issue category.
- Track issue creation and update timestamps.

### 4. Search, Filters and Sorting

- Search issues by title.
- Filter by status.
- Filter by priority.
- Filter by category.
- Sort by newest and oldest.
- Sort by recently updated.
- Sort by priority.
- Reset filters.
- Pagination support.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Vite 6 |
| HTTP Client | Axios |
| Styling | CSS, Flexbox, CSS Grid |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| Security | Helmet, CORS |
| Logging | Morgan |
| Environment Configuration | dotenv |
| Testing | Node.js built-in test runner |
| Version Control | Git, GitHub |

---

## System Architecture

```text
+-------------------------+
|     React Frontend      |
|     localhost:5173      |
|                         |
|  - Authentication       |
|  - Dashboard            |
|  - Issue Management     |
|  - Search and Filters   |
|  - Profile Management   |
+------------+------------+
             |
             | HTTP / JSON
             | JWT Authentication
             |
             v
+-------------------------+
|     Express Backend     |
|     localhost:5000      |
|                         |
|  - REST API             |
|  - Authentication       |
|  - Authorization        |
|  - Input Validation     |
|  - Error Handling       |
+------------+------------+
             |
             | Mongoose ODM
             |
             v
+-------------------------+
|      MongoDB Atlas      |
|                         |
|  - Users Collection     |
|  - Issues Collection    |
+-------------------------+
```

---

## Folder Structure

```text
IssueTrack-MERN/
|
|-- backend/
|   |-- config/
|   |   |-- db.js
|   |-- controllers/
|   |   |-- authController.js
|   |   |-- issueController.js
|   |   |-- userController.js
|   |-- middleware/
|   |   |-- authMiddleware.js
|   |   |-- errorMiddleware.js
|   |   |-- validateMiddleware.js
|   |-- models/
|   |   |-- Issue.js
|   |   |-- User.js
|   |-- routes/
|   |   |-- authRoutes.js
|   |   |-- issueRoutes.js
|   |   |-- userRoutes.js
|   |-- scripts/
|   |-- tests/
|   |   |-- api.test.js
|   |-- utils/
|   |-- .env.example
|   |-- app.js
|   |-- package.json
|   |-- server.js
|
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- styles/
|   |   |-- utils/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |-- .env.example
|   |-- index.html
|   |-- package.json
|   |-- vite.config.js
|
|-- docs/
|   |-- IssueTrack-Code0-Technical-Review.txt
|   |-- IssueTrack-Test-Results.txt
|   |-- Code0-Development-Activities.txt
|
|-- screenshots/
|   |-- dashboard.png
|   |-- create-issue.png
|   |-- issue-list.png
|   |-- myissues.png
|   |-- profile&security.png
|
|-- .gitignore
|-- README.md
```

---

## Prerequisites

Install the following before running the project:

- Node.js v18 or later.
- npm v9 or later.
- MongoDB Atlas account or local MongoDB installation.
- Visual Studio Code.
- Git.

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/2300033275/IssueTrack-MERN.git
cd IssueTrack-MERN
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the MongoDB connection string and JWT secret in `backend/.env`.

### 3. Install Frontend Dependencies

Open another terminal:

```bash
cd IssueTrack-MERN/frontend
npm install
```

---

## Environment Variables

### Backend – `backend/.env`

| Variable | Required | Description |
|---|---|---|
| PORT | No | Backend server port (default: 5000) |
| NODE_ENV | No | Application environment |
| MONGODB_URI | Yes | MongoDB connection string |
| JWT_SECRET | Yes | Secret key for JWT authentication |
| JWT_EXPIRES_IN | No | JWT expiration duration (default: 7d) |
| CLIENT_URL | No | Frontend URL for CORS |

Example configuration:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend – `frontend/.env`

```env
VITE_API_URL=/api
```

**Security:** Never upload actual `.env` files, database credentials, or JWT secrets to GitHub.

---

## Running Frontend and Backend

### Terminal 1 – Start Backend

```bash
cd backend
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Terminal 2 – Start Frontend

```bash
cd frontend
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

The frontend communicates with the backend through the configured Vite API proxy.

### Database Configuration

The application supports MongoDB Atlas or a local MongoDB database through the `MONGODB_URI` environment variable.

An optional in-memory development helper is also available if configured:

```bash
cd backend
node scripts/devMemoryServer.js --seed
```

**Note:** Data stored in an in-memory database is temporary and is cleared when the backend process stops. Use MongoDB Atlas or persistent local MongoDB for permanent storage.

---

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

Protected endpoints require JWT authentication:

```http
Authorization: Bearer <jwt_token>
```

### Health Check

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | API health status |

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Authenticate user and return JWT |
| POST | `/auth/logout` | Private | Logout confirmation |
| GET | `/auth/me` | Private | Get current authenticated user |

### User Management

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/users` | Private | Get workspace user directory |
| GET | `/users/me` | Private | Get current user profile |
| PUT | `/users/me` | Private | Update profile information |
| PUT | `/users/me/password` | Private | Change account password |

### Issues and Dashboard

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/issues/stats` | Private | Get dashboard statistics |
| GET | `/issues` | Private | Get issues with search, filters and pagination |
| POST | `/issues` | Private | Create a new issue |
| GET | `/issues/:id` | Private | Get individual issue details |
| PUT | `/issues/:id` | Owner | Update an issue |
| PATCH | `/issues/:id/status` | Owner | Update issue status |
| DELETE | `/issues/:id` | Owner | Delete an issue |

### Supported Issue Filters

The issues endpoint supports the following query parameters:

- `search` – Search by issue title.
- `status` – Filter by issue status.
- `priority` – Filter by priority.
- `category` – Filter by category.
- `scope` – Select all issues or only the current user's issues.
- `sortBy` – Sort issues.
- `page` – Select page number.
- `limit` – Set the number of records per page.

Example:

```text
GET /api/issues?status=Open&priority=High&page=1&limit=10
```

### Error Response Format

```json
{
  "success": false,
  "message": "You do not have permission to edit another user's issue."
}
```

### HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Validation error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource or route not found |
| 409 | Duplicate email conflict |
| 500 | Internal server error |

---

## Testing Instructions

### Automated Backend Integration Tests

Run backend tests using:

```bash
cd backend
npm test
```

The API test suite covers areas such as:

- Health check.
- Authentication enforcement.
- User registration and login.
- Duplicate email validation.
- Input validation.
- Issue creation and retrieval.
- Issue updates and deletion.
- Search and filters.
- Ownership authorization.
- Dashboard statistics.
- Profile and password updates.
- Logout.

**Test Result:** All 14 backend integration tests passed successfully.

### Frontend Production Build

Run:

```bash
cd frontend
npm run build
```

### Manual End-to-End Testing Checklist

1. Register a new user account.
2. Log in using valid credentials.
3. Verify that incorrect credentials show an error.
4. Create issues with different categories and priorities.
5. Verify that dashboard statistics update.
6. Search and filter issues.
7. Update an issue's status.
8. Edit an existing issue.
9. Verify issue data persists after refreshing the browser.
10. Test ownership restrictions using another user account.
11. Delete an issue and verify that it is removed.

---

## Screenshots

### 1. Dashboard

![IssueTrack Dashboard](screenshots/dashboard.png)

### 2. Create Issue

![Create Issue](screenshots/create-issue.png)

### 3. All Issues

![Issue List](screenshots/issue-list.png)

### 4. My Issues

![My Issues](screenshots/myissues.png)

### 5. Profile and Security

![Profile and Security](screenshots/profile%26security.png)

---

## Code0 Usage Experience

Code0 was used as an AI-assisted development and code review tool during the IssueTrack project.

### Development Activities

1. **Project Structure Review:** Used Code0 to inspect the project structure and understand the frontend and backend organization.

2. **Backend Code Analysis:** Reviewed backend routes, controllers, models, and middleware to understand API implementation and request handling.

3. **Frontend Code Analysis:** Reviewed React components, authentication context, API services, and protected routes.

4. **Security Review:** Used Code0 to analyze authentication, JWT handling, password hashing, input validation, and owner-based authorization.

5. **Testing and Verification:** Independently executed the backend test suite and verified the test results.

### How Code0 Helped

- Helped understand the existing codebase.
- Assisted in reviewing application structure and implementation.
- Highlighted possible security and code-quality improvements.
- Supported technical documentation and project understanding.

### Independent Verification

The backend integration tests were independently executed using `npm test`.

**Result:** 14 tests passed and 0 tests failed.

Code0 was used for code analysis and review. Its suggestions were not treated as implemented changes unless independently completed and verified.

Additional documentation is available in the `docs/` folder:

- `IssueTrack-Code0-Technical-Review.txt`
- `IssueTrack-Test-Results.txt`
- `Code0-Development-Activities.txt`

---

## Known Limitations and Future Improvements

- **Stateless JWT Logout:** Logout clears the token on the client side. Token revocation or refresh-token support can be added for stronger session management.
- **No File Attachments or Comments:** Future versions can support issue attachments and threaded comments.
- **Single Ownership Model:** Only the issue creator can modify or delete their issue. Role-based admin access and issue assignment can be added.
- **Real-Time Collaboration:** Socket.IO can be integrated for live dashboard updates.
- **Notifications:** Email and in-app notifications can be added for issue status changes.

---

## Author

**Achyutha Sai Lakshmi**

B.Tech – Computer Science and Engineering

**Project:** IssueTrack – Smart Issue Management System

**Purpose:** Frigga Cloud Labs Technical Assessment

**GitHub Repository:**  
https://github.com/2300033275/IssueTrack-MERN
