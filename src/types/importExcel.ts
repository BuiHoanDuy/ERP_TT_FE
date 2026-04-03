export type ImportSummaryBase = {
  total: number;
  success: number;
  failure: number;
};

export type GenericImportResponse<
  TItem,
  TSummary extends ImportSummaryBase = ImportSummaryBase,
> = {
  succeeded: boolean;
  message: string;
  statusCode: number;
  code: string;
  data: {
    results: TItem[];
    summary: TSummary;
  };
  errors: null | string[];
};

export interface ImportFormRequest {
  file: File | undefined;
}
