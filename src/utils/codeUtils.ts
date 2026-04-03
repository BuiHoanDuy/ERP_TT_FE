// helpers/code-display.ts
import { Code } from "@/types/code";

export const getDisplayAs = (
  codes: Code[] | undefined,
  code: string | undefined
): string => {
  if (!code) return "Không xác định";
  const found = codes?.find((c) => c.Code === code);
  return found?.DisplayAs || code;
};
