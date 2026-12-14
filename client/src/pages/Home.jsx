import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function Home() {
  const { user } = useAuth();

  return (
    <>
      <Header />
      <main className="app-content home-content">
        <section className="home-hero">
          <p className="eyebrow">A calmer way to study</p>
          <h1>Make space for your next big idea.</h1>
          <p>
            Keep assignments organized, make a plan, and focus on one task at a
            time.
          </p>
          <div className="home-actions">
            <Link className="primary-button" to={user ? "/dashboard" : "/register"}>
              {user ? "Open your dashboard" : "Get started"}
            </Link>
            {!user && (
              <Link className="home-login-link" to="/login">
                I already have an account
              </Link>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

export default Home;
