import { useAuth } from "../../features/auth/useAuth.js";

function RoleGate({ allowedRoles, children, fallback = null }) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return fallback;
  }

  return children;
}

export default RoleGate;
