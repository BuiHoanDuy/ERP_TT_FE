import { BaseResponse } from "./response";
import type { GenericImportResponse } from "@/types/importExcel";
import { CreateDiscountRequest } from "./discount";

export interface DiscountExcelImportSummary {
  total: number;
  success: number;
  failure: number;
}

export type DiscountExcelImportResponse = BaseResponse<{
  results: CreateDiscountRequest[];
  summary: DiscountExcelImportSummary;
}>;

export interface ExportFileResult {
  fileBuffer: Buffer;
  fileName: string;
  contentType: string;
}

export type DiscountExcelExportResponse = ExportFileResult;

export interface DiscountExportRow {
  id: string;
  name: string;
  productId: string;
  productCode: string;
  description: string;
  discountValue: string;
  discountType: string;
  minQuantity: string;
  note: string;
  validFrom: string;
  validTo: string;
  createdOn?: Date | null;
  createdBy?: string;
  modifiedOn?: Date;
  modifiedBy?: string;
}

export interface DiscountExportFilters {
  status?: string;
  discountType?: string;
  validFrom?: string;
  validTo?: string;
}

export type DiscountExportFormat = "xlsx" | "csv" | "xlsm";

export interface DiscountExportRequest {
  format: DiscountExportFormat;
  filters?: DiscountExportFilters;
  columns?: string[];
}

// --- IMPORT TYPES ---
export interface DiscountImportRequest {
  file: File;
}

export interface DiscountImportResult {
  name: string;
  productCode: string;
  description: string;
  discountValue: number;
  discountType: string;
  minQuantity: number;
  note: string;
  validFrom: string;
  validTo: string;
  createdBy: string;
  success: boolean;
  row: number;
  errors: string[];
}

export interface DiscountImportSummary {
  total: number;
  success: number;
  failure: number;
}

export type DiscountImportResponse = GenericImportResponse<
  DiscountImportResult,
  DiscountImportSummary
>;
