import { useEffect, useState } from "react";

function getInitialValue(initialValue) {
  return typeof initialValue === "function" ? initialValue() : initialValue;
}

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const fallbackValue = getInitialValue(initialValue);
    try {
      const storedValue = window.localStorage.getItem(key);
      return storedValue === null ? fallbackValue : JSON.parse(storedValue);
    } catch (error) {
      console.error(`Unable to load "${key}" from localStorage.`, error);
      return fallbackValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Unable to save "${key}" to localStorage.`, error);
    }
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;
