const test = require("node:test");
const assert = require("node:assert/strict");

const {
  transformTask,
  transformStudent,
  transformSubject,
} = require("./transforms");

test("transformTask serializes dates without changing its input", () => {
  const dueDate = new Date("2026-12-10T23:59:00.000Z");
  const task = { id: "task-001", dueDate };

  assert.deepEqual(transformTask(task), {
    id: "task-001",
    dueDate: "2026-12-10T23:59:00.000Z",
  });
  assert.equal(task.dueDate, dueDate);
});

test("transformStudent and transformSubject return API-safe copies", () => {
  const student = {
    id: 1,
    createdAt: new Date("2026-01-15T09:00:00.000Z"),
    enrolledSubjects: ["Mathematics"],
  };

  const transformedStudent = transformStudent(student);
  transformedStudent.enrolledSubjects.push("Science");

  assert.equal(transformedStudent.createdAt, "2026-01-15T09:00:00.000Z");
  assert.deepEqual(student.enrolledSubjects, ["Mathematics"]);
  assert.deepEqual(transformSubject({ id: 1, name: "Mathematics" }), {
    id: 1,
    name: "Mathematics",
  });
});
