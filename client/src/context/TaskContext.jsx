import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./AuthContext.jsx";
import {
  createTask as createTaskService,
  deleteTask as deleteTaskService,
  updateTask as updateTaskService,
} from "../services/taskService.js";

const TaskContext = createContext(null);

function TaskProvider({ children }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setTasks([]);
  }, [user?.id]);

  const replaceTasks = useCallback(
    (nextTasks) => {
      if (!Array.isArray(nextTasks)) {
        throw new TypeError("Tasks must be an array.");
      }
      setTasks(nextTasks);
    },
    [],
  );

  const mergeTask = useCallback(
    (nextTask) => {
      setTasks((currentTasks) => {
        const index = currentTasks.findIndex(
          (task) => String(task.id) === String(nextTask.id),
        );
        if (index === -1) {
          return [nextTask, ...currentTasks];
        }

        const currentTask = currentTasks[index];
        const currentSubject =
          currentTask.subject?.name || currentTask.subject || "";
        const nextSubject = nextTask.subject?.name || nextTask.subject || "";
        if (
          currentTask.title === nextTask.title &&
          currentSubject === nextSubject &&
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
    [],
  );

  async function addTask(taskDetails) {
    const createdTask = await createTaskService(taskDetails);
    setTasks((currentTasks) => [createdTask, ...currentTasks]);
    return createdTask;
  }

  async function updateTask(updatedTask) {
    const savedTask = await updateTaskService(updatedTask.id, updatedTask);
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === savedTask.id ? savedTask : task,
      ),
    );
    return savedTask;
  }

  async function deleteTask(id) {
    await deleteTaskService(id);
    setTasks((currentTasks) =>
      currentTasks.filter((task) => String(task.id) !== String(id)),
    );
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = `${task.title} ${task.subject?.name || task.subject || ""}`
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
