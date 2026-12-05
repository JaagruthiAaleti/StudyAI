const test = require("node:test");
const assert = require("node:assert/strict");

const { createDatabase } = require("./database");
const { sampleData } = require("./sampleData");

test("createDatabase supports task CRUD without exposing its stored records", () => {
  const database = createDatabase(sampleData);
  const initialTask = database.getTask("task-001");

  const addedTask = database.addTask({
    title: "Learn Arrays",
    subject: "JavaScript",
    priority: "high",
    status: "pending",
  });
  assert.equal(addedTask.id, "task-004");

  const updatedTask = database.updateTask(addedTask.id, {
    status: "completed",
  });
  assert.equal(updatedTask.status, "completed");
  assert.equal(updatedTask.id, addedTask.id);
  assert.equal(initialTask.status, "pending");

  updatedTask.title = "Changed outside the database";
  assert.equal(database.getTask(addedTask.id).title, "Learn Arrays");
  assert.equal(database.deleteTask(addedTask.id).title, "Learn Arrays");
  assert.equal(database.getTask(addedTask.id), null);
});

test("getAllTasks filters, sorts, and limits with flat or nested filters", () => {
  const database = createDatabase(sampleData);

  assert.deepEqual(
    database
      .getAllTasks({ status: "pending", sortBy: "priority", limit: 1 })
      .map(({ id }) => id),
    ["task-001"],
  );
  assert.deepEqual(
    database
      .getAllTasks({
        filter: { subject: "Science" },
        sortBy: "title",
        sortOrder: "desc",
      })
      .map(({ id }) => id),
    ["task-002"],
  );
  assert.deepEqual(
    database.getAllTasks({ filter: (task) => task.status !== "pending" }).length,
    2,
  );
});

test("sample data and database operations preserve their inputs", () => {
  const originalTitle = sampleData.tasks[0].title;
  const database = createDatabase(sampleData);

  database.updateTask("task-001", { title: "Updated" });
  database.getAllTasks()[0].title = "Mutated copy";

  assert.equal(sampleData.tasks[0].title, originalTitle);
  assert.equal(Object.isFrozen(sampleData), true);
  assert.equal(Object.isFrozen(sampleData.tasks), true);
  assert.equal(database.getTask("task-001").title, "Updated");
});

test("getStats summarizes current tasks and completion as a percentage", () => {
  const database = createDatabase(sampleData);

  assert.deepEqual(database.getStats(), {
    totalTasks: 3,
    tasksPerStatus: {
      pending: 1,
      "in-progress": 1,
      completed: 1,
    },
    tasksPerPriority: {
      high: 1,
      medium: 1,
      low: 1,
    },
    averageCompletionRate: (1 / 3) * 100,
    mostActiveSubject: "Mathematics",
  });

  database.addTask({
    title: "Practice equations",
    subject: "Mathematics",
    status: "completed",
    priority: "low",
  });
  assert.deepEqual(database.getStats(), {
    totalTasks: 4,
    tasksPerStatus: {
      pending: 1,
      "in-progress": 1,
      completed: 2,
    },
    tasksPerPriority: {
      high: 1,
      medium: 1,
      low: 2,
    },
    averageCompletionRate: 50,
    mostActiveSubject: "Mathematics",
  });
});

test("getStats returns empty counts and a zero completion rate for no tasks", () => {
  assert.deepEqual(createDatabase().getStats(), {
    totalTasks: 0,
    tasksPerStatus: {},
    tasksPerPriority: {},
    averageCompletionRate: 0,
    mostActiveSubject: null,
  });
});
