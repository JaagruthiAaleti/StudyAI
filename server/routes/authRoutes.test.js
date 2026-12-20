const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const app = require("../server");
const { connectDatabase } = require("../config/database");
const User = require("../models/User");

let server;
let baseUrl;
const registeredUserIds = [];

test.before(async () => {
  await connectDatabase();
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api/auth`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  if (registeredUserIds.length > 0) {
    await User.deleteMany({ _id: { $in: registeredUserIds } });
  }
  await mongoose.disconnect();
});

test("users can register, log in, and retrieve their authenticated profile", async () => {
  const email = `auth-${randomUUID()}@example.com`;
  const credentials = { name: "Auth User", email, password: "password123" };
  const registerResponse = await fetch(`${baseUrl}/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(credentials),
  });

  assert.equal(registerResponse.status, 201);
  const registration = await registerResponse.json();
  registeredUserIds.push(registration.user.id);
  assert.ok(registration.token);
  assert.equal(typeof registration.user.id, "string");
  assert.deepEqual(registration.user, {
    id: registration.user.id,
    name: credentials.name,
    email,
  });
  assert.equal("passwordHash" in registration.user, false);

  const duplicateResponse = await fetch(`${baseUrl}/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(credentials),
  });
  assert.equal(duplicateResponse.status, 409);

  const loginResponse = await fetch(`${baseUrl}/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: email.toUpperCase(), password: credentials.password }),
  });
  assert.equal(loginResponse.status, 200);
  const login = await loginResponse.json();

  const meResponse = await fetch(`${baseUrl}/me`, {
    headers: { authorization: `Bearer ${login.token}` },
  });
  assert.equal(meResponse.status, 200);
  assert.deepEqual((await meResponse.json()).user, registration.user);

  const invalidLoginResponse = await fetch(`${baseUrl}/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: "incorrect-password" }),
  });
  assert.equal(invalidLoginResponse.status, 401);

  const invalidTokenResponse = await fetch(`${baseUrl}/me`, {
    headers: { authorization: "Bearer invalid-token" },
  });
  assert.equal(invalidTokenResponse.status, 401);
});
