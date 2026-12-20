const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: 120,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
    },
    status: {
      type: String,
      default: "pending",
      validate: {
        validator(value) {
          return /^(pending|to[\s_-]?do|in[\s_-]?progress|completed)$/i.test(
            value,
          );
        },
        message: "Task status is invalid",
      },
    },
    priority: {
      type: String,
      default: "medium",
      validate: {
        validator(value) {
          return /^(low|medium|high)$/i.test(value);
        },
        message: "Task priority is invalid",
      },
    },
    dueDate: {
      type: Date,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Task owner is required"],
    },
  },
  { timestamps: true },
);

taskSchema.index({ userId: 1, createdAt: -1 });
taskSchema.index({ userId: 1, subject: 1, dueDate: 1 });

module.exports = mongoose.models.Task || mongoose.model("Task", taskSchema);
