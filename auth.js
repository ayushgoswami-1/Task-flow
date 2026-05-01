const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify token and attach user to request
const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Not authorised — no token" });
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({ success: false, message: "User no longer exists" });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Token invalid or expired" });
  }
};

// Restrict to admin role only
const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "Admin access required" });
  }
  next();
};

// Check user is a member of the project (populated on req.project by route)
const projectMember = (req, res, next) => {
  const project = req.project;
  if (!project) return next();
  const isMember = project.members.some((m) => m.toString() === req.user._id.toString());
  const isAdmin = req.user.role === "admin";
  if (!isMember && !isAdmin) {
    return res.status(403).json({ success: false, message: "Not a member of this project" });
  }
  next();
};

module.exports = { protect, adminOnly, projectMember };
