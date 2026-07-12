import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import AdminUpload from "./pages/AdminUpload";
import AdminTasks from "./pages/AdminTasks";
import AdminAnalytics from "./pages/AdminAnalytics";
import UserTasks from "./pages/UserTasks";
import UserSearch from "./pages/UserSearch";
import Layout from "./components/Layout";

function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) return <Navigate to="/login" replace />;
  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === "admin" ? "/admin/analytics" : "/user/tasks"} replace />;
  }
  return <Layout>{children}</Layout>;
}

export default function App() {
  const role = localStorage.getItem("role");

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Admin routes */}
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/upload"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminUpload />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/tasks"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminTasks />
            </ProtectedRoute>
          }
        />

        {/* User routes */}
        <Route
          path="/user/tasks"
          element={
            <ProtectedRoute requiredRole="user">
              <UserTasks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/search"
          element={
            <ProtectedRoute requiredRole="user">
              <UserSearch />
            </ProtectedRoute>
          }
        />

        {/* Default redirect */}
        <Route
          path="/"
          element={
            <Navigate
              to={
                role === "admin"
                  ? "/admin/analytics"
                  : role === "user"
                  ? "/user/tasks"
                  : "/login"
              }
              replace
            />
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
