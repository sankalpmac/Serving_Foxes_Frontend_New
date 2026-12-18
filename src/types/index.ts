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

// ---------- CSV import ----------

// The lead fields a CSV column can go into
export type CsvField =
  "fullName" | "email" | "phone" | "company" | "jobTitle" | "website";

// For each field: null = not decided yet, -1 = "Don't match this field", otherwise a column number
export type CsvMapping = Record<CsvField, number | null>;

// A CSV file read in the browser, before it is imported
export interface CsvDraft {
  fileName: string;
  header: string[];
  rows: string[][];
  mapping: CsvMapping;
}

// How the CSV's rows compare to the leads we already have (by phone number)
export interface ImportDupeStats {
  total: number;
  newCount: number; // not in Leads and not repeated inside the file
  existing: number; // same phone as an existing lead
  repeated: number; // same phone as an earlier row in the file
  noPhone: number;
}

// Answer from POST /lead-import/check-phones (phone keys = last 10 digits)
export interface PhoneCheckResult {
  existing: string[];
  followUps: string[];
}

// One row sent to the Lead Parser
export interface ParserLeadInput {
  name: string;
  number?: string;
  email?: string;
  phone?: string;
  website?: string;
  country?: string;
}

// What the Lead Parser says about one row
export interface ParserResult {
  phone_e164?: string | null;
  phone_type?: string | null;
  ch_status?: string | null;
  ch_number?: string | null;
  score?: number | string | null;
  route?: string | null;
  reason?: string | null;
  how_to_fix?: string | null;
}

export type ParserExclusion = "no_number" | "not_active";

// One lead ready to be saved
export interface ImportLead {
  fullName: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  jobTitle: string | null;
  website: string | null;
  phoneType: string | null;
  chStatus: string | null;
  chNumber: string | null;
  parserScore: number | null;
  parserRoute: string | null;
}

// A row the Lead Parser did not pass, with why
export interface ExcludedRow {
  row: Record<string, string | null>;
  reason: ParserExclusion;
}

// Shown in the "Import summary" window
export interface ImportSummary {
  fileName: string;
  total: number;
  saved: number;
  followUps: number;
  skipped: number;
  excluded: ExcludedRow[];
}
