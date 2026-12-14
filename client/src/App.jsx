import { useEffect, useState } from "react";
import AddTaskForm from "./components/AddTaskForm.jsx";
import FilterTabs from "./components/FilterTabs.jsx";
import Header from "./components/Header.jsx";
import SearchBar from "./components/SearchBar.jsx";
import TaskList from "./components/TaskList.jsx";

const initialTasks = [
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

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [hasLoadedTasks, setHasLoadedTasks] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    try {
      const savedTasks = window.localStorage.getItem("studyai-tasks");
      if (savedTasks !== null) {
        const parsedTasks = JSON.parse(savedTasks);
        if (Array.isArray(parsedTasks)) {
          setTasks(parsedTasks);
        } else {
          console.error("Saved tasks must be an array.");
        }
      }
    } catch (error) {
      console.error("Unable to load saved tasks from localStorage.", error);
    } finally {
      setHasLoadedTasks(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedTasks) {
      return;
    }

    try {
      window.localStorage.setItem("studyai-tasks", JSON.stringify(tasks));
    } catch (error) {
      console.error("Unable to save tasks to localStorage.", error);
    }
  }, [hasLoadedTasks, tasks]);

  function addTask(taskDetails) {
    setTasks((currentTasks) => [
      { ...taskDetails, id: crypto.randomUUID(), status: "To do" },
      ...currentTasks,
    ]);
  }

  function updateTask(updatedTask) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === updatedTask.id ? updatedTask : task,
      ),
    );
  }

  const visibleTasks = tasks.filter((task) => {
    const matchesSearch = `${task.title} ${task.subject}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesFilter =
      activeFilter === "All" ||
      (activeFilter === "Pending" &&
        (task.status === "To do" || task.status === "Pending")) ||
      (activeFilter === "In-Progress" &&
        (task.status === "In progress" || task.status === "In-Progress")) ||
      (activeFilter === "Completed" && task.status === "Completed");

    return matchesSearch && matchesFilter;
  });

  return (
    <>
      <Header />
      <main className="app-content">
        <section className="page-intro" aria-labelledby="page-title">
          <p className="eyebrow">Student workspace</p>
          <h1 id="page-title">Your study tasks</h1>
          <p>A little structure makes the next step easier.</p>
        </section>

        <AddTaskForm onAddTask={addTask} />
        <div className="task-controls">
          <SearchBar onSearch={setSearchQuery} />
          <FilterTabs activeFilter={activeFilter} onChange={setActiveFilter} />
        </div>
        <TaskList
          tasks={visibleTasks}
          onUpdateTask={updateTask}
          isFiltered={searchQuery !== "" || activeFilter !== "All"}
        />
      </main>
    </>
  );
}

export default App;
