const subjectService = require("../services/subjectService");

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function subjectResponse(subject) {
  return {
    id: subject._id.toString(),
    name: subject.name,
    description: subject.description,
    color: subject.color,
  };
}

function validateSubjectBody(body, partial = false) {
  if (body == null || typeof body !== "object" || Array.isArray(body)) {
    throw createError("Request body must be a JSON object.", 400);
  }

  const fields = Object.keys(body);
  const allowedFields = new Set(["name", "description", "color"]);
  const errors = fields
    .filter((field) => !allowedFields.has(field))
    .map((field) => `"${field}" is not an allowed subject field`);
  const updates = {};

  if (!partial && !Object.hasOwn(body, "name")) {
    errors.push('"name" is required');
  }
  if (partial && fields.length === 0) {
    errors.push("At least one subject field must be provided");
  }
  if (Object.hasOwn(body, "name")) {
    if (
      typeof body.name !== "string" ||
      !body.name.trim() ||
      body.name.trim().length > 120
    ) {
      errors.push('"name" must be a non-empty string of at most 120 characters');
    } else {
      updates.name = body.name.trim();
    }
  }
  if (Object.hasOwn(body, "description")) {
    if (
      typeof body.description !== "string" ||
      body.description.trim().length > 500
    ) {
      errors.push('"description" must be a string of at most 500 characters');
    } else {
      updates.description = body.description.trim();
    }
  }
  if (Object.hasOwn(body, "color")) {
    if (typeof body.color !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(body.color)) {
      errors.push('"color" must be a 6-digit hex color');
    } else {
      updates.color = body.color;
    }
  }

  if (errors.length > 0) {
    const error = createError("Validation failed", 400);
    error.details = errors;
    throw error;
  }
  return updates;
}

async function listSubjects(request, response) {
  const subjects = await subjectService.getSubjects(request.user.id);
  response.status(200).json(subjects.map(subjectResponse));
}

async function createSubject(request, response) {
  const subject = await subjectService.createSubject(
    validateSubjectBody(request.body),
    request.user.id,
  );
  response.status(201).json(subjectResponse(subject));
}

async function getSubject(request, response) {
  const subject = await subjectService.getSubjectById(
    request.params.id,
    request.user.id,
  );
  response.status(200).json(subjectResponse(subject));
}

async function updateSubject(request, response) {
  const subject = await subjectService.updateSubject(
    request.params.id,
    validateSubjectBody(request.body, true),
    request.user.id,
  );
  response.status(200).json(subjectResponse(subject));
}

async function deleteSubject(request, response) {
  await subjectService.deleteSubject(request.params.id, request.user.id);
  response.status(204).end();
}

module.exports = {
  listSubjects,
  createSubject,
  getSubject,
  updateSubject,
  deleteSubject,
};
