import { Code } from "@/types/code";

export const CATEGORY_OPTIONS = [
  { value: "DRAFT", label: "Nháp", color: { text: "#000000", bg: "#FBEFA8" } },
  {
    value: "WAIT",
    label: "Chờ kiểm",
    color: { text: "#336310", bg: "#E3ECD6" },
  },
  {
    value: "DIFF",
    label: "Chênh lệch",
    color: { text: "#0D6EFD", bg: "#B0DCF4" },
  },
  {
    value: "CHECK",
    label: "Đã kiểm",
    color: { text: "#ffffff", bg: "#268600" },
  },
  {
    value: "EXPO",
    label: "Đã xuất",
    color: { text: "#ffffff", bg: "#336310" },
  },
  { value: "CNL", label: "Đã hủy", color: { text: "#000000", bg: "#F09494" } },
];

export const generateExportTypeOptions = (codes: Code[] = []) => {
  return codes.map((code) => ({
    value: code.Code,
    label: code.DisplayAs ?? code.Description ?? code.Code,
  }));
};

export const generateWarehouseOptions = (
  warehouses: { id: string; name: string }[] = []
) => {
  return warehouses.map((w) => ({
    value: w.name,
    label: w.name,
  }));
};

export const exportTypeLabels: Record<string, string> = {
  INTERNAL: "Xuất nội bộ",
  SALE: "Xuất bán hàng",
};
