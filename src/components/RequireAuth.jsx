import { useAuth } from "../context/authContext";
import { Navigate } from "react-router-dom";

function RequireAuth({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default RequireAuth;