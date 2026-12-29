import { Navigate, Outlet } from "react-router";

import { useAuth } from "../../store/useAuth";

export default function ProtectedRoute({ roles }) {
  const role = useAuth(({ user }) => user?.role);

  if (!role || (roles && !roles.includes(role))) return <Navigate to="/" replace />;
  return <Outlet />;
}