import "./App.css";

import { Routes, Route, Navigate, BrowserRouter } from "react-router-dom";

import { useAuth } from "./AuthContext";

import ProtectedRoute from "./component/ProtectedRoute";
import AdminRoute from "./component/AdminRoute";
import ThemeToggle from "./component/ThemeToggle";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Attendance from "./pages/Attendance";
import Leaves from "./pages/Leaves";
import Fees from "./pages/Fees";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";

import AdminPanel from "./pages/AdminPanel";
import AdminStaff from "./pages/AdminStaff";
import AdminStaffDetail from "./pages/AdminStaffDetail";
import AdminStaffTasks from "./pages/AdminStaffTasks";
import AdminStaffAttendance from "./pages/AdminStaffAttendance";
import AdminStaffLeaves from "./pages/AdminStaffLeaves";
import AdminStaffFees from "./pages/AdminStaffFees";
import AdminLeaves from "./pages/AdminLeaves";
import AdminAttendance from "./pages/AdminAttendance";
import AdminMarkAttendance from "./pages/AdminMarkAttendance";
import AdminFees from "./pages/AdminFees";

// Login ho chuka user login/register page nahi dekh sakta
function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-gray-600">Loading...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <>
      <ThemeToggle />

      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* ProtectedRoute hi Sidebar aur layout deta hai */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/leaves" element={<Leaves />} />
          <Route path="/fees" element={<Fees />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />

          {/* Sirf admin ke liye */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/admin/staff" element={<AdminStaff />} />
            <Route path="/admin/staff/:uid" element={<AdminStaffDetail />} />
            <Route path="/admin/staff/:uid/tasks" element={<AdminStaffTasks />} />
            <Route path="/admin/staff/:uid/attendance" element={<AdminStaffAttendance />} />
            <Route path="/admin/staff/:uid/leaves" element={<AdminStaffLeaves />} />
            <Route path="/admin/staff/:uid/fees" element={<AdminStaffFees />} />
            <Route path="/admin/leaves" element={<AdminLeaves />} />
            <Route path="/admin/attendance" element={<AdminAttendance />} />
            <Route path="/admin/mark-attendance" element={<AdminMarkAttendance />} />
            <Route path="/admin/fees" element={<AdminFees />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;