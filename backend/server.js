require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

// Use path.join so resolution works when cwd differs (e.g. some deploy environments)
// const authRoutes = require(path.join(__dirname, "routes", "auth"));
// const taskRoutes = require(path.join(__dirname, "routes", "tasks"));

const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");
const app = express();
const PORT = process.env.PORT || 3000;

// --- Integration: API + middleware + frontend ---
// 1. CORS allows frontend (same origin when served here, or cross-origin) to call API
// 2. /api/auth/* = no auth; /api/tasks/* = auth middleware (Bearer token required)
// 3. Frontend (api.js) sends Authorization: Bearer <token> on all task requests; 401 → redirect to login

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes); // tasks route uses auth middleware (routes/tasks.js)

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// Serve frontend from same server (open http://localhost:3000); API routes above take precedence
const frontendPath = path.join(__dirname, "..", "frontent");
app.use(express.static(frontendPath));

mongoose
  .connect("mongodb+srv://fasminasheby9_db_user:PZ0wsIBQQqMt3ZDV@cluster0.x3ysnbv.mongodb.net" || "mongodb://localhost:27017/study-planner")
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log("Server on http://localhost:" + PORT));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
