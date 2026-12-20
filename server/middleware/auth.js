const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function unauthorized(message = "Authentication required") {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
}

async function protect(request, response, next) {
  const authorization = request.get("authorization");
  const match =
    typeof authorization === "string" &&
    authorization.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    return next(unauthorized());
  }
  if (!process.env.JWT_SECRET) {
    return next(new Error("JWT_SECRET is not configured"));
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) {
      return next(unauthorized("Invalid or expired token"));
    }
    request.user = user;
    return next();
  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof mongoose.Error.CastError
    ) {
      return next(unauthorized("Invalid or expired token"));
    }
    return next(error);
  }
}

module.exports = { protect };
