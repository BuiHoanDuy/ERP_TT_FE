import { BaseResponse } from "@/types/response";
import { BaseSearchRequest } from "./request";

export interface Group {
  GroupName: string;
}
export interface CodeType {
  Id: string;
  Name: string;
  Description: string;
  Status: string;
  CreatedBy: string;
  CreatedOn: string;
  CanDelete: boolean;
  CanEdit: boolean;
}

export interface CodeTypeRequestParams
  extends Omit<BaseSearchRequest, "status"> {
  group: string;
  status?: string | string[];
}

export type GroupListResponse = BaseResponse<Group[]>;
