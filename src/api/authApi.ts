import axiosInstance from "./axiosInstance";
import type { ApiResponse, ChangePasswordData, LoginData, LoginResult, User } from "../types";

export const loginUser = async (data: LoginData): Promise<ApiResponse<LoginResult>> => {
  const response = await axiosInstance.post<ApiResponse<LoginResult>>("/auth/login", data);
  return response.data;
};

export const getMe = async (): Promise<ApiResponse<User>> => {
  const response = await axiosInstance.get<ApiResponse<User>>("/auth/me");
  return response.data;
};

export const changePassword = async (data: ChangePasswordData): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.post<ApiResponse<null>>("/auth/change-password", data);
  return response.data;
};
