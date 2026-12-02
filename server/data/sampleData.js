const student = {
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  enrolledSubjects: ["Mathematics", "Science", "History"],
  createdAt: new Date("2026-01-15T09:00:00.000Z"),
};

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

function getTasksByStatus(tasks, status) {
  return tasks.filter((task) => task.status === status);
}

function getOverdueTasks(tasks) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return tasks.filter((task) => new Date(task.dueDate) < today);
}

function getStudentSummary(student, tasks) {
  const taskCounts = tasks.reduce((counts, task) => {
    counts[task.status] = (counts[task.status] || 0) + 1;
    return counts;
  }, {});
  const statusSummary = ["pending", "in-progress", "completed"]
    .map((status) => `${status}: ${taskCounts[status] || 0}`)
    .join(", ");

  return [
    `Student: ${student.name} (ID: ${student.id})`,
    `Email: ${student.email}`,
    `Enrolled subjects: ${student.enrolledSubjects.join(", ")}`,
    `Tasks: ${tasks.length} total (${statusSummary})`,
  ].join("\n");
}

console.log(getTasksByStatus(tasks, "pending"));
console.log(getStudentSummary(student, tasks));