import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext.jsx";
import EditTaskForm from "./EditTaskForm.jsx";

function TaskCard({ task }) {
  const { deleteTask } = useTasks();
  const [isEditing, setIsEditing] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const statusClass = task.status.toLowerCase().replaceAll(" ", "-");
  const priorityClass = task.priority.toLowerCase();

  async function handleDelete() {
    try {
      await deleteTask(task.id);
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  if (isEditing) {
    return (
      <li className="task-card task-card-editing">
        <EditTaskForm
          task={task}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className="task-card">
      {deleteError && (
        <p className="form-message" role="alert">
          {deleteError}
        </p>
      )}
      <div className="task-details">
        <h3>
          <Link className="task-title-link" to={`/tasks/${task.id}`}>
            {task.title}
          </Link>
        </h3>
        <p>{task.subject?.name || task.subject}</p>
      </div>
      <div className="task-badges">
        <span className={`priority-badge priority-${priorityClass}`}>
          {task.priority} priority
        </span>
        <span className={`status-badge status-${statusClass}`}>
          {task.status}
        </span>
      </div>
      <button
        className="secondary-button edit-task-button"
        type="button"
        onClick={() => setIsEditing(true)}
        aria-label={`Edit ${task.title}`}
      >
        Edit
      </button>
      <button
        className="secondary-button delete-task-button"
        type="button"
        onClick={handleDelete}
        aria-label={`Delete ${task.title}`}
      >
        Delete
      </button>
    </li>
  );
}

export default memo(TaskCard);
