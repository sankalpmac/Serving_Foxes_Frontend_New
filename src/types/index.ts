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
