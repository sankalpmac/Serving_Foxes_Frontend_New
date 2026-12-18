import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { ReactNode } from "react";

import Loader from "../components/common/Loader";
import AppLayout from "../components/Layout/AppLayout";
import { NAV_ITEMS } from "../components/Layout/navItems";
import { useAuth } from "../context/AuthContext";
import { canAccess, homePath } from "../utils/roles";

// Auth Pages
import Login from "../pages/Auth/Login";
import Pending from "../pages/Auth/Pending";

// App Pages
import Dashboard from "../pages/Dashboard/Dashboard";
import Admin from "../pages/Admin/Admin";
import ComingSoon from "../pages/ComingSoon/ComingSoon";

import Prospects from "../pages/Prospects/Prospects";

// Lets a page open only when signed in, approved, and allowed for the user's role.
interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, isAuthenticated, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.status !== "approved") {
    return <Navigate to="/pending" replace />;
  }

  // A page this role may not open: go to the role's home page instead.
  const page = NAV_ITEMS.find((item) => item.path === pathname);
  if (page && !canAccess(user.role, page.module)) {
    return <Navigate to={homePath(user.role)} replace />;
  }

  return <>{children}</>;
};

// "/" sends each role to its own home page.
const HomeRedirect = () => {
  const { user } = useAuth();
  return <Navigate to={user ? homePath(user.role) : "/login"} replace />;
};

// Pages that already exist. Add a path here when its page is built.
const BUILT_PAGES = ["/dashboard", "/admin", "/marketing"];

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/pending" element={<Pending />} />

      {/* Signed-in Routes (sidebar + header around them) */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/marketing" element={<Prospects />} />

        {/* Pages not built yet. Replace each one with its real page as we build it. */}
        {NAV_ITEMS.filter((item) => !BUILT_PAGES.includes(item.path)).map(
          (item) => (
            <Route key={item.path} path={item.path} element={<ComingSoon />} />
          ),
        )}
      </Route>

      {/* Default Route */}
      <Route path="/" element={<HomeRedirect />} />

      {/* Catch all */}
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
};

export default AppRoutes;
