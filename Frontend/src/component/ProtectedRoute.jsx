import { Navigate, Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useAuth } from "../AuthContext";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Firebase authentication check hone tak wait karein
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-gray-600">Loading...</p>
      </div>
    );
  }

  // Agar user login nahi hai to Login page par bhejein
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Agar user login hai to protected page show karein
  return (
    <div className="min-h-screen bg-stone-50">
      <Sidebar />

      <main className="pt-14 md:pt-0 md:pl-60">
        <div className="mx-auto max-w-5xl p-4 sm:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}