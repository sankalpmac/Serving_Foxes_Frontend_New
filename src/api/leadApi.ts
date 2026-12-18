import axiosInstance from "./axiosInstance";
import type {
  ApiResponse,
  LeadDetails,
  LeadFilterOptions,
  LeadFilters,
  LeadFormData,
  LeadsPage,
  TimelineEntry,
} from "../types";

export const getLeads = async (
  filters: LeadFilters,
  search: string,
  page: number,
  pageSize: number,
): Promise<ApiResponse<LeadsPage>> => {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; // so "Due today" means today here
  const response = await axiosInstance.get<ApiResponse<LeadsPage>>("/leads", {
    params: { ...filters, search, page, pageSize, timeZone },
  });
  return response.data;
};

export const getLeadFilterOptions = async (): Promise<
  ApiResponse<LeadFilterOptions>
> => {
  const response = await axiosInstance.get<ApiResponse<LeadFilterOptions>>(
    "/leads/filter-options",
  );
  return response.data;
};

export const getLeadById = async (
  leadId: string,
): Promise<ApiResponse<LeadDetails>> => {
  const response = await axiosInstance.get<ApiResponse<LeadDetails>>(
    `/leads/${leadId}`,
  );
  return response.data;
};

export const getLeadTimeline = async (
  leadId: string,
): Promise<ApiResponse<TimelineEntry[]>> => {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const response = await axiosInstance.get<ApiResponse<TimelineEntry[]>>(
    `/leads/${leadId}/timeline`,
    {
      params: { timeZone },
    },
  );
  return response.data;
};

export const createLead = async (
  data: LeadFormData,
): Promise<ApiResponse<{ id: string }>> => {
  const response = await axiosInstance.post<ApiResponse<{ id: string }>>(
    "/leads",
    data,
  );
  return response.data;
};

export const updateLead = async (
  leadId: string,
  data: LeadFormData,
): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.patch<ApiResponse<null>>(
    `/leads/${leadId}`,
    data,
  );
  return response.data;
};

export const deleteLead = async (
  leadId: string,
): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.delete<ApiResponse<null>>(
    `/leads/${leadId}`,
  );
  return response.data;
};

export const markLeadRepliesRead = async (
  leadId: string,
): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.post<ApiResponse<null>>(
    `/leads/${leadId}/mark-replies-read`,
  );
  return response.data;
};
