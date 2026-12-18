import axiosInstance from "./axiosInstance";
import type {
  ApiResponse,
  EmailList,
  EmailListLeads,
  NewEmailListData,
} from "../types";

export const getEmailLists = async (): Promise<ApiResponse<EmailList[]>> => {
  const response =
    await axiosInstance.get<ApiResponse<EmailList[]>>("/email-lists");
  return response.data;
};

export const createEmailList = async (
  data: NewEmailListData,
): Promise<ApiResponse<{ id: string }>> => {
  const response = await axiosInstance.post<ApiResponse<{ id: string }>>(
    "/email-lists",
    data,
  );
  return response.data;
};

// limit: how many to load (View loads 200). Leave it out to load every lead (Export).
export const getEmailListLeads = async (
  listId: string,
  limit?: number,
): Promise<ApiResponse<EmailListLeads>> => {
  const response = await axiosInstance.get<ApiResponse<EmailListLeads>>(
    `/email-lists/${listId}/leads`,
    { params: { limit } },
  );
  return response.data;
};

export const addLeadsToEmailList = async (
  listId: string,
  leadIds: string[],
): Promise<ApiResponse<{ added: number }>> => {
  const response = await axiosInstance.post<ApiResponse<{ added: number }>>(
    `/email-lists/${listId}/leads`,
    { leadIds },
  );
  return response.data;
};
