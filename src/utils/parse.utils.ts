import { Code } from "@/types/code";
import { Option } from "@/types/data-table";

export const generateOptionsFromCodes = (codes: Code[] = []): Option[] => {
  return codes.map((option) => ({
    value: option.Code,
    label: option.DisplayAs ?? option.Value,
  }));
};
