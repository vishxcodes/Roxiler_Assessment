# StorePulse — Store Rating Web Application

Full-stack web application built with **Node.js (Express.js)**, **MySQL (Prisma ORM)**, and **React.js (Vite + Tailwind CSS)** allowing users to register, browse stores, and submit/modify ratings (1–5) with role-based dashboards for **System Administrators**, **Normal Users**, and **Store Owners**.

## Features & Roles

- **Single Login System**: Unified authentication (`POST /api/auth/login`) redirecting users to their role-specific workspace.
- **System Administrator**:
  - Dashboard displaying Total Users, Total Stores, and Total Submitted Ratings.
  - Add new Normal Users, System Admins, Store Owners, and Stores (link existing owner or create owner inline).
  - View, filter (by Name, Email, Address, Role), and sort Users and Stores.
  - View User details (including Store Average Rating when inspecting a Store Owner).
- **Normal User**:
  - Public signup (`POST /api/auth/register`) and password update (`PATCH /api/auth/password`).
  - Browse and search registered stores by Name and Address with sorting.
  - View overall store rating and personal submitted rating; submit or modify ratings (`1–5`).
- **Store Owner**:
  - Update password after logging in.
  - View store average rating, total ratings, and a sortable list of users who submitted ratings.

## Form Validation Rules

- **User Name**: 20–60 characters
- **Store Name**: 2–60 characters
- **Address**: Max 400 characters
- **Password**: 8–16 characters, must include at least one uppercase letter and one special character
- **Email**: Standard email format
- **Rating**: Whole number from 1 to 5

## Setup & Running Locally

### 1. Backend Setup (`/backend`)

```bash
cd backend
npm install
cp .env.example .env
```

Update `DATABASE_URL` in `backend/.env` with your MySQL credentials (for example `mysql://root:password@localhost:3306/store_rating_db`), then run migrations and seed sample data:

```bash
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

The backend API runs on `http://localhost:5002`.

### 2. Frontend Setup (`/frontend`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The React frontend runs on `http://localhost:5173`.

## Seeded Test Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| System Admin | `admin@storerating.com` | `Admin@1234` |
| Store Owner 1 | `owner1@storerating.com` | `Owner@1234` |
| Store Owner 2 | `owner2@storerating.com` | `Owner@1234` |
| Normal User 1 | `user1@storerating.com` | `User@12345` |
| Normal User 2 | `user2@storerating.com` | `User@12345` |
