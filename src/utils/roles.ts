import type { AssignableRole, Role } from "../types";

// Same rules as the old app (business-suite src/lib/roles.ts).

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  senior_consultant: "Team Leader",
  hr_consultant: "HR / Quality consultant",
  member: "Team member",
};

// Roles an admin can hand out from the Members list (never Admin).
export const ASSIGNABLE_ROLES: AssignableRole[] = ["member", "senior_consultant", "hr_consultant"];

export type ModuleKey =
  | "dashboard"
  | "marketing"
  | "new-companies"
  | "performance"
  | "hiring"
  | "email-finder"
  | "analytics"
  | "attendance"
  | "my-attendance"
  | "admin"
  | "email-approvals"
  | "lms"
  | "support"
  | "interested-leads";

const MODULE_ACCESS: Record<Role, ModuleKey[]> = {
  admin: ["lms", "support", "email-approvals", "dashboard", "marketing", "new-companies", "performance", "hiring", "email-finder", "analytics", "attendance", "admin"],
  senior_consultant: ["lms", "support", "email-approvals", "dashboard", "marketing", "new-companies", "performance", "attendance", "my-attendance", "analytics"],
  hr_consultant: ["lms", "dashboard", "marketing", "new-companies", "performance", "hiring", "attendance", "my-attendance", "analytics"],
  member: ["lms", "dashboard", "marketing", "new-companies", "performance", "my-attendance"],
};

// Can this role open this part of the app?
// (Warm Flow and Interested leads can also be granted per person; that comes with those modules.)
export const canAccess = (role: Role, module: ModuleKey): boolean => {
  if (module === "interested-leads") return role === "admin" || role === "senior_consultant";
  if (module === "new-companies") return role === "admin";
  return MODULE_ACCESS[role].includes(module);
};

// The page each role lands on after signing in.
export const homePath = (role: Role): string => {
  if (role === "admin" || role === "senior_consultant") return "/dashboard";
  if (role === "hr_consultant") return "/hiring";
  return "/reminders";
};
