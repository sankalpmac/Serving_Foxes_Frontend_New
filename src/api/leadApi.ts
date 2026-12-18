import axiosInstance from "./axiosInstance";
import type {
  ApiResponse,
  AssignResult,
  LeadDetails,
  LeadFilterOptions,
  LeadFilters,
  LeadFormData,
  LeadsPage,
  PickResult,
  TimelineEntry,
  ListLead,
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

// memberId null = take the caller off. override = Admin moves leads that have a follow-up waiting.
export const assignLeads = async (
  leadIds: string[],
  memberId: string | null,
  override = false,
): Promise<ApiResponse<AssignResult>> => {
  const response = await axiosInstance.post<ApiResponse<AssignResult>>(
    "/leads/assign",
    {
      leadIds,
      memberId,
      override,
    },
  );
  return response.data;
};

// owner: "__unassigned__" or a caller's id. Uses the same filters and search as the list.
export const pickLeads = async (
  filters: LeadFilters,
  search: string,
  owner: string,
  count: number,
): Promise<ApiResponse<PickResult>> => {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const response = await axiosInstance.get<ApiResponse<PickResult>>(
    "/leads/pick",
    {
      params: { ...filters, search, timeZone, owner, count },
    },
  );
  return response.data;
};

// Used by "Export selection"
export const getLeadsByIds = async (
  leadIds: string[],
): Promise<ApiResponse<ListLead[]>> => {
  const response = await axiosInstance.post<ApiResponse<ListLead[]>>(
    "/leads/by-ids",
    { leadIds },
  );
  return response.data;
};
