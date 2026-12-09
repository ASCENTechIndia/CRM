import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAIAuth } from "../Context/AIAuthContext";

const AIProtectedRoute = () => {
  const { isAuthenticated, citizen } = useAIAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/citizen/login" replace state={{ from: location }} />;
  }

  // This route is specifically for citizen-only AI portal pages.
  if (citizen?.role && citizen.role !== "citizen") {
    return <Navigate to="/citizen/login" replace />;
  }

  return <Outlet />;
};

export default AIProtectedRoute;
