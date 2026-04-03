export const VALID_COLUMNS = [
  "userName",
  "displayName",
  "phone",
  "email",
  "status",
  "createdOn",
] as const;

export type UserExportColumn = (typeof VALID_COLUMNS)[number];

export const COLUMN_LABELS: Record<UserExportColumn, string> = {
  userName: "Tên đăng nhập",
  displayName: "Tên hiển thị",
  phone: "Số điện thoại",
  email: "Email",
  status: "Trạng thái",
  createdOn: "Ngày tạo",
};

export const FORMAT_OPTIONS = [
  { label: "Excel (.xlsx)", value: "xlsx" },
  { label: "CSV (.csv)", value: "csv" },
  { label: "Excel Macro (.xlsm)", value: "xlsm" },
];
