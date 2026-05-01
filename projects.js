const express = require("express");
const { body, param } = require("express-validator");
const Project = require("../models/Project");
const Task = require("../models/Task");
const { protect, adminOnly, projectMember } = require("../middleware/auth");
const { validate } = require("../middleware/validate");

const router = express.Router();
router.use(protect);

// Helper: load project and check membership
const loadProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate("members", "name email role");
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    req.project = project;
    next();
  } catch {
    res.status(400).json({ success: false, message: "Invalid project ID" });
  }
};

// GET /api/projects  — admin sees all; member sees only their projects
router.get("/", async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { members: req.user._id };
    const projects = await Project.find(filter)
      .populate("members", "name email role")
      .populate("createdBy", "name")
      .sort("-createdAt");
    res.json({ success: true, projects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/projects  — admin only
router.post(
  "/",
  adminOnly,
  [
    body("name").trim().notEmpty().withMessage("Project name is required"),
    body("members").isArray({ min: 1 }).withMessage("At least one member required"),
  ],
  validate,
  async (req, res) => {
    try {
      const project = await Project.create({ ...req.body, createdBy: req.user._id });
      await project.populate("members", "name email role");
      res.status(201).json({ success: true, project });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// GET /api/projects/:id
router.get("/:id", loadProject, projectMember, (req, res) => {
  res.json({ success: true, project: req.project });
});

// PATCH /api/projects/:id  — admin only
router.patch(
  "/:id",
  adminOnly,
  loadProject,
  [body("name").optional().trim().notEmpty().withMessage("Name cannot be empty")],
  validate,
  async (req, res) => {
    try {
      const { name, description, color, members } = req.body;
      Object.assign(req.project, { name, description, color, members });
      await req.project.save();
      await req.project.populate("members", "name email role");
      res.json({ success: true, project: req.project });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// DELETE /api/projects/:id  — admin only; also removes tasks
router.delete("/:id", adminOnly, loadProject, async (req, res) => {
  try {
    await Task.deleteMany({ projectId: req.project._id });
    await req.project.deleteOne();
    res.json({ success: true, message: "Project and its tasks deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/projects/:id/tasks
router.get("/:id/tasks", loadProject, projectMember, async (req, res) => {
  try {
    const tasks = await Task.find({ projectId: req.params.id })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name")
      .sort("-createdAt");
    res.json({ success: true, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
