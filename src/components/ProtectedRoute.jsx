import { useAuth } from "../context/authContext";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.username) {
    return <Navigate to="/set-username" replace />;
  }
  return children;
}

export default ProtectedRoute;