import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAIAuth } from "../Context/AIAuthContext";

const AIProtectedRoute = () => {
  const {
    isAuthenticated,
    isCitizen,
    isOfficer,
    isCorporator,
  } = useAIAuth();

  const location = useLocation();

  // Identify portal based on URL
  const isOfficerRoute = location.pathname.startsWith("/officer");
  const isCorporatorRoute = location.pathname.startsWith("/corporator");
  const isCitizenRoute = location.pathname.startsWith("/citizen");

  // Select login page based on portal
  let loginPath = "/citizen/login";

  if (isOfficerRoute) {
    loginPath = "/officer/login";
  } else if (isCorporatorRoute) {
    loginPath = "/corporator/login";
  }

  // User is not logged in
  if (!isAuthenticated) {
    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: location }}
      />
    );
  }

  // Define the correct dashboard for the logged-in role
  let homePath = "/citizen/dashboard-ai";

  if (isOfficer) {
    homePath = "/officer/complaint-queue";
  } else if (isCorporator) {
    homePath = "/corporator/complaint-queue";
  }

  // Officer-only routes
  if (isOfficerRoute && !isOfficer) {
    return <Navigate to={homePath} replace />;
  }

  // Corporator-only routes
  if (isCorporatorRoute && !isCorporator) {
    return <Navigate to={homePath} replace />;
  }

  // Citizen-only routes
  if (isCitizenRoute && !isCitizen) {
    return <Navigate to={homePath} replace />;
  }

  return <Outlet />;
};

export default AIProtectedRoute;