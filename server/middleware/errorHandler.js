function notFoundHandler(request, response, next) {
  const error = new Error(`Route not found: ${request.method} ${request.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  const statusCode =
    error?.code === 11000
      ? 409
      : error?.name === "ValidationError"
        ? 400
        : error?.name === "CastError"
          ? 400
          : Number.isInteger(error.statusCode) && error.statusCode >= 400
            ? error.statusCode
            : Number.isInteger(error.status) &&
                error.status >= 400 &&
                error.status < 500
              ? error.status
              : 500;
  const message =
    statusCode >= 500
      ? "Internal server error"
      : error?.code === 11000
        ? "A record with the same unique value already exists."
        : error?.name === "ValidationError"
          ? "Validation failed"
          : error.message;

  if (statusCode >= 500) {
    console.error(error);
  }

  response.status(statusCode).json({
    error: message,
    ...(error.details ? { details: error.details } : {}),
  });
}

module.exports = { notFoundHandler, errorHandler };
