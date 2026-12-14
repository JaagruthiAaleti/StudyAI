function normalizeEmail(email) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    throw new Error("Email is required.");
  }
  return normalizedEmail;
}

function createUser({ email, name }) {
  const normalizedEmail = normalizeEmail(email);
  return {
    email: normalizedEmail,
    name: name?.trim() || normalizedEmail.split("@")[0],
  };
}

export async function login({ email, password }) {
  if (!password) {
    throw new Error("Password is required.");
  }
  return createUser({ email });
}

export async function register({ name, email, password }) {
  if (!name?.trim()) {
    throw new Error("Name is required.");
  }
  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }
  return createUser({ email, name });
}

export async function logout() {
  return null;
}
