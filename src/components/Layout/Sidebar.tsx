import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { NavLink } from "react-router-dom";

import logoImage from "../../assets/serving-foxes-logo.png";
import markImage from "../../assets/serving-foxes-mark.png";
import { cn } from "../../utils/cn";
import { iconColor } from "./navItems";
import type { NavItem } from "./navItems";

interface SidebarProps {
  items: NavItem[];
  collapsed: boolean;
  email: string;
  roleLabel: string;
  onToggle: () => void;
  onSignOut: () => void;
}

const Sidebar = ({ items, collapsed, email, roleLabel, onToggle, onSignOut }: SidebarProps) => {
  const toggleButtonClass =
    "rounded-md p-1.5 text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col overflow-y-auto bg-sidebar px-3 py-5 text-sidebar-foreground transition-[width] duration-200 md:flex",
        collapsed ? "w-16 items-center" : "w-60",
      )}
    >
      {/* Logo + collapse button */}
      <div className={cn("w-full pb-6", collapsed ? "px-1" : "px-3")}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-3">
            <button type="button" onClick={onToggle} title="Expand sidebar" className={toggleButtonClass}>
              <PanelLeftOpen className="size-4" />
            </button>
            <img src={markImage} alt="Serving Foxes" className="size-8" />
          </div>
        ) : (
          <div className="flex items-start justify-between gap-2">
            <div>
              <img src={logoImage} alt="Serving Foxes" className="h-9 w-auto" />
              <p className="mt-1.5 text-xs text-sidebar-foreground/60">Operations workspace</p>
            </div>
            <button type="button" onClick={onToggle} title="Collapse sidebar" className={toggleButtonClass}>
              <PanelLeftClose className="size-4" />
            </button>
          </div>
        )}
      </div>

      {/* Menu */}
      <nav className={cn("flex flex-1 flex-col gap-1", collapsed && "items-center")}>
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={item.label}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                collapsed && "w-10 justify-center px-0",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon strokeWidth={2.75} className={cn("size-4 shrink-0", !isActive && iconColor(item))} />
                {!collapsed && item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Signed-in user + sign out */}
      <div className={cn("w-full border-t border-sidebar-border pt-3", collapsed && "flex flex-col items-center")}>
        {collapsed ? (
          <button
            type="button"
            onClick={onSignOut}
            title={`Sign out (${email})`}
            className="flex items-center justify-center rounded-md p-2 text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="size-4" />
          </button>
        ) : (
          <>
            <p className="truncate px-3 text-xs text-sidebar-foreground/70">{email}</p>
            <p className="px-3 pb-2 text-xs text-sidebar-foreground/50">{roleLabel}</p>
            <button
              type="button"
              onClick={onSignOut}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
