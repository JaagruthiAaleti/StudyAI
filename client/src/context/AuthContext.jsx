import { createContext, useContext, useEffect, useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage.js";
import {
  getMe as getMeService,
  login as loginService,
  logout as logoutService,
  register as registerService,
} from "../services/authService.js";

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage("studyai-user", null);
  const [loading, setLoading] = useState(
    Boolean(globalThis.localStorage?.getItem("authToken")) || Boolean(user),
  );

  useEffect(() => {
    if (!globalThis.localStorage?.getItem("authToken")) {
      setUser(null);
      setLoading(false);
      return;
    }

    getMeService()
      .then(setUser)
      .catch(async (error) => {
        if (error.status === 401) {
          await logoutService();
          setUser(null);
        } else {
          console.error("Unable to verify the current user.", error);
        }
      })
      .finally(() => setLoading(false));
  }, [setUser]);

  async function login(credentials) {
    const authenticatedUser = await loginService(credentials);
    setUser(authenticatedUser);
    setLoading(false);
    return authenticatedUser;
  }

  async function register(credentials) {
    const registeredUser = await registerService(credentials);
    setUser(registeredUser);
    setLoading(false);
    return registeredUser;
  }

  async function logout() {
    await logoutService();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}

export { AuthProvider, useAuth };
