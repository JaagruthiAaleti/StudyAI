const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const app = require("../server");
const { connectDatabase } = require("../config/database");
const User = require("../models/User");
const Task = require("../models/Task");
const Subject = require("../models/Subject");

let server;
let baseUrl;
const registeredUserIds = [];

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
  if (registeredUserIds.length > 0) {
    await Task.deleteMany({ userId: { $in: registeredUserIds } });
    await Subject.deleteMany({ userId: { $in: registeredUserIds } });
    await User.deleteMany({ _id: { $in: registeredUserIds } });
  }
  await mongoose.disconnect();
});

async function register(email) {
  const response = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Test User", email, password: "password123" }),
  });
  assert.equal(response.status, 201);
  const payload = await response.json();
  registeredUserIds.push(payload.user.id);
  return payload;
}

function authHeaders(token, additionalHeaders = {}) {
  return {
    ...additionalHeaders,
    authorization: `Bearer ${token}`,
  };
}

test("task routes require authentication and isolate task CRUD by user", async () => {
  const owner = await register(`owner-${randomUUID()}@example.com`);
  const other = await register(`other-${randomUUID()}@example.com`);

  const unauthorizedResponse = await fetch(`${baseUrl}/tasks`);
  assert.equal(unauthorizedResponse.status, 401);

  const ownerHeaders = authHeaders(owner.token, {
    "content-type": "application/json",
  });
  const otherHeaders = authHeaders(other.token, {
    "content-type": "application/json",
  });

  const createdResponse = await fetch(`${baseUrl}/tasks`, {
    method: "POST",
    headers: ownerHeaders,
    body: JSON.stringify({
      title: "API integration task",
      subject: "Testing",
      priority: "low",
      dueDate: "2026-12-20T12:00:00.000Z",
    }),
  });
  assert.equal(createdResponse.status, 201);
  const createdTask = await createdResponse.json();
  assert.ok(createdTask.id);
  assert.equal(createdTask.userId, owner.user.id);
  assert.equal(createdTask.status, "pending");
  assert.equal(createdTask.dueDate, "2026-12-20T12:00:00.000Z");

  const otherCreatedResponse = await fetch(`${baseUrl}/tasks`, {
    method: "POST",
    headers: otherHeaders,
    body: JSON.stringify({ title: "Private task", subject: "Testing" }),
  });
  assert.equal(otherCreatedResponse.status, 201);
  const otherTask = await otherCreatedResponse.json();

  const secondCreatedResponse = await fetch(`${baseUrl}/tasks`, {
    method: "POST",
    headers: ownerHeaders,
    body: JSON.stringify({
      title: "Later task",
      subject: "Testing",
      priority: "medium",
      dueDate: "2026-12-22T12:00:00.000Z",
    }),
  });
  assert.equal(secondCreatedResponse.status, 201);
  const secondCreatedTask = await secondCreatedResponse.json();

  const ownerListResponse = await fetch(`${baseUrl}/tasks`, {
    headers: ownerHeaders,
  });
  assert.deepEqual(
    (await ownerListResponse.json()).tasks.map((task) => task.id).sort(),
    [createdTask.id, secondCreatedTask.id].sort(),
  );
  const otherListResponse = await fetch(`${baseUrl}/tasks`, {
    headers: otherHeaders,
  });
  assert.deepEqual(
    (await otherListResponse.json()).tasks.map((task) => task.id),
    [otherTask.id],
  );

  const listResponse = await fetch(
    `${baseUrl}/tasks?status=to%20do&priority=LOW`,
    { headers: ownerHeaders },
  );
  assert.equal(listResponse.status, 200);
  const filteredTasks = (await listResponse.json()).tasks;
  assert.deepEqual(
    filteredTasks.map((task) => task.id),
    [createdTask.id],
  );

  const sortedResponse = await fetch(
    `${baseUrl}/tasks?sortBy=date&order=asc&page=1&limit=1`,
    { headers: ownerHeaders },
  );
  assert.equal(sortedResponse.status, 200);
  const firstPage = await sortedResponse.json();
  assert.deepEqual(firstPage.tasks.map((task) => task.id), [createdTask.id]);
  assert.deepEqual(firstPage.pagination, {
    page: 1,
    limit: 1,
    totalTasks: 2,
    totalPages: 2,
  });

  const secondPageResponse = await fetch(
    `${baseUrl}/tasks?sortBy=date&order=asc&page=2&limit=1`,
    { headers: ownerHeaders },
  );
  assert.equal(secondPageResponse.status, 200);
  assert.deepEqual(
    (await secondPageResponse.json()).tasks.map((task) => task.id),
    [secondCreatedTask.id],
  );

  const readResponse = await fetch(`${baseUrl}/tasks/${createdTask.id}`, {
    headers: ownerHeaders,
  });
  assert.equal(readResponse.status, 200);
  assert.equal((await readResponse.json()).title, "API integration task");

  const foreignReadResponse = await fetch(`${baseUrl}/tasks/${otherTask.id}`, {
    headers: ownerHeaders,
  });
  assert.equal(foreignReadResponse.status, 404);

  const foreignUpdateResponse = await fetch(
    `${baseUrl}/tasks/${otherTask.id}`,
    {
      method: "PATCH",
      headers: ownerHeaders,
      body: JSON.stringify({ title: "Changed by another user" }),
    },
  );
  assert.equal(foreignUpdateResponse.status, 404);

  const updateResponse = await fetch(`${baseUrl}/tasks/${createdTask.id}`, {
    method: "PATCH",
    headers: ownerHeaders,
    body: JSON.stringify({ status: "Completed" }),
  });
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).status, "Completed");

  const invalidResponse = await fetch(`${baseUrl}/tasks`, {
    method: "POST",
    headers: ownerHeaders,
    body: JSON.stringify({ title: "   " }),
  });
  assert.equal(invalidResponse.status, 400);
  assert.equal((await invalidResponse.json()).error, "Validation failed");

  const deleteResponse = await fetch(`${baseUrl}/tasks/${createdTask.id}`, {
    method: "DELETE",
    headers: ownerHeaders,
  });
  assert.equal(deleteResponse.status, 204);

  const foreignDeleteResponse = await fetch(
    `${baseUrl}/tasks/${otherTask.id}`,
    { method: "DELETE", headers: ownerHeaders },
  );
  assert.equal(foreignDeleteResponse.status, 404);
});

test("task query validation rejects repeated and unsupported parameters", async () => {
  const { token } = await register(`query-${randomUUID()}@example.com`);
  const headers = authHeaders(token);

  const repeatedResponse = await fetch(
    `${baseUrl}/tasks?status=pending&status=completed`,
    { headers },
  );
  assert.equal(repeatedResponse.status, 400);

  const unsupportedResponse = await fetch(`${baseUrl}/tasks?sortBy=title`, {
    headers,
  });
  assert.equal(unsupportedResponse.status, 400);
});
