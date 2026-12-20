const mongoose = require("mongoose");
const Task = require("../models/Task");
const Subject = require("../models/Subject");
const subjectService = require("./subjectService");

function createServiceError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function validateId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw createServiceError("Task not found", 404);
  }
}

function validateUserId(userId) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new TypeError("userId must be a valid user id");
  }
}

function normalizeStatus(status) {
  const normalized = status.trim().toLowerCase().replace(/[\s_]+/g, "-");
  if (normalized === "todo" || normalized === "to-do") {
    return "pending";
  }
  return normalized;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function statusIsCompleted(status) {
  return String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-") === "completed";
}

function subjectPopulate(userId) {
  return {
    path: "subject",
    match: { userId },
    select: "name description color",
  };
}

async function getTaskById(id, userId) {
  validateId(id);
  validateUserId(userId);
  const task = await Task.findOne({ _id: id, userId })
    .populate(subjectPopulate(userId))
    .lean();
  if (!task) {
    throw createServiceError("Task not found", 404);
  }
  return task;
}

async function createTask(taskData) {
  validateUserId(taskData?.userId);
  const fields = { ...taskData };
  fields.subject = await subjectService.resolveSubject(fields.subject, fields.userId);
  if (statusIsCompleted(fields.status)) {
    fields.completedAt = new Date();
  }
  const task = await Task.create(fields);
  await task.populate(subjectPopulate(fields.userId));
  return task.toObject();
}

async function getAllTasks({
  userId,
  status,
  priority,
  subject,
  search,
  startDate,
  endDate,
  sortBy,
  sortOrder = "asc",
  page = 1,
  limit = 10,
} = {}) {
  validateUserId(userId);
  if (!Number.isInteger(page) || page < 1) {
    throw new TypeError("page must be a positive integer");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new TypeError("limit must be an integer between 1 and 100");
  }

  const query = { userId };
  if (status != null) {
    const normalized = normalizeStatus(status);
    query.status =
      normalized === "pending"
        ? /^(pending|to[\s_-]?do)$/i
        : normalized === "in-progress"
          ? /^in[\s_-]?progress$/i
          : /^completed$/i;
  }
  if (priority != null) {
    query.priority = new RegExp(`^${escapeRegex(priority.trim())}$`, "i");
  }
  if (subject != null) {
    const subjectId = await findSubjectId(subject, userId);
    query.subject = subjectId ? subjectId : { $in: [] };
  }
  if (search != null) {
    const searchRegex = new RegExp(escapeRegex(search.trim()), "i");
    const matchingSubjects = await Subject.find({
      userId,
      nameKey: searchRegex,
    }).select("_id");
    query.$or = [
      { title: searchRegex },
      { subject: { $in: matchingSubjects.map(({ _id }) => _id) } },
    ];
  }
  if (startDate != null || endDate != null) {
    query.dueDate = {
      ...(startDate == null ? {} : { $gte: startDate }),
      ...(endDate == null ? {} : { $lte: endDate }),
    };
  }

  const sort = sortBy
    ? { [sortBy]: sortOrder === "desc" ? -1 : 1, _id: 1 }
    : { createdAt: -1, _id: -1 };
  const skip = (page - 1) * limit;
  const [tasks, totalTasks] = await Promise.all([
    Task.find(query)
      .populate(subjectPopulate(userId))
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Task.countDocuments(query),
  ]);

  return {
    tasks,
    pagination: {
      page,
      limit,
      totalTasks,
      totalPages: Math.ceil(totalTasks / limit),
    },
  };
}

async function findSubjectId(value, userId) {
  if (mongoose.isValidObjectId(value)) {
    const subject = await Subject.findOne({
      _id: value,
      userId,
    }).select("_id");
    return subject?._id ?? null;
  }
  const subject = await Subject.findOne({
    userId,
    nameKey: value.trim().toLocaleLowerCase("en-US"),
  }).select("_id");
  return subject?._id ?? null;
}

async function updateTask(id, taskData, userId) {
  validateId(id);
  validateUserId(userId);
  const existingTask = await Task.findOne({ _id: id, userId });
  if (!existingTask) {
    throw createServiceError("Task not found", 404);
  }
  const updates = { ...taskData };
  if (Object.hasOwn(updates, "subject")) {
    updates.subject = await subjectService.resolveSubject(
      updates.subject,
      userId,
    );
  }
  if (Object.hasOwn(updates, "status")) {
    updates.completedAt = statusIsCompleted(updates.status)
      ? existingTask.completedAt || new Date()
      : null;
  }
  const task = await Task.findOneAndUpdate(
    { _id: id, userId },
    { $set: updates },
    { returnDocument: "after", runValidators: true },
  )
    .populate(subjectPopulate(userId))
    .lean();
  if (!task) {
    throw createServiceError("Task not found", 404);
  }
  return task;
}

async function deleteTask(id, userId) {
  validateId(id);
  validateUserId(userId);
  const task = await Task.findOneAndDelete({ _id: id, userId }).lean();
  if (!task) {
    throw createServiceError("Task not found", 404);
  }
  return task;
}

async function fetchWithTimeout(promise, ms) {
  if (!Number.isFinite(ms) || ms < 0) {
    throw new TypeError("ms must be a non-negative number");
  }

  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error(`Operation timed out after ${ms}ms`)),
      ms,
    );
  });

  return Promise.race([Promise.resolve(promise), timeoutPromise]).finally(() =>
    clearTimeout(timeoutId),
  );
}

module.exports = {
  getAllTasks,
  getTasks: getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  fetchWithTimeout,
};
