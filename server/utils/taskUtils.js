function filterTasks(tasks, criteria) {
  return tasks.filter(criteria);
}

function sortTasks(tasks, key, order = "asc") {
  if (order !== "asc" && order !== "desc") {
    throw new RangeError('order must be "asc" or "desc"');
  }

  const direction = order === "asc" ? 1 : -1;

  return [...tasks].sort((a, b) => {
    let aValue = a[key];
    let bValue = b[key];

    if (aValue instanceof Date) {
      aValue = aValue.getTime();
    }
    if (bValue instanceof Date) {
      bValue = bValue.getTime();
    }

    let comparison = 0;
    if (typeof aValue === "string" && typeof bValue === "string") {
      comparison = aValue.localeCompare(bValue, undefined, {
        sensitivity: "base",
      });
    } else if (aValue < bValue) {
      comparison = -1;
    } else if (aValue > bValue) {
      comparison = 1;
    }

    return comparison * direction;
  });
}

function createTaskIdGenerator() {
  let nextId = 1;

  return () => `task-${String(nextId++).padStart(3, "0")}`;
}

function createTaskLogger() {
  const history = [];
  const validOperations = new Set(["added", "deleted", "updated"]);

  return {
    log(operation, task) {
      if (!validOperations.has(operation)) {
        throw new RangeError(
          'operation must be "added", "deleted", or "updated"',
        );
      }

      history.push({
        operation,
        task: { ...task },
        timestamp: new Date().toISOString(),
      });
    },
    getHistory() {
      return history.map((entry) => ({
        ...entry,
        task: { ...entry.task },
      }));
    },
  };
}

function taskStats(tasks) {
  return tasks.reduce(
    (stats, task) => {
      stats.byStatus[task.status] = (stats.byStatus[task.status] || 0) + 1;
      stats.byPriority[task.priority] =
        (stats.byPriority[task.priority] || 0) + 1;
      return stats;
    },
    { byStatus: {}, byPriority: {} },
  );
}

function formatTaskForDisplay(task) {
  const details = [`Status: ${task.status}`, `Priority: ${task.priority}`];

  if (task.dueDate != null) {
    const dueDate =
      task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate);
    const formattedDueDate = Number.isNaN(dueDate.getTime())
      ? task.dueDate
      : dueDate.toISOString().slice(0, 10);
    details.push(`Due: ${formattedDueDate}`);
  }
  if (task.subject) {
    details.push(`Subject: ${task.subject.name || task.subject}`);
  }

  const identifier = task.id != null ? `[${task.id}] ` : "";
  return `${identifier}${task.title} | ${details.join(" | ")}`;
}

module.exports = {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  createTaskLogger,
  taskStats,
  formatTaskForDisplay,
};