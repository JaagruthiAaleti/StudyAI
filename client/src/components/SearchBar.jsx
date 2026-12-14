import { useEffect, useState } from "react";

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => onSearch(query.trim()), 250);
    return () => window.clearTimeout(timeoutId);
  }, [onSearch, query]);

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
