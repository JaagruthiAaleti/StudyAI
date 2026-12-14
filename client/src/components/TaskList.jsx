import { useTasks } from "../context/TaskContext.jsx";
import EmptyState from "./EmptyState.jsx";
import TaskCard from "./TaskCard.jsx";

function TaskList() {
  const { filteredTasks: tasks, searchQuery, activeFilter } = useTasks();
  const isFiltered = searchQuery !== "" || activeFilter !== "All";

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
            <TaskCard key={task.id} task={task} />
          ))}
        </ul>
      ) : (
        <EmptyState
          title={isFiltered ? "No matching tasks" : "No tasks yet"}
          message={
            isFiltered
              ? "Try changing the search or status filter."
              : "Add a task above to get started."
          }
        />
      )}
    </section>
  );
}

export default TaskList;
