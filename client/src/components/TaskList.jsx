import TaskCard from "./TaskCard.jsx";

function TaskList({ tasks, onUpdateTask, isFiltered }) {
  return (
    <section className="task-section" id="tasks" aria-labelledby="tasks-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Your workload</p>
          <h2 id="tasks-title">My tasks</h2>
        </div>
        <span className="task-count">
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
        </span>
      </div>
      {tasks.length > 0 ? (
        <ul className="task-list">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onUpdateTask={onUpdateTask} />
          ))}
        </ul>
      ) : (
        <p className="empty-state">
          {isFiltered
            ? "No tasks match your search or filter."
            : "No tasks yet. Add one above to get started."}
        </p>
      )}
    </section>
  );
}

export default TaskList;
