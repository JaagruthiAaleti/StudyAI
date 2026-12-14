import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await login({ email, password });
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <>
      <Header />
      <main className="auth-page">
        <section className="auth-panel" aria-labelledby="login-title">
          <p className="eyebrow">Welcome back</p>
          <h1 id="login-title">Log in to StudyAI</h1>
          <p className="auth-description">
            Sign in to pick up where you left off.
          </p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="login-email">
              Email
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label htmlFor="login-password">
              Password
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {error && <p className="form-message" role="alert">{error}</p>}
            <button className="primary-button auth-submit" type="submit">
              Log in
            </button>
          </form>
          <p className="auth-switch">
            New to StudyAI? <Link to="/register">Create an account</Link>
          </p>
          <p className="demo-auth-notice">
            Demo sign-in is stored in this browser only. Connect an auth service
            before using this flow in production.
          </p>
        </section>
      </main>
    </>
  );
}

export default Login;
