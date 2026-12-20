import { apiClient } from "./api.js";

export async function getTasks() {
  const result = await apiClient("/tasks?limit=100");
  return result.tasks;
}

export async function getTask(id) {
  return apiClient(`/tasks/${encodeURIComponent(id)}`);
}

export async function createTask(data) {
  return apiClient("/tasks", {
    method: "POST",
    body: { ...data, status: data.status || "pending" },
  });
}

export async function updateTask(id, data) {
  const updates = { ...data };
  delete updates.id;
  delete updates.userId;
  return apiClient(`/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: updates,
  });
}

export async function deleteTask(id) {
  return apiClient(`/tasks/${encodeURIComponent(id)}`, { method: "DELETE" });
}
