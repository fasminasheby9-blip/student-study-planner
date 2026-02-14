# Student Study Planner – Backend

Node.js + Express + MongoDB API for the Student Study Planner frontend.

## Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **MongoDB**
   - **Option A – MongoDB Atlas (cloud):** Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com), get the connection string, and put it in `.env` as `MONGODB_URI`.
   - **Option B – Local:** Install [MongoDB Community](https://www.mongodb.com/try/download/community) and use:
     ```
     MONGODB_URI=mongodb://localhost:27017/study-planner
     ```

3. **Environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set:
   - `MONGODB_URI` – your MongoDB connection string (Atlas or local)
   - `JWT_SECRET` – a long random string for signing tokens (change in production)
   - `PORT` – optional; default is 3000

## Run

```bash
npm start
```

Then open **http://localhost:3000** in the browser. The server serves both the API and the frontend.

## API

- **POST /api/auth/register** – `{ "email", "password" }` → `{ "token", "email" }`
- **POST /api/auth/login** – `{ "email", "password" }` → `{ "token", "email" }`
- **GET /api/tasks** – `Authorization: Bearer <token>` → list of tasks
- **POST /api/tasks** – `Authorization` + `{ "subject", "title", "deadline", "priority" }` → created task
- **PATCH /api/tasks/:id** – `Authorization` + body (e.g. `completed`, `title`) → updated task
- **DELETE /api/tasks/:id** – `Authorization` → 204
