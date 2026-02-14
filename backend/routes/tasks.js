const express = require("express");
const Task = require("../models/Task");
const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

function toTaskDto(doc) {
  return {
    id: doc._id.toString(),
    subject: doc.subject,
    title: doc.title,
    deadline: doc.deadline,
    priority: doc.priority,
    completed: doc.completed,
  };
}

router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.userId }).sort({ deadline: 1 });
    res.json(tasks.map(toTaskDto));
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to fetch tasks" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { subject, title, deadline, priority } = req.body;
    if (!subject || !title || !deadline || !priority) {
      return res.status(400).json({ error: "subject, title, deadline and priority required" });
    }
    const task = await Task.create({
      userId: req.userId,
      subject: String(subject).trim(),
      title: String(title).trim(),
      deadline: String(deadline),
      priority: ["High", "Medium", "Low"].includes(priority) ? priority : "Medium",
      completed: false,
    });
    res.status(201).json(toTaskDto(task));
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to create task" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ error: "Task not found" });
    const { subject, title, deadline, priority, completed } = req.body;
    if (subject !== undefined) task.subject = String(subject).trim();
    if (title !== undefined) task.title = String(title).trim();
    if (deadline !== undefined) task.deadline = String(deadline);
    if (priority !== undefined && ["High", "Medium", "Low"].includes(priority)) task.priority = priority;
    if (completed !== undefined) task.completed = Boolean(completed);
    await task.save();
    res.json(toTaskDto(task));
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to update task" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const result = await Task.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0) return res.status(404).json({ error: "Task not found" });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to delete task" });
  }
});

module.exports = router;
