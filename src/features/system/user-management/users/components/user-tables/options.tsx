import { Role } from "@/types/role";

export const CATEGORY_OPTIONS = [
  { value: "ACT", label: "Đang hoạt động" },
  { value: "INA", label: "Ngừng hoạt động" },
  { value: "BAN", label: "Bị khóa" },
  { value: "PND", label: "Chờ xác nhận" },
  { value: "ACTG", label: "Chờ kích hoạt" },
  { value: "EXP", label: "Hết hiệu lực" },
  { value: "FLD", label: "Thất bại" },
];

export const STATUS_TRANSITIONS: Record<string, string[]> = {
  // Chờ xác nhận -> chỉ có thể sang Chờ kích hoạt
  PND: ["ACTG", "EXP"],

  // Chờ kích hoạt -> chỉ có thể sang Đang hoạt động
  ACTG: ["ACT"],

  // Đang hoạt động -> có thể sang Ngừng hoạt động hoặc Bị khóa
  ACT: ["INA", "BAN"],

  // Ngừng hoạt động -> không cho chuyển đi đâu nữa
  INA: ["ACT"],

  // Bị khóa -> không cho chuyển đi đâu nữa
  BAN: [],

  FLD: ["PND"],

  EXP: ["FLD", "PND"],
};

export const getAvailableStatusOptions = (currentStatus: string) => {
  const allowed = STATUS_TRANSITIONS[currentStatus] || [];
  const base = CATEGORY_OPTIONS.filter((opt) => allowed.includes(opt.value));

  // Luôn thêm option hiện tại để hiển thị ban đầu
  const currentOpt = CATEGORY_OPTIONS.find(
    (opt) => opt.value === currentStatus
  );
  if (currentOpt && !base.some((opt) => opt.value === currentStatus)) {
    base.unshift(currentOpt);
  }

  return base;
};

export const TIME_RANGE_OPTIONS = [
  { value: "7", label: "7 ngày qua" },
  { value: "15", label: "15 ngày qua" },
  { value: "30", label: "30 ngày qua" },
  { value: "custom", label: "Tùy chỉnh thời gian" },
];

// Function to generate role options from dynamic roles array
export const generateRoleOptions = (roles: Role[] = []) => {
  return roles.map((role) => ({
    value: role.name,
    label: role.name,
  }));
};
