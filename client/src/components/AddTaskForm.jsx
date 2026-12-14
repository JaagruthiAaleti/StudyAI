import { useState } from "react";
import { useTasks } from "../context/TaskContext.jsx";

const emptyForm = {
  title: "",
  subject: "",
  priority: "Medium",
};

function AddTaskForm() {
  const { addTask } = useTasks();
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setSubmitError("");
  }

  function validateForm() {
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
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }

    try {
      await addTask({
        ...formData,
        title: formData.title.trim(),
        subject: formData.subject.trim(),
      });
      setFormData(emptyForm);
      setErrors({});
    } catch (error) {
      setSubmitError(error.message);
    }
  }

  return (
    <section className="form-panel" aria-labelledby="add-task-title">
      <div className="form-heading">
        <div>
          <p className="eyebrow">Make a plan</p>
          <h2 id="add-task-title">Add a task</h2>
        </div>
        <span className="form-icon" aria-hidden="true">
          +
        </span>
      </div>
      <form className="task-form" onSubmit={handleSubmit}>
        <label htmlFor="add-task-title-input">
          Task title
          <input
            id="add-task-title-input"
            name="title"
            type="text"
            maxLength="120"
            placeholder="What do you need to work on?"
            value={formData.title}
            onChange={handleChange}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "add-task-title-error" : undefined}
          />
          {errors.title && (
            <span className="field-error" id="add-task-title-error" role="alert">
              {errors.title}
            </span>
          )}
        </label>
        <label htmlFor="add-task-subject-input">
          Subject
          <input
            id="add-task-subject-input"
            name="subject"
            type="text"
            placeholder="e.g. Mathematics"
            value={formData.subject}
            onChange={handleChange}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={
              errors.subject ? "add-task-subject-error" : undefined
            }
          />
          {errors.subject && (
            <span className="field-error" id="add-task-subject-error" role="alert">
              {errors.subject}
            </span>
          )}
        </label>
        <label htmlFor="add-task-priority-input">
          Priority
          <select
            id="add-task-priority-input"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
        {submitError && (
          <p className="form-message" role="alert">
            {submitError}
          </p>
        )}
        <button className="primary-button add-task-button" type="submit">
          Add task <span aria-hidden="true">+</span>
        </button>
      </form>
    </section>
  );
}

export default AddTaskForm;
