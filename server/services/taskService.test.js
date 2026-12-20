const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const { connectDatabase } = require("../config/database");
const User = require("../models/User");
const Task = require("../models/Task");
const Subject = require("../models/Subject");
const service = require("./taskService");

let owner;
let otherUser;

test.before(async () => {
  await connectDatabase();
  [owner, otherUser] = await Promise.all([
    User.create({
      name: "Task Owner",
      email: `task-owner-${randomUUID()}@example.com`,
      password: "password123",
    }),
    User.create({
      name: "Other User",
      email: `task-other-${randomUUID()}@example.com`,
      password: "password123",
    }),
  ]);
});

test.after(async () => {
  if (owner && otherUser) {
    await Task.deleteMany({
      userId: { $in: [owner._id, otherUser._id] },
    });
    await Subject.deleteMany({
      userId: { $in: [owner._id, otherUser._id] },
    });
    await User.deleteMany({ _id: { $in: [owner._id, otherUser._id] } });
  }
  await mongoose.disconnect();
});

test("MongoDB task CRUD enforces owners and paginates results", async () => {
  assert.notEqual(owner.password, "password123");
  assert.equal(await owner.comparePassword("password123"), true);

  const first = await service.createTask({
    title: "First task",
    subject: "Testing",
    status: "pending",
    priority: "high",
    userId: owner._id,
  });
  const second = await service.createTask({
    title: "Second task",
    subject: "Testing",
    status: "completed",
    priority: "low",
    userId: owner._id,
  });
  await service.createTask({
    title: "Private task",
    subject: "Testing",
    userId: otherUser._id,
  });

  await mongoose.disconnect();
  await connectDatabase();

  const firstPage = await service.getAllTasks({
    userId: owner._id,
    page: 1,
    limit: 1,
    sortBy: "title",
  });
  assert.equal(firstPage.tasks.length, 1);
  assert.equal(firstPage.pagination.totalTasks, 2);
  assert.equal(firstPage.pagination.totalPages, 2);
  assert.equal(firstPage.tasks[0].title, "First task");

  const filtered = await service.getAllTasks({
    userId: owner._id,
    status: "Completed",
    priority: "LOW",
  });
  assert.deepEqual(filtered.tasks.map((task) => task._id.toString()), [
    second._id.toString(),
  ]);

  const firstId = first._id.toString();
  const secondId = second._id.toString();
  assert.equal((await service.getTaskById(firstId, owner._id)).title, "First task");
  await assert.rejects(service.getTaskById(firstId, otherUser._id), {
    statusCode: 404,
  });
  await assert.rejects(
    service.updateTask(firstId, { title: "Unauthorized update" }, otherUser._id),
    { statusCode: 404 },
  );
  await assert.rejects(service.deleteTask(firstId, otherUser._id), {
    statusCode: 404,
  });

  const updated = await service.updateTask(
    firstId,
    { title: "Updated task" },
    owner._id,
  );
  assert.equal(updated.title, "Updated task");
  assert.equal((await service.deleteTask(secondId, owner._id)).title, "Second task");
  assert.equal(await Task.countDocuments({ userId: owner._id }), 1);
});

test("connection setup migrates legacy task subject names to subject documents", async () => {
  const legacyTask = await Task.collection.insertOne({
    title: "Legacy subject task",
    subject: "Legacy Literature",
    status: "pending",
    priority: "medium",
    userId: owner._id,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  await mongoose.disconnect();
  await connectDatabase();

  const migratedTask = await service.getTaskById(
    legacyTask.insertedId.toString(),
    owner._id,
  );
  assert.equal(migratedTask.subject.name, "Legacy Literature");
  assert.equal(
    await Subject.countDocuments({
      userId: owner._id,
      nameKey: "legacy literature",
    }),
    1,
  );
});

test("fetchWithTimeout resolves quickly and preserves operation failures", async () => {
  assert.equal(
    await service.fetchWithTimeout(Promise.resolve("done"), 100),
    "done",
  );
  await assert.rejects(
    service.fetchWithTimeout(Promise.reject(new Error("request failed")), 100),
    { message: "request failed" },
  );
});

test("fetchWithTimeout rejects when the operation exceeds its timeout", async () => {
  await assert.rejects(
    service.fetchWithTimeout(new Promise(() => {}), 10),
    { message: "Operation timed out after 10ms" },
  );
});

test("fetchWithTimeout rejects invalid timeout values", async () => {
  await assert.rejects(service.fetchWithTimeout(Promise.resolve(), -1), {
    message: "ms must be a non-negative number",
  });
  await assert.rejects(service.fetchWithTimeout(Promise.resolve(), Infinity), {
    message: "ms must be a non-negative number",
  });
});
