export interface Position {
  Id?: string;
  Code: string;
  Title: string;
  CreatedOn: string;
  CreatedBy: string;
}

export interface GetPositions extends Position {
  map(
    arg0: (p: any) => { label: any; value: any }
  ): import("./data-table").Option[] | undefined;
  map(
    arg0: (p: any) => { label: any; value: any }
  ): import("./data-table").Option[] | undefined;
  JobPurpose: string;
  Skills: string;
  Status?: string;
}

export interface FullPosition extends Omit<GetPositions, "map"> {
  JobDescription: string;
  Responsibilities: string;
  Requirements: string;
  Qualifications: string;
  Kpi: string;
  WorkingConditions: string;
  WorkingType: string;
  SalaryRange: string;
  WorkLevel: string;
  SalaryStructureId: string;
  Authority: string;
  Benefits: string;
  ManagementLevel?: string | null;
  Notes?: string | null;
  Status?: string;
}
import { BaseSearchRequest } from "./response";

export interface BasePosition {
  id: string;
  title: string;
}

export type GetAllPositionsResponse = BaseSearchRequest;
