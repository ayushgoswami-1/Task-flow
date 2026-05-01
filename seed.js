require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./db");
const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");

const seed = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([User.deleteMany(), Project.deleteMany(), Task.deleteMany()]);
  console.log("🗑  Cleared existing data");

  // Users
  const hashedPw = await bcrypt.hash("password", 10);
  const [alex, sam, priya, jordan] = await User.insertMany([
    { name: "Alex Morgan",  email: "alex@demo.com",   password: hashedPw, role: "admin"  },
    { name: "Sam Chen",     email: "sam@demo.com",    password: hashedPw, role: "member" },
    { name: "Priya Patel",  email: "priya@demo.com",  password: hashedPw, role: "member" },
    { name: "Jordan Lee",   email: "jordan@demo.com", password: hashedPw, role: "member" },
  ]);
  console.log("👥 Users seeded");

  // Projects
  const [website, mobile, backend] = await Project.insertMany([
    { name: "Website Redesign", description: "Full redesign with new brand guidelines",       members: [alex._id, sam._id, priya._id],   createdBy: alex._id, color: "#6c8fff" },
    { name: "Mobile App v2",    description: "Next version with new features",                members: [alex._id, priya._id, jordan._id], createdBy: alex._id, color: "#4ade80" },
    { name: "Backend API",      description: "RESTful API development and documentation",     members: [alex._id, sam._id, jordan._id],   createdBy: alex._id, color: "#c084fc" },
  ]);
  console.log("📁 Projects seeded");

  const d = (n) => { const dt = new Date(); dt.setDate(dt.getDate() + n); return dt; };

  // Tasks
  await Task.insertMany([
    { title: "Design homepage mockup",    projectId: website._id, assignedTo: sam._id,    status: "in-progress", priority: "high",   dueDate: d(2),  createdBy: alex._id, tags: ["design","ui"] },
    { title: "Write copy for About page", projectId: website._id, assignedTo: priya._id,  status: "todo",        priority: "medium", dueDate: d(5),  createdBy: alex._id, tags: ["content"] },
    { title: "Set up CI/CD pipeline",     projectId: website._id, assignedTo: sam._id,    status: "done",        priority: "high",   dueDate: d(-3), createdBy: alex._id, tags: ["devops"] },
    { title: "Implement auth screens",    projectId: mobile._id,  assignedTo: priya._id,  status: "in-progress", priority: "high",   dueDate: d(1),  createdBy: alex._id, tags: ["mobile","auth"] },
    { title: "Design onboarding flow",    projectId: mobile._id,  assignedTo: jordan._id, status: "todo",        priority: "medium", dueDate: d(7),  createdBy: alex._id, tags: ["design","ux"] },
    { title: "Push notification system",  projectId: mobile._id,  assignedTo: priya._id,  status: "review",      priority: "low",    dueDate: d(-1), createdBy: alex._id, tags: ["mobile"] },
    { title: "Design database schema",    projectId: backend._id, assignedTo: sam._id,    status: "done",        priority: "high",   dueDate: d(-5), createdBy: alex._id, tags: ["database"] },
    { title: "Implement auth endpoints",  projectId: backend._id, assignedTo: jordan._id, status: "in-progress", priority: "high",   dueDate: d(3),  createdBy: alex._id, tags: ["api","auth"] },
    { title: "API documentation",         projectId: backend._id, assignedTo: sam._id,    status: "todo",        priority: "medium", dueDate: d(-2), createdBy: alex._id, tags: ["docs"] },
  ]);
  console.log("✅ Tasks seeded");

  console.log("\n🎉 Seed complete! Demo credentials:");
  console.log("   Admin:  alex@demo.com / password");
  console.log("   Member: sam@demo.com  / password");
  mongoose.disconnect();
};

seed().catch((e) => { console.error(e); process.exit(1); });
