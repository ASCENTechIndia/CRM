
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAIAuth } from "../Context/AIAuthContext";

const AIProtectedRoute = () => {
  const {
    isAuthenticated,
    isCitizen,
    isOfficer,
  } = useAIAuth();

  const location = useLocation();

  // Identify portal based on current URL
  const isOfficerRoute = location.pathname.startsWith("/officer");

  // Select login page based on route
  const loginPath = isOfficerRoute
    ? "/officer/login"
    : "/citizen/login";

  // Not logged in
  if (!isAuthenticated) {
    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: location }}
      />
    );
  }

  // Officer route: Only officer can access
  if (isOfficerRoute && !isOfficer) {
    return <Navigate to="/officer/login" replace />;
  }

  // Citizen route: Only citizen can access
  if (!isOfficerRoute && !isCitizen) {
    return <Navigate to="/citizen/login" replace />;
  }

  return <Outlet />;
};

export default AIProtectedRoute;
