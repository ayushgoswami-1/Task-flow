const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    color:       { type: String, default: "#6c8fff" },
    members:     [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

// Ensure creator is always a member
projectSchema.pre("save", function (next) {
  const creatorId = this.createdBy.toString();
  const memberIds = this.members.map((m) => m.toString());
  if (!memberIds.includes(creatorId)) {
    this.members.push(this.createdBy);
  }
  next();
});

module.exports = mongoose.model("Project", projectSchema);
