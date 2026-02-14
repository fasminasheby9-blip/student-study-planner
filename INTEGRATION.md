# Frontend, Middleware & Backend Integration

## Flow overview

```
[Browser]  →  [Frontend (frontent/)]  →  [Backend (backend/)]  →  [MongoDB]
                   api.js                    Express + auth middleware
```

## 1. Frontend → API

- **api.js** (loaded by index, register, dashboard, add task, task list):
  - Sets `API_BASE`: `""` when origin is `http://localhost:3000` (same server), else `"http://localhost:3000"`.
  - `getAuthHeader()` returns `{ Authorization: "Bearer " + token }` from `localStorage.token`.
  - `apiFetch(path, options)` adds `Content-Type: application/json` and `getAuthHeader()` to every request; on **401** it clears `token`/`email` and redirects to `index.html`.
  - `getTasks()`, `createTask(body)`, `updateTask(id, body)`, `deleteTask(id)` all use `apiFetch()` and thus send the token.

- **Auth (no token)**:
  - **index.html**: `POST /api/auth/login` with `{ email, password }` → stores `token` + `email` → redirect to dashboard.
  - **register.html**: `POST /api/auth/register` with `{ email, password }` → same.

- **Protected pages (token required)**:
  - **dashboard.html**: Checks `localStorage.token`; uses `getTasks()`, `updateTask(id, { completed: true })`; logout clears token/email.
  - **add task .html**: Checks token; uses `createTask({ subject, title, deadline, priority })`; logout clears token/email.
  - **task list.html** + **task list.js**: Checks token; uses `getTasks()`, `updateTask()`, `deleteTask()`; logout clears token/email.

## 2. Backend routes

- **server.js**:
  - Mounts `/api/auth` → auth routes (no middleware).
  - Mounts `/api/tasks` → task routes (auth middleware applied in `routes/tasks.js`).
  - Serves static files from `frontent/` so opening `http://localhost:3000` serves the app.

- **routes/auth.js**:
  - `POST /api/auth/register`: create user (bcrypt hash), return JWT + email.
  - `POST /api/auth/login`: verify user, return JWT + email.

- **routes/tasks.js**:
  - `router.use(auth)` → every task route requires valid `Authorization: Bearer <token>`.
  - `GET /api/tasks` → list tasks for `req.userId`.
  - `POST /api/tasks` → create task with `userId: req.userId`.
  - `PATCH /api/tasks/:id` → update task only if `userId` matches.
  - `DELETE /api/tasks/:id` → delete task only if `userId` matches.

## 3. Middleware (auth.js)

- Used only for **/api/tasks** (in `routes/tasks.js` via `router.use(auth)`).
- Reads `Authorization: Bearer <token>`, verifies JWT, sets `req.userId` and `req.email`.
- Missing or invalid token → **401** → frontend `apiFetch` redirects to login.

## 4. Running the stack

1. Backend: `cd backend && npm install && npm start` (set `MONGODB_URI` and `JWT_SECRET` in `.env`).
2. Open **http://localhost:3000** (frontend and API on same origin).
3. Register or login → token stored → all task requests send Bearer token → middleware validates → MongoDB read/write by user.

## 5. Quick check

- **Health**: `GET http://localhost:3000/api/health` → `{ "ok": true }`.
- **Login**: `POST http://localhost:3000/api/auth/login` with `{ "email", "password" }` → `{ "token", "email" }`.
- **Tasks**: `GET http://localhost:3000/api/tasks` with `Authorization: Bearer <token>` → array of tasks.
