import type { GenericImportResponse } from "@/types/importExcel";

export interface UserExportFilters {
  status?: string;
}

export type UserExportFormat = "xlsx" | "csv" | "xlsm";

export interface UserExportRequest {
  format: UserExportFormat;
  filters?: {
    status?: string;
  };
  columns?: string[];
}

// --- IMPORT TYPES ---

export interface UserImportResult {
  userName: string;
  displayName: string;
  email: string;
  phone: string;
  success: boolean;
  row: number;
  errors: string[];
}

export interface UserImportSummary {
  total: number;
  success: number;
  failure: number;
}

export type UserImportResponse = GenericImportResponse<
  UserImportResult,
  UserImportSummary
>;
