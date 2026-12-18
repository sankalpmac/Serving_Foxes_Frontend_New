import {
  BarChart3,
  Bell,
  CalendarClock,
  ChartNoAxesCombined,
  Clock,
  ContactRound,
  GraduationCap,
  Headset,
  LayoutDashboard,
  MailSearch,
  ShieldCheck,
  Star,
  Users,
  Workflow,
} from "lucide-react";
import type { ComponentType } from "react";
import { GmailIcon, WhatsAppIcon } from "../common/BrandIcons";
import type { ModuleKey } from "../../utils/roles";

export interface NavItem {
  path: string;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  module: ModuleKey;
}

// The sidebar menu, same order as the old app. Each role only sees the items it can access.
export const NAV_ITEMS: NavItem[] = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, module: "dashboard" },
  { path: "/lms", label: "Learning", icon: GraduationCap, module: "lms" },
  { path: "/marketing", label: "Prospects", icon: ContactRound, module: "marketing" },
  { path: "/reminders", label: "Follow-ups", icon: Bell, module: "performance" },
  { path: "/whatsapp", label: "WhatsApp", icon: WhatsAppIcon, module: "marketing" },
  { path: "/email-templates", label: "Configure email templates", icon: GmailIcon, module: "marketing" },
  { path: "/support", label: "Customer Support", icon: Headset, module: "support" },
  { path: "/approvals", label: "Email approvals", icon: ShieldCheck, module: "email-approvals" },
  { path: "/interested-leads", label: "Interested leads", icon: Star, module: "interested-leads" },
  { path: "/new-companies", label: "Warm Flow", icon: Workflow, module: "new-companies" },
  { path: "/performance", label: "My Performance", icon: ChartNoAxesCombined, module: "performance" },
  { path: "/hiring", label: "Hiring", icon: Users, module: "hiring" },
  { path: "/email-finder", label: "Email Finder", icon: MailSearch, module: "email-finder" },
  { path: "/analytics", label: "Data Analytics", icon: BarChart3, module: "analytics" },
  { path: "/attendance", label: "Attendance", icon: Clock, module: "attendance" },
  { path: "/my-attendance", label: "My Attendance", icon: CalendarClock, module: "my-attendance" },
  { path: "/admin", label: "Admin", icon: ShieldCheck, module: "admin" },
];

// Icon colour per menu item when it is not selected (same as the old app).
export const iconColor = (item: NavItem): string => {
  if (item.module === "performance" || item.path === "/whatsapp") return "text-success";
  if (item.module === "analytics" || item.module === "hiring") return "text-chart-5";
  return "text-chart-3";
};
