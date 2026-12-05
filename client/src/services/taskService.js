import { apiClient } from "./api.js";

export function getTasks() {
  return apiClient("/tasks");
}

export function createTask(data) {
  return apiClient("/tasks", {
    method: "POST",
    body: data,
  });
}

export function updateTask(id, data) {
  return apiClient(`/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: data,
  });
}

export function deleteTask(id) {
  return apiClient(`/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
