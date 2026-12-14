import { useState } from "react";
import EditTaskForm from "./EditTaskForm.jsx";

function TaskCard({ task, onUpdateTask }) {
  const [isEditing, setIsEditing] = useState(false);
  const statusClass = task.status.toLowerCase().replaceAll(" ", "-");
  const priorityClass = task.priority.toLowerCase();

  if (isEditing) {
    return (
      <li className="task-card task-card-editing">
        <EditTaskForm
          task={task}
          onSave={(updatedTask) => {
            onUpdateTask(updatedTask);
            setIsEditing(false);
          }}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className="task-card">
      <div className="task-details">
        <h3>{task.title}</h3>
        <p>{task.subject}</p>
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
    </li>
  );
}

export default TaskCard;
