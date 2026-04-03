import { BaseSearchRequest } from "./response";

export interface WarehouseExport {
  id: string;
  voucherCode: string;
  createdOn: string;
  exportType: string;
  warehouseExportName: string;
  warehouseImportName: string;
  createdBy: string;
  totalAT: number;
  status: string;
}

export interface Warehouse {
  id: string;
  name: string;
}

export interface GetWarehouseExportsRequest extends BaseSearchRequest {
  exportType?: string;
  warehouseExportName?: string;
  createdOn?: string;
}

export interface GetWarehouseExportsResponse {
  data: WarehouseExport[];
  pageNum: number;
  pageSize: number;
  total: number;
  warehouses: Warehouse[];
}
