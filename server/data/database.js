const { createTaskIdGenerator, sortTasks } = require("../utils/taskUtils");

function cloneValue(value) {
  if (value instanceof Date) {
    return new Date(value.getTime());
  }
  if (Array.isArray(value)) {
    return value.map(cloneValue);
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, cloneValue(item)]),
    );
  }
  return value;
}

function createDatabase({ tasks = [] } = {}) {
  let storedTasks = tasks.map(cloneValue);
  const generateTaskId = createTaskIdGenerator();

  function addTask({ ...task }) {
    const id =
      task.id ??
      (() => {
        let nextId = generateTaskId();
        while (storedTasks.some((storedTask) => storedTask.id === nextId)) {
          nextId = generateTaskId();
        }
        return nextId;
      })();

    if (storedTasks.some((storedTask) => storedTask.id === id)) {
      throw new RangeError(`A task with id "${id}" already exists`);
    }

    const newTask = { ...cloneValue(task), id };
    storedTasks = [...storedTasks, newTask];
    return cloneValue(newTask);
  }

  function getTask(id) {
    const task = storedTasks.find((storedTask) => storedTask.id === id);
    return task ? cloneValue(task) : null;
  }

  function updateTask(id, { ...updates }) {
    const existingTask = storedTasks.find((task) => task.id === id);
    if (!existingTask) {
      return null;
    }

    const updatedTask = {
      ...existingTask,
      ...cloneValue(updates),
      id: existingTask.id,
    };
    storedTasks = storedTasks.map((task) =>
      task.id === id ? updatedTask : task,
    );
    return cloneValue(updatedTask);
  }

  function deleteTask(id) {
    const task = storedTasks.find((storedTask) => storedTask.id === id);
    if (!task) {
      return null;
    }
    storedTasks = storedTasks.filter((storedTask) => storedTask.id !== id);
    return cloneValue(task);
  }

  function getAllTasks({
    filter,
    sortBy,
    sortOrder = "asc",
    limit,
    ...filters
  } = {}) {
    if (
      filter != null &&
      typeof filter !== "function" &&
      typeof filter !== "object"
    ) {
      throw new TypeError("filter must be an object or a predicate function");
    }
    if (limit != null && (!Number.isInteger(limit) || limit < 0)) {
      throw new RangeError("limit must be a non-negative integer");
    }

    const criteria = {
      ...(filter && typeof filter === "object" ? filter : {}),
      ...filters,
    };
    let result = storedTasks.filter((task) => {
      const matchesCriteria = Object.entries(criteria).every(
        ([key, value]) => task?.[key] === value,
      );
      return (
        matchesCriteria &&
        (typeof filter !== "function" || filter(cloneValue(task)))
      );
    });

    if (sortBy) {
      result = sortTasks(result, sortBy, sortOrder);
    }
    if (limit != null) {
      result = result.slice(0, limit);
    }
    return result.map(cloneValue);
  }

  function getStats() {
    const {
      totalTasks,
      completedTasks,
      tasksPerStatus,
      tasksPerPriority,
      tasksPerSubject,
    } = storedTasks.reduce(
      (
        {
          totalTasks,
          completedTasks,
          tasksPerStatus,
          tasksPerPriority,
          tasksPerSubject,
        },
        { status, priority, subject },
      ) => {
        totalTasks += 1;
        if (status != null) {
          tasksPerStatus[status] = (tasksPerStatus[status] || 0) + 1;
        }
        if (priority != null) {
          tasksPerPriority[priority] = (tasksPerPriority[priority] || 0) + 1;
        }
        if (subject != null) {
          tasksPerSubject[subject] = (tasksPerSubject[subject] || 0) + 1;
        }
        if (status === "completed") {
          completedTasks += 1;
        }
        return {
          totalTasks,
          completedTasks,
          tasksPerStatus,
          tasksPerPriority,
          tasksPerSubject,
        };
      },
      {
        totalTasks: 0,
        completedTasks: 0,
        tasksPerStatus: {},
        tasksPerPriority: {},
        tasksPerSubject: {},
      },
    );
    const mostActiveSubject = Object.entries(tasksPerSubject).reduce(
      (mostActive, [subject, taskCount]) =>
        mostActive == null || taskCount > mostActive.taskCount
          ? { subject, taskCount }
          : mostActive,
      null,
    );

    return {
      totalTasks,
      tasksPerStatus,
      tasksPerPriority,
      averageCompletionRate:
        totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100,
      mostActiveSubject: mostActiveSubject?.subject ?? null,
    };
  }

  return { addTask, getTask, updateTask, deleteTask, getAllTasks, getStats };
}

module.exports = { createDatabase };
