import { useEffect } from "react";
import AddTaskForm from "../components/AddTaskForm.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FilterTabs from "../components/FilterTabs.jsx";
import Header from "../components/Header.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import SearchBar from "../components/SearchBar.jsx";
import StatsBar from "../components/StatsBar.jsx";
import TaskList from "../components/TaskList.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useTasks } from "../context/TaskContext.jsx";
import useFetch from "../hooks/useFetch.js";
import { getTasks } from "../services/taskService.js";

function Dashboard() {
  const { user } = useAuth();
  const { tasks, replaceTasks } = useTasks();
  const { data: loadedTasks, loading, error, refetch } = useFetch(getTasks);

  useEffect(() => {
    if (Array.isArray(loadedTasks)) {
      replaceTasks(loadedTasks);
    }
  }, [loadedTasks, replaceTasks]);

  return (
    <>
      <Header />
      <main className="app-content">
        <section className="page-intro" aria-labelledby="page-title">
          <p className="eyebrow">Student workspace</p>
          <h1 id="page-title">Welcome, {user.name}</h1>
          <p>A little structure makes the next step easier.</p>
        </section>

        {loading ? (
          <LoadingSpinner label="Loading your tasks..." />
        ) : error ? (
          <ErrorMessage message={error.message} onRetry={refetch} />
        ) : (
          <>
            <StatsBar tasks={tasks} />
            <AddTaskForm />
            <div className="task-controls">
              <SearchBar />
              <FilterTabs />
            </div>
            {tasks.length === 0 ? (
              <EmptyState
                title="No tasks yet"
                message="Add your first task above to get started."
              />
            ) : (
              <TaskList />
            )}
          </>
        )}
      </main>
    </>
  );
}

export default Dashboard;
