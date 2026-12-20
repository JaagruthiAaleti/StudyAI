const jwt = require("jsonwebtoken");
const User = require("../models/User");

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function publicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email };
}

function createToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: user._id.toString(),
    expiresIn: "7d",
  });
}

function validateCredentials({ name, email, password }, registering = false) {
  if (registering && (typeof name !== "string" || !name.trim())) {
    throw createError("Name is required.", 400);
  }
  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw createError("A valid email is required.", 400);
  }
  if (typeof password !== "string" || password.length < 8) {
    throw createError("Password must be at least 8 characters.", 400);
  }
}

async function register(request, response) {
  const { name, email, password } = request.body || {};
  validateCredentials({ name, email, password }, true);

  const user = await User.create({ name, email, password });

  response.status(201).json({
    token: createToken(user),
    user: publicUser(user),
  });
}

async function login(request, response) {
  const { email, password } = request.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw createError("Email and password are required.", 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );
  if (!user || !(await user.comparePassword(password))) {
    throw createError("Invalid email or password.", 401);
  }

  response.status(200).json({
    token: createToken(user),
    user: publicUser(user),
  });
}

function getMe(request, response) {
  response.status(200).json({ user: publicUser(request.user) });
}

module.exports = { register, login, getMe };
