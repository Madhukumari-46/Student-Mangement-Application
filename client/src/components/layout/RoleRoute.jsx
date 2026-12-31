import React from "react";
import { Navigate } from "react-router-dom";
import { getDashboardPath, useAuthStore } from "../../store/authStore";

const RoleRoute = ({ allowedRoles, children }) => {
  const { isAuthenticated, user, authChecked } = useAuthStore();
  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f9f8] text-sm font-medium text-brand-700">
        Loading InstiFlow...
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={getDashboardPath(user?.role)} replace />;
  }
  return children;
};

export default RoleRoute;
