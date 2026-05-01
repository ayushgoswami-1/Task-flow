const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    projectId:   { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    assignedTo:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status:      { type: String, enum: ["todo", "in-progress", "review", "done"], default: "todo" },
    priority:    { type: String, enum: ["low", "medium", "high"], default: "medium" },
    dueDate:     { type: Date },
    tags:        [{ type: String, trim: true }],
  },
  { timestamps: true }
);

// Virtual: isOverdue
taskSchema.virtual("isOverdue").get(function () {
  return this.status !== "done" && this.dueDate && this.dueDate < new Date();
});

taskSchema.set("toJSON", { virtuals: true });
taskSchema.set("toObject", { virtuals: true });

// Index for fast project + status queries
taskSchema.index({ projectId: 1, status: 1 });
taskSchema.index({ assignedTo: 1 });

module.exports = mongoose.model("Task", taskSchema);
