import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-gray-600">Loading...</p>
      </div>
    );
  }

  return user ? <Navigate to="/dashboard" replace /> : children;
}