import { useTasks } from "../context/TaskContext.jsx";

const filters = ["All", "Pending", "In-Progress", "Completed"];

function FilterTabs() {
  const { activeFilter, setActiveFilter } = useTasks();

  return (
    <div className="filter-tabs" role="group" aria-label="Filter tasks by status">
      {filters.map((filter) => (
        <button
          key={filter}
          className={`filter-tab${activeFilter === filter ? " active" : ""}`}
          type="button"
          aria-pressed={activeFilter === filter}
          onClick={() => setActiveFilter(filter)}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}

export default FilterTabs;
