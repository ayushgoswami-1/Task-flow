const express = require("express");
const { body } = require("express-validator");
const Task = require("../models/Task");
const Project = require("../models/Project");
const { protect, adminOnly } = require("../middleware/auth");
const { validate } = require("../middleware/validate");

const router = express.Router();
router.use(protect);

// Check caller is member of the task's project (or admin)
const canAccessTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    req.task = task;
    if (req.user.role === "admin") return next();
    const project = await Project.findById(task.projectId);
    const isMember = project?.members.some((m) => m.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ success: false, message: "Not a project member" });
    next();
  } catch {
    res.status(400).json({ success: false, message: "Invalid task ID" });
  }
};

// Can edit: admin, task creator, or assignee
const canEditTask = (req, res, next) => {
  const uid = req.user._id.toString();
  const isCreator  = req.task.createdBy?.toString() === uid;
  const isAssignee = req.task.assignedTo?.toString() === uid;
  if (req.user.role === "admin" || isCreator || isAssignee) return next();
  return res.status(403).json({ success: false, message: "Not authorised to edit this task" });
};

// GET /api/tasks  — returns tasks visible to the current user
router.get("/", async (req, res) => {
  try {
    let filter = {};
    if (req.user.role !== "admin") {
      // Find projects user is in, then filter tasks
      const projects = await Project.find({ members: req.user._id }, "_id");
      const ids = projects.map((p) => p._id);
      filter = { projectId: { $in: ids } };
    }
    // Optional query params: ?projectId=&assignedTo=&status=&priority=
    if (req.query.projectId) filter.projectId = req.query.projectId;
    if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;
    if (req.query.status)     filter.status     = req.query.status;
    if (req.query.priority)   filter.priority   = req.query.priority;

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("createdBy",  "name")
      .populate("projectId",  "name color")
      .sort("-createdAt");

    res.json({ success: true, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/tasks
router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("projectId").isMongoId().withMessage("Valid project ID required"),
    body("status").optional().isIn(["todo","in-progress","review","done"]),
    body("priority").optional().isIn(["low","medium","high"]),
  ],
  validate,
  async (req, res) => {
    try {
      // Verify caller is a project member (or admin)
      const project = await Project.findById(req.body.projectId);
      if (!project) return res.status(404).json({ success: false, message: "Project not found" });
      const isMember = project.members.some((m) => m.toString() === req.user._id.toString());
      if (!isMember && req.user.role !== "admin") {
        return res.status(403).json({ success: false, message: "Not a project member" });
      }
      const task = await Task.create({ ...req.body, createdBy: req.user._id });
      await task.populate([
        { path: "assignedTo", select: "name email" },
        { path: "createdBy",  select: "name" },
        { path: "projectId",  select: "name color" },
      ]);
      res.status(201).json({ success: true, task });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// GET /api/tasks/:id
router.get("/:id", canAccessTask, async (req, res) => {
  await req.task.populate([
    { path: "assignedTo", select: "name email" },
    { path: "createdBy",  select: "name" },
    { path: "projectId",  select: "name color" },
  ]);
  res.json({ success: true, task: req.task });
});

// PATCH /api/tasks/:id
router.patch(
  "/:id",
  canAccessTask,
  canEditTask,
  [
    body("status").optional().isIn(["todo","in-progress","review","done"]),
    body("priority").optional().isIn(["low","medium","high"]),
    body("assignedTo").optional().isMongoId().withMessage("Valid user ID required"),
  ],
  validate,
  async (req, res) => {
    try {
      // Only admin can reassign tasks
      if (req.body.assignedTo && req.user.role !== "admin") {
        delete req.body.assignedTo;
      }
      const allowed = ["title","description","status","priority","dueDate","tags","assignedTo"];
      allowed.forEach((k) => { if (req.body[k] !== undefined) req.task[k] = req.body[k]; });
      await req.task.save();
      await req.task.populate([
        { path: "assignedTo", select: "name email" },
        { path: "createdBy",  select: "name" },
        { path: "projectId",  select: "name color" },
      ]);
      res.json({ success: true, task: req.task });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// DELETE /api/tasks/:id  — admin or creator
router.delete("/:id", canAccessTask, async (req, res) => {
  try {
    const uid = req.user._id.toString();
    if (req.user.role !== "admin" && req.task.createdBy?.toString() !== uid) {
      return res.status(403).json({ success: false, message: "Only admin or task creator can delete" });
    }
    await req.task.deleteOne();
    res.json({ success: true, message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
