const test = require("node:test");
const assert = require("node:assert/strict");

const service = require("./taskService");

test("getTaskById returns a stored task and rejects missing tasks", async () => {
  const task = await service.getTaskById("task-001");

  assert.equal(task.id, "task-001");
  assert.equal(task.title, "Complete algebra worksheet");
  await assert.rejects(service.getTaskById("missing-task"), {
    message: "Task not found",
  });
});

test("createTask validates data and returns the created task", async () => {
  await assert.rejects(service.createTask({}), {
    message: "taskData.title must be a non-empty string",
  });

  const task = await service.createTask({
    title: "Review async JavaScript",
    subject: "JavaScript",
  });

  assert.match(task.id, /^task-\d{3}$/);
  assert.equal(task.title, "Review async JavaScript");
});

test("getDashboardData loads the student, tasks, and stats concurrently", async () => {
  const start = Date.now();
  const dashboard = await service.getDashboardData("student-001");
  const elapsed = Date.now() - start;

  assert.equal(dashboard.student.id, 1);
  assert.equal(dashboard.tasks.length, dashboard.stats.totalTasks);
  assert.ok(elapsed < 1200, `expected parallel requests, took ${elapsed}ms`);
});

test("getDashboardData rejects invalid or unknown student ids", async () => {
  await assert.rejects(service.getDashboardData(""), {
    message: "studentId must be a non-empty string or number",
  });
  await assert.rejects(service.getDashboardData("student-999"), {
    message: "Student not found",
  });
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
