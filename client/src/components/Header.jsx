import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="StudyAI home">
        <span className="brand-mark" aria-hidden="true">
          S
        </span>
        <span>StudyAI</span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        <NavLink to="/" className={({ isActive }) => isActive ? "active" : ""}>
          Home
        </NavLink>
        {user ? (
          <NavLink
            to="/dashboard"
            className={({ isActive }) => isActive ? "active" : ""}
          >
            Dashboard
          </NavLink>
        ) : (
          <>
            <NavLink
              to="/login"
              className={({ isActive }) => isActive ? "active" : ""}
            >
              Log in
            </NavLink>
            <NavLink
              to="/register"
              className={({ isActive }) => isActive ? "active" : ""}
            >
              Register
            </NavLink>
          </>
        )}
      </nav>
      {user ? (
        <div className="header-user">
          <span className="header-avatar" aria-label={`${user.name}'s profile`}>
            {user.name.charAt(0).toUpperCase()}
          </span>
          <button
            className="header-logout"
            type="button"
            onClick={async () => {
              await logout();
              navigate("/login", { replace: true });
            }}
          >
            Log out
          </button>
        </div>
      ) : (
        <span className="header-avatar" aria-hidden="true">
          S
        </span>
      )}
    </header>
  );
}

export default Header;
