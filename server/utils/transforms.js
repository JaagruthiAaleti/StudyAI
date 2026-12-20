function serializeDate(value) {
  return value instanceof Date ? value.toISOString() : value;
}

function transformTask(taskValue) {
  const task =
    typeof taskValue.toObject === "function"
      ? taskValue.toObject()
      : taskValue;
  const { _id, __v, dueDate, completedAt, subject, ...fields } = task;
  const populatedSubject =
    subject && typeof subject === "object" && subject.name
      ? {
          id: subject._id.toString(),
          name: subject.name,
          description: subject.description,
          color: subject.color,
        }
      : null;
  return {
    ...fields,
    id: task.id ?? _id?.toString(),
    ...(subject == null
      ? {}
      : { subject: populatedSubject ?? subject }),
    ...(dueDate == null ? {} : { dueDate: serializeDate(dueDate) }),
    ...(completedAt == null
      ? {}
      : { completedAt: serializeDate(completedAt) }),
  };
}

function transformStudent({ createdAt, enrolledSubjects, ...student }) {
  return {
    ...student,
    ...(enrolledSubjects == null
      ? {}
      : { enrolledSubjects: enrolledSubjects?.map((subject) => subject) }),
    ...(createdAt == null ? {} : { createdAt: serializeDate(createdAt) }),
  };
}

function transformSubject({ ...subject }) {
  return { ...subject };
}

module.exports = { transformTask, transformStudent, transformSubject };
