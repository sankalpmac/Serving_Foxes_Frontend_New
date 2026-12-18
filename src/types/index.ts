// src/types/index.ts

// Roles in the database. super_admin is treated as member, like the old app.
export type Role = "admin" | "senior_consultant" | "hr_consultant" | "member";

// The signed-in user, as the backend sends it (login and /auth/me).
export interface User {
  id: string;
  email: string;
  fullName: string | null;
  status: string; // "approved", "pending" or "rejected"
  role: Role;
  roles: Role[];
}

export interface LoginData {
  email: string;
  password: string;
}

// Every backend response has this shape.
export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// "data" of POST /auth/login
export interface LoginResult {
  accessToken: string;
  tokenType: string;
  expiresIn: string;
  user: User;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

// A row on the Admin page (GET /members)
export interface Member {
  id: string;
  email: string;
  fullName: string | null;
  status: string; // "pending", "approved" or "rejected"
  createdAt: string;
  role: Role;
  warmFlow: boolean;
  interestedLeads: boolean;
}

// GET /dashboard/stats. The totals are null for everyone except admins.
export interface DashboardStats {
  assigned: number;
  leads: number | null;
  candidates: number | null;
  pending: number | null;
}

// One row of the Prospects table (GET /leads)
export interface Lead {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  jobTitle: string | null;
  website: string | null;
  source: string | null;
  status: string;
  notes: string | null;
  assignedTo: string | null;
  callStatus: string | null;
  lastCallOutcome: string | null;
  lastCalledAt: string | null;
  createdAt: string;
  followUpAt: string | null;
  extraEmails: string[] | null;
  unreadReplyAt: string | null;
}

// The filters on the Prospects page. "all" means "don't filter by this".
export interface LeadFilters {
  assignee: string; // "all", "__unassigned__" or a caller's id
  callStatus: string;
  leadStatus: string;
  source: string;
  outcome: string;
  list: string; // "all", "__in_any__", "__in_none__" or an email list id
  csvFile: string; // "all", "__in_none__" or a CSV file id
  contact: string;
  called: string;
  added: string;
  followUp: string;
}

// GET /leads
export interface LeadsPage {
  leads: Lead[];
  total: number;
  page: number;
  pageSize: number;
}

// GET /leads/filter-options
export interface LeadFilterOptions {
  total: number;
  unassigned: number;
  statuses: string[];
  sources: string[];
  outcomes: string[];
  emailLists: { id: string; name: string }[];
  csvFiles: { id: string; label: string }[];
  callers: { id: string; name: string }[];
}

// The Add lead / Edit lead form
export interface LeadFormData {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  website: string;
  source: string;
  notes: string;
}

// GET /leads/:id (one lead, for the details panel)
export interface LeadDetails extends Lead {
  contactStoppedAt: string | null;
}

// One line in a lead's timeline (GET /leads/:id/timeline)
export interface TimelineEntry {
  id: string;
  type: string;
  title: string;
  detail: string | null;
  actor: string | null;
  at: string;
}

// Roles an admin can give from the Members list (never Admin)
export type AssignableRole = "member" | "senior_consultant" | "hr_consultant";

// Answer from "Assign": how many leads moved, and the ids that stayed with their member (follow-up waiting)
export interface AssignResult {
  moved: number;
  locked: string[];
}

// Answer from "Pick N": the ids of the leads to tick
export interface PickResult {
  leadIds: string[];
}

// One email list, with how many leads are in it
export interface EmailList {
  id: string;
  name: string;
  description: string | null;
  leadCount: number;
}

// The "New email list" form
export interface NewEmailListData {
  name: string;
  description: string;
}

// A lead as shown in a list's View window and in CSV exports
export interface ListLead {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  jobTitle: string | null;
  website: string | null;
  source: string | null;
  status: string;
}

// Answer from GET /email-lists/:id/leads
export interface EmailListLeads {
  list: { id: string; name: string };
  leads: ListLead[];
}
