const student = Object.freeze({
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  enrolledSubjects: Object.freeze(["Mathematics", "Science", "History"]),
  createdAt: new Date("2026-01-15T09:00:00.000Z"),
});

const subjects = Object.freeze(
  ["Mathematics", "Science", "History"].map((name, index) =>
    Object.freeze({ id: index + 1, name }),
  ),
);

const tasks = Object.freeze([
  {
    id: "task-001",
    title: "Complete algebra worksheet",
    subject: "Mathematics",
    status: "pending",
    priority: "high",
    dueDate: new Date("2026-12-10T23:59:00.000Z"),
  },
  {
    id: "task-002",
    title: "Read about ecosystems",
    subject: "Science",
    status: "in-progress",
    priority: "medium",
    dueDate: new Date("2026-12-12T23:59:00.000Z"),
  },
  {
    id: "task-003",
    title: "Submit history report",
    subject: "History",
    status: "completed",
    priority: "low",
    dueDate: new Date("2026-12-01T23:59:00.000Z"),
  },
].map((task) => Object.freeze(task)));

const sampleData = Object.freeze({
  student,
  subjects,
  tasks,
});

module.exports = { sampleData, student, subjects, tasks };