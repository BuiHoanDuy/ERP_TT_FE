import { BaseSearchRequest, PaginatedResponse } from "./response";

// Warehouse Import Entity
export interface WarehouseImport {
  voucherCode: string;
  warehouseId: string;
  warehouseName: string;
  supplierId: string;
  supplierName: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  paymentStatus: string;
  orderedQuantity: number; // Số lượng đặt
  importedQuantity: number; // Số lượng nhập
  totalAT: string;
  note?: string;
  status: string;
  createdOn: string;
}

// Warehouse Import Form Data
export interface WarehouseImportFormData {
  warehouseId: string;
  supplierId: string;
  employeeId: string;
  orderedQuantity: number;
  importedQuantity: number;
  unitValue: number;
  paymentStatus: string;
  importStatus: string;
  note?: string;
}

// Warehouse Import Search Request
export interface WarehouseImportSearchRequest extends BaseSearchRequest {
  warehouseId?: string;
  supplierId?: string[];
  employeeId?: string;
  paymentStatus?: string[];
  voucherStatus?: string[];
  dateFrom?: string;
  dateTo?: string;
}

// Warehouse Import Response
export interface WarehouseImportResponse
  extends PaginatedResponse<WarehouseImport> {}

// Warehouse Import Item (for detailed view)
export interface WarehouseImportItem {
  id: string;
  importId: string;
  productId: string;
  productName: string;
  productCode: string;
  lotCode: string; // Mã lô
  cancelledQuantity: number; // Số lượng hủy
  unitPrice: number;
  totalPrice: number;
  cancellationReason?: string; // Lý do hủy
  voucherCode: string;
  warehouseId: string;
  warehouseName: string;
  supplierId: string;
  supplierName: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  paymentStatus: string; // Trạng thái thanh toán
  orderedQuantity: number; // Số lượng đặt
  importedQuantity: number; // Số lượng nhập
  totalAT: string;
  note?: string;
  status: string;
  createdOn: string;
}

// Warehouse Import Detail (for detail page)
export interface WarehouseImportDetail extends WarehouseImport {
  approvedDate?: string; // Ngày duyệt phiếu
  approvedBy?: string; // Người duyệt phiếu
  approvedByName?: string;
  items: WarehouseImportItem[]; // Danh sách sản phẩm
  supplierInfo: {
    id: string;
    code: string;
    name: string;
    phone: string;
    email: string;
    address: string;
  };
}

// Status Badge Props
export interface StatusBadgeProps {
  status: string | string;
  type: "payment" | "import";
}

// Filter Options
export interface WarehouseImportFilters {
  warehouses: Array<{ id: string; name: string }>;
  suppliers: Array<{ id: string; name: string }>;
  employees: Array<{ id: string; name: string }>;
  paymentStatuses: Array<{ value: string; label: string }>;
  importStatuses: Array<{ value: string; label: string }>;
}
