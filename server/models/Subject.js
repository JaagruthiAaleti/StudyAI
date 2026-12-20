const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: 120,
    },
    nameKey: {
      type: String,
      required: true,
      select: false,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    color: {
      type: String,
      default: "#6366F1",
      match: /^#[0-9A-Fa-f]{6}$/,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Subject owner is required"],
    },
  },
  { timestamps: true },
);

subjectSchema.pre("validate", function normalizeSubjectName() {
  if (this.name) {
    this.nameKey = this.name.trim().toLocaleLowerCase("en-US");
  }
});

subjectSchema.index({ userId: 1, nameKey: 1 }, { unique: true });

module.exports =
  mongoose.models.Subject || mongoose.model("Subject", subjectSchema);
