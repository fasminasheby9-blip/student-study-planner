const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ email: normalizedEmail, password: hashed });
    const token = jwt.sign(
      { userId: user._id.toString(), email: normalizedEmail },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.status(201).json({ token, email: normalizedEmail });
  } catch (err) {
    res.status(500).json({ error: err.message || "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const token = jwt.sign(
      { userId: user._id.toString(), email: normalizedEmail },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({ token, email: normalizedEmail });
  } catch (err) {
    res.status(500).json({ error: err.message || "Login failed" });
  }
});

module.exports = router;
