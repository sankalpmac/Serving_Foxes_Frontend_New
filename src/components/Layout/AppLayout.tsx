import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { canAccess, ROLE_LABEL } from "../../utils/roles";
import Header from "./Header";
import { NAV_ITEMS } from "./navItems";
import Sidebar from "./Sidebar";

// The frame around every signed-in page: sidebar on the left, header on top, page below.
const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Remember whether the sidebar is collapsed, like the old app.
  const [collapsed, setCollapsed] = useState(localStorage.getItem("sf-sidebar-collapsed") === "1");

  const handleToggle = () => {
    localStorage.setItem("sf-sidebar-collapsed", collapsed ? "0" : "1");
    setCollapsed(!collapsed);
  };

  const handleSignOut = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null; // ProtectedRoute already sends signed-out users to /login

  const items = NAV_ITEMS.filter((item) => item.module !== "email-finder" && canAccess(user.role, item.module));
  const currentItem = NAV_ITEMS.find((item) => item.path === pathname);

  return (
    <div className="workspace-shell flex min-h-screen bg-background" data-page={currentItem?.module}>
      <Sidebar
        items={items}
        collapsed={collapsed}
        email={user.email}
        roleLabel={ROLE_LABEL[user.role]}
        onToggle={handleToggle}
        onSignOut={handleSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header currentItem={currentItem} items={items} onSignOut={handleSignOut} />
        <main className="workspace-content min-w-0 flex-1 p-4 sm:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
