const path = require("node:path");
const mongoose = require("mongoose");
const Task = require("../models/Task");
const Subject = require("../models/Subject");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

async function migrateLegacyTaskSubjects() {
  const legacyTasks = Task.collection.find({
    subject: { $type: "string" },
    userId: { $type: "objectId" },
  });

  for await (const task of legacyTasks) {
    const name = task.subject.trim();
    if (!name) {
      await Task.collection.updateOne(
        { _id: task._id, subject: task.subject },
        { $set: { subject: null } },
      );
      continue;
    }

    const nameKey = name.toLocaleLowerCase("en-US");
    let subject;
    try {
      subject = await Subject.findOneAndUpdate(
        { userId: task.userId, nameKey },
        { $setOnInsert: { name, nameKey } },
        {
          upsert: true,
          returnDocument: "after",
          setDefaultsOnInsert: true,
        },
      ).select("_id");
    } catch (error) {
      if (error?.code !== 11000) {
        throw error;
      }
      subject = await Subject.findOne({ userId: task.userId, nameKey }).select(
        "_id",
      );
      if (!subject) {
        throw error;
      }
    }

    await Task.collection.updateOne(
      { _id: task._id, subject: task.subject },
      { $set: { subject: subject._id } },
    );
  }
}

async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (typeof uri !== "string" || !uri.trim()) {
    throw new Error("MONGODB_URI is not configured");
  }

  await mongoose.connect(uri);
  await migrateLegacyTaskSubjects();
  return mongoose.connection;
}

module.exports = { connectDatabase, migrateLegacyTaskSubjects };
