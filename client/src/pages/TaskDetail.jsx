import { useCallback, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Header from "../components/Header.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import TaskCard from "../components/TaskCard.jsx";
import { useTasks } from "../context/TaskContext.jsx";
import useFetch from "../hooks/useFetch.js";
import { getTask } from "../services/taskService.js";

function TaskDetail() {
  const { id } = useParams();
  const { tasks, mergeTask } = useTasks();
  const fetchTask = useCallback(() => getTask(id), [id]);
  const { data: loadedTask, loading, error, refetch } = useFetch(fetchTask);

  useEffect(() => {
    if (loadedTask) {
      mergeTask(loadedTask);
    }
  }, [loadedTask, mergeTask]);

  const task = tasks.find(
    (currentTask) => String(currentTask.id) === String(id),
  );

  return (
    <>
      <Header />
      <main className="app-content">
        <section className="page-intro" aria-labelledby="task-detail-title">
          <p className="eyebrow">Task details</p>
          <h1 id="task-detail-title">{task?.title || "Task"}</h1>
        </section>
        {loading ? (
          <LoadingSpinner label="Loading task..." />
        ) : error ? (
          <ErrorMessage message={error.message} onRetry={refetch} />
        ) : task ? (
          <>
            <p className="task-detail-subject">
              {task.subject?.name || task.subject}
            </p>
            <ul className="task-list task-detail-list">
              <TaskCard task={task} />
            </ul>
          </>
        ) : (
          <EmptyState
            title="Task not found"
            message="This task may have been deleted."
          />
        )}
        <Link className="back-link" to="/dashboard">
          Back to dashboard
        </Link>
      </main>
    </>
  );
}

export default TaskDetail;
