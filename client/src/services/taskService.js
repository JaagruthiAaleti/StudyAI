export const TASKS_STORAGE_KEY = "studyai-tasks";

export const mockTasks = [
  {
    id: 1,
    title: "Review JavaScript promises",
    subject: "JavaScript",
    priority: "High",
    status: "In progress",
  },
  {
    id: 2,
    title: "Practice linear equations",
    subject: "Mathematics",
    priority: "Medium",
    status: "To do",
  },
  {
    id: 3,
    title: "Read about ecosystems",
    subject: "Science",
    priority: "Low",
    status: "Completed",
  },
  {
    id: 4,
    title: "Outline the history essay",
    subject: "History",
    priority: "Medium",
    status: "To do",
  },
];

function getStoredTasks() {
  let serializedTasks;
  try {
    serializedTasks = window.localStorage.getItem(TASKS_STORAGE_KEY);
  } catch (error) {
    throw new Error("Unable to read tasks from localStorage.", { cause: error });
  }

  if (serializedTasks === null) {
    return mockTasks.map((task) => ({ ...task }));
  }

  try {
    const tasks = JSON.parse(serializedTasks);
    if (!Array.isArray(tasks)) {
      throw new TypeError("Saved tasks must be an array.");
    }
    return tasks;
  } catch (error) {
    throw new Error("Unable to parse saved tasks.", { cause: error });
  }
}

function saveTasks(tasks) {
  try {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    throw new Error("Unable to save tasks to localStorage.", { cause: error });
  }
}

function createId() {
  return globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function getTasks() {
  await new Promise((resolve) => window.setTimeout(resolve, 250));
  return getStoredTasks();
}

export async function getTask(id) {
  const tasks = await getTasks();
  return tasks.find((task) => String(task.id) === String(id)) || null;
}

export async function createTask(data) {
  const tasks = getStoredTasks();
  const task = { ...data, id: createId(), status: "To do" };
  saveTasks([task, ...tasks]);
  return task;
}

export async function updateTask(id, data) {
  const tasks = getStoredTasks();
  const taskIndex = tasks.findIndex(
    (currentTask) => String(currentTask.id) === String(id),
  );
  if (taskIndex === -1) {
    throw new Error("Task not found.");
  }

  const updatedTask = { ...tasks[taskIndex], ...data, id: tasks[taskIndex].id };
  const updatedTasks = tasks.slice();
  updatedTasks[taskIndex] = updatedTask;
  saveTasks(updatedTasks);
  return updatedTask;
}

export async function deleteTask(id) {
  const tasks = getStoredTasks();
  const remainingTasks = tasks.filter(
    (task) => String(task.id) !== String(id),
  );
  if (remainingTasks.length === tasks.length) {
    throw new Error("Task not found.");
  }

  saveTasks(remainingTasks);
}
