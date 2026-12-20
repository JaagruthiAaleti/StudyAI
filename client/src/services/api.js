const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api"
).replace(/\/+$/, "");

function getRequestUrl(path) {
  if (typeof path !== "string" || path.trim() === "") {
    throw new TypeError("API path must be a non-empty string");
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  if (!text) {
    return null;
  }

  if ((response.headers.get("content-type") || "").includes("json")) {
    try {
      return JSON.parse(text);
    } catch (error) {
      throw new Error("Server returned invalid JSON", { cause: error });
    }
  }

  return text;
}

export async function apiClient(path, options = {}) {
  const url = getRequestUrl(path);
  const { headers: suppliedHeaders = {}, body: suppliedBody, ...fetchOptions } =
    options;
  const headers = new Headers(suppliedHeaders);
  headers.set("Accept", "application/json");

  const token = globalThis.localStorage?.getItem("authToken");
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let body = suppliedBody;
  const isFormData =
    typeof FormData !== "undefined" && suppliedBody instanceof FormData;
  if (
    suppliedBody != null &&
    typeof suppliedBody !== "string" &&
    !isFormData
  ) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(suppliedBody);
  }

  let response;
  try {
    response = await fetch(url, { ...fetchOptions, headers, body });
  } catch (error) {
    throw new Error(`Network request failed: ${error.message}`, {
      cause: error,
    });
  }

  const data = await parseResponse(response);
  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data?.message || data?.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
