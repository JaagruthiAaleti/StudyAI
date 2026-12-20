import { Navigate, useLocation } from "react-router-dom";
import LoadingSpinner from "./LoadingSpinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner label="Checking your session..." />;
  }

  if (user) {
    return (
      <Navigate
        to={location.state?.from?.pathname || "/dashboard"}
        replace
      />
    );
  }

  return children;
}

export default GuestRoute;
