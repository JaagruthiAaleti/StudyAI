import { apiClient } from "./api.js";

const TOKEN_STORAGE_KEY = "authToken";

function storeToken(token) {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch (error) {
    throw new Error("Unable to save the authentication token.", {
      cause: error,
    });
  }
}

function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch (error) {
    throw new Error("Unable to clear the authentication token.", {
      cause: error,
    });
  }
}

async function authenticate(endpoint, credentials) {
  const { token, user } = await apiClient(`/auth/${endpoint}`, {
    method: "POST",
    body: credentials,
  });
  storeToken(token);
  return user;
}

export async function login(credentials) {
  return authenticate("login", credentials);
}

export async function register(credentials) {
  return authenticate("register", credentials);
}

export async function getMe() {
  const { user } = await apiClient("/auth/me");
  return user;
}

export async function logout() {
  clearToken();
}
