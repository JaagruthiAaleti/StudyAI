function serializeDate(value) {
  return value instanceof Date ? value.toISOString() : value;
}

function transformTask({ dueDate, ...task }) {
  return {
    ...task,
    ...(dueDate == null ? {} : { dueDate: serializeDate(dueDate) }),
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
