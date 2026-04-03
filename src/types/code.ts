import { BaseSearchRequest } from "./request";
import { PaginatedResponse } from "./response";

export interface ModuleType {
  data: Code[];
}

export interface Code {
  Id: string;
  Name: string;
  Code: string;
  Value: string;
  Description: string;
  DisplayAs?: string;
}

export interface GetAllCodeResponse extends PaginatedResponse<CodeResponse> {}
export interface CodeResponse {
  Name: string | null;
  Id: string;
  Code: string;
  CodeTypeId: string;
  Value: string;
  Description: string;
  Status: string;
  CreatedOn: string;
  CreatedBy: string;
  CanDelete: boolean;
  CanEdit: boolean;
  Sequence: number;
  DisplayAs: string | null;
  PId: string | null;
  ValueType: string | null;
}

export interface CodeRequestParams extends Omit<BaseSearchRequest, "status"> {
  codeTypeId?: string;
  status?: string | string[];
}

export interface CodeBody {
  Code: string;
  CodeTypeId: string;
  Value?: string;
  Description: string;
  CanDelete: boolean;
  CanEdit: boolean;
  DisplayAs: string;
  PId: string | null;
  ValueType: string;
  Sequence: number | null;
  Status?: string;
}
export interface CreateCodeBody extends CodeBody {}
export interface UpdateCodeBody extends CodeBody {}

export interface GetAllCodeResponse extends PaginatedResponse<CodeResponse> {}

export const DEFAULT_PAGINATION = {
  PAGE_INDEX: 0,
  PAGE_SIZE: 10,
};

export const dataTypes = [
  { value: "string", label: "Chuỗi ký tự" },
  { value: "number", label: "Số thực hoặc nguyên" },
  { value: "boolean", label: "Giá trị đúng/sai" },
  { value: "date", label: "Kiểu ngày" },
  { value: "timestamp", label: "Ngày và giờ" },
  { value: "uuid", label: "Định danh toàn cục" },
  { value: "text", label: "Chuỗi văn bản" },
];
