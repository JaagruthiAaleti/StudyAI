import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function Register() {
  const { user, register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await createAccount({ email, name, password });
      navigate("/dashboard", { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <>
      <Header />
      <main className="auth-page">
        <section className="auth-panel" aria-labelledby="register-title">
          <p className="eyebrow">Get started</p>
          <h1 id="register-title">Create your account</h1>
          <p className="auth-description">
            Set up your StudyAI workspace in a few steps.
          </p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="register-name">
              Name
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
            <label htmlFor="register-email">
              Email
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label htmlFor="register-password">
              Password
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength="8"
              />
            </label>
            <label htmlFor="register-confirm-password">
              Confirm password
              <input
                id="register-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                minLength="8"
              />
            </label>
            {error && <p className="form-message" role="alert">{error}</p>}
            <button className="primary-button auth-submit" type="submit">
              Create account
            </button>
          </form>
          <p className="auth-switch">
            Already registered? <Link to="/login">Log in</Link>
          </p>
          <p className="demo-auth-notice">
            Demo account data is stored in this browser only. Connect an auth
            service before using this flow in production.
          </p>
        </section>
      </main>
    </>
  );
}

export default Register;
