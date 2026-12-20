const allowedFields = new Set([
  "title",
  "subject",
  "status",
  "priority",
  "dueDate",
]);
const validStatuses = new Set([
  "pending",
  "to do",
  "to-do",
  "in progress",
  "in-progress",
  "completed",
]);
const validPriorities = new Set(["low", "medium", "high"]);
const allowedQueryParameters = new Set([
  "status",
  "priority",
  "subject",
  "search",
  "startDate",
  "endDate",
  "sort",
  "sortBy",
  "sortOrder",
  "order",
  "page",
  "limit",
]);

function validationError(errors) {
  const error = new Error("Validation failed");
  error.statusCode = 400;
  error.details = errors;
  return error;
}

function validateTaskBody(request, { partial }) {
  if (
    request.body == null ||
    typeof request.body !== "object" ||
    Array.isArray(request.body)
  ) {
    throw validationError(["Request body must be a JSON object"]);
  }

  const body = { ...request.body };
  const errors = [];
  const fields = Object.keys(body);

  for (const field of fields) {
    if (!allowedFields.has(field)) {
      errors.push(`"${field}" is not an allowed task field`);
    }
  }
  if (!partial && !fields.includes("title")) {
    errors.push('"title" is required');
  }
  if (partial && fields.length === 0) {
    errors.push("At least one task field must be provided");
  }
  if (
    Object.hasOwn(body, "title") &&
    (typeof body.title !== "string" ||
      body.title.trim() === "" ||
      body.title.trim().length > 120)
  ) {
    errors.push('"title" must be a non-empty string of at most 120 characters');
  } else if (Object.hasOwn(body, "title")) {
    body.title = body.title.trim();
  }
  if (
    Object.hasOwn(body, "subject") &&
    (typeof body.subject !== "string" ||
      body.subject.trim() === "" ||
      body.subject.trim().length > 120)
  ) {
    errors.push(
      '"subject" must be a non-empty string of at most 120 characters',
    );
  } else if (Object.hasOwn(body, "subject")) {
    body.subject = body.subject.trim();
  }
  if (
    Object.hasOwn(body, "status") &&
    (typeof body.status !== "string" ||
      !validStatuses.has(body.status.trim().toLowerCase()))
  ) {
    errors.push(
      '"status" must be pending, to do, in progress, or completed',
    );
  } else if (Object.hasOwn(body, "status")) {
    body.status = body.status.trim();
  }
  if (
    Object.hasOwn(body, "priority") &&
    (typeof body.priority !== "string" ||
      !validPriorities.has(body.priority.trim().toLowerCase()))
  ) {
    errors.push('"priority" must be low, medium, or high');
  } else if (Object.hasOwn(body, "priority")) {
    body.priority = body.priority.trim();
  }
  if (Object.hasOwn(body, "dueDate")) {
    const date = new Date(body.dueDate);
    if (typeof body.dueDate !== "string" || Number.isNaN(date.getTime())) {
      errors.push('"dueDate" must be a valid date string');
    } else {
      body.dueDate = date;
    }
  }

  if (errors.length > 0) {
    throw validationError(errors);
  }
  request.body = body;
}

function validateCreateTask(request, response, next) {
  try {
    validateTaskBody(request, { partial: false });
    next();
  } catch (error) {
    next(error);
  }
}

function validateUpdateTask(request, response, next) {
  try {
    validateTaskBody(request, { partial: true });
    next();
  } catch (error) {
    next(error);
  }
}

function validateTaskQuery(request, response, next) {
  const query = request.query;
  const errors = [];

  for (const [parameter, value] of Object.entries(query)) {
    if (!allowedQueryParameters.has(parameter)) {
      errors.push(`"${parameter}" is not a supported query parameter`);
    } else if (typeof value !== "string" || value.trim() === "") {
      errors.push(`"${parameter}" must have a single non-empty value`);
    }
  }

  const status =
    typeof query.status === "string"
      ? query.status.trim().toLowerCase()
      : undefined;
  if (status && !validStatuses.has(status)) {
    errors.push('"status" must be pending, to do, in progress, or completed');
  }
  const priority =
    typeof query.priority === "string"
      ? query.priority.trim().toLowerCase()
      : undefined;
  const subject =
    typeof query.subject === "string" ? query.subject.trim() : undefined;
  const search =
    typeof query.search === "string" ? query.search.trim() : undefined;
  if (subject != null && subject.length > 120) {
    errors.push('"subject" must be at most 120 characters');
  }
  if (search != null && (search.length === 0 || search.length > 120)) {
    errors.push('"search" must be between 1 and 120 characters');
  }

  const parseRangeDate = (value, isEndDate) => {
    if (typeof value !== "string") {
      return undefined;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return null;
    }
    if (
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      date.toISOString().slice(0, 10) !== value
    ) {
      return null;
    }
    if (isEndDate && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      date.setUTCHours(23, 59, 59, 999);
    }
    return date;
  };
  const startDate = parseRangeDate(query.startDate, false);
  const endDate = parseRangeDate(query.endDate, true);
  if (query.startDate && startDate == null) {
    errors.push('"startDate" must be a valid date');
  }
  if (query.endDate && endDate == null) {
    errors.push('"endDate" must be a valid date');
  }
  if (startDate instanceof Date && endDate instanceof Date && startDate > endDate) {
    errors.push('"startDate" must be before or equal to "endDate"');
  }
  if (priority && !validPriorities.has(priority)) {
    errors.push('"priority" must be low, medium, or high');
  }
  const sortBy =
    typeof query.sortBy === "string"
      ? query.sortBy
      : typeof query.sort === "string"
        ? query.sort
        : undefined;
  if (sortBy && !["date", "dueDate"].includes(sortBy)) {
    errors.push('"sortBy" must be "date" or "dueDate"');
  }
  const sortOrder =
    typeof query.sortOrder === "string"
      ? query.sortOrder
      : typeof query.order === "string"
        ? query.order
        : undefined;
  const page =
    typeof query.page === "string" ? Number(query.page) : 1;
  const limit =
    typeof query.limit === "string" ? Number(query.limit) : 10;

  if (!Number.isInteger(page) || page < 1) {
    errors.push('"page" must be a positive integer');
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    errors.push('"limit" must be an integer between 1 and 100');
  }
  if (
    sortOrder &&
    !["asc", "desc"].includes(sortOrder.trim().toLowerCase())
  ) {
    errors.push('"sortOrder" must be "asc" or "desc"');
  }
  if (query.sortBy && query.sort) {
    errors.push('Use either "sortBy" or "sort", not both');
  }
  if (query.sortOrder && query.order) {
    errors.push('Use either "sortOrder" or "order", not both');
  }

  if (errors.length > 0) {
    return next(validationError(errors));
  }

  request.taskQuery = {
    status,
    priority,
    subject,
    search,
    startDate,
    endDate,
    sortBy,
    sortOrder: sortOrder?.trim().toLowerCase() || "asc",
    page,
    limit,
  };
  next();
}

module.exports = {
  validateCreateTask,
  validateUpdateTask,
  validateTaskQuery,
};
