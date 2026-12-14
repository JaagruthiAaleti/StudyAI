import { createContext, useContext } from "react";
import useLocalStorage from "../hooks/useLocalStorage.js";
import {
  login as loginService,
  logout as logoutService,
  register as registerService,
} from "../services/authService.js";

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage("studyai-user", null);

  async function login(credentials) {
    const authenticatedUser = await loginService(credentials);
    setUser(authenticatedUser);
    return authenticatedUser;
  }

  async function register(credentials) {
    const registeredUser = await registerService(credentials);
    setUser(registeredUser);
    return registeredUser;
  }

  async function logout() {
    await logoutService();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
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
