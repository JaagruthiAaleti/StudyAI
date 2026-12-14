function StatsBar({ tasks }) {
  const counts = tasks.reduce(
    (total, task) => {
      const status = String(task.status || "")
        .toLowerCase()
        .replace(/[\s-]/g, "");
      total.total += 1;
      if (status === "todo" || status === "pending") {
        total.pending += 1;
      } else if (status === "inprogress") {
        total.inProgress += 1;
      } else if (status === "completed") {
        total.completed += 1;
      }
      return total;
    },
    { total: 0, pending: 0, inProgress: 0, completed: 0 },
  );

  return (
    <section className="stats-bar" aria-label="Task statistics">
      <div className="stat-card">
        <span className="stat-value">{counts.total}</span>
        <span className="stat-label">Total tasks</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{counts.pending}</span>
        <span className="stat-label">Pending</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{counts.inProgress}</span>
        <span className="stat-label">In progress</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{counts.completed}</span>
        <span className="stat-label">Completed</span>
      </div>
    </section>
  );
}

export default StatsBar;
