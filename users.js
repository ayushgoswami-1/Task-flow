const express = require("express");
const { body, param } = require("express-validator");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");
const { validate } = require("../middleware/validate");

const router = express.Router();

// All routes require auth
router.use(protect);

// GET /api/users  — admin sees all, member sees only themselves
router.get("/", async (req, res) => {
  try {
    const users = req.user.role === "admin"
      ? await User.find().sort("name")
      : [req.user];
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/users/:id/role  — admin only
router.patch(
  "/:id/role",
  adminOnly,
  [
    param("id").isMongoId().withMessage("Invalid user ID"),
    body("role").isIn(["admin", "member"]).withMessage("Role must be admin or member"),
  ],
  validate,
  async (req, res) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { role: req.body.role },
        { new: true, runValidators: true }
      );
      if (!user) return res.status(404).json({ success: false, message: "User not found" });
      res.json({ success: true, user });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// DELETE /api/users/:id  — admin only; cannot delete yourself
router.delete("/:id", adminOnly, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Cannot delete your own account" });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, message: "User removed" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
