# AttendTrack — Staff Attendance Management System

A full-stack attendance management application with authentication, role-based access control (RBAC), and complete attendance tracking built with Node.js/Express + MongoDB (backend) and React (frontend).

---

## Features

- **JWT Authentication** — Secure login/register with token-based sessions
- **Role-Based Access Control** — Admin, Manager, and Staff roles with distinct permissions
- **Attendance Tracking** — Check-in / Check-out with timestamps and duration calculation
- **Dynamic Sidebar** — Navigation renders based on logged-in user's role
- **Staff Reports** — Summary reports with completion rates and hours logged
- **Profile Management** — All users can view and edit their own profile

---

## Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Backend   | Node.js, Express.js     |
| Database  | MongoDB + Mongoose      |
| Frontend  | React 18, React Router 6|
| Auth      | JWT (jsonwebtoken)      |
| Styling   | Pure CSS (custom)       |

---

## Project Structure

```
attendance-app/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Register, Login, Me
│   │   ├── userController.js  # CRUD for users
│   │   └── attendanceController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT protect + authorize
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   └── Attendance.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   └── attendanceRoutes.js
│   ├── seed.js                # Demo data seed script
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── layout/
    │   │       └── Layout.js  # Sidebar + Topbar
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   ├── DashboardPage.js
    │   │   ├── UsersPage.js
    │   │   ├── AttendancePage.js
    │   │   ├── AttendanceHistoryPage.js
    │   │   ├── ReportsPage.js
    │   │   ├── ProfilePage.js
    │   │   └── NotFoundPage.js
    │   ├── utils/
    │   │   └── api.js         # Axios instance + API calls
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── .env.example
    └── package.json
```

---

## Setup Instructions

### Prerequisites

- Node.js >= 16
- MongoDB running locally (`mongod`) **or** a MongoDB Atlas URI
- npm or yarn

---

### 1. Clone / Extract the project

```bash
cd attendance-app
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Copy the environment file and configure it:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/attendance_db
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

Seed demo data (optional but recommended):

```bash
node seed.js
```

Start the backend:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Copy the environment file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm start
```

The app will open at `http://localhost:3000`

---

## Environment Variables

### Backend (`backend/.env`)

| Variable       | Description                          | Default                              |
|----------------|--------------------------------------|--------------------------------------|
| `PORT`         | Port for the Express server          | `5000`                               |
| `MONGODB_URI`  | MongoDB connection string            | `mongodb://localhost:27017/attendance_db` |
| `JWT_SECRET`   | Secret key for signing JWT tokens    | *(required — use a strong random string)* |
| `JWT_EXPIRE`   | JWT token expiry duration            | `7d`                                 |
| `NODE_ENV`     | Environment mode                     | `development`                        |
| `CLIENT_URL`   | Frontend URL for CORS                | `http://localhost:3000`              |

### Frontend (`frontend/.env`)

| Variable              | Description               | Default                       |
|-----------------------|---------------------------|-------------------------------|
| `REACT_APP_API_URL`   | Backend API base URL      | `http://localhost:5000/api`   |

---

## Demo Accounts

After running the seed script:

| Role    | Email              | Password    |
|---------|--------------------|-------------|
| Admin   | admin@demo.com     | password123 |
| Manager | manager@demo.com   | password123 |
| Staff   | staff@demo.com     | password123 |
| Staff   | alice@demo.com     | password123 |
| Staff   | bob@demo.com       | password123 |

---

## API Reference

### Auth

| Method | Endpoint               | Access       | Description             |
|--------|------------------------|--------------|-------------------------|
| POST   | /api/auth/register     | Public       | Register new account    |
| POST   | /api/auth/login        | Public       | Login                   |
| GET    | /api/auth/me           | Private      | Get current user        |
| POST   | /api/auth/create-user  | Admin/Mgr    | Create user (with role) |

### Users

| Method | Endpoint         | Access             | Description              |
|--------|------------------|--------------------|--------------------------|
| GET    | /api/users       | Admin, Manager     | List users               |
| GET    | /api/users/:id   | All (restricted)   | Get single user          |
| PUT    | /api/users/:id   | All (restricted)   | Update user              |
| DELETE | /api/users/:id   | Admin only         | Delete user              |

### Attendance

| Method | Endpoint                  | Access         | Description            |
|--------|---------------------------|----------------|------------------------|
| POST   | /api/attendance/checkin   | Staff          | Check in               |
| POST   | /api/attendance/checkout  | Staff          | Check out              |
| GET    | /api/attendance/today     | Staff          | Today's status         |
| GET    | /api/attendance           | All            | Attendance history     |
| GET    | /api/attendance/report    | Admin, Manager | Staff summary report   |

---

## RBAC Permissions Summary

| Permission           | Admin | Manager | Staff      |
|----------------------|-------|---------|------------|
| Create users         | ✅    | ✅ (staff only) | ❌   |
| View all users       | ✅    | ✅ (staff only) | ❌   |
| Update any user      | ✅    | ✅ (no role change) | ❌ |
| Delete users         | ✅    | ❌      | ❌         |
| Change user roles    | ✅    | ❌      | ❌         |
| View own profile     | ✅    | ✅      | ✅         |
| Check in/out         | ❌    | ❌      | ✅         |
| View own attendance  | ❌    | ❌      | ✅         |
| View staff attendance| ✅    | ✅      | ❌         |
| View reports         | ✅    | ✅      | ❌         |

---

## HTTP Status Codes

| Code | Meaning                                        |
|------|------------------------------------------------|
| 200  | Success                                        |
| 201  | Created                                        |
| 400  | Bad Request (validation errors)                |
| 401  | Unauthorized (not logged in / invalid token)   |
| 403  | Forbidden (insufficient permissions)           |
| 404  | Not Found                                      |
| 500  | Internal Server Error                          |
