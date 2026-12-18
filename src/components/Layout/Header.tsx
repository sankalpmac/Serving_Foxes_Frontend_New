import { LayoutDashboard, LogOut } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "../common/Button";
import type { NavItem } from "./navItems";

interface HeaderProps {
  currentItem: NavItem | undefined; // the menu item for the page that is open
  items: NavItem[];
  onSignOut: () => void;
}

const Header = ({ currentItem, items, onSignOut }: HeaderProps) => {
  const PageIcon = currentItem?.icon ?? LayoutDashboard;

  return (
    <header className="workspace-header flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-4">
      {/* Page icon + title */}
      <div className="flex min-w-0 items-center gap-3">
        <span className="workspace-page-icon flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <PageIcon strokeWidth={2.75} className="size-5" />
        </span>
        <h1 className="text-xl font-semibold">{currentItem?.label ?? "Serving Foxes"}</h1>
      </div>

      {/* On phones the sidebar is hidden, so the menu shows here as icons */}
      <div className="flex min-w-0 flex-wrap items-center gap-2 md:hidden">
        {items.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            title={item.label}
            className="inline-flex h-8 items-center justify-center rounded-md px-3 hover:bg-accent hover:text-accent-foreground"
          >
            <item.icon strokeWidth={2.75} className="size-4" />
          </Link>
        ))}
        <Button variant="ghost" size="sm" onClick={onSignOut} title="Sign out">
          <LogOut />
        </Button>
      </div>
    </header>
  );
};

export default Header;
