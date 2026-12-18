import axiosInstance from "./axiosInstance";
import type {
  ApiResponse,
  ImportLead,
  ParserLeadInput,
  ParserResult,
  PhoneCheckResult,
} from "../types";

// Which phones are already in Leads, and which belong to leads with a follow-up waiting.
export const checkImportPhones = async (
  phones: string[],
): Promise<ApiResponse<PhoneCheckResult>> => {
  const response = await axiosInstance.post<ApiResponse<PhoneCheckResult>>(
    "/lead-import/check-phones",
    { phones },
  );
  return response.data;
};

// Up to 25 rows -> the Lead Parser's result for each, same order.
export const parseImportRows = async (
  leads: ParserLeadInput[],
): Promise<ApiResponse<{ results: ParserResult[] }>> => {
  const response = await axiosInstance.post<
    ApiResponse<{ results: ParserResult[] }>
  >("/lead-import/parse", { leads });
  return response.data;
};

export const startImport = async (
  fileName: string,
  totalRows: number,
): Promise<ApiResponse<{ sourceId: string }>> => {
  const response = await axiosInstance.post<ApiResponse<{ sourceId: string }>>(
    "/lead-import/sources",
    { fileName, totalRows },
  );
  return response.data;
};

// Up to 500 checked leads.
export const saveImportLeads = async (
  sourceId: string,
  leads: ImportLead[],
): Promise<ApiResponse<{ saved: number }>> => {
  const response = await axiosInstance.post<ApiResponse<{ saved: number }>>(
    `/lead-import/sources/${sourceId}/leads`,
    { leads },
  );
  return response.data;
};

export const finishImport = async (
  sourceId: string,
): Promise<ApiResponse<{ saved: number }>> => {
  const response = await axiosInstance.post<ApiResponse<{ saved: number }>>(
    `/lead-import/sources/${sourceId}/finish`,
  );
  return response.data;
};
