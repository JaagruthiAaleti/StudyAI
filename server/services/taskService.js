const { createDatabase } = require("../data/database");
const { sampleData } = require("../data/sampleData");

const database = createDatabase(sampleData);

function getSimulatedDelay() {
  return 200 + Math.floor(Math.random() * 301);
}

function runDatabaseOperation(operation) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(operation());
      } catch (error) {
        reject(error);
      }
    }, getSimulatedDelay());
  });
}

function fetchWithTimeout(promise, ms) {
  if (!Number.isFinite(ms) || ms < 0) {
    return Promise.reject(new TypeError("ms must be a non-negative number"));
  }

  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error(`Operation timed out after ${ms}ms`)),
      ms,
    );
  });

  return Promise.race([Promise.resolve(promise), timeoutPromise]).finally(() =>
    clearTimeout(timeoutId),
  );
}

function validateTaskId(id) {
  if (typeof id !== "string" || id.trim() === "") {
    throw new TypeError("id must be a non-empty string");
  }
}

function validateTaskData(taskData) {
  if (
    taskData == null ||
    typeof taskData !== "object" ||
    Array.isArray(taskData)
  ) {
    throw new TypeError("taskData must be an object");
  }
  if (typeof taskData.title !== "string" || taskData.title.trim() === "") {
    throw new TypeError("taskData.title must be a non-empty string");
  }
}

function findStudent(studentId) {
  const student = sampleData.student;
  const matchingId =
    studentId === student.id ||
    studentId === `student-${String(student.id).padStart(3, "0")}`;

  if (!matchingId) {
    throw new Error("Student not found");
  }
  return student;
}

function rethrowError(error, operation) {
  if (error instanceof Error) {
    throw error;
  }
  throw new Error(`Unable to ${operation}`);
}

async function getTaskById(id) {
  try {
    validateTaskId(id);
    const task = await runDatabaseOperation(() => database.getTask(id));
    if (!task) {
      throw new Error("Task not found");
    }
    return task;
  } catch (error) {
    rethrowError(error, "retrieve task");
  }
}

async function createTask(taskData) {
  try {
    validateTaskData(taskData);
    return await runDatabaseOperation(() => database.addTask(taskData));
  } catch (error) {
    rethrowError(error, "create task");
  }
}

async function getDashboardData(studentId) {
  try {
    if (
      (typeof studentId !== "string" || studentId.trim() === "") &&
      typeof studentId !== "number"
    ) {
      throw new TypeError("studentId must be a non-empty string or number");
    }

    const [student, tasks, stats] = await Promise.all([
      runDatabaseOperation(() => findStudent(studentId)),
      runDatabaseOperation(() => database.getAllTasks()),
      runDatabaseOperation(() => database.getStats()),
    ]);

    return { student, tasks, stats };
  } catch (error) {
    rethrowError(error, "load dashboard data");
  }
}

module.exports = {
  getTaskById,
  createTask,
  getDashboardData,
  fetchWithTimeout,
};
