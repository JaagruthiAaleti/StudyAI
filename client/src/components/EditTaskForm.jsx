import { useState } from "react";
import { useTasks } from "../context/TaskContext.jsx";

function EditTaskForm({ task, onCancel }) {
  const { updateTask } = useTasks();
  const [formData, setFormData] = useState({
    title: task.title,
    subject: task.subject?.name || task.subject || "",
    priority: task.priority,
    status: task.status,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setSubmitError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const title = formData.title.trim();
    const subject = formData.subject.trim();

    if (!title) {
      nextErrors.title = "Task title is required.";
    } else if (title.length > 120) {
      nextErrors.title = "Task title must be 120 characters or fewer.";
    }
    if (!subject) {
      nextErrors.subject = "Subject is required.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      await updateTask({ ...task, ...formData, title, subject });
      onCancel();
    } catch (error) {
      setSubmitError(error.message);
    }
  }

  return (
    <form className="task-form task-edit-form" onSubmit={handleSubmit}>
      <label htmlFor={`edit-title-${task.id}`}>
        Task title
        <input
          id={`edit-title-${task.id}`}
          name="title"
          type="text"
          maxLength="120"
          value={formData.title}
          onChange={handleChange}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `edit-title-error-${task.id}` : undefined}
        />
        {errors.title && (
          <span
            className="field-error"
            id={`edit-title-error-${task.id}`}
            role="alert"
          >
            {errors.title}
          </span>
        )}
      </label>
      <label htmlFor={`edit-subject-${task.id}`}>
        Subject
        <input
          id={`edit-subject-${task.id}`}
          name="subject"
          type="text"
          value={formData.subject}
          onChange={handleChange}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={
            errors.subject ? `edit-subject-error-${task.id}` : undefined
          }
        />
        {errors.subject && (
          <span
            className="field-error"
            id={`edit-subject-error-${task.id}`}
            role="alert"
          >
            {errors.subject}
          </span>
        )}
      </label>
      <label htmlFor={`edit-priority-${task.id}`}>
        Priority
        <select
          id={`edit-priority-${task.id}`}
          name="priority"
          value={formData.priority}
          onChange={handleChange}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </label>
      <label htmlFor={`edit-status-${task.id}`}>
        Status
        <select
          id={`edit-status-${task.id}`}
          name="status"
          value={formData.status}
          onChange={handleChange}
        >
          <option value="To do">Pending</option>
          <option value="In progress">In-Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </label>
      <div className="edit-actions">
        <button className="primary-button" type="submit">
          Save
        </button>
        <button className="secondary-button" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
      {submitError && (
        <p className="form-message" role="alert">
          {submitError}
        </p>
      )}
    </form>
  );
}

export default EditTaskForm;
