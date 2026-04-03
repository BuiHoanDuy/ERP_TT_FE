import { ReactNode } from "react";
import { BaseResponse } from "./response";

export interface FunctionMenuItem {
  title: string;
  url: string;
  icon?: ReactNode;
  items?: FunctionMenuItem[];
}

export interface MenuResponse extends BaseResponse<FunctionMenuItem[]> {
  statusCode: number;
}
