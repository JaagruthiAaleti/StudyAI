const mongoose = require("mongoose");
const Subject = require("../models/Subject");
const Task = require("../models/Task");

function createServiceError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function validateUserId(userId) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new TypeError("userId must be a valid user id");
  }
}

function normalizeName(name) {
  return name.trim().toLocaleLowerCase("en-US");
}

async function createSubject(subjectData, userId) {
  validateUserId(userId);
  return Subject.create({ ...subjectData, userId });
}

async function getSubjects(userId) {
  validateUserId(userId);
  return Subject.find({ userId }).sort({ name: 1 }).lean();
}

async function getSubjectById(id, userId) {
  validateUserId(userId);
  if (!mongoose.isValidObjectId(id)) {
    throw createServiceError("Subject not found", 404);
  }
  const subject = await Subject.findOne({ _id: id, userId }).lean();
  if (!subject) {
    throw createServiceError("Subject not found", 404);
  }
  return subject;
}

async function updateSubject(id, updates, userId) {
  validateUserId(userId);
  if (!mongoose.isValidObjectId(id)) {
    throw createServiceError("Subject not found", 404);
  }

  const fields = { ...updates };
  if (Object.hasOwn(fields, "name")) {
    fields.nameKey = normalizeName(fields.name);
  }
  const subject = await Subject.findOneAndUpdate(
    { _id: id, userId },
    { $set: fields },
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!subject) {
    throw createServiceError("Subject not found", 404);
  }
  return subject;
}

async function deleteSubject(id, userId) {
  validateUserId(userId);
  if (!mongoose.isValidObjectId(id)) {
    throw createServiceError("Subject not found", 404);
  }

  const subject = await Subject.findOne({ _id: id, userId });
  if (!subject) {
    throw createServiceError("Subject not found", 404);
  }
  if (await Task.exists({ subject: subject._id, userId })) {
    throw createServiceError(
      "Subject cannot be deleted while tasks are assigned to it.",
      409,
    );
  }
  await subject.deleteOne();
}

async function resolveSubject(subjectValue, userId) {
  validateUserId(userId);
  if (subjectValue == null || subjectValue === "") {
    return null;
  }
  if (typeof subjectValue !== "string") {
    throw createServiceError("Subject must be a name or subject id.", 400);
  }

  const value = subjectValue.trim();
  if (!value) {
    return null;
  }

  if (mongoose.isValidObjectId(value)) {
    const subject = await Subject.findOne({ _id: value, userId }).select("_id");
    if (!subject) {
      throw createServiceError("Subject not found", 404);
    }
    return subject._id;
  }

  const nameKey = normalizeName(value);
  try {
    const subject = await Subject.findOneAndUpdate(
      { userId, nameKey },
      {
        $setOnInsert: {
          name: value,
          nameKey,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
      },
    ).select("_id");
    return subject._id;
  } catch (error) {
    if (error?.code !== 11000) {
      throw error;
    }
    const subject = await Subject.findOne({ userId, nameKey }).select("_id");
    if (!subject) {
      throw error;
    }
    return subject._id;
  }
}

module.exports = {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
  resolveSubject,
};
