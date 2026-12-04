const test = require("node:test");
const assert = require("node:assert/strict");

const {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  createTaskLogger,
  taskStats,
  formatTaskForDisplay,
} = require("./taskUtils");

const tasks = [
  {
    id: 1,
    title: "Complete algebra worksheet",
    subject: "Mathematics",
    status: "pending",
    priority: "high",
    dueDate: new Date("2026-12-10T23:59:00.000Z"),
  },
  {
    id: 2,
    title: "Read about ecosystems",
    subject: "Science",
    status: "in-progress",
    priority: "medium",
    dueDate: new Date("2026-12-12T23:59:00.000Z"),
  },
  {
    id: 3,
    title: "Submit history report",
    subject: "History",
    status: "completed",
    priority: "low",
    dueDate: new Date("2026-12-01T23:59:00.000Z"),
  },
];

test("filterTasks returns tasks matching the supplied criteria", () => {
  assert.deepEqual(
    filterTasks(tasks, (task) => task.status === "pending"),
    [tasks[0]],
  );
  assert.deepEqual(
    filterTasks(tasks, (task) => task.priority === "medium"),
    [tasks[1]],
  );
  assert.deepEqual(filterTasks(tasks, () => false), []);
});

test("sortTasks sorts strings and numbers in ascending order by default", () => {
  assert.deepEqual(
    sortTasks(tasks, "title").map((task) => task.id),
    [1, 2, 3],
  );
  assert.deepEqual(
    sortTasks([tasks[2], tasks[0], tasks[1]], "id").map((task) => task.id),
    [1, 2, 3],
  );
});

test("sortTasks sorts in descending order", () => {
  assert.deepEqual(
    sortTasks(tasks, "priority", "desc").map((task) => task.id),
    [2, 3, 1],
  );
});

test("sortTasks handles Date values without mutating the input", () => {
  const ordered = sortTasks(tasks, "dueDate");

  assert.deepEqual(ordered.map((task) => task.id), [3, 1, 2]);
  assert.deepEqual(tasks.map((task) => task.id), [1, 2, 3]);
});

test("sortTasks rejects an invalid order", () => {
  assert.throws(
    () => sortTasks(tasks, "title", "invalid"),
    RangeError,
  );
});

test("createTaskIdGenerator creates sequential padded task IDs", () => {
  const generateId = createTaskIdGenerator();

  assert.equal(generateId(), "task-001");
  assert.equal(generateId(), "task-002");

  const laterGenerator = createTaskIdGenerator();
  assert.equal(laterGenerator(), "task-001");
  assert.equal(generateId(), "task-003");
});

test("createTaskLogger records added, deleted, and updated operations", () => {
  const logger = createTaskLogger();
  const task = { id: 1, title: "First draft", status: "pending" };

  logger.log("added", task);
  task.title = "Revised draft";
  logger.log("updated", task);
  logger.log("deleted", task);

  const history = logger.getHistory();
  assert.deepEqual(
    history.map(({ operation, task: loggedTask }) => ({
      operation,
      task: loggedTask,
    })),
    [
      {
        operation: "added",
        task: { id: 1, title: "First draft", status: "pending" },
      },
      {
        operation: "updated",
        task: { id: 1, title: "Revised draft", status: "pending" },
      },
      {
        operation: "deleted",
        task: { id: 1, title: "Revised draft", status: "pending" },
      },
    ],
  );
  assert.equal(history.length, 3);
  for (const { timestamp } of history) {
    assert.equal(typeof timestamp, "string");
    assert.equal(Number.isNaN(Date.parse(timestamp)), false);
  }
});

test("createTaskLogger keeps history private and rejects invalid operations", () => {
  const logger = createTaskLogger();
  logger.log("added", { id: 1 });

  const history = logger.getHistory();
  history[0].task.id = 2;
  history.pop();

  assert.equal(logger.getHistory()[0].task.id, 1);
  assert.equal(logger.getHistory().length, 1);
  assert.throws(() => logger.log("created", { id: 2 }), RangeError);
});

test("taskStats groups tasks by status and priority", () => {
  assert.deepEqual(taskStats(tasks), {
    byStatus: {
      pending: 1,
      "in-progress": 1,
      completed: 1,
    },
    byPriority: {
      high: 1,
      medium: 1,
      low: 1,
    },
  });
  assert.deepEqual(taskStats([]), { byStatus: {}, byPriority: {} });
});

test("formatTaskForDisplay formats a complete task", () => {
  assert.equal(
    formatTaskForDisplay(tasks[0]),
    "[1] Complete algebra worksheet | Status: pending | Priority: high | Due: 2026-12-10 | Subject: Mathematics",
  );
});

test("formatTaskForDisplay handles missing optional fields", () => {
  assert.equal(
    formatTaskForDisplay({
      title: "Review notes",
      status: "pending",
      priority: "medium",
    }),
    "Review notes | Status: pending | Priority: medium",
  );
});

test("formatTaskForDisplay preserves invalid due date text", () => {
  assert.equal(
    formatTaskForDisplay({
      id: 9,
      title: "Flexible deadline",
      status: "pending",
      priority: "low",
      dueDate: "TBD",
    }),
    "[9] Flexible deadline | Status: pending | Priority: low | Due: TBD",
  );
});
