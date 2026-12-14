import { useEffect, useState } from "react";
import { useTasks } from "../context/TaskContext.jsx";

function SearchBar() {
  const { searchQuery, setSearchQuery } = useTasks();
  const [query, setQuery] = useState(searchQuery);

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setSearchQuery(query.trim()),
      250,
    );
    return () => window.clearTimeout(timeoutId);
  }, [query, setSearchQuery]);

  return (
    <label className="search-control" htmlFor="task-search">
      <span className="visually-hidden">Search tasks</span>
      <input
        id="task-search"
        type="search"
        placeholder="Search tasks or subjects..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
    </label>
  );
}

export default SearchBar;
