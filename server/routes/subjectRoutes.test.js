const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const app = require("../server");
const { connectDatabase } = require("../config/database");
const User = require("../models/User");
const Subject = require("../models/Subject");
const Task = require("../models/Task");

let server;
let baseUrl;
const userIds = [];

test.before(async () => {
  await connectDatabase();
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  if (userIds.length > 0) {
    await Task.deleteMany({ userId: { $in: userIds } });
    await Subject.deleteMany({ userId: { $in: userIds } });
    await User.deleteMany({ _id: { $in: userIds } });
  }
  await mongoose.disconnect();
});

async function register(email) {
  const response = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Subject User", email, password: "password123" }),
  });
  assert.equal(response.status, 201);
  const result = await response.json();
  userIds.push(result.user.id);
  return result;
}

function headers(token, json = false) {
  return {
    authorization: `Bearer ${token}`,
    ...(json ? { "content-type": "application/json" } : {}),
  };
}

test("subjects are user-scoped and task search, date filters, and dashboard analytics work", async () => {
  const owner = await register(`subject-owner-${randomUUID()}@example.com`);
  const other = await register(`subject-other-${randomUUID()}@example.com`);

  const createSubjectResponse = await fetch(`${baseUrl}/subjects`, {
    method: "POST",
    headers: headers(owner.token, true),
    body: JSON.stringify({
      name: "Mathematics",
      description: "Core math topics",
      color: "#123ABC",
    }),
  });
  assert.equal(createSubjectResponse.status, 201);
  const createdSubject = await createSubjectResponse.json();
  assert.deepEqual(createdSubject, {
    id: createdSubject.id,
    name: "Mathematics",
    description: "Core math topics",
    color: "#123ABC",
  });

  const duplicateSubjectResponse = await fetch(`${baseUrl}/subjects`, {
    method: "POST",
    headers: headers(owner.token, true),
    body: JSON.stringify({ name: "mathematics" }),
  });
  assert.equal(duplicateSubjectResponse.status, 409);

  const ownerSubjectsResponse = await fetch(`${baseUrl}/subjects`, {
    headers: headers(owner.token),
  });
  assert.deepEqual(
    (await ownerSubjectsResponse.json()).map((subject) => subject.id),
    [createdSubject.id],
  );
  const getSubjectResponse = await fetch(
    `${baseUrl}/subjects/${createdSubject.id}`,
    { headers: headers(owner.token) },
  );
  assert.equal((await getSubjectResponse.json()).name, "Mathematics");

  const otherSubjectsResponse = await fetch(`${baseUrl}/subjects`, {
    headers: headers(other.token),
  });
  assert.deepEqual(await otherSubjectsResponse.json(), []);

  const foreignSubjectTaskResponse = await fetch(`${baseUrl}/tasks`, {
    method: "POST",
    headers: headers(other.token, true),
    body: JSON.stringify({
      title: "Not allowed",
      subject: createdSubject.id,
    }),
  });
  assert.equal(foreignSubjectTaskResponse.status, 404);

  const updateSubjectResponse = await fetch(
    `${baseUrl}/subjects/${createdSubject.id}`,
    {
      method: "PATCH",
      headers: headers(owner.token, true),
      body: JSON.stringify({ name: "Algebra", color: "#ABCDEF" }),
    },
  );
  assert.equal(updateSubjectResponse.status, 200);
  const updatedSubject = await updateSubjectResponse.json();
  assert.equal(updatedSubject.name, "Algebra");
  assert.equal(updatedSubject.description, "Core math topics");
  assert.equal(updatedSubject.color, "#ABCDEF");

  const today = new Date().toISOString().slice(0, 10);
  const createTask = async ({ title, status, priority }) => {
    const response = await fetch(`${baseUrl}/tasks`, {
      method: "POST",
      headers: headers(owner.token, true),
      body: JSON.stringify({
        title,
        subject: createdSubject.id,
        status,
        priority,
        dueDate: `${today}T12:00:00.000Z`,
      }),
    });
    assert.equal(response.status, 201);
    return response.json();
  };
  const completedTask = await createTask({
    title: "Solve algebra equations",
    status: "Completed",
    priority: "high",
  });
  const pendingTask = await createTask({
    title: "Review equation rules",
    status: "pending",
    priority: "low",
  });

  assert.deepEqual(completedTask.subject, {
    id: createdSubject.id,
    name: "Algebra",
    description: "Core math topics",
    color: "#ABCDEF",
  });

  const filterResponse = await fetch(
    `${baseUrl}/tasks?subject=${createdSubject.id}&search=algebra&startDate=${today}&endDate=${today}`,
    { headers: headers(owner.token) },
  );
  const filteredResult = await filterResponse.json();
  assert.equal(filterResponse.status, 200, JSON.stringify(filteredResult));
  assert.deepEqual(
    filteredResult.tasks.map((task) => task.id).sort(),
    [completedTask.id, pendingTask.id].sort(),
  );
  const subjectNameFilterResponse = await fetch(
    `${baseUrl}/tasks?subject=Algebra`,
    { headers: headers(owner.token) },
  );
  assert.equal(subjectNameFilterResponse.status, 200);
  assert.deepEqual(
    (await subjectNameFilterResponse.json()).tasks.map((task) => task.id).sort(),
    [completedTask.id, pendingTask.id].sort(),
  );

  const outsideDateResponse = await fetch(
    `${baseUrl}/tasks?startDate=2000-01-01&endDate=2000-01-02`,
    { headers: headers(owner.token) },
  );
  assert.deepEqual((await outsideDateResponse.json()).tasks, []);

  const statsResponse = await fetch(`${baseUrl}/stats/dashboard`, {
    headers: headers(owner.token),
  });
  assert.equal(statsResponse.status, 200);
  const stats = await statsResponse.json();
  assert.equal(stats.totalTasks, 2);
  assert.deepEqual(stats.countsByStatus, {
    pending: 1,
    inProgress: 0,
    completed: 1,
  });
  assert.deepEqual(stats.countsByPriority, { low: 1, medium: 0, high: 1 });
  assert.equal(stats.completionRate, 50);
  assert.deepEqual(stats.subjectBreakdown, [
    {
      subject: {
        id: createdSubject.id,
        name: "Algebra",
        description: "Core math topics",
        color: "#ABCDEF",
      },
      taskCount: 2,
      completedTasks: 1,
    },
  ]);
  const todayProgress = stats.weeklyProgress.find(
    (day) => day.date === today,
  );
  assert.deepEqual(todayProgress, {
    date: today,
    created: 2,
    completed: 1,
  });

  const otherStatsResponse = await fetch(`${baseUrl}/stats`, {
    headers: headers(other.token),
  });
  assert.equal((await otherStatsResponse.json()).totalTasks, 0);

  const inUseDeleteResponse = await fetch(
    `${baseUrl}/subjects/${createdSubject.id}`,
    { method: "DELETE", headers: headers(owner.token) },
  );
  assert.equal(inUseDeleteResponse.status, 409);

  for (const task of [completedTask, pendingTask]) {
    const deleteTaskResponse = await fetch(`${baseUrl}/tasks/${task.id}`, {
      method: "DELETE",
      headers: headers(owner.token),
    });
    assert.equal(deleteTaskResponse.status, 204);
  }

  const deleteSubjectResponse = await fetch(
    `${baseUrl}/subjects/${createdSubject.id}`,
    { method: "DELETE", headers: headers(owner.token) },
  );
  assert.equal(deleteSubjectResponse.status, 204);

  const foreignSubjectResponse = await fetch(
    `${baseUrl}/subjects/${createdSubject.id}`,
    { headers: headers(other.token) },
  );
  assert.equal(foreignSubjectResponse.status, 404);
});

test("subject validation and date range validation reject invalid requests", async () => {
  const user = await register(`subject-validation-${randomUUID()}@example.com`);
  const invalidSubjectResponse = await fetch(`${baseUrl}/subjects`, {
    method: "POST",
    headers: headers(user.token, true),
    body: JSON.stringify({ name: "Invalid", color: "red" }),
  });
  assert.equal(invalidSubjectResponse.status, 400);

  const invalidRangeResponse = await fetch(
    `${baseUrl}/tasks?startDate=2026-12-20&endDate=2026-12-01`,
    { headers: headers(user.token) },
  );
  assert.equal(invalidRangeResponse.status, 400);
});
