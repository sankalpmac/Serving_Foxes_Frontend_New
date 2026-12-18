import axiosInstance from "./axiosInstance";
import type { ApiResponse, AssignableRole, Member } from "../types";

export const getAllMembers = async (): Promise<ApiResponse<Member[]>> => {
  const response = await axiosInstance.get<ApiResponse<Member[]>>("/members");
  return response.data;
};

export const updateMemberStatus = async (
  memberId: string,
  status: "approved" | "rejected",
): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.patch<ApiResponse<null>>(`/members/${memberId}/status`, { status });
  return response.data;
};

export const updateMemberRole = async (memberId: string, role: AssignableRole): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.patch<ApiResponse<null>>(`/members/${memberId}/role`, { role });
  return response.data;
};

export const updateWarmFlowAccess = async (memberId: string, allowed: boolean): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.patch<ApiResponse<null>>(`/members/${memberId}/warm-flow`, { allowed });
  return response.data;
};

export const updateInterestedLeadsAccess = async (
  memberId: string,
  allowed: boolean,
): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.patch<ApiResponse<null>>(`/members/${memberId}/interested-leads`, {
    allowed,
  });
  return response.data;
};
