# MockFlow

Mock API platform for frontend developers. Create fake API endpoints, get a live URL, and test your frontend without writing backend code.

## Prerequisites

- Node.js 18+
- MongoDB running locally on port 27017

## Setup

### Backend

```bash
cd backend
cp .env.example .env    # edit JWT_SECRET for production
npm install
npm run seed            # optional: creates demo user + project
npm run dev
```

Backend runs on `http://localhost:5000`.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Demo Account (after seeding)

- Email: `demo@mockflow.dev`
- Password: `password123`

## How It Works

1. Sign up or log in
2. Create a project
3. Add endpoints (method, path, status code, JSON response, optional delay)
4. Call your mock URL: `http://localhost:5000/mock/{projectId}{path}`
