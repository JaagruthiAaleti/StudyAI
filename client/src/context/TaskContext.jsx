import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import useLocalStorage from "../hooks/useLocalStorage.js";
import {
  createTask as createTaskService,
  deleteTask as deleteTaskService,
  mockTasks,
  TASKS_STORAGE_KEY,
  updateTask as updateTaskService,
} from "../services/taskService.js";

const TaskContext = createContext(null);

function TaskProvider({ children }) {
  const [storedTasks, setStoredTasks] = useLocalStorage(
    TASKS_STORAGE_KEY,
    mockTasks,
  );
  const tasks = Array.isArray(storedTasks) ? storedTasks : mockTasks;
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!Array.isArray(storedTasks)) {
      console.error("Saved tasks must be an array. Restoring the default tasks.");
      setStoredTasks(mockTasks);
    }
  }, [setStoredTasks, storedTasks]);

  const replaceTasks = useCallback(
    (nextTasks) => {
      if (!Array.isArray(nextTasks)) {
        throw new TypeError("Tasks must be an array.");
      }
      setStoredTasks(nextTasks);
    },
    [setStoredTasks],
  );

  const mergeTask = useCallback(
    (nextTask) => {
      setStoredTasks((currentTasks) => {
        const index = currentTasks.findIndex(
          (task) => String(task.id) === String(nextTask.id),
        );
        if (index === -1) {
          return [nextTask, ...currentTasks];
        }

        const currentTask = currentTasks[index];
        if (
          currentTask.title === nextTask.title &&
          currentTask.subject === nextTask.subject &&
          currentTask.priority === nextTask.priority &&
          currentTask.status === nextTask.status
        ) {
          return currentTasks;
        }

        return currentTasks.map((task, taskIndex) =>
          taskIndex === index ? nextTask : task,
        );
      });
    },
    [setStoredTasks],
  );

  async function addTask(taskDetails) {
    const createdTask = await createTaskService(taskDetails);
    setStoredTasks((currentTasks) => [createdTask, ...currentTasks]);
    return createdTask;
  }

  async function updateTask(updatedTask) {
    const savedTask = await updateTaskService(updatedTask.id, updatedTask);
    setStoredTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === savedTask.id ? savedTask : task,
      ),
    );
    return savedTask;
  }

  async function deleteTask(id) {
    await deleteTaskService(id);
    setStoredTasks((currentTasks) =>
      currentTasks.filter((task) => String(task.id) !== String(id)),
    );
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = `${task.title} ${task.subject}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const status = String(task.status || "")
      .toLowerCase()
      .replace(/[\s_]+/g, "-");
    const matchesFilter =
      activeFilter === "All" ||
      (activeFilter === "Pending" &&
        (status === "to-do" || status === "pending")) ||
      (activeFilter === "In-Progress" &&
        status === "in-progress") ||
      (activeFilter === "Completed" && status === "completed");

    return matchesSearch && matchesFilter;
  });

  return (
    <TaskContext.Provider
      value={{
        tasks,
        filteredTasks,
        addTask,
        updateTask,
        deleteTask,
        replaceTasks,
        mergeTask,
        activeFilter,
        setActiveFilter,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

function useTasks() {
  const context = useContext(TaskContext);
  if (context === null) {
    throw new Error("useTasks must be used within a TaskProvider.");
  }
  return context;
}

export { TaskProvider, useTasks };
